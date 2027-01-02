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
 * Learning plans dynamic tab — template list + competencies (cross-framework).
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output\dynamictabs;

use core\context\system as context_system;
use core_competency\api;
use core_competency\competency;
use core_competency\competency_framework;
use core_competency\template;
use local_dimensions\constants;
use local_dimensions\helper;
use local_dimensions\local\plaintext;
use local_dimensions\local\unlisted_categories;
use local_dimensions\template_metadata_cache;

/**
 * Learning plans tab: browse learning plan templates and the competencies they bundle
 * (which may come from several frameworks), with template CRUD, the cross-framework
 * competency picker and cohort/participant assignment all handled in place via modals.
 *
 * Args (from the pane data attributes / getContent): contexttype, categoryid, locked, templateid,
 * competencyids (CSV of competency ids to filter by).
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class plans extends \core\output\dynamic_tabs\base {
    /**
     * The label shown on the tab.
     *
     * @return string
     */
    #[\Override]
    public function get_tab_label(): string {
        return get_string('learningplans', 'local_dimensions');
    }

    /**
     * Whether the current user may see this tab in the context the pane names.
     *
     * Resolved from the pane's own contexttype/categoryid, never from the system context; see
     * {@see structure::is_available()}. It matters most here: templateview has no default outside
     * the manager archetype, so a system-context check would refuse a manager who holds
     * templatemanage in one course category only.
     *
     * @return bool
     */
    #[\Override]
    public function is_available(): bool {
        $data = $this->get_data();
        $resolved = helper::resolve_central_context(
            (string) ($data['contexttype'] ?? 'system'),
            (int) ($data['categoryid'] ?? 0)
        );
        return !isguestuser() && template::can_read_context($resolved['context']);
    }

    /**
     * Template used to render the tab body.
     *
     * @return string
     */
    #[\Override]
    public function get_template(): string {
        return 'local_dimensions/central/plans';
    }

    /**
     * Export the template list and the selected template's competencies.
     *
     * @param \renderer_base $output
     * @return array
     */
    #[\Override]
    public function export_for_template(\renderer_base $output): array {
        global $PAGE;

        $data = $this->get_data();

        // The System / Course category context is resolved by the shared page-level
        // selector helper; learning plans are governed by the same context.
        $resolved = helper::resolve_central_context(
            (string) ($data['contexttype'] ?? 'system'),
            (int) ($data['categoryid'] ?? 0)
        );
        $contexttype = $resolved['contexttype'];
        $categoryid = (int) $resolved['categoryid'];
        $needscategory = (bool) $resolved['needscategory'];
        $context = $resolved['context'];
        $templateid = (int) ($data['templateid'] ?? 0);

        $canmanage = has_capability('moodle/competency:templatemanage', $context);
        // Names travel in the plain spelling: the plans template renders them, and the lang strings
        // built from them here, through double stashes, and the tab's JS reads the data-* copies back
        // through textContent, so each is escaped exactly once.

        // The export web service re-checks templateview on each template's own context; the
        // toolbar button mirrors that gate so it never offers a download the server refuses.
        $cantemplateview = has_capability('moodle/competency:templateview', $context);

        // Managers also see disabled (hidden) templates; the tab hides them client-side
        // behind the "show disabled plans" toggle. Non-managers only get visible ones.
        $templates = [];
        // The locked category entry lists the category and its descendants, as tool_lp's category
        // page does; the site entry lists the resolved context alone.
        $includes = empty($data['locked']) ? 'self' : 'children';
        if (!$needscategory) {
            // A template in a subcategory local_unlistedcourses withholds from the viewer is left out.
            $listed = unlisted_categories::filter_by_context(
                api::list_templates('shortname', 'ASC', 0, 0, $context, $includes, !$canmanage)
            );
            foreach ($listed as $template) {
                $templatecontext = $template->get_context();
                if (!template::can_read_context($templatecontext)) {
                    continue;
                }
                /* $canmanage was read at the entry's context; a subcategory where the viewer only
                   reads templates keeps its hidden ones out, as the list would at that entry. */
                if (!$template->get('visible') && !template::can_manage_context($templatecontext)) {
                    continue;
                }
                $templates[(int) $template->get('id')] = $template;
            }
        }

        // Optional filter: only templates that contain every chosen competency (cross-framework
        // intersection). The ids arrive as a CSV in the pane dataset; unknown or unreadable
        // competencies are silently dropped from the filter.
        $filterids = array_values(array_unique(array_filter(array_map(
            'intval',
            explode(',', (string) ($data['competencyids'] ?? ''))
        ))));
        $competencyfilters = [];
        foreach ($filterids as $filterid) {
            $competency = competency::get_record(['id' => $filterid]);
            $framework = $competency
                ? competency_framework::get_record(['id' => $competency->get('competencyframeworkid')])
                : null;
            if (!$competency || !$framework || !competency_framework::can_read_context($framework->get_context())) {
                continue;
            }
            $usingids = [];
            foreach (api::list_templates_using_competency($filterid) as $usingtemplate) {
                $usingids[(int) $usingtemplate->get('id')] = true;
            }
            foreach (array_keys($templates) as $id) {
                if (!isset($usingids[$id])) {
                    unset($templates[$id]);
                }
            }
            $label = plaintext::format($competency->get('shortname'), $context);
            $competencyfilters[] = [
                'id' => $filterid,
                'label' => $label,
                'removelabel' => get_string('central_plans_removefilter', 'local_dimensions', $label),
            ];
        }
        $filteredbycompetency = !empty($competencyfilters);

        if ($templateid <= 0 || !isset($templates[$templateid])) {
            // Prefer the first visible template so the auto-selected detail matches the
            // default list view (disabled templates start hidden behind the toggle).
            $templateid = 0;
            foreach ($templates as $id => $template) {
                if ($template->get('visible')) {
                    $templateid = $id;
                    break;
                }
            }
            if (!$templateid) {
                $templateid = (int) (array_key_first($templates) ?? 0);
            }
        }
        $selected = $templates[$templateid] ?? null;

        $metadatamap = template_metadata_cache::get_metadata_for_many(array_keys($templates));
        $competencycounts = helper::count_competencies_by_template(array_keys($templates));
        $hashiddentemplates = false;
        $templateoptions = [];
        foreach ($templates as $id => $template) {
            $name = plaintext::format($template->get('shortname'), $template->get_context());
            $idnumber = (string) (($metadatamap[$id] ?? [])['idnumber'] ?? '');
            $visible = (bool) $template->get('visible');
            $hashiddentemplates = $hashiddentemplates || !$visible;
            $optduedate = (int) $template->get('duedate');
            $templateoptions[] = [
                'id' => $id,
                'name' => $name,
                'idnumber' => $idnumber,
                'search' => \core_text::strtolower($name . ' ' . $idnumber),
                'competencycount' => $competencycounts[$id] ?? 0,
                'visible' => $visible,
                'selected' => $id === $templateid,
                'duedate' => $optduedate > 0
                    ? userdate($optduedate, get_string('strftimedate', 'langconfig'))
                    : '',
            ];
        }

        // Selected template competencies, each tagged with its source framework (cross-framework).
        // first/last drive the move up/down buttons; excludeids feeds the add picker so it never
        // offers a competency already on the template (core's add returns false on a committed
        // duplicate — check-then-act, so two concurrent adds can still slip past it; the table
        // has no unique index). taxonomy/path/idnumber feed the display-options toggles.
        $competencies = [];
        $excludeids = [];
        if ($selected) {
            $frameworks = [];
            $frameworktags = [];
            $editable = [];
            $pathsbyid = [];
            $records = api::list_competencies_in_template($templateid);
            foreach ($records as $competency) {
                $fwid = (int) $competency->get('competencyframeworkid');
                if (!array_key_exists($fwid, $frameworks)) {
                    $framework = competency_framework::get_record(['id' => $fwid]);
                    $frameworks[$fwid] = $framework ?: null;
                    $frameworktags[$fwid] = $framework
                        ? ($framework->get('idnumber') !== '' ? $framework->get('idnumber') : $framework->get('shortname'))
                        : '';
                    // What the competency's form asks, and where: managing templates is no right over a competency.
                    $editable[$fwid] = $framework
                        && has_capability('moodle/competency:competencymanage', $framework->get_context());
                }
                $pathsbyid[(int) $competency->get('id')] = $competency->get('path');
            }
            $breadcrumbs = helper::competency_breadcrumbs($pathsbyid, $context);
            foreach ($records as $competency) {
                $fwid = (int) $competency->get('competencyframeworkid');
                $cid = (int) $competency->get('id');
                $excludeids[] = $cid;
                $taxonomy = '';
                if (!empty($frameworks[$fwid])) {
                    $taxonomy = (string) (helper::get_taxonomy_at_level(
                        $frameworks[$fwid],
                        (int) $competency->get_level()
                    )['term'] ?? '');
                }
                $competencies[] = [
                    'id' => $cid,
                    'shortname' => plaintext::format($competency->get('shortname'), $context),
                    'idnumber' => (string) $competency->get('idnumber'),
                    'taxonomy' => $taxonomy,
                    'path' => $breadcrumbs[$cid]['path'] ?? '',
                    'frameworktag' => plaintext::format($frameworktags[$fwid], $context),
                    'frameworkid' => $fwid,
                    'canedit' => $editable[$fwid],
                    'first' => false,
                    'last' => false,
                ];
            }
            if (!empty($competencies)) {
                $competencies[0]['first'] = true;
                $competencies[count($competencies) - 1]['last'] = true;
            }
        }

        // Capabilities for the "open the core admin page" shortcuts in the participants modal
        // footer: each link only shows if the user can actually reach the page it opens.
        $syscontext = context_system::instance();
        $canassignroles = has_capability('moodle/role:manage', $syscontext);
        // Core's cohort page is context-aware (cohort/index.php?contextid=), and cohort:manage is a
        // course-category capability, so this one is judged in the resolved context; the client
        // appends that context to the link.
        $cancohortpage = has_capability('moodle/cohort:view', $context)
            || has_capability('moodle/cohort:manage', $context);
        $canuserpage = has_capability('moodle/user:update', $syscontext)
            || has_capability('moodle/user:delete', $syscontext);
        $canenrolpage = has_capability('moodle/site:config', $syscontext);

        $duedate = $selected ? (int) $selected->get('duedate') : 0;

        // Detail-pane metadata for the selected template: idnumber, description and the
        // type/tag custom-field chips, all read from the same metadata cache as the list.
        $selectedmeta = $selected ? ($metadatamap[$templateid] ?? []) : [];
        $selectedidnumber = (string) ($selectedmeta['idnumber'] ?? '');
        $selectedtype = (string) ($selectedmeta['type'] ?? '');
        $selectedtag1 = (string) ($selectedmeta['tag1'] ?? '');
        $selectedtag2 = (string) ($selectedmeta['tag2'] ?? '');
        // The plain spelling: the lang strings built from it below are printed escaped once.
        $selectedtypeplain = plaintext::format($selectedtype, $context);
        $selecteddisplaymode = '';
        if ($selected) {
            $displaymodeid = (int) ($selectedmeta['displaymode'] ?? constants::DISPLAYMODE_COMPETENCIES);
            $displaymodeoptions = constants::display_mode_options();
            $selecteddisplaymode = (string) ($displaymodeoptions[$displaymodeid] ?? '');
        }
        $selecteddescription = $selected ? format_text(
            (string) $selected->get('description'),
            (int) $selected->get('descriptionformat'),
            ['context' => $selected->get_context()]
        ) : '';
        $selecteddescriptionplain = trim(strip_tags($selecteddescription));

        // The detail header wears the template's custom colours (same fields as the
        // learner hero): the background is a 140deg gradient that darkens the base
        // colour, and the text/icons take the custom text colour. Both fall back to
        // the Moodle primary / white when the template has no custom colours set.
        $headerbg = ((string) ($selectedmeta['bgcolor'] ?? '')) ?: '#0f6cbf';
        $headertextcolor = ((string) ($selectedmeta['textcolor'] ?? '')) ?: '#ffffff';

        $PAGE->requires->js_call_amd('local_dimensions/central/plans', 'init');

        return [
            'contexttype' => $contexttype,
            'selectedcategoryid' => $categoryid,
            'contextid' => (int) $context->id,
            'competencyids' => implode(',', array_column($competencyfilters, 'id')),
            'competencyfilters' => $competencyfilters,
            'filteredbycompetency' => $filteredbycompetency,
            'needscategoryselection' => $needscategory,
            'hastemplates' => !empty($templateoptions),
            'hashiddentemplates' => $hashiddentemplates,
            'showhiddentoggle' => $hashiddentemplates ? [
                'id' => 'local-dimensions-plans-showdisabled',
                'label' => get_string('central_plans_showdisabled', 'local_dimensions'),
                'action' => 'toggle-disabled',
                'checked' => false,
            ] : null,
            'templates' => $templateoptions,
            'templatecount' => count($templateoptions),
            'canexport' => (int) (!$needscategory && !empty($templateoptions) && $cantemplateview),
            'selectedtemplateid' => $templateid,
            'selectedtemplatename' => $selected
                ? plaintext::format($selected->get('shortname'), $selected->get_context())
                : '',
            'selectedtemplateidnumber' => $selectedidnumber,
            'selectedtemplatehasidnumber' => $selectedidnumber !== '',
            'selectedtemplatedescription' => [
                'html' => $selecteddescription,
                'id' => 'local-dimensions-plans-desc-' . $templateid,
            ],
            'selectedtemplatehasdescription' => $selecteddescriptionplain !== '',
            'selectedtemplatetype' => $selectedtypeplain,
            'selectedtemplatetypechip' => get_string('central_plans_labelchip', 'local_dimensions', $selectedtypeplain),
            'selectedtemplatelisttitle' => get_string(
                'central_plans_competencylistlabelled',
                'local_dimensions',
                $selectedtypeplain
            ),
            'selectedtemplatehastype' => $selectedtype !== '',
            'selectedtemplatetag1' => plaintext::format($selectedtag1, $context),
            'selectedtemplatehastag1' => $selectedtag1 !== '',
            'selectedtemplatetag2' => plaintext::format($selectedtag2, $context),
            'selectedtemplatehastag2' => $selectedtag2 !== '',
            'selectedtemplatedisplaymode' => $selecteddisplaymode,
            'selectedtemplatedisplaymodechip' => get_string(
                'central_plans_displayformat',
                'local_dimensions',
                $selecteddisplaymode
            ),
            'selectedtemplatehasdisplaymode' => $selecteddisplaymode !== '',
            'headertextcolor' => $headertextcolor,
            'headerbgstop0' => $headerbg,
            'headerbgstop48' => helper::darken_hex($headerbg, 0.16),
            'headerbgstop100' => helper::darken_hex($headerbg, 0.34),
            'selectedtemplatevisible' => $selected ? (bool) $selected->get('visible') : false,
            'selectedtemplatehasduedate' => $duedate > 0,
            'selectedtemplateduedate' => $duedate > 0
                ? userdate($duedate, get_string('strftimedate', 'langconfig'))
                : '',
            'selectedtemplateplancount' => $selected
                ? (helper::count_plans_by_template([$templateid])[$templateid] ?? 0)
                : 0,
            'selectedtemplatecohortcount' => $selected
                ? (helper::count_cohorts_by_template([$templateid])[$templateid] ?? 0)
                : 0,
            'hascompetencies' => !empty($competencies),
            'competencies' => $competencies,
            'competencycount' => count($competencies),
            'excludeids' => implode(',', $excludeids),
            'canmanage' => (int) $canmanage,
            'canassignroles' => (int) $canassignroles,
            'cancohortpage' => (int) $cancohortpage,
            'canuserpage' => (int) $canuserpage,
            'canenrolpage' => (int) $canenrolpage,
        ];
    }
}
