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
 * Projects a parsed learning plan CSV against this site without writing anything.
 *
 * The preview promises that nothing has been written yet, so this class makes no write of any
 * kind: no core_competency write call, no DML write, no create or update on a persistent, and no
 * custom-field provisioning (which inserts a category and field rows). Provisioning already runs
 * once per session from the footer hook; a field that still resolves to null here is reported,
 * not created.
 *
 * Validity is asked of core rather than reimplemented: persistent::validate() returns
 * true|lang_string[] and writes nothing.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use core_competency\api;
use core_competency\competency;
use core_competency\competency_framework;
use core_competency\template;
use core_competency\template_competency;
use local_dimensions\constants;
use local_dimensions\customfield\lp_handler;
use local_dimensions\helper;
use local_dimensions\scss_manager;

/**
 * Resolve a parsed template CSV against the target site and project the result.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class template_import_analyser {
    /** @var int The length competency_template.shortname accepts. */
    const int SHORTNAME_MAXLENGTH = 100;

    /**
     * CSV column token => the custom-field shortname that backs it.
     *
     * Used for the provisioning, writability and length checks; the value encoding itself is
     * owned by helper::template_customfields_to_formdata().
     *
     * @var array
     */
    const array CF_FIELDS = [
        'template_idnumber' => constants::CFIELD_TEMPLATE_IDNUMBER,
        'cf_displaymode' => constants::CFIELD_DISPLAYMODE,
        'cf_subline_source' => constants::CFIELD_SUBLINE_SOURCE,
        'cf_showrelated' => constants::CFIELD_SHOWRELATED,
        'cf_showrelatedlink' => constants::CFIELD_SHOWRELATEDLINK,
        'cf_bgcolor' => constants::CFIELD_CUSTOMBGCOLOR,
        'cf_textcolor' => constants::CFIELD_CUSTOMTEXTCOLOR,
        'cf_tag1' => constants::CFIELD_TAG1,
        'cf_tag2' => constants::CFIELD_TAG2,
        'cf_type' => constants::CFIELD_TYPE,
        'cf_enrollmentfilter' => constants::CFIELD_ENROLLMENTFILTER,
        'cf_singlecourseredirect' => constants::CFIELD_SINGLECOURSEREDIRECT,
        'cf_lockedcardmode' => constants::CFIELD_LOCKEDCARDMODE,
        'cf_showlockeddate' => constants::CFIELD_SHOWLOCKEDDATE,
        'cf_customscss' => constants::CFIELD_CUSTOMSCSS,
    ];

    /** @var array The parse() output being analysed. */
    protected $parsed;

    /** @var \context The context the import would write to. */
    protected $target;

    /** @var bool Whether a matched template would be updated rather than skipped. */
    protected $updateexisting;

    /** @var bool Whether the user may manage templates in the target context. */
    protected $canmanage = false;

    /** @var bool Whether the user may write the custom SCSS field. */
    protected $caneditscss = false;

    /** @var array Custom-field shortname => field_controller|null, memoised. */
    protected $fields = [];

    /** @var array Custom-field shortnames the current user may write. */
    protected $editable = [];

    /** @var array Frameworks readable from the target, keyed by id. */
    protected $readableframeworks = [];

    /** @var bool Whether the readable-framework lookup was refused outright. */
    protected $frameworksunreadable = false;

    /** @var array Framework resolution memo, keyed by 'i:<idnumber>' or 's:<shortname>', of resolve_framework() results. */
    protected $frameworkmemo = [];

    /** @var array Competencies prefetched per framework id. */
    protected $competencymemo = [];

    /** @var array File-level notices, keyed by notice key so each is reported once. */
    protected $notices = [];

    /** @var array Missing structures, keyed by their idnumber or shortname. */
    protected $missingstructures = [];

    /** @var array Free-text values collected for the listing notices, keyed by notice key. */
    protected $noticevalues = [];

    /**
     * Build an analyser for one parsed file against one target context.
     *
     * @param array $parsed The template_csv_serializer::parse() output.
     * @param \context $target The context the import would write to.
     * @param bool $updateexisting Whether a matched template is updated rather than skipped.
     */
    public function __construct(array $parsed, \context $target, bool $updateexisting) {
        $this->parsed = $parsed;
        $this->target = $target;
        $this->updateexisting = $updateexisting;
    }

    /**
     * Project the file against the target, writing nothing.
     *
     * @return template_import_plan
     */
    public function analyse(): template_import_plan {
        $this->prepare_target_state();

        $items = [];
        $grouped = $this->group_links();

        $matches = $this->resolve_identities();
        foreach (($this->parsed['templates'] ?? []) as $index => $row) {
            $itemkey = 't' . $index;
            $items[$itemkey] = $this->label_item(
                $this->analyse_template($itemkey, (int) $index, $row, $grouped['bykey'][$index] ?? [], $matches[$index])
            );
        }
        foreach ($grouped['orphans'] as $offset => $link) {
            $itemkey = 'o' . $offset;
            $items[$itemkey] = $this->label_item($this->orphan_item($itemkey, $link));
        }

        $this->collect_static_notices();

        return new template_import_plan(
            $items,
            array_values($this->notices),
            array_values($this->missingstructures),
            $this->target
        );
    }

    /**
     * Resolve everything that is true of the target site rather than of one row.
     *
     * @return void
     */
    protected function prepare_target_state(): void {
        $this->canmanage = has_capability('moodle/competency:templatemanage', $this->target);
        $this->caneditscss = has_capability('local/dimensions:editcustomscss', \context_system::instance());

        foreach (self::CF_FIELDS as $shortname) {
            $this->fields[$shortname] = helper::find_field_by_shortname($shortname, helper::AREA_LP);
        }

        // Templates are created and matched in the target only, so their fields' editing rights
        // resolve there; without the hint they resolve at the site and a category manager gets none.
        $handler = lp_handler::create();
        $handler->set_edit_context_hint($this->target);
        try {
            foreach ($handler->get_editable_fields(0) as $field) {
                $this->editable[(string) $field->get('shortname')] = true;
            }
        } finally {
            $handler->set_edit_context_hint(null);
        }

        /* 'parents' and 'children' are mutually exclusive in api::get_related_contexts(), so the
           union is assembled from two calls: 'children' alone cannot see a system-context
           structure from a category, and 'parents' alone cannot see one in a subcategory.
           resolve_framework() searches only this set, by ID number as by name, so a structure in
           a sibling category is reported as missing. */
        foreach (['parents', 'children'] as $includes) {
            try {
                foreach (api::list_frameworks('shortname', 'ASC', 0, 0, $this->target, $includes, false) as $framework) {
                    $this->readableframeworks[(int) $framework->get('id')] = $framework;
                }
            } catch (\required_capability_exception $e) {
                $this->frameworksunreadable = true;
            }
        }
    }

    /**
     * Attach each link row to the template row that claims it.
     *
     * @return array Two entries: bykey (template index => link rows) and orphans (the rest).
     */
    protected function group_links(): array {
        $byidnumber = [];
        $byshortname = [];
        foreach (($this->parsed['templates'] ?? []) as $index => $row) {
            $idnumber = (string) $row->templateidnumber;
            if ($idnumber !== '' && !isset($byidnumber[$idnumber])) {
                $byidnumber[$idnumber] = $index;
            }
            $shortname = (string) $row->shortname;
            if ($shortname !== '' && !isset($byshortname[$shortname])) {
                $byshortname[$shortname] = $index;
            }
        }

        $bykey = [];
        $orphans = [];
        $unknown = 0;
        foreach (($this->parsed['links'] ?? []) as $link) {
            if (isset($link->unknownrowtype)) {
                $unknown++;
                continue;
            }
            $parentidnumber = (string) $link->parentidnumber;
            $parentshortname = (string) $link->parentshortname;
            if ($parentidnumber !== '' && isset($byidnumber[$parentidnumber])) {
                $bykey[$byidnumber[$parentidnumber]][] = $link;
            } else if ($parentshortname !== '' && isset($byshortname[$parentshortname])) {
                $bykey[$byshortname[$parentshortname]][] = $link;
            } else {
                $orphans[] = $link;
            }
        }
        if ($unknown > 0) {
            $this->add_notice('unknownrowtype', $unknown);
        }

        return ['bykey' => $bykey, 'orphans' => $orphans];
    }

    /**
     * Project one template row and its links.
     *
     * @param string $itemkey The item key (t<n>).
     * @param int $index The row's index in the parsed template list, which the importer reads
     *     back to find the source row without having to parse the item key.
     * @param \stdClass $row The parsed template row.
     * @param array $linkrows The parsed link rows claimed by this template.
     * @param array $match The row's entry of resolve_identities().
     * @return array
     */
    protected function analyse_template(string $itemkey, int $index, \stdClass $row, array $linkrows, array $match): array {
        $shortname = (string) $row->shortname;
        $duedate = $row->duedate === null ? null : template_csv_serializer::parse_duedate((string) $row->duedate);
        $cf = (array) $row->cf;

        $links = $this->resolve_links($itemkey, $linkrows, (int) $match['id']);

        $item = [
            'itemkey' => $itemkey,
            'rowindex' => $index,
            'rownumber' => (int) $row->rownumber,
            'shortname' => $shortname,
            'templateidnumber' => (string) $row->templateidnumber,
            'sourcecontext' => (string) $row->sourcecontext,
            'matchedid' => (int) $match['id'],
            'hascustomfielddata' => $this->has_customfield_data((int) $match['id']),
            'matchconfidence' => (string) $match['confidence'],
            'verdict' => template_import_verdict::VERDICT_CREATE,
            'reason' => template_import_verdict::REASON_NONE,
            'detail' => '',
            'remedies' => [],
            'alsoreasons' => [],
            'diff' => [],
            'links' => $links,
            'linkstotal' => count($links),
            'linksmatched' => 0,
            'linksunresolved' => 0,
            'blast' => $this->empty_blast(),
            'remaps' => $this->build_remaps($cf),
            'selectable' => true,
            'preselected' => true,
        ];
        foreach ($links as $link) {
            if (template_import_verdict::link_is_resolved((string) $link['status'])) {
                $item['linksmatched']++;
            } else if (template_import_verdict::link_is_unresolved((string) $link['status'])) {
                $item['linksunresolved']++;
            }
        }

        // What nothing chosen in the row can settle comes first, and ends it.
        $blocked = $this->first_block($row, $duedate, $cf, (int) $match['id']);
        if ($blocked === null && $match['repeats'] > 0) {
            $blocked = [
                'reason' => template_import_verdict::REASON_DUPLICATEROW,
                'detail' => get_string('central_plans_import_detail_row', 'local_dimensions', $match['repeats']),
            ];
        }
        if ($blocked === null && $item['linksmatched'] === 0 && $item['linksunresolved'] > 0) {
            $blocked = ['reason' => template_import_verdict::REASON_STRUCTUREMISSING, 'detail' => ''];
        }
        if ($blocked !== null) {
            return $this->apply_block($item, template_import_verdict::VERDICT_BLOCKED, $blocked);
        }
        if ($match['conflict'] !== '' && empty($match['remedies'])) {
            return $this->apply_block($item, template_import_verdict::VERDICT_CONFLICT, [
                'reason' => $match['conflict'],
                'detail' => (string) $match['detail'],
            ]);
        }

        if ((int) $match['id'] > 0) {
            // What an update would do, on a row that waits for a decision too: it is made, and fingerprinted, on this.
            $item['diff'] = $this->build_diff((int) $match['id'], $row, $duedate, $cf);
            $item['blast'] = $this->build_blast((int) $match['id'], $links);
            if ($item['blast']['cohorts'] > 0) {
                $this->add_notice('syncqueued');
            }
            $changes = !empty($item['diff']) || $item['blast']['linksadded'] > 0 || $item['blast']['reordered'];
            if (!$changes) {
                $item['verdict'] = template_import_verdict::VERDICT_INSYNC;
                $item['preselected'] = false;
            } else if ($this->updateexisting) {
                $item['verdict'] = template_import_verdict::VERDICT_UPDATE;
            } else {
                $item['verdict'] = template_import_verdict::VERDICT_SKIP;
                $item['reason'] = template_import_verdict::REASON_UPDATEEXISTINGOFF;
                $item['preselected'] = false;
            }
        } else {
            $item['blast']['linksadded'] = $item['linksmatched'];
        }

        $item = $this->apply_decisions($item, $this->decisions($item, $shortname, $match, $duedate));
        $item['fingerprint'] = $this->fingerprint($item);
        return $item;
    }

    /**
     * Everything the row waits for before it can be written, each with the choices that settle it.
     *
     * All of them are listed, never the first alone: a row applied on one decision would meet the next as a failure.
     *
     * @param array $item The item so far.
     * @param string $shortname The name in the file.
     * @param array $match The identity resolution.
     * @param int|null $duedate The parsed due date, or null when the column is absent.
     * @return array Group name => an array of verdict, reason (empty for a choice that blocks nothing), detail, remedies.
     */
    protected function decisions(array $item, string $shortname, array $match, ?int $duedate): array {
        $decisions = [];
        if (\core_text::strlen($shortname) > self::SHORTNAME_MAXLENGTH) {
            $decisions['name'] = [
                'verdict' => template_import_verdict::VERDICT_BLOCKED,
                'reason' => template_import_verdict::REASON_SHORTNAMETOOLONG,
                'detail' => '',
                'remedies' => [$this->remedy(template_import_verdict::REMEDY_TRUNCATE, true)],
            ];
        }
        if ($match['conflict'] !== '') {
            $decisions['identity'] = [
                'verdict' => template_import_verdict::VERDICT_CONFLICT,
                'reason' => $match['conflict'],
                'detail' => (string) $match['detail'],
                'remedies' => $match['remedies'],
            ];
        }
        if ($item['linksunresolved'] > 0) {
            $decisions['links'] = [
                'verdict' => '',
                'reason' => template_import_verdict::REASON_NONE,
                'detail' => '',
                'remedies' => [$this->remedy(template_import_verdict::REMEDY_PARTIAL, true)],
            ];
        }
        $past = $this->duedate_decision($match, $duedate);
        if ($past !== null) {
            $decisions['duedate'] = $past;
        }
        return $decisions;
    }

    /**
     * Put the decisions a row waits for on it: the first reason gives its verdict, the others are said beside it.
     *
     * @param array $item The item so far.
     * @param array $decisions The decisions() result.
     * @return array
     */
    protected function apply_decisions(array $item, array $decisions): array {
        $waits = false;
        foreach ($decisions as $group => $decision) {
            foreach ($decision['remedies'] as $remedy) {
                $item['remedies'][] = $remedy + ['group' => $group];
            }
            if ($decision['reason'] === template_import_verdict::REASON_NONE) {
                continue;
            }
            if ($waits) {
                $item['alsoreasons'][] = ['reason' => $decision['reason'], 'detail' => $decision['detail']];
                continue;
            }
            $waits = true;
            $item['verdict'] = $decision['verdict'];
            $item['reason'] = $decision['reason'];
            $item['detail'] = $decision['detail'];
            $item['preselected'] = false;
        }
        return $item;
    }

    /**
     * The name a row is stored and looked up under: a longer one is only ever written shortened (REMEDY_TRUNCATE).
     *
     * @param \stdClass $row The parsed template row.
     * @return string
     */
    protected function stored_name(\stdClass $row): string {
        return \core_text::substr((string) $row->shortname, 0, self::SHORTNAME_MAXLENGTH);
    }

    /**
     * Resolve which template each row is about, and which rows name the template of an earlier one.
     *
     * Two rows name one template when they carry one ID number, when both match one template of the site, or when both
     * would create one name and either has no ID number to tell the two apart at the next import. Only the first is
     * written: the second would create it again, or undo the first.
     *
     * A row that could take over a template (its name is taken) is not offered one another row updates.
     *
     * @return array Row index => the resolve_identity() result plus repeats, the row number it repeats or 0.
     */
    protected function resolve_identities(): array {
        global $DB;

        $rows = $this->parsed['templates'] ?? [];
        $matches = array_map(fn(\stdClass $row): array => $this->resolve_identity($row) + ['repeats' => 0], $rows);

        $updatedby = [];
        $byidnumber = [];
        $bynewname = [];
        foreach ($rows as $index => $row) {
            $number = (int) $row->rownumber;
            $idnumber = (string) $row->templateidnumber;
            // As the lookup by name compares: MariaDB and MySQL find "plan" for "Plan", PostgreSQL does not.
            $name = $this->stored_name($row);
            $name = $DB->get_dbfamily() === 'mysql' ? \core_text::strtolower($name) : $name;
            $id = (int) $matches[$index]['id'];
            $repeats = $idnumber === '' ? 0 : ($byidnumber[$idnumber] ?? 0);
            if ($id > 0 && $matches[$index]['conflict'] === '') {
                $repeats = $repeats ?: ($updatedby[$id] ?? 0);
                $updatedby[$id] ??= $number;
            } else if ($id === 0 && $name !== '') {
                $named = $bynewname[$name] ?? null;
                if ($named !== null && ($idnumber === '' || $named['withoutidnumber'])) {
                    $repeats = $repeats ?: $named['number'];
                }
                $bynewname[$name] = [
                    'number' => $named['number'] ?? $number,
                    'withoutidnumber' => $idnumber === '' || !empty($named['withoutidnumber']),
                ];
            }
            if ($idnumber !== '') {
                $byidnumber[$idnumber] ??= $number;
            }
            $matches[$index]['repeats'] = $repeats;
        }

        foreach ($matches as $index => $match) {
            $id = (int) $match['id'];
            if ($id === 0 || $match['conflict'] === '' || $match['repeats'] > 0) {
                continue;
            }
            if (isset($updatedby[$id])) {
                $matches[$index]['id'] = 0;
                $matches[$index]['detail'] = get_string('central_plans_import_detail_row', 'local_dimensions', $updatedby[$id]);
                $matches[$index]['remedies'] = [$this->remedy(template_import_verdict::REMEDY_CREATEHERE, true)];
                continue;
            }
            $updatedby[$id] = (int) $rows[$index]->rownumber;
        }
        return $matches;
    }

    /**
     * The first defect of the row itself no choice can settle, or null when it has none.
     *
     * @param \stdClass $row The parsed template row.
     * @param int|null $duedate The parsed due date: null when absent or unparseable.
     * @param array $cf The row's custom-field cells.
     * @param int $matchedid The matched template id, or 0.
     * @return array|null An array of reason and detail, or null.
     */
    protected function first_block(\stdClass $row, ?int $duedate, array $cf, int $matchedid): ?array {
        $shortname = $this->stored_name($row);
        if ($shortname === '') {
            return ['reason' => template_import_verdict::REASON_SHORTNAMEMISSING, 'detail' => ''];
        }
        if ($row->duedate !== null && (string) $row->duedate !== '' && $duedate === null) {
            return ['reason' => template_import_verdict::REASON_DUEDATEUNPARSEABLE, 'detail' => ''];
        }
        if ($this->parse_format($row) === template_csv_serializer::FORMAT_INVALID) {
            return ['reason' => template_import_verdict::REASON_INVALIDFORMAT, 'detail' => ''];
        }
        if (!$this->canmanage) {
            return ['reason' => template_import_verdict::REASON_NOCAPABILITY, 'detail' => ''];
        }

        $unprovisioned = [];
        $unwritable = [];
        $toolong = [];
        foreach ($cf as $token => $value) {
            if ((string) $value === '' || !isset(self::CF_FIELDS[$token])) {
                continue;
            }
            $shortnameoffield = self::CF_FIELDS[$token];
            $field = $this->fields[$shortnameoffield] ?? null;
            if (!$field) {
                // The SCSS column against a site with the feature off is a notice, not a block:
                // the column is simply dropped, exactly as the export gates it.
                if ($token === 'cf_customscss') {
                    $this->add_notice('scssunavailable');
                    continue;
                }
                $unprovisioned[] = $token;
                continue;
            }
            if (!isset($this->editable[$shortnameoffield])) {
                if ($token === 'cf_customscss') {
                    $this->add_notice('scssdropped');
                    continue;
                }
                $unwritable[] = $token;
                continue;
            }
            $maxlength = (int) $field->get_configdata_property('maxlength');
            if ($maxlength > 0 && \core_text::strlen((string) $value) > $maxlength) {
                $toolong[] = $token;
            }
        }
        if (!empty($unprovisioned)) {
            return [
                'reason' => template_import_verdict::REASON_FIELDNOTPROVISIONED,
                'detail' => implode(', ', $unprovisioned),
            ];
        }
        if (!empty($unwritable)) {
            return [
                'reason' => template_import_verdict::REASON_FIELDNOTWRITABLE,
                'detail' => implode(', ', $unwritable),
            ];
        }
        if (!empty($toolong)) {
            return [
                'reason' => template_import_verdict::REASON_CFVALUETOOLONG,
                'detail' => implode(', ', $toolong),
            ];
        }

        $this->inspect_values($shortname, $row, $cf);

        $errors = $this->validate_with_core($row, $shortname, $matchedid);
        if ($errors !== '') {
            return [
                'reason' => template_import_verdict::REASON_VALIDATIONFAILED,
                'detail' => $errors,
            ];
        }
        return null;
    }

    /**
     * Ask core whether the projected record is valid, without writing it.
     *
     * persistent::validate() writes nothing. The update path builds the persistent from the
     * stored row first and then applies the new values, because template::before_validate()
     * re-reads its own snapshot from the database and validate_duedate() short-circuits when
     * the new due date equals the stored one.
     *
     * The due date is deliberately left out of this call: a past due date has its own verdict
     * and its own remedies, and would otherwise be reported here as an opaque failure.
     *
     * @param \stdClass $row The parsed template row.
     * @param string $shortname The parsed short name.
     * @param int $matchedid The matched template id, or 0 for a create.
     * @return string The joined error messages, or an empty string when the record is valid.
     */
    protected function validate_with_core(\stdClass $row, string $shortname, int $matchedid): string {
        $values = ['shortname' => $shortname];
        if ($row->description !== null) {
            $values['description'] = (string) $row->description;
        }
        $format = $this->parse_format($row);
        if ($format !== null) {
            $values['descriptionformat'] = $format;
        }
        $visible = $this->parse_visible($row);
        if ($visible !== null) {
            $values['visible'] = $visible;
        }

        try {
            if ($matchedid > 0) {
                $persistent = new template($matchedid);
                $persistent->from_record((object) $values);
            } else {
                $values['contextid'] = (int) $this->target->id;
                $persistent = new template(0, (object) $values);
            }
            $errors = $persistent->get_errors();
        } catch (\Throwable $e) {
            return $e->getMessage();
        }
        unset($errors['duedate']);
        if (empty($errors)) {
            return '';
        }
        return implode(' ', array_map('strval', $errors));
    }

    /**
     * Resolve which template on this site the row is about.
     *
     * @param \stdClass $row The parsed template row.
     * @return array id, confidence, conflict (a REASON_* constant or ''), detail and remedies.
     */
    protected function resolve_identity(\stdClass $row): array {
        $none = [
            'id' => 0,
            'confidence' => template_import_verdict::CONFIDENCE_NONE,
            'conflict' => '',
            'detail' => '',
            'remedies' => [],
        ];
        $idnumber = (string) $row->templateidnumber;

        /* Tier 1 is skipped for an empty ID number rather than run with '': the lookup would
           match any template whose stored ID number is empty and report it as an exact match. */
        if ($idnumber !== '') {
            $here = $this->templates_by_idnumber($idnumber, true);
            if (count($here) === 1) {
                return array_merge($none, [
                    // Keyed by template id, valued by context id: the key is the match.
                    'id' => (int) array_key_first($here),
                    'confidence' => template_import_verdict::CONFIDENCE_EXACT,
                ]);
            }
            if (count($here) > 1) {
                return array_merge($none, ['conflict' => template_import_verdict::REASON_AMBIGUOUS]);
            }
            $elsewhere = $this->templates_by_idnumber($idnumber, false);
            if (!empty($elsewhere)) {
                return array_merge($none, [
                    'conflict' => template_import_verdict::REASON_CONTEXTMISMATCH,
                    'detail' => $this->describe_contexts(array_keys($elsewhere)),
                    'remedies' => [$this->remedy(template_import_verdict::REMEDY_CREATEHERE, true)],
                ]);
            }
        }

        $shortname = $this->stored_name($row);
        if ($shortname === '') {
            return $none;
        }
        /* get_records(), not get_record(): with the default IGNORE_MISSING, get_record() returns
           the first of several rows with only a debugging() notice, hiding the ambiguity. */
        $byname = template::get_records(['shortname' => $shortname, 'contextid' => (int) $this->target->id]);
        if (count($byname) > 1) {
            return array_merge($none, ['conflict' => template_import_verdict::REASON_AMBIGUOUS]);
        }
        if (count($byname) === 1) {
            $found = reset($byname);
            if ($idnumber === '') {
                return array_merge($none, [
                    'id' => (int) $found->get('id'),
                    'confidence' => template_import_verdict::CONFIDENCE_TEMPLATESHORTNAME,
                ]);
            }
            /* The file carries an ID number that matched nothing here, yet a template already
               uses the name. Core permits the duplicate (only the hub's own form forbids it),
               so both ways out are offered rather than calling the row unimportable. */
            return array_merge($none, [
                'id' => (int) $found->get('id'),
                'confidence' => template_import_verdict::CONFIDENCE_TEMPLATESHORTNAME,
                'conflict' => template_import_verdict::REASON_SHORTNAMETAKEN,
                'remedies' => [
                    $this->remedy(template_import_verdict::REMEDY_ADOPT, true),
                    $this->remedy(template_import_verdict::REMEDY_CREATEHERE, false),
                ],
            ]);
        }
        return $none;
    }

    /**
     * Template ids carrying an lp-area template ID number, inside or outside the target context.
     *
     * The category join is mandatory: the both-areas custom fields reuse the same shortname in
     * the lp and competency areas, so a bare shortname filter would cross them. d.component,
     * d.area and d.itemid are not used: customfield_data only has them from Moodle 5.1.
     *
     * @param string $idnumber The template ID number to look for.
     * @param bool $inside True for templates in the target context, false for those outside it.
     * @return array Template id => context id.
     */
    protected function templates_by_idnumber(string $idnumber, bool $inside): array {
        global $DB;

        $comparison = $DB->sql_equal('d.charvalue', ':idnumber', true, true);
        $operator = $inside ? '=' : '<>';
        $sql = "SELECT t.id, t.contextid
                  FROM {customfield_data} d
                  JOIN {customfield_field} f ON f.id = d.fieldid
                  JOIN {customfield_category} c ON c.id = f.categoryid
                  JOIN {competency_template} t ON t.id = d.instanceid
                 WHERE c.component = :component
                   AND c.area = :area
                   AND f.shortname = :shortname
                   AND $comparison
                   AND t.contextid $operator :contextid";
        $params = [
            'component' => 'local_dimensions',
            'area' => helper::AREA_LP,
            'shortname' => constants::CFIELD_TEMPLATE_IDNUMBER,
            'idnumber' => $idnumber,
            'contextid' => (int) $this->target->id,
        ];

        $result = [];
        foreach ($DB->get_records_sql($sql, $params) as $record) {
            $result[(int) $record->id] = (int) $record->contextid;
        }
        return $result;
    }

    /**
     * Whether a template already carries any of this plugin's lp-area custom-field values.
     *
     * The importer passes this to the handler as its "is new instance" flag, so the audit event
     * says which it was. Same category join as the identity lookup, for the same reason.
     *
     * @param int $templateid The template id, or 0 for a row that matches nothing.
     * @return bool
     */
    protected function has_customfield_data(int $templateid): bool {
        global $DB;

        if ($templateid <= 0) {
            return false;
        }
        $sql = "SELECT COUNT(d.id)
                  FROM {customfield_data} d
                  JOIN {customfield_field} f ON f.id = d.fieldid
                  JOIN {customfield_category} c ON c.id = f.categoryid
                 WHERE c.component = :component
                   AND c.area = :area
                   AND d.instanceid = :instanceid";
        return $DB->count_records_sql($sql, [
            'component' => 'local_dimensions',
            'area' => helper::AREA_LP,
            'instanceid' => $templateid,
        ]) > 0;
    }

    /**
     * Name the contexts a set of templates lives in, for the conflict detail line.
     *
     * @param array $templateids Template ids.
     * @return string
     */
    protected function describe_contexts(array $templateids): string {
        $names = [];
        foreach ($templateids as $templateid) {
            $found = template::get_record(['id' => (int) $templateid]);
            if (!$found) {
                continue;
            }
            // A context the viewer cannot read, a category withheld from them, or one that was deleted under it, is not named.
            $context = \context::instance_by_id((int) $found->get('contextid'), IGNORE_MISSING);
            $names[] = $context && template::can_read_context($context) && unlisted_categories::filter_by_context([$found]) !== []
                ? $context->get_context_name(false)
                : get_string('central_plans_import_hiddencontext', 'local_dimensions');
        }
        $names = array_unique($names);
        return empty($names) ? '' : get_string(
            'central_plans_import_detail_othercontext',
            'local_dimensions',
            implode(', ', $names)
        );
    }

    /**
     * Resolve every competency link of one template row.
     *
     * @param string $itemkey The parent item key.
     * @param array $linkrows The parsed link rows.
     * @param int $matchedid The matched template id, or 0.
     * @return array Link items keyed by their own item key.
     */
    protected function resolve_links(string $itemkey, array $linkrows, int $matchedid): array {
        $existing = [];
        if ($matchedid > 0) {
            foreach (template_competency::list_competencies($matchedid) as $competency) {
                $existing[(int) $competency->get('id')] = true;
            }
        }

        $links = [];
        foreach (array_values($linkrows) as $offset => $row) {
            $linkkey = $itemkey . 'l' . $offset;
            $links[$linkkey] = $this->resolve_link($linkkey, $row, $existing);
        }
        return $links;
    }

    /**
     * Resolve one competency link row.
     *
     * @param string $linkkey The link item key.
     * @param \stdClass $row The parsed link row.
     * @param array $existing Competency ids already on the matched template, as an isset() map.
     * @return array
     */
    protected function resolve_link(string $linkkey, \stdClass $row, array $existing): array {
        $link = [
            'itemkey' => $linkkey,
            'rownumber' => (int) $row->rownumber,
            'frameworkidnumber' => (string) $row->frameworkidnumber,
            'frameworkshortname' => (string) $row->frameworkshortname,
            'competencyidnumber' => (string) $row->competencyidnumber,
            'competencyshortname' => (string) $row->competencyshortname,
            'sortorder' => (int) $row->sortorder,
            'competencyid' => 0,
            'status' => template_import_verdict::LINK_EMPTYREFERENCE,
            'confidence' => template_import_verdict::CONFIDENCE_NONE,
            'detail' => '',
            'selectable' => false,
            'preselected' => false,
        ];

        if ($link['competencyidnumber'] === '' && $link['competencyshortname'] === '') {
            return $this->label_link($link);
        }

        ['framework' => $framework, 'byname' => $frameworkbyname] = $this->resolve_framework(
            $link['frameworkidnumber'],
            $link['frameworkshortname']
        );
        if (!$framework) {
            $link['status'] = template_import_verdict::LINK_MISSINGFRAMEWORK;
            $this->record_missing_structure($link['frameworkidnumber'], $link['frameworkshortname']);
            return $this->label_link($link);
        }
        if (!$framework->get('visible')) {
            // Pre-checked because core's add-competency-to-template call raises a coding_exception
            // for a competency whose structure is hidden.
            $link['status'] = template_import_verdict::LINK_HIDDENFRAMEWORK;
            return $this->label_link($link);
        }

        $frameworkid = (int) $framework->get('id');
        $pool = $this->competencies_of($frameworkid);
        $matches = [];
        $confidence = template_import_verdict::CONFIDENCE_NONE;
        if ($link['competencyidnumber'] !== '') {
            $matches = $pool['idnumber'][$link['competencyidnumber']] ?? [];
            $confidence = template_import_verdict::CONFIDENCE_EXACT;
        }
        if (empty($matches) && $link['competencyshortname'] !== '') {
            $matches = $pool['shortname'][$link['competencyshortname']] ?? [];
            $confidence = template_import_verdict::CONFIDENCE_COMPETENCYSHORTNAME;
        }
        /* A competency ID number is unique only within its structure, so an ID number match inside a
           structure found by name is no stronger than that name. A name match keeps its own label. */
        if ($frameworkbyname && $confidence === template_import_verdict::CONFIDENCE_EXACT) {
            $confidence = template_import_verdict::CONFIDENCE_FRAMEWORKSHORTNAME;
        }

        if (count($matches) > 1) {
            $link['status'] = template_import_verdict::LINK_AMBIGUOUS;
            $link['detail'] = (string) count($matches);
            return $this->label_link($link);
        }
        if (empty($matches)) {
            $link['status'] = template_import_verdict::LINK_MISSINGCOMPETENCY;
            $link['detail'] = $this->hint_other_frameworks($link['competencyidnumber'], $frameworkid);
            return $this->label_link($link);
        }

        $link['competencyid'] = (int) reset($matches);
        $link['confidence'] = $confidence;
        if (isset($existing[$link['competencyid']])) {
            $link['status'] = template_import_verdict::LINK_ALREADYLINKED;
            return $this->label_link($link);
        }
        $link['status'] = $confidence === template_import_verdict::CONFIDENCE_EXACT
            ? template_import_verdict::LINK_MATCHED
            : template_import_verdict::LINK_MATCHEDFALLBACK;
        $link['selectable'] = true;
        $link['preselected'] = true;
        return $this->label_link($link);
    }

    /**
     * Add the rendered labels a link row carries into the preview.
     *
     * @param array $link The link item.
     * @return array
     */
    protected function label_link(array $link): array {
        $link['statuslabel'] = template_import_verdict::link_status_label((string) $link['status']);
        $link['statusbadge'] = template_import_verdict::link_status_badge((string) $link['status']);
        $link['confidencelabel'] = template_import_verdict::confidence_label((string) $link['confidence']);
        return $link;
    }

    /**
     * Resolve a structure by ID number, then by name, among those readable from the target.
     *
     * The ID number lookup is limited to that set too, the one prepare_target_state() builds, because
     * core's add-competency-to-template call does not check where a structure lives: unlimited, it
     * would link a structure in a sibling category.
     *
     * There is deliberately no cross-framework fallback: the same ID number in another structure
     * is a different competency, so such a match would silently link the wrong one.
     *
     * @param string $idnumber The structure ID number from the row.
     * @param string $shortname The structure name from the row.
     * @return array{framework: ?competency_framework, byname: bool} The structure, or null, and
     *               whether it was found by name rather than by ID number.
     */
    protected function resolve_framework(string $idnumber, string $shortname): array {
        $memokey = $idnumber !== '' ? 'i:' . $idnumber : 's:' . $shortname;
        if (array_key_exists($memokey, $this->frameworkmemo)) {
            return $this->frameworkmemo[$memokey];
        }

        $resolved = null;
        $byname = false;
        if ($idnumber !== '') {
            $found = competency_framework::get_records(['idnumber' => $idnumber]);
            if (count($found) === 1) {
                $frameworkid = (int) reset($found)->get('id');
                if (isset($this->readableframeworks[$frameworkid])) {
                    $resolved = $this->readableframeworks[$frameworkid];
                } else {
                    // Unreadable, or in a context the target does not reach, such as a sibling category.
                    $this->add_notice('frameworkunreadable');
                }
            }
        }
        if (!$resolved && $shortname !== '') {
            $named = [];
            foreach ($this->readableframeworks as $framework) {
                if ((string) $framework->get('shortname') === $shortname) {
                    $named[] = $framework;
                }
            }
            if (count($named) === 1) {
                $resolved = $named[0];
                $byname = true;
            }
        }
        if (!$resolved && $this->frameworksunreadable) {
            $this->add_notice('frameworkunreadable');
        }

        $this->frameworkmemo[$memokey] = ['framework' => $resolved, 'byname' => $byname];
        return $this->frameworkmemo[$memokey];
    }

    /**
     * The competencies of one structure, indexed by ID number and by name.
     *
     * Prefetched per structure rather than queried per link.
     *
     * @param int $frameworkid The structure id.
     * @return array Two maps: idnumber and shortname, each key holding a list of competency ids.
     */
    protected function competencies_of(int $frameworkid): array {
        if (isset($this->competencymemo[$frameworkid])) {
            return $this->competencymemo[$frameworkid];
        }
        $pool = ['idnumber' => [], 'shortname' => []];
        foreach (competency::get_records(['competencyframeworkid' => $frameworkid]) as $competency) {
            $competencyid = (int) $competency->get('id');
            $idnumber = (string) $competency->get('idnumber');
            if ($idnumber !== '') {
                $pool['idnumber'][$idnumber][] = $competencyid;
            }
            $shortname = (string) $competency->get('shortname');
            if ($shortname !== '') {
                $pool['shortname'][$shortname][] = $competencyid;
            }
        }
        $this->competencymemo[$frameworkid] = $pool;
        return $pool;
    }

    /**
     * Report, never act on, other structures where a missing competency's ID number now exists.
     *
     * @param string $idnumber The competency ID number that did not resolve.
     * @param int $frameworkid The structure that was searched.
     * @return string The hint, or an empty string.
     */
    protected function hint_other_frameworks(string $idnumber, int $frameworkid): string {
        if ($idnumber === '') {
            return '';
        }
        $names = [];
        foreach (competency::get_records(['idnumber' => $idnumber]) as $competency) {
            $otherid = (int) $competency->get('competencyframeworkid');
            if ($otherid === $frameworkid) {
                continue;
            }
            $framework = competency_framework::get_record(['id' => $otherid]);
            if ($framework) {
                // One the viewer cannot read, or whose category is withheld from them or was deleted under it, is not named.
                $context = \context::instance_by_id((int) $framework->get('contextid'), IGNORE_MISSING);
                $named = $context && competency_framework::can_read_context($context)
                    && unlisted_categories::filter_by_context([$framework]) !== [];
                $names[$named
                    ? (string) $framework->get('shortname')
                    : get_string('central_plans_import_hiddenframework', 'local_dimensions')] = true;
            }
        }
        if (empty($names)) {
            return '';
        }
        return get_string(
            'central_plans_import_detail_otherframework',
            'local_dimensions',
            implode(', ', array_keys($names))
        );
    }

    /**
     * Remember a structure the file needs and this site does not have.
     *
     * @param string $idnumber The structure ID number from the row.
     * @param string $shortname The structure name from the row.
     * @return void
     */
    protected function record_missing_structure(string $idnumber, string $shortname): void {
        $key = $idnumber !== '' ? 'i:' . $idnumber : 's:' . $shortname;
        if ($key === 's:') {
            return;
        }
        $this->missingstructures[$key] = ['idnumber' => $idnumber, 'shortname' => $shortname];
    }

    /**
     * What would change on a matched template, in the file's own column vocabulary.
     *
     * Three normalisations keep the diff honest: description is compared through
     * PARAM_CLEANHTML on both sides, because persistent::validate() rewrites it silently and a
     * naive export-import-diff would report a change nobody made; custom-field selects are
     * compared as resolved indexes rather than labels, so a label with no option on this site
     * compares equal to "none" instead of showing a change that will not happen; and the due
     * date is compared as the UTC-reconstructed integer.
     *
     * @param int $templateid The matched template id.
     * @param \stdClass $row The parsed template row.
     * @param int|null $duedate The parsed due date, or null when the column is absent.
     * @param array $cf The row's custom-field cells.
     * @return array Each entry has field, from and to.
     */
    protected function build_diff(int $templateid, \stdClass $row, ?int $duedate, array $cf): array {
        $stored = template::get_record(['id' => $templateid]);
        if (!$stored) {
            return [];
        }

        $diff = [];
        $shortname = $this->stored_name($row);
        if ($shortname !== (string) $stored->get('shortname')) {
            $diff[] = ['field' => 'shortname', 'from' => (string) $stored->get('shortname'), 'to' => $shortname];
        }
        if ($row->description !== null) {
            $to = \clean_param((string) $row->description, PARAM_CLEANHTML);
            $from = \clean_param((string) $stored->get('description'), PARAM_CLEANHTML);
            if ($to !== $from) {
                $diff[] = ['field' => 'description', 'from' => $from, 'to' => $to];
            }
        }
        $format = $this->parse_format($row);
        if ($format !== null && $format !== (int) $stored->get('descriptionformat')) {
            $diff[] = [
                'field' => 'descriptionformat',
                'from' => (string) (int) $stored->get('descriptionformat'),
                'to' => (string) $format,
            ];
        }
        $visible = $this->parse_visible($row);
        if ($visible !== null && $visible !== (bool) $stored->get('visible')) {
            $diff[] = [
                'field' => 'visible',
                'from' => $stored->get('visible') ? '1' : '0',
                'to' => $visible ? '1' : '0',
            ];
        }
        if ($duedate !== null && $duedate !== (int) $stored->get('duedate')) {
            $diff[] = [
                'field' => 'duedate',
                'from' => $this->describe_duedate((int) $stored->get('duedate')),
                'to' => $this->describe_duedate($duedate),
            ];
        }

        /* Both sides go through the same encoder, so both are in the stored representation:
           an index for every select, a string for every text field. */
        $storedtokens = helper::export_template_customfields($templateid);
        $storeddata = helper::template_customfields_to_formdata($storedtokens);
        $filedata = helper::template_customfields_to_formdata($cf);
        foreach ($cf as $token => $value) {
            if (!isset(self::CF_FIELDS[$token])) {
                continue;
            }
            $key = 'customfield_' . self::CF_FIELDS[$token];
            $editorkey = $key . '_editor';
            $formkey = array_key_exists($editorkey, $filedata) ? $editorkey : $key;
            if (!array_key_exists($formkey, $filedata)) {
                continue;
            }
            $to = $this->flatten_formvalue($filedata[$formkey]);
            $from = $this->flatten_formvalue($storeddata[$formkey] ?? '');
            if ($to !== $from) {
                $diff[] = [
                    'field' => $token,
                    'from' => (string) ($storedtokens[$token] ?? ''),
                    'to' => (string) $value,
                ];
            }
        }
        return $diff;
    }

    /**
     * The per-value remap controls for option labels this site does not have.
     *
     * The admin-editable tag and type option lists are seeded once, never re-synced, and are
     * separate per area, so their labels are site-local. Without a control, an unknown label
     * would be saved as index 0 (cleared), a silent change; offering the target's own options
     * plus an explicit "clear" makes the outcome the operator's choice.
     *
     * @param array $cf The row's custom-field cells.
     * @return array Each an array of token, value and options.
     */
    protected function build_remaps(array $cf): array {
        $remaps = [];
        foreach (['cf_tag1', 'cf_tag2', 'cf_type'] as $token) {
            $value = (string) ($cf[$token] ?? '');
            $field = $this->fields[self::CF_FIELDS[$token]] ?? null;
            if ($value === '' || !$field) {
                continue;
            }
            $options = helper::select_raw_options($field);
            if (in_array($value, $options, true)) {
                continue;
            }
            $choices = [[
                'value' => '',
                'label' => get_string('central_plans_import_remap_clear', 'local_dimensions'),
            ]];
            foreach ($options as $option) {
                $choices[] = ['value' => $option, 'label' => $option];
            }
            $remaps[] = ['token' => $token, 'value' => $value, 'options' => $choices];
        }
        return $remaps;
    }

    /**
     * Reduce one custom-field form value to a comparable scalar.
     *
     * @param mixed $value An index, a string, or an editor array.
     * @return string
     */
    protected function flatten_formvalue($value): string {
        if (is_array($value)) {
            return (string) ($value['text'] ?? '');
        }
        return (string) $value;
    }

    /**
     * What applying an update would do to the learner plans already built from the template.
     *
     * Plans that are not complete read the template live
     * ({@see helper::count_open_plans_by_template()}), while complete plans are frozen, so the two
     * are counted separately: only the open ones are renamed by a template update and gain the
     * new competencies.
     *
     * @param int $templateid The matched template id.
     * @param array $links The resolved link items.
     * @return array
     */
    protected function build_blast(int $templateid, array $links): array {
        $blast = $this->empty_blast();
        $open = helper::count_open_plans_by_template([$templateid])[$templateid] ?? 0;
        $all = helper::count_plans_by_template([$templateid])[$templateid] ?? 0;
        $blast['openplans'] = (int) $open;
        $blast['frozenplans'] = max(0, (int) $all - (int) $open);
        $blast['cohorts'] = (int) (helper::count_cohorts_by_template([$templateid])[$templateid] ?? 0);

        $fileids = [];
        foreach ($links as $link) {
            if ((int) $link['competencyid'] > 0 && template_import_verdict::link_is_resolved((string) $link['status'])) {
                $fileids[] = (int) $link['competencyid'];
            }
            if (
                $link['status'] === template_import_verdict::LINK_MATCHED
                || $link['status'] === template_import_verdict::LINK_MATCHEDFALLBACK
            ) {
                $blast['linksadded']++;
            }
        }

        $current = [];
        foreach (template_competency::list_competencies($templateid) as $competency) {
            $current[] = (int) $competency->get('id');
        }
        $kept = array_values(array_diff($current, $fileids));
        $blast['linkskept'] = count($kept);
        // Nothing is ever removed, so the apply renumbers the whole final set: the file's links
        // first, then the kept extras. Any difference from the current order is a reorder.
        $blast['reordered'] = array_merge($fileids, $kept) !== $current;
        return $blast;
    }

    /**
     * The zeroed blast-radius structure.
     *
     * @return array
     */
    protected function empty_blast(): array {
        return [
            'openplans' => 0,
            'frozenplans' => 0,
            'cohorts' => 0,
            'linksadded' => 0,
            'linkskept' => 0,
            'reordered' => false,
        ];
    }

    /**
     * Turn an item into one nothing can apply, keeping everything already resolved on it.
     *
     * @param array $item The item so far.
     * @param string $verdict The verdict.
     * @param array $block The reason and detail.
     * @return array
     */
    protected function apply_block(array $item, string $verdict, array $block): array {
        $item['verdict'] = $verdict;
        $item['reason'] = $block['reason'];
        $item['detail'] = (string) $block['detail'];
        $item['selectable'] = false;
        $item['preselected'] = false;
        $item['fingerprint'] = $this->fingerprint($item);
        return $item;
    }

    /**
     * The decision a past due date asks for, or null when core accepts the date.
     *
     * keepduedate is offered only against a matched template, where it means "do not send a due
     * date at all": what stays stored is then byte-identical to what is there now, which is the
     * case template::validate_duedate() short-circuits as always valid. An unchanged date asks for
     * nothing, unless the row may create a template, which has no stored date to be equal to.
     *
     * @param array $match The identity resolution.
     * @param int|null $duedate The parsed due date, or null when the column is absent.
     * @return array|null See decisions().
     */
    protected function duedate_decision(array $match, ?int $duedate): ?array {
        if ($duedate === null || $duedate <= 0 || $duedate > time() - 600) {
            return null;
        }
        $stored = (int) $match['id'] > 0 ? template::get_record(['id' => (int) $match['id']]) : false;
        $unchanged = $stored && (int) $stored->get('duedate') === $duedate;
        if ($unchanged && $match['conflict'] === '') {
            return null;
        }
        $remedies = [
            $this->remedy(template_import_verdict::REMEDY_CLEARDUEDATE, !$unchanged),
            $this->remedy(template_import_verdict::REMEDY_SHIFTDUEDATE, false),
        ];
        if ($stored) {
            $remedies[] = $this->remedy(template_import_verdict::REMEDY_KEEPDUEDATE, $unchanged);
        }
        return [
            'verdict' => template_import_verdict::VERDICT_BLOCKED,
            'reason' => template_import_verdict::REASON_DUEDATEPAST,
            'detail' => $this->describe_duedate($duedate),
            'remedies' => $remedies,
        ];
    }

    /**
     * An item for a competency row whose parent key names no template row in the file.
     *
     * @param string $itemkey The item key.
     * @param \stdClass $row The parsed link row.
     * @return array
     */
    protected function orphan_item(string $itemkey, \stdClass $row): array {
        $item = [
            'itemkey' => $itemkey,
            'rowindex' => -1,
            'rownumber' => (int) $row->rownumber,
            'shortname' => (string) $row->parentshortname,
            'templateidnumber' => (string) $row->parentidnumber,
            'sourcecontext' => '',
            'matchedid' => 0,
            'hascustomfielddata' => false,
            'matchconfidence' => template_import_verdict::CONFIDENCE_NONE,
            'verdict' => template_import_verdict::VERDICT_ORPHANLINK,
            'reason' => template_import_verdict::REASON_NOPARENT,
            'detail' => (string) $row->competencyidnumber,
            'remedies' => [],
            'alsoreasons' => [],
            'diff' => [],
            'links' => [],
            'linkstotal' => 0,
            'linksmatched' => 0,
            'linksunresolved' => 0,
            'blast' => $this->empty_blast(),
            'remaps' => [],
            'selectable' => false,
            'preselected' => false,
        ];
        $item['fingerprint'] = $this->fingerprint($item);
        return $item;
    }

    /**
     * A remedy entry, as the preview renders it.
     *
     * @param string $remedy One of the REMEDY_* constants.
     * @param bool $selected Whether it is pre-selected.
     * @return array
     */
    protected function remedy(string $remedy, bool $selected): array {
        return [
            'remedy' => $remedy,
            'label' => template_import_verdict::remedy_label($remedy),
            'selected' => $selected,
        ];
    }

    /**
     * Add the rendered labels an item carries into the preview.
     *
     * @param array $item The item.
     * @return array
     */
    protected function label_item(array $item): array {
        $item['verdictlabel'] = template_import_verdict::verdict_label((string) $item['verdict']);
        $item['verdictbadge'] = template_import_verdict::verdict_badge((string) $item['verdict']);
        $item['verdicthelp'] = template_import_verdict::verdict_help((string) $item['verdict']);
        $item['reasonlabel'] = template_import_verdict::reason_label((string) $item['reason']);
        foreach ($item['alsoreasons'] as $index => $also) {
            $item['alsoreasons'][$index]['label'] = template_import_verdict::reason_label((string) $also['reason']);
        }
        return $item;
    }

    /**
     * The per-item fingerprint the apply step re-checks.
     *
     * The verdict alone is not enough: "the competency I was going to link got deleted" and
     * "another admin edited this template's description" both leave the verdict on update while
     * changing what would happen.
     *
     * @param array $item The item, before its labels are added.
     * @return string
     */
    protected function fingerprint(array $item): string {
        $competencyids = [];
        $existing = [];
        foreach ($item['links'] as $link) {
            if ((int) $link['competencyid'] > 0) {
                $competencyids[] = (int) $link['competencyid'];
                if ($link['status'] === template_import_verdict::LINK_ALREADYLINKED) {
                    $existing[] = (int) $link['competencyid'];
                }
            }
        }
        sort($existing);
        return sha1(json_encode([
            $item['verdict'],
            $item['reason'],
            (int) $item['matchedid'],
            $item['diff'],
            $competencyids,
            $existing,
            // Included so that an option list edited on the target between the preview and the
            // apply moves the fingerprint rather than silently changing what a remap means.
            $item['remaps'] ?? [],
        ]));
    }

    /**
     * The descriptionformat cell as an int, or null when it is absent or empty.
     *
     * An empty cell is treated as "not specified" rather than as 0: 0 is FORMAT_MOODLE, a real
     * choice, and would silently turn a hand-authored file's HTML descriptions into
     * auto-formatted ones.
     *
     * @param \stdClass $row The parsed template row.
     * @return int|null
     */
    protected function parse_format(\stdClass $row): ?int {
        return template_csv_serializer::parse_format($row->descriptionformat);
    }

    /**
     * The visible cell as a bool, or null when it is absent or empty.
     *
     * Empty is "not specified" for the same reason as descriptionformat: an empty cell would
     * otherwise create hidden templates, which generate no learner plans at all.
     *
     * @param \stdClass $row The parsed template row.
     * @return bool|null
     */
    protected function parse_visible(\stdClass $row): ?bool {
        if ($row->visible === null || trim((string) $row->visible) === '') {
            return null;
        }
        return (bool) (int) $row->visible;
    }

    /**
     * A due date rendered for the preview, in the site's own format.
     *
     * @param int $duedate Unix timestamp, or 0.
     * @return string
     */
    protected function describe_duedate(int $duedate): string {
        return $duedate > 0 ? userdate($duedate, get_string('strftimedatetimeshort', 'langconfig')) : '';
    }

    /**
     * Inspect the row's values for everything that is worth reporting but does not block.
     *
     * @param string $shortname The parsed short name.
     * @param \stdClass $row The parsed template row.
     * @param array $cf The row's custom-field cells.
     * @return void
     */
    protected function inspect_values(string $shortname, \stdClass $row, array $cf): void {
        $body = $shortname . ' ' . (string) $row->description . ' ' . implode(' ', array_map('strval', $cf));
        if (strpos($body, "\u{FFFD}") !== false) {
            $this->add_notice('replacementchar');
        }
        if (strpos($body, '@@PLUGINFILE@@') !== false) {
            $this->add_notice('pluginfile');
        }
        if ($this->parse_visible($row) === false) {
            $this->add_notice('hiddentemplates');
        }

        foreach (['cf_bgcolor', 'cf_textcolor'] as $token) {
            $value = (string) ($cf[$token] ?? '');
            if ($value !== '' && helper::normalise_hex_color($value) === '') {
                $this->add_notice('invalidcolor', null, $value);
            }
        }
        foreach (['cf_tag1', 'cf_tag2', 'cf_type'] as $token) {
            $value = (string) ($cf[$token] ?? '');
            $field = $this->fields[self::CF_FIELDS[$token]] ?? null;
            if ($value === '' || !$field) {
                continue;
            }
            if (!in_array($value, helper::select_raw_options($field), true)) {
                $this->add_notice('unknownoption', null, $value);
            }
        }
        foreach (['cf_enrollmentfilter', 'cf_singlecourseredirect', 'cf_lockedcardmode', 'cf_showlockeddate'] as $token) {
            if ((string) ($cf[$token] ?? '') === 'inherit') {
                $this->add_notice('inheritvalues');
            }
        }
        $scss = (string) ($cf['cf_customscss'] ?? '');
        if ($scss !== '' && scss_manager::validate_scss($scss) !== true) {
            $this->add_notice('invalidscss', null, $shortname);
        }
    }

    /**
     * Add the notices that describe the file as a whole rather than one of its rows.
     *
     * @return void
     */
    protected function collect_static_notices(): void {
        if (!empty($this->parsed['legacy'])) {
            $this->add_notice('legacyformat');
        }
        if (!empty($this->parsed['templates'])) {
            $this->add_notice('imagesnotcarried');
            $this->add_notice('cohortsnotcarried');
        }
        ksort($this->notices);
    }

    /**
     * Record a file-level notice once, optionally with a count or a collected value list.
     *
     * @param string $key The notice key, matching a central_plans_import_notice_* string.
     * @param int|null $count A count interpolated into the message.
     * @param string|null $value A value to collect into the message's list.
     * @return void
     */
    protected function add_notice(string $key, ?int $count = null, ?string $value = null): void {
        $argument = $count;
        if ($value !== null) {
            $this->noticevalues[$key][$value] = true;
            $argument = implode(', ', array_keys($this->noticevalues[$key]));
        }
        $this->notices[$key] = ['key' => $key, 'message' => $this->notice_message($key, $argument)];
    }

    /**
     * The message of one notice, resolved through a literal match on its key.
     *
     * @param string $key The notice key.
     * @param mixed $argument The count or value list interpolated into the message.
     * @return string
     */
    protected function notice_message(string $key, $argument): string {
        $stringkey = match ($key) {
            'legacyformat' => 'central_plans_import_notice_legacyformat',
            'unknownrowtype' => 'central_plans_import_notice_unknownrowtype',
            'imagesnotcarried' => 'central_plans_import_notice_imagesnotcarried',
            'cohortsnotcarried' => 'central_plans_import_notice_cohortsnotcarried',
            'inheritvalues' => 'central_plans_import_notice_inheritvalues',
            'scssdropped' => 'central_plans_import_notice_scssdropped',
            'scssunavailable' => 'central_plans_import_notice_scssunavailable',
            'invalidcolor' => 'central_plans_import_notice_invalidcolor',
            'invalidscss' => 'central_plans_import_notice_invalidscss',
            'unknownoption' => 'central_plans_import_notice_unknownoption',
            'replacementchar' => 'central_plans_import_notice_replacementchar',
            'pluginfile' => 'central_plans_import_notice_pluginfile',
            'hiddentemplates' => 'central_plans_import_notice_hiddentemplates',
            'frameworkunreadable' => 'central_plans_import_notice_frameworkunreadable',
            'syncqueued' => 'central_plans_import_notice_syncqueued',
            default => '',
        };
        if ($stringkey === '') {
            return '';
        }
        return get_string($stringkey, 'local_dimensions', $argument);
    }
}
