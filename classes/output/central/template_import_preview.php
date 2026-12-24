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
 * Renderable for the learning plan CSV import preview.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output\central;

use local_dimensions\local\template_import_analyser;
use local_dimensions\local\template_import_plan;
use local_dimensions\local\template_import_verdict;
use renderable;
use renderer_base;
use templatable;

/**
 * Turn a projection into the preview body, grouped by verdict.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class template_import_preview implements renderable, templatable {
    /**
     * The most rows the preview renders.
     *
     * A multi-thousand-row file would otherwise become a multi-megabyte payload injected into a
     * modal DOM. What was left out is stated rather than silently dropped.
     */
    const int MAX_ROWS = 500;

    /** @var template_import_plan The projection being rendered. */
    protected readonly template_import_plan $plan;

    /** @var array The draft handle and parse settings the apply step will resend. */
    protected readonly array $settings;

    /**
     * Build the renderable.
     *
     * @param template_import_plan $plan The projection.
     * @param array $settings draftitemid, contextid, delimiter, encoding and updateexisting.
     */
    public function __construct(template_import_plan $plan, array $settings) {
        $this->plan = $plan;
        $this->settings = $settings;
    }

    /**
     * Whether anything in the projection can actually be applied.
     *
     * @return bool
     */
    public function can_apply(): bool {
        return $this->plan->get_counts()['selectable'] > 0;
    }

    /**
     * Export the preview body.
     *
     * @param renderer_base $output The renderer.
     * @return array
     */
    #[\Override]
    public function export_for_template(renderer_base $output): array {
        $counts = $this->plan->get_counts();
        $items = $this->plan->get_items();

        $groups = [];
        $shown = 0;
        foreach (template_import_verdict::verdicts() as $verdict) {
            $rows = [];
            foreach ($items as $item) {
                if ($item['verdict'] !== $verdict) {
                    continue;
                }
                if ($shown >= self::MAX_ROWS) {
                    break;
                }
                $shown++;
                $rows[] = self::export_row($item);
            }
            if (empty($rows)) {
                continue;
            }
            $groups[] = [
                'verdict' => $verdict,
                'label' => template_import_verdict::verdict_label($verdict),
                'badge' => template_import_verdict::verdict_badge($verdict),
                'help' => template_import_verdict::verdict_help($verdict),
                'count' => $counts[$verdict] ?? count($rows),
                'rows' => $rows,
                // Blocked and conflicting rows are the ones that need a decision, so they open.
                'expanded' => in_array($verdict, [
                    template_import_verdict::VERDICT_BLOCKED,
                    template_import_verdict::VERDICT_CONFLICT,
                ], true),
            ];
        }

        $missing = [];
        foreach ($this->plan->get_missing_structures() as $structure) {
            $missing[] = $structure['idnumber'] !== ''
                ? $structure['idnumber']
                : $structure['shortname'];
        }

        return [
            'draftitemid' => (int) ($this->settings['draftitemid'] ?? 0),
            'contextid' => (int) ($this->settings['contextid'] ?? 0),
            'delimiter' => (string) ($this->settings['delimiter'] ?? 'comma'),
            'encoding' => (string) ($this->settings['encoding'] ?? 'UTF-8'),
            'updateexisting' => empty($this->settings['updateexisting']) ? 0 : 1,
            'counts' => $this->export_counts($counts),
            'total' => $counts['total'],
            'selectable' => $counts['selectable'],
            'canapply' => $this->can_apply(),
            'hasrows' => $counts['total'] > 0,
            'groups' => $groups,
            'notices' => $this->plan->get_notices(),
            'hasnotices' => !empty($this->plan->get_notices()),
            'hasmissingstructures' => !empty($missing),
            // Built from the file's raw text, never s()'d: the template's double stash escapes it once.
            'missingstructureslabel' => empty($missing) ? '' : get_string(
                'central_plans_import_missingstructures',
                'local_dimensions',
                implode(', ', $missing)
            ),
            'truncated' => $shown < $counts['total'],
            'truncatedlabel' => get_string('central_plans_import_truncated', 'local_dimensions', (object) [
                'shown' => $shown,
                'total' => $counts['total'],
            ]),
        ];
    }

    /**
     * The summary pills: the total, then every verdict that occurs at least once.
     *
     * @param array $counts The plan counts.
     * @return array
     */
    protected function export_counts(array $counts): array {
        $pills = [[
            'label' => get_string('central_plans_import_summary_total', 'local_dimensions'),
            'count' => $counts['total'],
            'badge' => 'bg-secondary text-dark',
        ]];
        foreach (template_import_verdict::verdicts() as $verdict) {
            if (empty($counts[$verdict])) {
                continue;
            }
            $pills[] = [
                'label' => template_import_verdict::verdict_label($verdict),
                'count' => $counts[$verdict],
                'badge' => template_import_verdict::verdict_badge($verdict),
            ];
        }
        return $pills;
    }

    /**
     * One item, as the row partial reads it.
     *
     * Public and static because the apply step repaints single rows with it, from a projection
     * it built itself: the row is the repaint unit, so its context must be buildable without a
     * whole preview around it.
     *
     * A written row has nothing left to decide: it says what happened, with no verdict, no reason and
     * nothing to tick or choose, so the dialogue offers to apply only what still waits.
     *
     * @param array $item The projected item.
     * @param string $outcome An apply outcome to badge onto the row, or '' for the preview.
     * @param string $message Why the row failed, plain text, or ''.
     * @param array $ticked The item keys of the competency links the operator ticked, for a written row.
     * @return array
     */
    public static function export_row(array $item, string $outcome = '', string $message = '', array $ticked = []): array {
        $written = in_array($outcome, [
            template_import_verdict::OUTCOME_CREATED,
            template_import_verdict::OUTCOME_UPDATED,
        ], true);
        if ($written) {
            $item = self::as_written($item, $outcome, $ticked);
        }

        $links = [];
        foreach ($item['links'] as $link) {
            $links[] = [
                'itemkey' => $link['itemkey'],
                'name' => self::describe_competency($link),
                'status' => $link['status'],
                'statuslabel' => $link['statuslabel'],
                'statusbadge' => $link['statusbadge'],
                'confidencelabel' => $link['confidencelabel'],
                'detail' => $link['detail'],
                'hasdetail' => $link['detail'] !== '',
                'selectable' => !$written && $link['selectable'],
                'preselected' => (bool) $link['preselected'],
                'checkboxid' => 'ld-tplimp-' . $link['itemkey'],
            ];
        }

        $blast = $item['blast'];
        return [
            'itemkey' => $item['itemkey'],
            'fingerprint' => $item['fingerprint'] ?? '',
            'verdict' => $item['verdict'],
            'written' => $written,
            'verdictlabel' => $item['verdictlabel'],
            'verdictbadge' => $item['verdictbadge'],
            'rownumber' => $item['rownumber'],
            'rownumberlabel' => get_string('central_plans_import_row_number', 'local_dimensions', $item['rownumber']),
            'shortname' => $item['shortname'],
            'templateidnumber' => $item['templateidnumber'],
            'reasonlabel' => $item['reasonlabel'],
            'hasreason' => $item['reasonlabel'] !== '',
            'detail' => $item['detail'],
            'hasdetail' => $item['detail'] !== '',
            'alsoreasons' => $item['alsoreasons'],
            'message' => $message,
            'selectable' => (bool) $item['selectable'],
            'preselected' => (bool) $item['preselected'],
            'checkboxid' => 'ld-tplimp-' . $item['itemkey'],
            'selectlabel' => get_string('central_plans_import_select', 'local_dimensions', $item['shortname']),
            'hasoutcome' => $outcome !== '',
            'outcome' => $outcome,
            'outcomelabel' => $outcome === '' ? '' : template_import_verdict::outcome_label($outcome),
            'outcomebadge' => $outcome === '' ? '' : template_import_verdict::outcome_badge($outcome),
            'diff' => $item['diff'],
            'hasdiff' => !empty($item['diff']),
            // The differences and the reach of a row that may create a template instead are those of one choice.
            'ifupdated' => $item['matchedid'] > 0
                && in_array(template_import_verdict::REMEDY_CREATEHERE, array_column($item['remedies'], 'remedy'), true)
                ? get_string('central_plans_import_row_ifupdated', 'local_dimensions') : '',
            'remedygroups' => self::export_remedies($item),
            'hasremedies' => !empty($item['remedies']),
            'remaps' => self::export_remaps($item),
            'hasremaps' => !empty($item['remaps']),
            'links' => $links,
            'haslinks' => !empty($links),
            'hasblast' => $blast['openplans'] > 0 || $blast['cohorts'] > 0
                || $blast['linksadded'] > 0 || $blast['linkskept'] > 0,
            'blastlabel' => get_string('central_plans_import_row_blast', 'local_dimensions', (object) [
                'openplans' => $blast['openplans'],
                'frozenplans' => $blast['frozenplans'],
                'cohorts' => $blast['cohorts'],
                'linksadded' => $blast['linksadded'],
                'linkskept' => $blast['linkskept'],
            ]),
        ];
    }

    /**
     * A written item without what the projection said and the run did not do.
     *
     * The projection is made before any choice: its differences carry the file's due date and option labels, its
     * links every competency that could be added. What a choice replaced is left out, never shown as written.
     *
     * @param array $item The projected item.
     * @param string $outcome OUTCOME_CREATED or OUTCOME_UPDATED.
     * @param array $ticked The item keys of the competency links the operator ticked.
     * @return array
     */
    protected static function as_written(array $item, string $outcome, array $ticked): array {
        $replaced = array_column($item['remaps'], 'token');
        if (in_array('duedate', array_column($item['remedies'], 'group'), true)) {
            $replaced[] = 'duedate';
        }
        $item['diff'] = array_values(array_filter(
            $item['diff'],
            static fn(array $change): bool => !in_array($change['field'], $replaced, true)
        ));

        $offered = array_filter($item['links'], static fn(array $link): bool => (bool) $link['selectable']);
        $left = array_diff_key($offered, array_flip($ticked));
        $item['links'] = array_diff_key($item['links'], $left);
        $item['blast']['linksadded'] = count($offered) - count($left);

        if ($outcome === template_import_verdict::OUTCOME_CREATED && $item['matchedid'] > 0) {
            // The differences, the reach and the competencies it had are the matched template's, left alone here.
            $item['diff'] = [];
            $item['blast'] = array_fill_keys(array_keys($item['blast']), 0);
            foreach ($item['links'] as $linkkey => $link) {
                if ($link['status'] === template_import_verdict::LINK_ALREADYLINKED) {
                    $status = $link['confidence'] === template_import_verdict::CONFIDENCE_EXACT
                        ? template_import_verdict::LINK_MATCHED
                        : template_import_verdict::LINK_MATCHEDFALLBACK;
                    $item['links'][$linkkey] = array_merge($link, [
                        'status' => $status,
                        'statuslabel' => template_import_verdict::link_status_label($status),
                        'statusbadge' => template_import_verdict::link_status_badge($status),
                    ]);
                }
            }
        }

        return array_merge($item, [
            // A longer name is only ever written shortened.
            'shortname' => \core_text::substr($item['shortname'], 0, template_import_analyser::SHORTNAME_MAXLENGTH),
            'selectable' => false,
            'reasonlabel' => '',
            'detail' => '',
            'alsoreasons' => [],
            'remedies' => [],
            'remaps' => [],
        ]);
    }

    /**
     * The remedy radios of one item, a group per decision: a choice in one leaves the others alone.
     *
     * @param array $item The projected item.
     * @return array
     */
    protected static function export_remedies(array $item): array {
        $groups = [];
        foreach ($item['remedies'] as $index => $remedy) {
            $groups[$remedy['group']]['remedies'][] = [
                'remedy' => $remedy['remedy'],
                'label' => $remedy['label'],
                'selected' => (bool) $remedy['selected'],
                'name' => 'ld-tplimp-remedy-' . $item['itemkey'] . '-' . $remedy['group'],
                'id' => 'ld-tplimp-remedy-' . $item['itemkey'] . '-' . $index,
            ];
        }
        return array_values($groups);
    }

    /**
     * The per-value remap selects of one item, each carrying the column token it stands for.
     *
     * @param array $item The projected item.
     * @return array
     */
    protected static function export_remaps(array $item): array {
        $remaps = [];
        foreach (($item['remaps'] ?? []) as $remap) {
            $remaps[] = [
                'token' => $remap['token'],
                'value' => $remap['value'],
                'options' => $remap['options'],
                'id' => 'ld-tplimp-remap-' . $item['itemkey'] . '-' . $remap['token'],
                'label' => get_string('central_plans_import_row_remap', 'local_dimensions', (object) [
                    'column' => $remap['token'],
                    'value' => $remap['value'],
                ]),
            ];
        }
        return $remaps;
    }

    /**
     * A competency link as one readable line.
     *
     * @param array $link The projected link.
     * @return string
     */
    protected static function describe_competency(array $link): string {
        $name = $link['competencyshortname'] !== '' ? $link['competencyshortname'] : $link['competencyidnumber'];
        if ($name === '') {
            $name = $link['frameworkidnumber'];
        }
        if ($link['competencyidnumber'] !== '' && $link['competencyshortname'] !== '') {
            $name .= ' (' . $link['competencyidnumber'] . ')';
        }
        $framework = $link['frameworkidnumber'] !== '' ? $link['frameworkidnumber'] : $link['frameworkshortname'];
        return $framework !== '' ? $name . ' · ' . $framework : $name;
    }
}
