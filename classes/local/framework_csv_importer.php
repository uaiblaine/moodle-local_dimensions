<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Persist a parsed framework CSV into a chosen context, with the plugin custom fields.
 *
 * Ports the core admin/tool/lpimportcsv algorithm (tree build by parentidnumber,
 * exportid→new-id map for rule/relation remapping, global-scale reuse) but takes the target
 * context as a parameter (so it can import into a course category, which the core tool cannot)
 * and writes the competency custom fields per node. The whole run is one DB transaction.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use core_competency\api;
use core_competency\competency;
use core_competency\competency_framework;
use local_dimensions\competency_metadata_cache;
use local_dimensions\customfield\competency_handler;
use local_dimensions\helper;
use local_dimensions\scss_manager;

/**
 * Import a parsed competency framework CSV into a target context.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class framework_csv_importer {
    /** @var int How many rows with the same mistake are named; the rest are counted. */
    private const int NAMED_ROWS = 20;

    /** @var int How long to wait for another import, in seconds. */
    private const int LOCK_TIMEOUT = 10;

    /** @var array The parsed CSV (framework record, flat competencies map). */
    private $parsed;

    /** @var \context Target context (system or course category). */
    private $context;

    /** @var bool Whether to update a same-idnumber framework in place instead of creating a new one. */
    private $updateexisting;

    /** @var array Cache of global scales keyed by their compact-item string. */
    private $scalecache = [];

    /** @var array Map of the CSV exportid => created/updated competency (for rule/relation remap). */
    private $exportidmap = [];

    /** @var array Map of idnumber => created/updated competency (for relations). */
    private $idnumbermap = [];

    /** @var array In update mode: idnumber => the framework's existing competency. */
    private $existingbyidnumber = [];

    /** @var int Number of competencies created or updated. */
    private $competencycount = 0;

    /**
     * Constructor.
     *
     * @param array $parsed Output of framework_csv_serializer::parse().
     * @param \context $context Target context (CONTEXT_SYSTEM or CONTEXT_COURSECAT).
     * @param bool $updateexisting Update a same-idnumber framework in the context instead of creating a new one.
     */
    public function __construct(array $parsed, \context $context, bool $updateexisting) {
        $this->parsed = $parsed;
        $this->context = $context;
        $this->updateexisting = $updateexisting;
    }

    /**
     * Import the framework and its competency tree, one import of the site at a time.
     *
     * The one before is a transaction still open: until it ends no reading finds its structure, nor the scale it creates. The lock
     * is the site's and not the ID number's because two files may need the same new scale.
     *
     * @return array{frameworkid: int, competencycount: int}
     * @throws \moodle_exception When the CSV carries no framework row or a row the import would drop, when its ID number is
     *     another structure's, when it needs a site scale the user may not create, when another import is still running, or when
     *     the category it is imported into was deleted meanwhile.
     */
    public function import(): array {
        // The importer checks what it can check itself instead of trusting its one caller, and before it provisions anything.
        require_capability('moodle/competency:competencymanage', $this->context);

        $fw = $this->parsed['framework'] ?? null;
        if (!$fw) {
            throw new \moodle_exception('central_frameworks_import_noframeworkrow', 'local_dimensions');
        }

        $problems = self::row_problems($this->parsed);
        if ($problems !== '') {
            throw new \moodle_exception('central_frameworks_import_rows', 'local_dimensions', '', $problems);
        }

        \core_php_time_limit::raise();
        raise_memory_limit(MEMORY_EXTRA);
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);

        $lock = \core\lock\lock_config::get_lock_factory('local_dimensions')->get_lock('framework_import', self::LOCK_TIMEOUT);
        if (!$lock) {
            throw new \moodle_exception('central_frameworks_import_busy', 'local_dimensions');
        }
        try {
            return $this->import_locked($fw);
        } finally {
            $lock->release();
        }
    }

    /**
     * Ask again what another import may have changed, and write, under the import lock.
     *
     * @param \stdClass $fw The parsed framework record.
     * @return array See import().
     * @throws \moodle_exception See import().
     */
    private function import_locked(\stdClass $fw): array {
        global $DB;

        /* Refuse before the import's first write: inside a caller's own transaction a rollback here
           would not undo these rows alone, it would force the caller's whole transaction to roll back. */
        helper::require_stored_context($this->context);
        $problem = self::idnumber_problem((string) $fw->idnumber, $this->context, $this->updateexisting) ?? $this->scale_problem();
        if ($problem) {
            throw new \moodle_exception($problem['key'], 'local_dimensions', '', $problem['a']);
        }

        // Build the in-memory tree (framework children matched by parentidnumber).
        $this->add_children($fw, '');

        $transaction = $DB->start_delegated_transaction();
        try {
            $framework = $this->import_tree($fw);
            // Whoever deleted the category meanwhile saw no structure in it: category_lifecycle had nothing to delete or refuse.
            helper::require_stored_context($this->context);
        } catch (\Throwable $e) {
            // Any failure, a scale refused by get_scale_id() included, leaves nothing behind.
            $transaction->rollback($e);
        }
        $transaction->allow_commit();

        // After the commit: a page rendered in between would store the old values again, and the compiled SCSS never expires.
        foreach ($this->idnumbermap as $competency) {
            $competencyid = (int) $competency->get('id');
            competency_metadata_cache::invalidate_competency($competencyid);
            scss_manager::invalidate_cache($competencyid, 'competency');
        }

        return ['frameworkid' => (int) $framework->get('id'), 'competencycount' => $this->competencycount];
    }

    /**
     * What is wrong with the rows the import would drop, each with whatever is under it, or could not write.
     *
     * The one rule of the form and of the importer: a row needs an ID number no other row has, a short name, a chain
     * of parents to the structure and, where it names one, a description format core has.
     *
     * @param array $parsed Output of framework_csv_serializer::parse().
     * @return string The sentences naming the rows, as plain text, or '' when every row can be imported.
     */
    public static function row_problems(array $parsed): string {
        $nameless = array_filter($parsed['competencies'], static fn(\stdClass $row): bool => $row->shortname === '');
        $rows = array_merge(array_filter([$parsed['framework'] ?? null]), array_values($parsed['competencies']));
        $misformatted = array_filter(
            $rows,
            static fn(\stdClass $row): bool => $row->descriptionformat === template_csv_serializer::FORMAT_INVALID
        );
        // Only the structure's own row can be without an ID number here: parse() keeps no such competency.
        $badformats = array_map(static fn(\stdClass $row): string => $row->idnumber !== ''
            ? $row->idnumber
            : get_string('central_frameworks_import_rows_line', 'local_dimensions', $row->rownumber), $misformatted);
        $problems = [
            'central_frameworks_import_rows_noidnumber' => $parsed['noidnumber'],
            'central_frameworks_import_rows_repeated' => $parsed['repeated'],
            'central_frameworks_import_rows_noname' => array_keys($nameless),
            'central_frameworks_import_rows_orphans' => self::orphans($parsed['competencies']),
            'central_frameworks_import_rows_format' => $badformats,
        ];
        $sentences = [];
        foreach (array_filter($problems) as $key => $rows) {
            $named = implode(', ', array_slice($rows, 0, self::NAMED_ROWS));
            $more = count($rows) - self::NAMED_ROWS;
            $sentences[] = get_string($key, 'local_dimensions', $more > 0
                ? get_string('central_frameworks_import_rows_more', 'local_dimensions', ['rows' => $named, 'more' => $more])
                : $named);
        }
        return implode(' ', $sentences);
    }

    /**
     * What to say when the file's structure ID number is another structure's, which core refuses site-wide.
     *
     * In update mode the structure of this context with that number is the one to update, not a collision; without it, the one
     * thing to say of it is that it can be updated. Asked by the form and again by import(), once no other import is running.
     *
     * @param string $idnumber The structure's ID number in the file.
     * @param \context $target Where it is imported.
     * @param bool $updateexisting Whether the import updates the structure of this context.
     * @return array{key: string, a: mixed}|null The string and what it names, as plain text; null when the import may go on. It
     *     names the other structure's place only for somebody who may read it there and discover its category.
     */
    public static function idnumber_problem(string $idnumber, \context $target, bool $updateexisting): ?array {
        // The query of competency_framework::validate_idnumber(), which has the last word at the save.
        $taken = $idnumber === '' ? false : competency_framework::get_record(['idnumber' => $idnumber]);
        if (!$taken) {
            return null;
        }
        // A structure whose category was deleted under it has no context, and competency_framework::get_context() would throw.
        $context = \context::instance_by_id((int) $taken->get('contextid'), IGNORE_MISSING);
        if ($context && (int) $context->id === (int) $target->id) {
            return $updateexisting ? null : ['key' => 'central_frameworks_import_takenhere', 'a' => null];
        }
        if ($context && competency_framework::can_read_context($context) && unlisted_categories::filter_by_context([$taken])) {
            return ['key' => 'central_frameworks_import_idnumbertakenin', 'a' => [
                'idnumber' => $idnumber,
                'place' => $context->get_context_name(false, false, false),
            ]];
        }
        return ['key' => 'central_frameworks_import_idnumbertaken', 'a' => $idnumber];
    }

    /**
     * The ID numbers of the parsed competencies no chain of parents links to the structure.
     *
     * Either a parent's ID number matches no row, or the rows name each other in a circle. add_children()
     * never reaches them, so the import would drop them, and everything under them, without a word.
     *
     * @param array $competencies The competencies of framework_csv_serializer::parse(), keyed by ID number.
     * @return array ID numbers.
     */
    private static function orphans(array $competencies): array {
        $children = [];
        foreach ($competencies as $competency) {
            $children[(string) $competency->parentidnumber][] = (string) $competency->idnumber;
        }
        $reached = [];
        $pending = $children[''] ?? [];
        while ($pending) {
            $idnumber = array_pop($pending);
            $reached[$idnumber] = true;
            array_push($pending, ...($children[$idnumber] ?? []));
        }
        return array_map(strval(...), array_keys(array_diff_key($competencies, $reached)));
    }

    /**
     * What to say when the import needs a site scale its user may not create, or has none for the structure.
     *
     * Mirrors which scales upsert_framework() and create_competency() will resolve: the
     * framework's unless it is frozen, and each new competency's own. Nothing is written.
     *
     * @return array{key: string, a: mixed}|null The string and what it names, as plain text; null when the import may go on.
     */
    public function scale_problem(): ?array {
        $fw = $this->parsed['framework'];
        $existing = null;
        $existingidnumbers = [];
        if ($this->updateexisting) {
            $existing = competency_framework::get_record([
                'idnumber' => $fw->idnumber,
                'contextid' => $this->context->id,
            ]) ?: null;
            if ($existing) {
                foreach (competency::get_records(['competencyframeworkid' => $existing->get('id')]) as $comp) {
                    $existingidnumbers[(string) $comp->get('idnumber')] = true;
                }
            }
        }

        $needed = [];
        if (!$existing || !$existing->has_user_competencies()) {
            if ($fw->scalevalues === '') {
                return ['key' => 'central_frameworks_import_emptyscale', 'a' => null];
            }
            $needed[] = $fw->scalevalues;
        }
        foreach ($this->parsed['competencies'] as $record) {
            if (
                $record->scalevalues !== ''
                && !isset($existingidnumbers[(string) $record->idnumber])
            ) {
                $needed[] = $record->scalevalues;
            }
        }

        if (has_capability('moodle/course:managescales', \context_system::instance())) {
            return null;
        }
        $this->load_scale_cache();
        foreach ($needed as $scalevalues) {
            if (!isset($this->scalecache[$scalevalues])) {
                return ['key' => 'central_frameworks_import_scalenotallowed', 'a' => $scalevalues];
            }
        }
        return null;
    }

    /**
     * Index the global scales by their compact-item string, once.
     *
     * @return void
     */
    private function load_scale_cache(): void {
        global $CFG;
        require_once($CFG->libdir . '/gradelib.php');

        if (!empty($this->scalecache)) {
            return;
        }
        foreach (\grade_scale::fetch_all_global() as $scale) {
            $scale->load_items();
            $this->scalecache[$scale->compact_items()] = $scale;
        }
    }

    /**
     * Write the framework, its competencies, rules and relations (inside the caller's transaction).
     *
     * @param \stdClass $fw The parsed framework record with its children attached.
     * @return competency_framework
     */
    private function import_tree(\stdClass $fw): competency_framework {
        $framework = $this->upsert_framework($fw);

        // In update mode, index the framework's existing competencies by idnumber.
        if ($this->updateexisting) {
            foreach (competency::get_records(['competencyframeworkid' => $framework->get('id')]) as $existing) {
                $this->existingbyidnumber[(string) $existing->get('idnumber')] = $existing;
            }
        }

        foreach ($fw->children as $root) {
            $this->create_competency($root, null, $framework);
        }
        foreach ($fw->children as $root) {
            $this->set_rules($root);
            $this->set_related($root);
        }
        return $framework;
    }

    /**
     * Create the framework, or update a same-idnumber one in the context when in update mode.
     *
     * @param \stdClass $fw The parsed framework record.
     * @return competency_framework
     */
    private function upsert_framework(\stdClass $fw): competency_framework {
        $existing = null;
        if ($this->updateexisting) {
            $existing = competency_framework::get_record([
                'idnumber' => $fw->idnumber,
                'contextid' => $this->context->id,
            ]) ?: null;
        }

        $record = new \stdClass();
        $record->shortname = $fw->shortname;
        $record->idnumber = $fw->idnumber;
        $record->description = $fw->description;
        if ($fw->descriptionformat !== null) {
            // 0 is a format too (FORMAT_MOODLE). An empty cell leaves core's default, or the stored format.
            $record->descriptionformat = $fw->descriptionformat;
        }
        if ($fw->taxonomies !== '') {
            $record->taxonomies = $fw->taxonomies;
        }

        // The scale is frozen once a framework has graded user competencies; only (re)set it
        // when creating or when the existing framework has no user competencies.
        if (!$existing || !$existing->has_user_competencies()) {
            $record->scaleid = $this->get_scale_id($fw->scalevalues, $fw->shortname);
            $record->scaleconfiguration = $this->get_scale_configuration($record->scaleid, $fw->scaleconfiguration);
        }

        if ($existing) {
            $record->id = $existing->get('id');
            api::update_framework($record);
            return competency_framework::get_record(['id' => $existing->get('id')]);
        }
        // Only a new structure is made visible: an update leaves it hidden when its managers hid it.
        $record->visible = 1;
        $record->contextid = $this->context->id;
        return api::create_framework($record);
    }

    /**
     * Attach every competency whose parentidnumber matches to the node, recursively.
     *
     * @param \stdClass $node Framework or competency record (children appended by reference).
     * @param string $parentidnumber The idnumber whose children to collect ('' = framework roots).
     */
    private function add_children(\stdClass $node, string $parentidnumber): void {
        foreach ($this->parsed['competencies'] as $competency) {
            if ((string) $competency->parentidnumber === $parentidnumber) {
                $node->children[] = $competency;
                $this->add_children($competency, (string) $competency->idnumber);
            }
        }
    }

    /**
     * Create (or, in update mode, update) one competency and recurse into its children.
     *
     * @param \stdClass $record The parsed competency record.
     * @param competency|null $parent The created/updated parent, or null for a root.
     * @param competency_framework $framework The target framework.
     * @return competency The persisted competency.
     */
    private function create_competency(\stdClass $record, ?competency $parent, competency_framework $framework): competency {
        $parentid = $parent ? (int) $parent->get('id') : 0;
        $existing = $this->updateexisting ? ($this->existingbyidnumber[$record->idnumber] ?? null) : null;

        $comp = new \stdClass();
        $comp->competencyframeworkid = (int) $framework->get('id');
        $comp->shortname = $record->shortname;
        $comp->idnumber = $record->idnumber;
        if ($record->description !== '' || $existing) {
            // An update takes an emptied cell as it is: the file is the structure as somebody left it.
            $comp->description = $record->description;
            if ($record->descriptionformat !== null) {
                $comp->descriptionformat = $record->descriptionformat;
            }
        }

        if ($existing) {
            // Leave the existing competency's scale untouched (a graded scale is frozen).
            $comp->id = (int) $existing->get('id');
            api::update_competency($comp);
            $created = competency::get_record(['id' => $comp->id]);
            if ((int) $created->get('parentid') !== $parentid) {
                api::set_parent_competency($comp->id, $parentid);
                $created = competency::get_record(['id' => $comp->id]);
            }
            $isnew = false;
        } else {
            if ($record->scalevalues !== '') {
                $comp->scaleid = $this->get_scale_id($record->scalevalues, $record->shortname);
                $comp->scaleconfiguration = $this->get_scale_configuration($comp->scaleid, $record->scaleconfiguration);
            }
            $comp->parentid = $parentid;
            $created = api::create_competency($comp);
            $isnew = true;
        }

        $this->competencycount++;
        if ($record->exportid !== '') {
            $this->exportidmap[$record->exportid] = $created;
        }
        $this->idnumbermap[$record->idnumber] = $created;
        $record->createdcomp = $created;

        $this->write_customfields((int) $created->get('id'), $record, $isnew);

        foreach ($record->children as $child) {
            $this->create_competency($child, $created, $framework);
        }
        return $created;
    }

    /**
     * Persist the plugin custom fields carried by the CSV row for one competency.
     *
     * @param int $competencyid Competency id.
     * @param \stdClass $record The parsed competency record (its cf map is used).
     * @param bool $isnew Whether the competency was just created.
     */
    private function write_customfields(int $competencyid, \stdClass $record, bool $isnew): void {
        if (empty($record->cf) || !is_array($record->cf)) {
            return;
        }
        $formdata = (object) (['id' => $competencyid] + helper::customfields_to_formdata($record->cf));
        competency_handler::create()->instance_form_save($formdata, $isnew);
    }

    /**
     * Apply the completion rule attached to a competency (and its children), remapping the
     * config's embedded competency ids through the exportid map. In an update, a row with no rule
     * takes away the one the competency has.
     *
     * @param \stdClass $record The parsed competency record.
     */
    private function set_rules(\stdClass $record): void {
        if (!empty($record->createdcomp) && $record->ruletype !== '') {
            $class = $record->ruletype;
            /* The CSV names the class and only competency rules may be called through it; anything else
               is skipped like a missing class. Core's importer checks class_exists() alone
               ({@see \tool_lpimportcsv\framework_importer}). */
            if (class_exists($class) && is_subclass_of($class, \core_competency\competency_rule::class)) {
                $oldconfig = $record->ruleconfig === 'null' ? null : $record->ruleconfig;
                $newconfig = $class::migrate_config($oldconfig, $this->exportidmap);
                $comp = $record->createdcomp;
                $comp->set('ruleconfig', $newconfig);
                $comp->set('ruletype', $class);
                $comp->set('ruleoutcome', (int) $record->ruleoutcome);
                $comp->update();
            }
        } else if (!empty($record->createdcomp) && $record->createdcomp->get('ruletype') !== null) {
            $comp = $record->createdcomp;
            $comp->set('ruletype', null);
            $comp->set('ruleconfig', null);
            $comp->set('ruleoutcome', competency::OUTCOME_NONE);
            $comp->update();
        }
        foreach ($record->children as $child) {
            $this->set_rules($child);
        }
    }

    /**
     * Recreate the related-competency links (idnumbers in the relatedidnumbers column).
     *
     * @param \stdClass $record The parsed competency record.
     */
    private function set_related(\stdClass $record): void {
        if (!empty($record->createdcomp) && $record->relatedidnumbers !== '') {
            $comp = $record->createdcomp;
            foreach (explode(',', $record->relatedidnumbers) as $raw) {
                $idnumber = str_replace('%2C', ',', $raw);
                if (isset($this->idnumbermap[$idnumber])) {
                    api::add_related_competency((int) $comp->get('id'), (int) $this->idnumbermap[$idnumber]->get('id'));
                }
            }
        }
        foreach ($record->children as $child) {
            $this->set_related($child);
        }
    }

    /**
     * Find a global scale matching these compact scale values, creating one if needed.
     *
     * @param string $scalevalues Compact scale-item string (comma-separated labels).
     * @param string $name Name hint for a newly created scale.
     * @return int Scale id.
     * @throws \moodle_exception When the scale is empty or would need creating by a user who may not.
     */
    private function get_scale_id(string $scalevalues, string $name): int {
        global $USER;

        $this->load_scale_cache();
        if (isset($this->scalecache[$scalevalues])) {
            return (int) $this->scalecache[$scalevalues]->id;
        }
        if ($scalevalues === '') {
            throw new \moodle_exception('central_frameworks_import_emptyscale', 'local_dimensions');
        }
        // A site scale is shown to every user, and core gates creating one on this capability.
        if (!has_capability('moodle/course:managescales', \context_system::instance())) {
            throw new \moodle_exception('central_frameworks_import_scalenotallowed', 'local_dimensions', '', $scalevalues);
        }
        $newscale = new \grade_scale();
        $newscale->name = get_string('central_frameworks_import_scalename', 'local_dimensions', $name);
        $newscale->courseid = 0;
        $newscale->userid = $USER->id;
        $newscale->scale = $scalevalues;
        $newscale->description = '';
        $newscale->insert();
        $this->scalecache[$scalevalues] = $newscale;
        return (int) $newscale->id;
    }

    /**
     * Rewrite the scaleid inside a scaleconfiguration JSON so it points at the resolved scale.
     *
     * @param int $scaleid Resolved scale id.
     * @param string $config The scaleconfiguration JSON from the CSV.
     * @return string
     */
    private function get_scale_configuration(int $scaleid, string $config): string {
        $decoded = json_decode($config);
        if (!is_array($decoded) || empty($decoded) || !is_object($decoded[0])) {
            return $config;
        }
        $decoded[0]->scaleid = $scaleid;
        return helper::scaleconfig_as_core(json_encode($decoded));
    }
}
