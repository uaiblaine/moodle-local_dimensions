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
 * Applies the ticked part of a learning plan CSV import, re-validating at write time.
 *
 * The only write path of the feature. Every selection is checked against a projection built from
 * the file and the database as they are now, not as they were when the preview was drawn: an item
 * whose verdict or fingerprint moved is refused and repainted rather than written.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use core_competency\api;
use core_competency\template;
use core_competency\template_competency;
use local_dimensions\customfield\lp_handler;
use local_dimensions\event\template_imported;
use local_dimensions\helper;
use local_dimensions\scss_manager;
use local_dimensions\template_metadata_cache;

/**
 * Write the selected part of a projected import, one template per transaction.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class template_csv_importer {
    /**
     * The CSV columns whose value the operator may replace from the preview.
     *
     * Only the three admin-editable option lists, as an isset() map: a remap is a choice among
     * options the server computed, so an unlisted token from a crafted payload is ignored rather
     * than allowed to set an arbitrary custom field.
     *
     * @var array
     */
    const array REMAPPABLE = ['cf_tag1' => true, 'cf_tag2' => true, 'cf_type' => true];

    /** @var array The parse() output being applied. */
    protected $parsed;

    /** @var \context The context being written to. */
    protected $target;

    /** @var bool Whether a matched template is updated rather than skipped. */
    protected $updateexisting;

    /** @var template_import_plan|null The projection this run is being checked against. */
    protected $plan = null;

    /**
     * Build an importer for one parsed file against one target context.
     *
     * @param array $parsed The template_csv_serializer::parse() output.
     * @param \context $target The context to write to.
     * @param bool $updateexisting Whether a matched template is updated rather than skipped.
     */
    public function __construct(array $parsed, \context $target, bool $updateexisting) {
        $this->parsed = $parsed;
        $this->target = $target;
        $this->updateexisting = $updateexisting;
    }

    /**
     * The projection this run was checked against, for the caller's repaint.
     *
     * @return template_import_plan|null
     */
    public function get_plan(): ?template_import_plan {
        return $this->plan;
    }

    /**
     * Apply the selected items and report what happened to each.
     *
     * The file is re-analysed once per call, not once per selection: the projection is a whole
     * view of the file against the site, and building it per item would both cost N times as much
     * and let two selections be checked against two different states.
     *
     * An item is written once per call: the later selections of the same item are skipped, since the
     * projection they are checked against was made before the first was written.
     *
     * One import runs at a time on the site, the projection included: neither a template's name nor its ID number is
     * unique in the database, so two imports of one file would both see a row that matches nothing and create it twice.
     * The lock is the site's because an ID number is looked up in every context.
     *
     * @param array $selections Each an array of itemkey, verdict, fingerprint, remedies and links.
     * @return array Each an array of itemkey, outcome, message and templateid.
     * @throws \moodle_exception central_plans_import_busy when another import is still running, category_gone when the category
     *     it is imported into was deleted meanwhile; nothing is written.
     */
    public function apply(array $selections): array {
        $lock = \core\lock\lock_config::get_lock_factory('local_dimensions')->get_lock('template_import', 10);
        if (!$lock) {
            throw new \moodle_exception('central_plans_import_busy', 'local_dimensions');
        }
        try {
            return $this->apply_locked($selections);
        } finally {
            $lock->release();
        }
    }

    /**
     * Project the file and write the selections, under the import lock.
     *
     * @param array $selections See apply().
     * @return array See apply().
     */
    private function apply_locked(array $selections): array {
        helper::require_stored_context($this->target);
        $analyser = new template_import_analyser($this->parsed, $this->target, $this->updateexisting);
        $this->plan = $analyser->analyse();

        $results = [];
        $seen = [];
        foreach ($selections as $selection) {
            $itemkey = (string) ($selection['itemkey'] ?? '');
            if (isset($seen[$itemkey])) {
                $results[] = $this->result($itemkey, template_import_verdict::OUTCOME_SKIPPED, 0);
                continue;
            }
            $seen[$itemkey] = true;
            $item = $this->plan->get_item($itemkey);
            $refusal = $this->refuse($item, $selection);
            if ($refusal !== null) {
                $results[] = $refusal;
                continue;
            }
            $results[] = $this->write_item($item, $selection);
        }
        return $results;
    }

    /**
     * Whether a selection must be refused, and why.
     *
     * @param array|null $item The freshly projected item, or null when the file no longer has it.
     * @param array $selection The selection as the browser sent it.
     * @return array|null A result entry, or null when the selection may proceed.
     */
    protected function refuse(?array $item, array $selection): ?array {
        $itemkey = (string) ($selection['itemkey'] ?? '');
        if ($item === null) {
            return $this->result($itemkey, template_import_verdict::OUTCOME_GONE, 0);
        }
        if (
            (string) $item['verdict'] !== (string) ($selection['verdict'] ?? '')
            || (string) ($item['fingerprint'] ?? '') !== (string) ($selection['fingerprint'] ?? '')
        ) {
            // Either the file moved under the operator or the site did. Nothing is written and the
            // fresh item goes back so the row repaints and the decision is made again.
            return $this->result($itemkey, template_import_verdict::OUTCOME_CHANGED, 0);
        }
        if (empty($item['selectable'])) {
            return $this->result($itemkey, template_import_verdict::OUTCOME_SKIPPED, 0);
        }

        $offered = array_column($item['remedies'], 'group', 'remedy');
        $settled = [];
        foreach ($this->remedies($selection) as $remedy) {
            if (!isset($offered[$remedy])) {
                return $this->result($itemkey, template_import_verdict::OUTCOME_CHANGED, 0);
            }
            $settled[] = $offered[$remedy];
        }
        sort($settled);
        $asked = array_values(array_unique(array_column($item['remedies'], 'group')));
        sort($asked);
        if ($settled !== $asked) {
            // Each decision the row waits for takes one answer: none, or two, is not a decision.
            return $this->result($itemkey, template_import_verdict::OUTCOME_SKIPPED, 0);
        }

        /* Re-run the structure roll-up over the selection, not just the projection: unticking
           every resolvable competency of a row whose remaining competencies do not exist here
           would otherwise write the empty template the roll-up exists to prevent. A template that
           has one of them already is not left empty. */
        $linked = in_array(template_import_verdict::LINK_ALREADYLINKED, array_column($item['links'], 'status'), true);
        if ((int) $item['linksunresolved'] > 0 && !$linked && empty($this->selected_links($item, $selection, false))) {
            return $this->result($itemkey, template_import_verdict::OUTCOME_SKIPPED, 0);
        }
        return null;
    }

    /**
     * The choices a selection carries, one per decision of its row.
     *
     * @param array $selection The selection as the browser sent it.
     * @return string[] REMEDY_* constants, or whatever the browser sent.
     */
    protected function remedies(array $selection): array {
        return array_map('strval', array_values((array) ($selection['remedies'] ?? [])));
    }

    /**
     * The link items to write, in file order: the ones the selection ticked that actually resolved.
     *
     * A competency the matched template has already offers nothing to tick. A template created beside that one has
     * it not, so it is written there.
     *
     * @param array $item The freshly projected item.
     * @param array $selection The selection as the browser sent it.
     * @param bool $isnew Whether a template is being created.
     * @return array Link items keyed by their item key.
     */
    protected function selected_links(array $item, array $selection, bool $isnew): array {
        $ticked = [];
        foreach ((array) ($selection['links'] ?? []) as $linkkey) {
            $ticked[(string) $linkkey] = true;
        }
        $selected = [];
        foreach ($item['links'] as $linkkey => $link) {
            if ($isnew && $link['status'] === template_import_verdict::LINK_ALREADYLINKED) {
                $selected[$linkkey] = $link;
                continue;
            }
            if (!isset($ticked[$linkkey]) || empty($link['selectable']) || (int) $link['competencyid'] <= 0) {
                continue;
            }
            $selected[$linkkey] = $link;
        }
        return $selected;
    }

    /**
     * Write one accepted item inside its own transaction.
     *
     * Per template rather than per run: a run-wide transaction cannot express partial apply,
     * because a mid-loop bail rolls back everything already written. This shape gives atomicity
     * where it matters — the core row, its custom fields and its links commit or vanish together —
     * and partiality at the level of the run.
     *
     * @param array $item The freshly projected item.
     * @param array $selection The selection as the browser sent it.
     * @return array The result entry.
     */
    protected function write_item(array $item, array $selection): array {
        global $DB;

        $itemkey = (string) $item['itemkey'];
        $remedies = $this->remedies($selection);
        $row = $this->parsed['templates'][$item['rowindex']] ?? null;
        if ($row === null) {
            return $this->result($itemkey, template_import_verdict::OUTCOME_GONE, 0);
        }

        $isnew = (int) $item['matchedid'] <= 0 || in_array(template_import_verdict::REMEDY_CREATEHERE, $remedies, true);
        $links = $this->selected_links($item, $selection, $isnew);
        $templateid = 0;
        $added = 0;

        // Before the transaction and until after its commit: whoever changes the template's competencies reads what was committed.
        try {
            $lock = $isnew ? null : template_order::lock((int) $item['matchedid']);
        } catch (\moodle_exception $e) {
            return $this->result($itemkey, template_import_verdict::OUTCOME_FAILED, 0, $e->getMessage());
        }
        try {
            $transaction = $DB->start_delegated_transaction();
            try {
                $templateid = $this->write_core_row($item, $row, $remedies, $isnew);
                $this->write_customfields($item, $row, $templateid, $isnew, $selection);
                $added = $this->write_links($templateid, $links);
                // As the structures' import does: a category deleted meanwhile was seen without this template.
                helper::require_stored_context($this->target);
                $transaction->allow_commit();
            } catch (\Throwable $e) {
                /* Catch \Throwable, not only moodle_exception: an \Error or \TypeError escaping here
                   would abort the run with the transaction still open and no report for the rows
                   already written. rollback() always rethrows $e, hence the inner catch. */
                try {
                    $transaction->rollback($e);
                } catch (\Throwable $ignored) {
                    $ignored = null;
                }
                if ($DB->is_transaction_started()) {
                    $DB->force_transaction_rollback();
                }
                return $this->result($itemkey, template_import_verdict::OUTCOME_FAILED, 0, $e->getMessage());
            }
        } finally {
            $lock?->release();
        }

        $this->invalidate_caches($templateid);
        $outcome = $isnew ? template_import_verdict::OUTCOME_CREATED : template_import_verdict::OUTCOME_UPDATED;
        $this->log_template($templateid, $outcome, $itemkey, $added);
        return $this->result($itemkey, $outcome, $templateid);
    }

    /**
     * Create or update the core template row.
     *
     * @param array $item The freshly projected item.
     * @param \stdClass $row The parsed source row.
     * @param string[] $remedies The chosen remedies.
     * @param bool $isnew Whether a template is being created.
     * @return int The template id.
     */
    protected function write_core_row(array $item, \stdClass $row, array $remedies, bool $isnew): int {
        $record = new \stdClass();
        $record->shortname = in_array(template_import_verdict::REMEDY_TRUNCATE, $remedies, true)
            ? \core_text::substr((string) $row->shortname, 0, template_import_analyser::SHORTNAME_MAXLENGTH)
            : (string) $row->shortname;
        if ($row->description !== null) {
            $record->description = (string) $row->description;
        }
        $format = template_csv_serializer::parse_format($row->descriptionformat);
        if ($format !== null) {
            $record->descriptionformat = $format;
        }
        if ($row->visible !== null && trim((string) $row->visible) !== '') {
            $record->visible = (int) (bool) (int) $row->visible;
        }
        $duedate = $this->resolve_duedate($row, $remedies);
        if ($duedate !== null) {
            $record->duedate = $duedate;
        }

        if ($isnew) {
            $record->contextid = (int) $this->target->id;
            return (int) api::create_template($record)->get('id');
        }
        /* contextid is not sent on update: api::update_template() throws a coding_exception for
           any change of context, so a matched template keeps its own. */
        $record->id = (int) $item['matchedid'];
        api::update_template($record);
        return (int) $item['matchedid'];
    }

    /**
     * The due date to write, honouring the remedy, or null to leave it alone.
     *
     * @param \stdClass $row The parsed source row.
     * @param string[] $remedies The chosen remedies.
     * @return int|null
     */
    protected function resolve_duedate(\stdClass $row, array $remedies): ?int {
        if (in_array(template_import_verdict::REMEDY_KEEPDUEDATE, $remedies, true) || $row->duedate === null) {
            return null;
        }
        if (in_array(template_import_verdict::REMEDY_CLEARDUEDATE, $remedies, true)) {
            return 0;
        }
        $duedate = template_csv_serializer::parse_duedate((string) $row->duedate);
        if ($duedate === null) {
            return null;
        }
        if (in_array(template_import_verdict::REMEDY_SHIFTDUEDATE, $remedies, true) && $duedate > 0) {
            return $this->shift_forward($duedate);
        }
        return $duedate;
    }

    /**
     * Move a past date forward in whole years until it is in the future, keeping day and month.
     *
     * @param int $duedate The stored timestamp.
     * @return int
     */
    protected function shift_forward(int $duedate): int {
        $date = (new \DateTimeImmutable('@' . $duedate))->setTimezone(new \DateTimeZone('UTC'));
        $now = time();
        $guard = 0;
        while ($date->getTimestamp() <= $now && $guard < 200) {
            $date = $date->modify('+1 year');
            $guard++;
        }
        return $date->getTimestamp();
    }

    /**
     * Write the custom fields through the handler, back-filling the identity column on create.
     *
     * Not by SQL, and not through {@see lp_handler::instance_form_save_with_image()}: that
     * retries on dml_write_exception, which cannot recover inside a PostgreSQL transaction that
     * the failed statement has already aborted.
     *
     * @param array $item The freshly projected item.
     * @param \stdClass $row The parsed source row.
     * @param int $templateid The template that was created or updated.
     * @param bool $isnew Whether a template was created.
     * @param array $selection The selection as the browser sent it, carrying any option remaps.
     * @return void
     */
    protected function write_customfields(
        array $item,
        \stdClass $row,
        int $templateid,
        bool $isnew,
        array $selection
    ): void {
        $cf = (array) $row->cf;
        // Apply the operator's remaps; see template_import_analyser::build_remaps() for why.
        foreach ((array) ($selection['remaps'] ?? []) as $remap) {
            $token = (string) ($remap['token'] ?? '');
            if (isset(self::REMAPPABLE[$token]) && array_key_exists($token, $cf)) {
                $cf[$token] = (string) ($remap['value'] ?? '');
            }
        }
        /* The identity column is back-filled on create so the second import of the same file is
           an update rather than a duplicate: competency_template has no ID number of its own. */
        if ($isnew && (string) $row->templateidnumber !== '') {
            $cf['template_idnumber'] = (string) $row->templateidnumber;
        }
        if (empty($cf)) {
            return;
        }
        $formdata = (object) (['id' => $templateid] + helper::template_customfields_to_formdata($cf));
        lp_handler::create()->instance_form_save($formdata, $isnew || empty($item['hascustomfielddata']));
    }

    /**
     * Add the selected competencies, then renumber the whole final set.
     *
     * Nothing is ever removed: a competency on the template but absent from the file stays, since
     * removing it would also drop it from every open plan built on the template. The renumbering
     * puts the file's links first and the kept ones after, so the file's order cannot tie with a
     * retained row's sortorder (list_competencies() breaks ties by id).
     *
     * @param int $templateid The template being written.
     * @param array $links The selected, resolved link items.
     * @return int How many competencies were actually added.
     */
    protected function write_links(int $templateid, array $links): int {
        $ordered = array_values($links);
        usort($ordered, static function (array $first, array $second): int {
            return (int) $first['sortorder'] <=> (int) $second['sortorder'];
        });

        $added = 0;
        $fileids = [];
        foreach ($ordered as $link) {
            $competencyid = (int) $link['competencyid'];
            if (in_array($competencyid, $fileids, true)) {
                continue;
            }
            $fileids[] = $competencyid;
            // False means the link already exists: not an error, and not counted as added.
            if (api::add_competency_to_template($templateid, $competencyid)) {
                $added++;
            }
        }

        $kept = [];
        foreach (template_competency::list_competencies($templateid) as $competency) {
            $competencyid = (int) $competency->get('id');
            if (!in_array($competencyid, $fileids, true)) {
                $kept[] = $competencyid;
            }
        }

        foreach (array_merge($fileids, $kept) as $sortorder => $competencyid) {
            $link = template_competency::get_record([
                'templateid' => $templateid,
                'competencyid' => $competencyid,
            ]);
            /* get_record() returns false for a missing row, and ->set() on false would raise an
               \Error rather than a moodle_exception. */
            if (!$link) {
                continue;
            }
            if ((int) $link->get('sortorder') !== (int) $sortorder) {
                $link->set('sortorder', (int) $sortorder);
                $link->update();
            }
        }
        return $added;
    }

    /**
     * Invalidate everything the write made stale. After the commit, and mandatory.
     *
     * db/events.php registers only core competency events, so the plugin's own
     * template_customfields_updated has no observer: writing custom-field values invalidates
     * nothing by itself. The SCSS cache has no TTL and stores the empty string on a miss, so a
     * single learner render between "template created" and "SCSS written" would poison its entry
     * permanently.
     *
     * @param int $templateid The template that was written.
     * @return void
     */
    protected function invalidate_caches(int $templateid): void {
        template_metadata_cache::invalidate_template($templateid);
        scss_manager::invalidate_cache($templateid, helper::AREA_LP);
    }

    /**
     * Trigger the per-template audit event. After the commit, never inside the transaction.
     *
     * @param int $templateid The template that was written.
     * @param string $outcome The outcome constant.
     * @param string $itemkey The item key, so a run can be traced back to its row.
     * @param int $added How many competencies were added.
     * @return void
     */
    protected function log_template(int $templateid, string $outcome, string $itemkey, int $added): void {
        $stored = template::get_record(['id' => $templateid]);
        if (!$stored) {
            return;
        }
        template_imported::create([
            'objectid' => $templateid,
            'context' => $stored->get_context(),
            'other' => [
                'outcome' => $outcome,
                'itemkey' => $itemkey,
                'linksadded' => $added,
                'shortname' => (string) $stored->get('shortname'),
            ],
        ])->trigger();
    }

    /**
     * One result entry.
     *
     * The message is cleaned to its PARAM_TEXT spelling: the apply web service returns it in a
     * PARAM_TEXT field, and clean_returnvalue() rejects the WHOLE response when strip_tags() would
     * change one value. Under developer debugging (and in PHPUnit) a moodle_exception's message
     * carries its debuginfo, which for a DML error is the SQL and the bound CSV values.
     *
     * @param string $itemkey The item key.
     * @param string $outcome The outcome constant.
     * @param int $templateid The template written, or 0.
     * @param string $message A failure message, when there is one.
     * @return array
     */
    protected function result(string $itemkey, string $outcome, int $templateid, string $message = ''): array {
        return [
            'itemkey' => $itemkey,
            'outcome' => $outcome,
            'templateid' => $templateid,
            'message' => clean_param($message, PARAM_TEXT),
        ];
    }
}
