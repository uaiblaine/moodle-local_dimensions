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
 * Full plan overview: the competency list or card grid, its filters, and each competency's detail loaded on demand.
 *
 * @module     local_dimensions/accordion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

define(
    ['core/ajax', 'core/templates', 'core/notification', 'core/str', 'core/modal', 'core/log',
        'local_dimensions/collapsible_description', 'local_dimensions/chip_filters',
        'local_dimensions/learner_prefs', 'local_dimensions/central/modal_expander', 'local_dimensions/filter_line',
        'core/pending', 'local_dimensions/plan_journey', 'local_dimensions/learner_cues'],
    function(Ajax, Templates, Notification, Str, Modal, Log, CollapsibleDescription, ChipFilters,
        LearnerPrefs, ModalExpander, Line, Pending, Journey, Cues) {
        'use strict';

        /* Which pane holds each competency's detail, rendered or on its way. It describes the DOM,
           not the data: a layout switch empties it, and every modal open or step builds a fresh
           pane that replaces its entry. A pane no longer listed here receives nothing, checked when
           the data arrives and again when the strings do, so a torn-down pane never regains rendered
           ids. */
        const detailPanes = new Map();

        /* What has been fetched for each competency, as a promise of [summary, courses], for the
           life of the page. Re-rendering a pane - a modal step back, a card reopened, a layout
           switch - reuses it instead of calling both web services again. The one action on this
           page that changes that data is a review request, which forgets it (see initEvidenceList);
           any new in-detail action that writes competency state must forget it the same way. A
           rating made elsewhere shows on the next page load. A failed fetch is forgotten too, so
           the next open retries. */
        const competencyData = new Map();

        /* The competencies whose view this page has already logged. Kept apart from the data cache
           on purpose: a review request forgets a competency's data and its next render refetches,
           so a log tied to fetches would count that as a second view. Never cleared - a new page
           load logs again, as core's pages do. */
        const loggedViews = new Set();

        /* The filter line's scope: "To do" and "All", a radio group whose chosen cell carries
           aria-checked (templates/filter_line.mustache). Scoped to the line's region, because the
           chip filters' buttons share none of its hooks but do share its look. */
        const SCOPE_CELL_SELECTOR = '[data-region="local-dimensions-line-scope"] [data-filter]';

        /* The filter line's favourites star: one aria-pressed toggle, the favourites-only filter. */
        const STAR_SELECTOR = '[data-region="local-dimensions-line-star"]';

        /* What the count of the rows left is spoken with. */
        const COUNT_STRINGS = {one: 'line_count_competencies_one', many: 'line_count_competencies'};

        /* Whether a change of the list is the reader's: false until init() has applied the stored view. */
        let countSpeaks = false;

        /* The chip filters' container on this page, which the panel's counts are painted into. */
        const CHIP_CONTAINER_ID = 'local-dimensions-viewplan-chip-filters';

        /* Each row's chip values, parsed once: the counts read them for every control on every pass. */
        const rowValues = new WeakMap();

        /* The two ruleoutcome values that conclude or advance a competency, OUTCOME_RECOMMEND and
           OUTCOME_COMPLETE (same values in core_competency\course_competency and
           course_module_competency). The other two stay unbadged: OUTCOME_EVIDENCE is the default
           core gives every new link, so badging it would mark nearly every card instead of the few
           that decide anything. */
        const OUTCOME_RECOMMEND = 2;
        const OUTCOME_COMPLETE = 3;

        /* Panels need document-unique ids for aria-controls, and one course can hang off
           several competencies in the same plan, so the course id alone would collide. */
        let activitiesPanelSeq = 0;

        // Display settings (loaded from page).
        let displaySettings = {
            showdescription: true,
            showtaxonomycard: false,
            showpath: false,
            showrelated: false,
            showrelatedlink: false,
            viewcompetencyurl: '',
            showevidence: true,
            enableevidencesubmitbutton: false,
            showlockeddate: false,
            lockedcardmode: 'blocked',
            opencompetencyid: 0
        };

        /**
         * Log a competency view the way tool_lp's user competency popup does, once per page load.
         *
         * Core has one event for a completed plan and another for every other status, and refuses
         * the wrong one, so the summary's own plan state picks the web service. Fire and forget: a
         * log that fails must never reach the learner, so the failure goes to the console only.
         *
         * @param {Object} summary The parsed competency summary, carrying plan.iscompleted and plan.userid
         * @param {number} competencyId The competency ID
         * @param {number} planId The plan ID
         */
        function logCompetencyView(summary, competencyId, planId) {
            const key = planId + '-' + competencyId;
            if (loggedViews.has(key) || !summary || !summary.plan) {
                return;
            }
            loggedViews.add(key);

            const methodname = summary.plan.iscompleted
                ? 'core_competency_user_competency_plan_viewed'
                : 'core_competency_user_competency_viewed_in_plan';
            Ajax.call([{
                methodname: methodname,
                args: {
                    competencyid: competencyId,
                    userid: Number.parseInt(summary.plan.userid, 10),
                    planid: planId
                }
            }])[0].catch(function(error) {
                Log.debug('local_dimensions/accordion: competency view not logged: ' + (error && error.message));
            });
        }

        /**
         * The key a competency's fetched data is cached under.
         *
         * @param {number} competencyId The competency ID
         * @param {number} planId The plan ID
         * @return {string}
         */
        function competencyDataKey(competencyId, planId) {
            return planId + '-' + competencyId;
        }

        /**
         * Fetch a competency's summary and course cards, once per page until forgotten.
         *
         * @param {number} competencyId The competency ID
         * @param {number} planId The plan ID
         * @return {Promise} Resolves to [summary, courses]
         */
        function fetchCompetencyData(competencyId, planId) {
            const key = competencyDataKey(competencyId, planId);
            if (competencyData.has(key)) {
                return competencyData.get(key);
            }

            // Call both webservices in parallel.
            // The plugin's wrapper returns tool_lp_data_for_user_competency_summary_in_plan's data as a
            // JSON string; see classes/external/get_user_competency_summary_in_plan.php for why.
            const summaryPromise = Ajax.call([{
                methodname: 'local_dimensions_get_user_competency_summary_in_plan',
                args: {
                    competencyid: competencyId,
                    planid: planId
                }
            }])[0].then(function(response) {
                return JSON.parse(response);
            });

            // The plugin's service, not tool_lp's course list: it applies the enrolment-filter cascade
            // (competency -> plan template -> site) server-side and returns what the course cards need.
            const coursesPromise = Ajax.call([{
                methodname: 'local_dimensions_get_competency_courses',
                args: {competencyid: competencyId, planid: planId}
            }])[0];

            const request = Promise.all([summaryPromise, coursesPromise]);
            competencyData.set(key, request);

            /* A failure is not data. Forget it, unless a review request has already forgotten it and
               a newer request taken its place. The caller still sees the rejection. */
            request.catch(function() {
                if (competencyData.get(key) === request) {
                    competencyData.delete(key);
                }
            });
            return request;
        }

        /**
         * Show a pane's failure box, an alert whose Retry button loads the pane again.
         *
         * @param {HTMLElement|null} box The box
         * @param {Error} error What failed, for the console
         * @param {Function} retry Loads the pane again; it hides the box and shows the spinner
         */
        function showLoadError(box, error, retry) {
            Log.debug('local_dimensions/accordion: a pane could not be loaded: ' + (error && error.message));
            if (!box) {
                return;
            }
            const holder = box.parentElement;
            box.style.display = 'block';
            // Assigned, not added: a pane closed on its failure and opened again keeps one handler.
            box.querySelector('[data-action="retry-load"]').onclick = function() {
                retry();
                // The button went with the box: the pane holds the focus while it loads again.
                Cues.focusFirst(holder);
            };
        }

        /**
         * Render a competency's detail into a pane, fetching it only when this page has not yet.
         *
         * @param {HTMLElement} contentElement The accordion content element
         * @param {number} competencyId The competency ID
         * @param {number} planId The plan ID
         */
        function loadCompetencySummary(contentElement, competencyId, planId) {
            const loadingEl = contentElement.querySelector('.local-dimensions-competency-summary-loading');
            const contentEl = contentElement.querySelector('.local-dimensions-competency-summary-content');
            const errorEl = contentElement.querySelector('.local-dimensions-competency-summary-error');

            // This pane already holds the detail, or is waiting for it.
            if (detailPanes.get(competencyId) === contentElement) {
                return;
            }
            detailPanes.set(competencyId, contentElement);

            // Show loading state.
            if (loadingEl) {
                loadingEl.style.display = 'block';
            }
            if (contentEl) {
                contentEl.style.display = 'none';
            }
            if (errorEl) {
                errorEl.style.display = 'none';
            }

            fetchCompetencyData(competencyId, planId).then(function(results) {
                // Torn down, or replaced by a later modal step, while the data was on its way.
                if (detailPanes.get(competencyId) !== contentElement) {
                    return null;
                }
                const summaryResponse = results[0];
                const coursesResponse = results[1];

                // Hide loading.
                if (loadingEl) {
                    loadingEl.style.display = 'none';
                }

                // Render the summary content (including course cards).
                const rendered = renderCompetencySummary(contentEl, summaryResponse, coursesResponse, planId, function() {
                    return detailPanes.get(competencyId) === contentElement;
                });

                /* Only once the summary has arrived: a failed load logs nothing, and the summary
                   request has already created any missing user competency row, so the log call
                   cannot race it to the insert. */
                logCompetencyView(summaryResponse, competencyId, planId);
                return rendered;
            }).catch(function(error) {
                if (detailPanes.get(competencyId) !== contentElement) {
                    return;
                }
                // Let the next open of this pane try again.
                detailPanes.delete(competencyId);

                // Hide loading, show error.
                if (loadingEl) {
                    loadingEl.style.display = 'none';
                }
                showLoadError(errorEl, error, function() {
                    loadCompetencySummary(contentElement, competencyId, planId);
                });
            });
        }

        /**
         * Render the competency summary content.
         *
         * @param {HTMLElement} contentEl The content container element
         * @param {Object} data The data from the webservice
         * @param {Array} courses The course cards from local_dimensions_get_competency_courses
         * @param {number} planId The plan ID (used for related competency links)
         * @param {Function} isCurrent Whether contentEl is still the pane that asked, checked again once the strings arrive
         * @return {Promise} Promise that resolves when rendering is complete
         */
        function renderCompetencySummary(contentEl, data, courses, planId, isCurrent) {
            if (!contentEl) {
                return Promise.resolve(null);
            }

            // Fetch all required language strings first.
            return Str.get_strings([
                {key: 'rating_label', component: 'local_dimensions'},
                {key: 'evidence_label', component: 'local_dimensions'},
                {key: 'yes', component: 'local_dimensions'},
                {key: 'no', component: 'local_dimensions'},
                {key: 'related_dimensions', component: 'local_dimensions'},
                {key: 'rules_sr_progress_items', component: 'local_dimensions'},
                {key: 'evidence_type_manual', component: 'local_dimensions'},
                {key: 'evidence_type_activity', component: 'local_dimensions'},
                {key: 'evidence_type_coursegrade', component: 'local_dimensions'},
                {key: 'evidence_type_prior', component: 'local_dimensions'},
                {key: 'evidence_type_other', component: 'local_dimensions'},
                {key: 'no_evidence', component: 'local_dimensions'},
                {key: 'related_content', component: 'local_dimensions'},
                {key: 'assessment_status', component: 'local_dimensions'},
                {key: 'description_label', component: 'local_dimensions'},
                {key: 'taxonomy_whatis', component: 'local_dimensions'},
                {key: 'show_more', component: 'local_dimensions'},
                {key: 'show_less', component: 'local_dimensions'},
                {key: 'proficiency', component: 'local_dimensions'},
                {key: 'outcome_complete', component: 'local_dimensions'},
                {key: 'strftimedatefullshort', component: 'core_langconfig'},
                {key: 'evidence_slider_prev', component: 'local_dimensions'},
                {key: 'evidence_slider_next', component: 'local_dimensions'},
                {key: 'competency_path', component: 'local_dimensions'},
                {key: 'evidence_details', component: 'local_dimensions'},
                {key: 'evidence_note', component: 'local_dimensions'},
                {key: 'evidence_link', component: 'local_dimensions'},
                {key: 'evidence_grade', component: 'local_dimensions'},
                {key: 'evidence_author', component: 'local_dimensions'},
                {key: 'evidence_date', component: 'local_dimensions'},
                {key: 'evidence_view_details', component: 'local_dimensions'},
                {key: 'evidence_open_link', component: 'local_dimensions'},
                {key: 'rules_tab', component: 'local_dimensions'},
                {key: 'rules_progress', component: 'local_dimensions'},
                {key: 'rules_total_competencies', component: 'local_dimensions'},
                {key: 'rules_required_tag', component: 'local_dimensions'},
                {key: 'rules_assessment_prefix', component: 'local_dimensions'},
                {key: 'rules_pts', component: 'local_dimensions'},
                {key: 'evidence_submit', component: 'local_dimensions'},
                {key: 'rules_todo', component: 'local_dimensions'},
                {key: 'rules_info_title', component: 'local_dimensions'},
                {key: 'rules_missing_mandatory_notice', component: 'local_dimensions'},
                {key: 'rules_filter_label', component: 'local_dimensions'},
                {key: 'rules_filter_all', component: 'local_dimensions'},
                {key: 'rules_filter_required', component: 'local_dimensions'},
                {key: 'rules_sr_alert', component: 'local_dimensions'},
                {key: 'rules_sr_proficient', component: 'local_dimensions'},
                {key: 'rules_sr_inprogress', component: 'local_dimensions'},
                {key: 'rules_sr_todo', component: 'local_dimensions'},
                {key: 'rules_sr_progress', component: 'local_dimensions'},
                {key: 'proficient', component: 'local_dimensions'},
                {key: 'status_notyetrated', component: 'local_dimensions'},
                {key: 'status_notyetproficient', component: 'local_dimensions'},
                {key: 'evidence_type_rule', component: 'local_dimensions'},
                {key: 'evidence_rule_completed', component: 'local_dimensions'},
                {key: 'evidence_rule_viewrule', component: 'local_dimensions'},
                {key: 'evidence_rule_stale', component: 'local_dimensions'},
                {key: 'evidence_rule_sendreview', component: 'local_dimensions'},
                {key: 'evidence_rule_reviewsent', component: 'local_dimensions'},
                {key: 'scale_about', component: 'local_dimensions'},
                {key: 'evidence_position', component: 'local_dimensions'},
                {key: 'taxonomy_def_behaviour', component: 'local_dimensions'},
                {key: 'taxonomy_def_competency', component: 'local_dimensions'},
                {key: 'taxonomy_def_concept', component: 'local_dimensions'},
                {key: 'taxonomy_def_domain', component: 'local_dimensions'},
                {key: 'taxonomy_def_indicator', component: 'local_dimensions'},
                {key: 'taxonomy_def_level', component: 'local_dimensions'},
                {key: 'taxonomy_def_outcome', component: 'local_dimensions'},
                {key: 'taxonomy_def_practice', component: 'local_dimensions'},
                {key: 'taxonomy_def_proficiency', component: 'local_dimensions'},
                {key: 'taxonomy_def_skill', component: 'local_dimensions'},
                {key: 'taxonomy_def_value', component: 'local_dimensions'},
                {key: 'outcome_recommend', component: 'local_dimensions'},
                {key: 'activities_count', component: 'local_dimensions'},
                {key: 'activities_count_one', component: 'local_dimensions'},
                {key: 'progress_tab', component: 'local_dimensions'},
                {key: 'evidence_journey', component: 'local_dimensions'},
                {key: 'view_detailed_progress', component: 'local_dimensions'},
                {key: 'learn_more', component: 'local_dimensions'},
                {key: 'available_at', component: 'local_dimensions'},
                {key: 'course_completed', component: 'local_dimensions'},
                {key: 'item_not_completed', component: 'local_dimensions'},
                {key: 'go_to_activity', component: 'local_dimensions'},
                {key: 'access_content', component: 'local_dimensions'},
                {key: 'aria_completion_percentage', component: 'local_dimensions'},
                {key: 'evidence_hasfiles', component: 'local_dimensions'},
                {key: 'course_card_progress', component: 'local_dimensions'},
                {key: 'locked', component: 'local_dimensions'},
                {key: 'error_loading_rules', component: 'local_dimensions'},
                {key: 'course_load_retry', component: 'local_dimensions'}
            ]).then(function(strings) {
                const strMap = {
                    ratingLabel: strings[0],
                    evidenceLabel: strings[1],
                    yesStr: strings[2],
                    noStr: strings[3],
                    relatedDimensions: strings[4],
                    rulesSrProgressItems: strings[5],
                    evidenceTypeManual: strings[6],
                    evidenceTypeActivity: strings[7],
                    evidenceTypeCoursegrade: strings[8],
                    evidenceTypePrior: strings[9],
                    evidenceTypeOther: strings[10],
                    noEvidence: strings[11],
                    relatedContent: strings[12],
                    assessmentStatus: strings[13],
                    descriptionLabel: strings[14],
                    taxonomyWhatIs: strings[15],
                    showMore: strings[16],
                    showLess: strings[17],
                    proficiencyLabel: strings[18],
                    outcomeComplete: strings[19],
                    dateFormat: strings[20],
                    sliderPrev: strings[21],
                    sliderNext: strings[22],
                    pathBreadcrumbLabel: strings[23],
                    evidenceDetails: strings[24],
                    evidenceNote: strings[25],
                    evidenceLink: strings[26],
                    evidenceGrade: strings[27],
                    evidenceAuthor: strings[28],
                    evidenceDate: strings[29],
                    evidenceViewDetails: strings[30],
                    evidenceOpenLink: strings[31],
                    rulesTab: strings[32],
                    rulesProgress: strings[33],
                    rulesTotalCompetencies: strings[34],
                    rulesRequiredTag: strings[35],
                    rulesAssessmentPrefix: strings[36],
                    rulesPts: strings[37],
                    evidenceSubmit: strings[38],
                    rulesTodo: strings[39],
                    rulesInfoTitle: strings[40],
                    rulesMissingMandatoryNotice: strings[41],
                    rulesFilterLabel: strings[42],
                    rulesFilterAll: strings[43],
                    rulesFilterRequired: strings[44],
                    rulesSrAlert: strings[45],
                    rulesSrProficient: strings[46],
                    rulesSrInprogress: strings[47],
                    rulesSrTodo: strings[48],
                    rulesSrProgress: strings[49],
                    proficientLabel: strings[50],
                    statusNotYetRated: strings[51],
                    statusNotYetProficient: strings[52],
                    evidenceTypeRule: strings[53],
                    evidenceRuleCompleted: strings[54],
                    evidenceRuleViewRule: strings[55],
                    evidenceRuleStale: strings[56],
                    evidenceRuleSendReview: strings[57],
                    evidenceRuleReviewSent: strings[58],
                    scaleAbout: strings[59],
                    evidencePosition: strings[60],
                    taxonomyDefinitions: {
                        behaviour: strings[61],
                        competency: strings[62],
                        concept: strings[63],
                        domain: strings[64],
                        indicator: strings[65],
                        level: strings[66],
                        outcome: strings[67],
                        practice: strings[68],
                        proficiency: strings[69],
                        skill: strings[70],
                        value: strings[71],
                        behavior: strings[61]
                    },
                    outcomeRecommend: strings[72],
                    activitiesCount: strings[73],
                    activitiesCountOne: strings[74],
                    progressTab: strings[75],
                    evidenceJourney: strings[76],
                    viewDetailedProgress: strings[77],
                    learnMore: strings[78],
                    availableAt: strings[79],
                    courseCompleted: strings[80],
                    notCompleted: strings[81],
                    goToActivity: strings[82],
                    accessContent: strings[83],
                    ariaSectionProgress: strings[84],
                    evidenceHasFiles: strings[85],
                    courseCardProgress: strings[86],
                    locked: strings[87],
                    rulesLoadError: strings[88],
                    loadRetry: strings[89]
                };

                /* The strings can be a network round trip of their own, and a layout switch landing
                   during it tears this pane down: writing now would put rendered ids back into it. */
                if (!isCurrent()) {
                    return null;
                }

                const summaryState = getSummaryState(data, courses);
                let html = '<div class="local-dimensions-competency-detail">';
                html += renderSummaryTabs(summaryState, strMap, planId);

                html += '</div>';

                // Show the content.
                contentEl.innerHTML = html;
                contentEl.style.display = 'block';

                // Attach tab listeners.
                attachTabListeners(contentEl, strMap);

                // Activate collapsible description wrappers (30vh max-height + toggle).
                CollapsibleDescription.refresh(contentEl);


                // A competency's own scaleconfiguration is null when it inherits the framework's; the
                // competency summary (tool_lp's competency_summary_exporter) carries the resolved one.
                const scaleConfig = summaryState.comp?.scaleconfiguration
                    || summaryState.competencyData?.scaleconfiguration
                    || null;
                initEvidenceList(contentEl, summaryState.ucs ? summaryState.ucs.evidence : [], strMap, scaleConfig,
                    summaryState.ucs, planId);
                initScaleAbout(contentEl, strMap, summaryState.scaleDescription);
                initTaxonomyDefinition(contentEl, strMap);

                // Initialize course scroll navigation and the per-card activity disclosures.
                initCourseScroll(contentEl);
                initActivityDisclosures(contentEl);

                // If the Rules tab is currently active (first tab), trigger lazy load immediately.
                const activeRulesPane = contentEl.querySelector('.local-dimensions-tab-pane-rules.active');
                if (activeRulesPane) {
                    loadRulesTabIfNeeded(activeRulesPane, strMap);
                }

                return null;
            });
        }

        /**
         * Whether the competency has a path to show in the footnote.
         *
         * Mirrors renderDescriptionFootnote(), which draws no path when the framework shortname
         * is empty, so the Description tab is not opened for nothing.
         *
         * @param {Object} comp The competency record
         * @param {Object} competencyData The wrapped competency data (competency + framework)
         * @return {boolean} True when there is a framework shortname
         */
        function hasCompetencyPath(comp, competencyData) {
            return !!(comp && displaySettings.showpath && competencyData?.framework?.shortname);
        }

        /**
         * Build the render state used by the summary tabs.
         *
         * @param {Object} data The competency summary payload
         * @param {Array} courses Course list
         * @return {Object} Normalized summary state
         */
        function getSummaryState(data, courses) {
            const ucs = data.usercompetencysummary;
            const competencyData = ucs ? ucs.competency : null;
            const comp = competencyData ? competencyData.competency : null;
            const visibleCourses = (courses || []).filter(function(course) {
                return course.visible == 1;
            });
            const primaryTaxonomy = getPrimaryTaxonomy(competencyData);
            const hasStatus = !!(ucs && (ucs.usercompetency || ucs.usercompetencyplan));
            const hasDesc = !!(comp && displaySettings.showdescription && comp.description);
            const hasTaxonomyCard = !!(displaySettings.showtaxonomycard && primaryTaxonomy?.term);
            const hasPath = hasCompetencyPath(comp, competencyData);
            const hasRelated = !!(
                comp && displaySettings.showrelated && competencyData?.relatedcompetencies
                && competencyData.relatedcompetencies.length > 0
            );
            const hasEvidence = !!(ucs && displaySettings.showevidence);
            const hasRules = !!(
                comp?.ruleoutcome && Number.parseInt(comp.ruleoutcome, 10) !== 0 && comp.ruletype
            );
            const hasCourses = visibleCourses.length > 0;

            return {
                ucs: ucs,
                competencyData: competencyData,
                comp: comp,
                // Injected by the plugin's WS wrapper onto usercompetencysummary.competency.
                scaleDescription: (competencyData && competencyData.scaledescription) || '',
                visibleCourses: visibleCourses,
                primaryTaxonomy: primaryTaxonomy,
                hasCourses: hasCourses,
                hasStatus: hasStatus,
                hasDesc: hasDesc,
                hasTaxonomyCard: hasTaxonomyCard,
                hasPath: hasPath,
                hasRelated: hasRelated,
                hasEvidence: hasEvidence,
                hasRules: hasRules
            };
        }

        /**
         * Return the visible tabs for the summary.
         *
         * @param {Object} summaryState Normalized summary state
         * @param {Object} strMap Language strings map
         * @return {Array} Visible tabs
         */
        function buildSummaryTabs(summaryState, strMap) {
            const tabs = [];

            if (summaryState.hasCourses) {
                tabs.push({
                    id: 'courses',
                    label: strMap.relatedContent,
                    count: summaryState.visibleCourses.length
                });
            }
            if (summaryState.hasDesc || summaryState.hasTaxonomyCard || summaryState.hasPath || summaryState.hasRelated) {
                tabs.push({id: 'description', label: strMap.descriptionLabel});
            }
            if (summaryState.hasStatus || summaryState.hasEvidence) {
                tabs.push({id: 'progress', label: strMap.progressTab});
            }
            if (summaryState.hasRules) {
                tabs.push({id: 'rules', label: strMap.rulesTab});
            }

            return tabs;
        }

        /**
         * Render the full tabs wrapper for the summary.
         *
         * @param {Object} summaryState Normalized summary state
         * @param {Object} strMap Language strings map
         * @param {number} planId Plan ID
         * @return {string} HTML
         */
        function renderSummaryTabs(summaryState, strMap, planId) {
            const tabs = buildSummaryTabs(summaryState, strMap);

            if (tabs.length === 0 || !summaryState.comp) {
                return '';
            }

            let html = '<div class="local-dimensions-tabs-wrapper">';
            html += renderSummaryTabNavigation(tabs, summaryState.comp.id);
            html += renderSummaryTabPanes(summaryState, tabs, strMap, planId);
            html += '</div>';

            return html;
        }

        /**
         * Render the summary tab buttons.
         *
         * @param {Array} tabs Visible tabs
         * @param {number} competencyId Competency ID
         * @return {string} HTML
         */
        function renderSummaryTabNavigation(tabs, competencyId) {
            let html = '<div class="local-dimensions-tabs-nav" role="tablist">';

            tabs.forEach(function(tab, idx) {
                const isActive = idx === 0;
                html += '<button type="button" class="local-dimensions-tab-btn' + (isActive ? ' active' : '') + '"';
                html += ' role="tab"';
                html += ' id="local-dimensions-tab-' + tab.id + '-' + competencyId + '"';
                html += ' aria-selected="' + (isActive ? 'true' : 'false') + '"';
                html += ' aria-controls="local-dimensions-tabpane-' + tab.id + '-' + competencyId + '"';
                html += ' tabindex="' + (isActive ? '0' : '-1') + '"';
                html += ' data-tab="' + tab.id + '">';
                html += escapeHtml(tab.label);
                if (tab.count) {
                    html += '<span class="local-dimensions-tab-count">' + tab.count + '</span>';
                }
                html += '</button>';
            });

            html += '</div>';
            return html;
        }

        /**
         * Render the summary tab panes.
         *
         * @param {Object} summaryState Normalized summary state
         * @param {Array} tabs Visible tabs
         * @param {Object} strMap Language strings map
         * @param {number} planId Plan ID
         * @return {string} HTML
         */
        function renderSummaryTabPanes(summaryState, tabs, strMap, planId) {
            let html = '<div class="local-dimensions-tabs-content">';

            if (summaryState.hasCourses) {
                html += renderCoursesPane(summaryState, tabs, strMap, planId);
            }
            if (summaryState.hasDesc || summaryState.hasTaxonomyCard || summaryState.hasPath || summaryState.hasRelated) {
                html += renderDescriptionPane(summaryState, tabs, strMap, planId);
            }
            if (summaryState.hasStatus || summaryState.hasEvidence) {
                html += renderProgressPane(summaryState, tabs, strMap);
            }
            if (summaryState.hasRules) {
                html += renderRulesPane(summaryState, tabs, strMap, planId);
            }

            html += '</div>';
            return html;
        }

        /**
         * Render the related-content tab pane.
         *
         * @param {Object} summaryState Normalized summary state
         * @param {Array} tabs Visible tabs
         * @param {Object} strMap Language strings map
         * @param {number} planId The plan ID (for the tracker footer link)
         * @return {string} HTML
         */
        function renderCoursesPane(summaryState, tabs, strMap, planId) {
            const isFirst = tabs[0].id === 'courses';
            let html = '<div class="local-dimensions-tab-pane local-dimensions-tab-pane-courses' +
                (isFirst ? ' active' : '') + '"';
            html += ' id="local-dimensions-tabpane-courses-' + summaryState.comp.id + '" data-tab="courses"';
            html += ' role="tabpanel" aria-labelledby="local-dimensions-tab-courses-' + summaryState.comp.id + '">';
            html += renderCourseCardsScrollable(
                summaryState.visibleCourses,
                strMap,
                summaryState.comp.id,
                planId
            );
            html += '</div>';
            return html;
        }

        /**
         * Render the description tab pane.
         *
         * @param {Object} summaryState Normalized summary state
         * @param {Array} tabs Visible tabs
         * @param {Object} strMap Language strings map
         * @param {number} planId Plan ID
         * @return {string} HTML
         */
        function renderDescriptionPane(summaryState, tabs, strMap, planId) {
            const isFirst = tabs[0].id === 'description';
            let html = '<div class="local-dimensions-tab-pane local-dimensions-tab-pane-description' +
                (isFirst ? ' active' : '') + '"';
            html += ' id="local-dimensions-tabpane-description-' + summaryState.comp.id + '" data-tab="description"';
            html += ' role="tabpanel" aria-labelledby="local-dimensions-tab-description-' + summaryState.comp.id + '">';
            html += '<div class="local-dimensions-desc-layout">';

            if (summaryState.hasDesc) {
                html += renderDescriptionSection(summaryState.comp.description, strMap, summaryState.comp.id);
            }
            if (summaryState.hasRelated) {
                html += renderRelatedCompetencies(summaryState.competencyData, strMap, planId);
            }
            html += renderDescriptionFootnote(
                summaryState.competencyData,
                summaryState.hasTaxonomyCard ? summaryState.primaryTaxonomy : null,
                summaryState.hasPath,
                strMap
            );

            html += '</div>';
            html += '</div>';
            return html;
        }

        /**
         * Render the progress tab pane: where the learner stands, then what produced it.
         *
         * @param {Object} summaryState Normalized summary state
         * @param {Array} tabs Visible tabs
         * @param {Object} strMap Language strings map
         * @return {string} HTML
         */
        function renderProgressPane(summaryState, tabs, strMap) {
            const scaleConfig = summaryState.comp?.scaleconfiguration
                || summaryState.competencyData?.scaleconfiguration
                || null;
            const isFirst = tabs[0].id === 'progress';
            let html = '<div class="local-dimensions-tab-pane local-dimensions-tab-pane-progress' +
                (isFirst ? ' active' : '') + '"';
            html += ' id="local-dimensions-tabpane-progress-' + summaryState.comp.id + '" data-tab="progress"';
            html += ' role="tabpanel" aria-labelledby="local-dimensions-tab-progress-' + summaryState.comp.id + '">';

            if (summaryState.hasStatus) {
                html += renderStatusSection(summaryState.ucs, strMap, summaryState.scaleDescription);
            }
            if (summaryState.hasEvidence) {
                html += renderEvidenceList(summaryState.ucs, strMap, scaleConfig);
                html += renderEvidenceSubmit(summaryState, strMap);
            }

            html += '</div>';
            return html;
        }

        /**
         * Render the "submit prior learning evidence" button, when the admin enabled it.
         *
         * @param {Object} summaryState Normalized summary state
         * @param {Object} strMap Language strings map
         * @return {string} HTML, empty when the setting or the capability is off
         */
        function renderEvidenceSubmit(summaryState, strMap) {
            if (!displaySettings.enableevidencesubmitbutton) {
                return '';
            }
            const uc = summaryState.ucs.usercompetency || summaryState.ucs.usercompetencyplan;
            if (!uc || !uc.userid) {
                return '';
            }

            const evidenceUrl = M.cfg.wwwroot + '/admin/tool/lp/user_evidence_list.php?userid=' + uc.userid;
            let html = '<div class="local-dimensions-evidence-submit-wrapper">';
            html += '<a href="' + escapeHtml(evidenceUrl) + '" class="local-dimensions-evidence-submit-btn">';
            html += escapeHtml(strMap.evidenceSubmit);
            html += '</a>';
            html += '</div>';
            return html;
        }

        /**
         * Render the lazy-loaded rules tab pane.
         *
         * @param {Object} summaryState Normalized summary state
         * @param {Array} tabs Visible tabs
         * @param {Object} strMap Language strings map
         * @param {number} planId Plan ID
         * @return {string} HTML
         */
        function renderRulesPane(summaryState, tabs, strMap, planId) {
            const isFirst = tabs[0].id === 'rules';
            let html = '<div class="local-dimensions-tab-pane local-dimensions-tab-pane-rules' + (isFirst ? ' active' : '') + '"';
            html += ' id="local-dimensions-tabpane-rules-' + summaryState.comp.id + '" data-tab="rules"';
            html += ' role="tabpanel" aria-labelledby="local-dimensions-tab-rules-' + summaryState.comp.id + '"';
            html += ' data-competency-id="' + summaryState.comp.id + '"';
            html += ' data-plan-id="' + planId + '">';
            html += '<div class="local-dimensions-rules-loading" role="status" aria-live="polite">';
            html += '<i class="fa fa-spinner fa-spin" aria-hidden="true"></i>';
            html += '<span class="visually-hidden">' + escapeHtml(strMap.rulesTab) + '</span>';
            html += '</div>';
            html += '<div class="local-dimensions-rules-content" style="display:none;"></div>';
            html += '<div class="local-dimensions-rules-error alert alert-danger" role="alert" style="display:none;">';
            html += '<p class="mb-2">' + escapeHtml(strMap.rulesLoadError) + '</p>';
            html += '<button type="button" class="btn btn-sm btn-outline-secondary" data-action="retry-load">' +
                escapeHtml(strMap.loadRetry) + '</button>';
            html += '</div>';
            html += '</div>';
            return html;
        }

        /**
         * Attach tab click listeners for switching between panes.
         *
         * @param {HTMLElement} contentEl The content container element
         * @param {Object} strMap Language strings map
         */
        function attachTabListeners(contentEl, strMap) {
            const tabBtns = contentEl.querySelectorAll('.local-dimensions-tab-btn');

            /**
             * Activate a specific tab and its corresponding pane.
             *
             * @param {HTMLElement} btn The tab button to activate
             * @param {boolean} setFocus Whether to move focus to the tab
             */
            function activateTab(btn, setFocus) {
                const tabId = btn.dataset.tab;
                const wrapper = btn.closest('.local-dimensions-tabs-wrapper');
                if (!wrapper) {
                    return;
                }

                // Deactivate all tabs in this wrapper.
                wrapper.querySelectorAll('.local-dimensions-tab-btn').forEach(function(b) {
                    b.classList.remove('active');
                    b.setAttribute('aria-selected', 'false');
                    b.setAttribute('tabindex', '-1');
                });

                // Deactivate all panes.
                wrapper.querySelectorAll('.local-dimensions-tab-pane').forEach(function(p) {
                    p.classList.remove('active');
                });

                // Activate clicked tab.
                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');
                btn.setAttribute('tabindex', '0');

                if (setFocus) {
                    btn.focus();
                }

                // Activate corresponding pane.
                const pane = wrapper.querySelector('.local-dimensions-tab-pane[data-tab="' + tabId + '"]');
                if (pane) {
                    pane.classList.add('active');
                    refreshScrollableControls(pane);

                    // Lazy-load Rules tab content on first activation.
                    if (tabId === 'rules' && strMap) {
                        loadRulesTabIfNeeded(pane, strMap);
                    }
                }
            }

            tabBtns.forEach(function(btn) {
                btn.addEventListener('click', function() {
                    activateTab(this, false);
                });

                // Keyboard navigation: arrow keys, Home, End (ARIA Authoring Practices).
                btn.addEventListener('keydown', function(e) {
                    const wrapper = this.closest('.local-dimensions-tabs-wrapper');
                    if (!wrapper) {
                        return;
                    }
                    const tabs = Array.from(wrapper.querySelectorAll('.local-dimensions-tab-btn'));
                    const idx = tabs.indexOf(this);
                    let newIdx = -1;

                    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                        newIdx = (idx + 1) % tabs.length;
                    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                        newIdx = (idx - 1 + tabs.length) % tabs.length;
                    } else if (e.key === 'Home') {
                        newIdx = 0;
                    } else if (e.key === 'End') {
                        newIdx = tabs.length - 1;
                    }

                    if (newIdx >= 0) {
                        e.preventDefault();
                        activateTab(tabs[newIdx], true);
                    }
                });
            });
        }

        /**
         * Refresh arrow visibility for scrollable controls when hidden content becomes visible.
         *
         * @param {HTMLElement} container Visible pane/container
         */
        function refreshScrollableControls(container) {
            if (!container) {
                return;
            }

            const refresh = function() {
                container
                    .querySelectorAll('.local-dimensions-courses-scroll-wrapper')
                    .forEach(function(wrapper) {
                        if (typeof wrapper._dimsUpdateArrows === 'function') {
                            wrapper._dimsUpdateArrows();
                        }
                    });
            };

            if (globalThis.requestAnimationFrame) {
                globalThis.requestAnimationFrame(refresh);
            } else {
                refresh();
            }

            // Secondary pass to catch late layout updates (fonts/images).
            setTimeout(refresh, 120);
        }

        /* Fetched rule data, as a promise of the parsed payload, for the life of the page. Whether a
           pane has asked for it is marked on the pane itself: every detail render builds a new rules
           pane, and a page-wide marker would leave each one after the first on its spinner. */
        const ruleData = new Map();

        /**
         * Fill a Rules tab pane on its first activation, fetching only when this page has not yet.
         *
         * @param {HTMLElement} pane The rules tab pane element
         * @param {Object} strMap Language strings map
         */
        function loadRulesTabIfNeeded(pane, strMap) {
            if (pane.hasAttribute('data-rules-requested')) {
                return;
            }
            pane.setAttribute('data-rules-requested', '1');

            const competencyId = Number.parseInt(pane.dataset.competencyId, 10);
            const planId = Number.parseInt(pane.dataset.planId, 10);
            const loadingEl = pane.querySelector('.local-dimensions-rules-loading');
            const contentEl = pane.querySelector('.local-dimensions-rules-content');
            const errorEl = pane.querySelector('.local-dimensions-rules-error');

            if (!competencyId || !planId) {
                if (loadingEl) {
                    loadingEl.style.display = 'none';
                }
                return;
            }

            if (loadingEl) {
                loadingEl.style.display = 'block';
            }
            if (errorEl) {
                errorEl.style.display = 'none';
            }

            const key = competencyDataKey(competencyId, planId);
            if (!ruleData.has(key)) {
                const request = Ajax.call([{
                    methodname: 'local_dimensions_get_competency_rule_data',
                    args: {
                        competencyid: competencyId,
                        planid: planId
                    }
                }])[0].then(function(response) {
                    return JSON.parse(response);
                });
                ruleData.set(key, request);
                request.catch(function() {
                    if (ruleData.get(key) === request) {
                        ruleData.delete(key);
                    }
                });
            }

            ruleData.get(key).then(function(data) {
                if (loadingEl) {
                    loadingEl.style.display = 'none';
                }
                if (contentEl) {
                    contentEl.innerHTML = renderRulesSection(data, strMap, planId);
                    contentEl.style.display = 'block';
                    initRulesFilters(contentEl);
                }
                return null;
            }).catch(function(error) {
                if (loadingEl) {
                    loadingEl.style.display = 'none';
                }
                // Let the next activation of this pane try again.
                pane.removeAttribute('data-rules-requested');
                showLoadError(errorEl, error, function() {
                    loadRulesTabIfNeeded(pane, strMap);
                });
            });
        }

        /**
         * Render the full Rules tab content.
         *
         * @param {Object} data The rule data from the webservice
         * @param {Object} strMap Language strings map
         * @param {number} planId The plan ID for building child links
         * @return {string} HTML for the rules section
         */
        function renderRulesSection(data, strMap, planId) {
            if (!data?.hasrule) {
                return '';
            }

            const isPoints = data.ruletype === 'points';
            const hasMissingMandatory = !!data.hasmissingmandatory;
            const totalCount = Number.parseInt(data.childcount, 10) || 0;
            const mandatoryCount = Number.parseInt(data.mandatorycount, 10) || 0;
            let html = '<div class="local-dimensions-rules-section">';

            html += renderRuleHeadline(data, strMap);

            /* A plain status line with no warning icon: the missing-mandatory notice below already
               states that condition, and two alarms for one condition read as two problems. */
            html += '<div class="local-dimensions-rules-progress-header">';
            html += '<span class="local-dimensions-rules-progress-label">' + escapeHtml(strMap.rulesProgress) + '</span>';
            html += '<span class="local-dimensions-rules-progress-score">';
            html += data.earnedpoints + ' / ' + data.totalrequired + (isPoints ? ' ' + escapeHtml(strMap.rulesPts) : '');
            html += '</span>';
            html += '</div>';

            // === Progress bar ===
            const pct = data.totalrequired > 0
                ? Math.min(100, Math.round((data.earnedpoints / data.totalrequired) * 100))
                : 0;
            // An item-count rule reports completed children, not points, in the same two fields.
            const srProgressText = (isPoints ? strMap.rulesSrProgress : strMap.rulesSrProgressItems)
                .replace('{$a->earned}', data.earnedpoints)
                .replace('{$a->total}', data.totalrequired);
            html += '<div class="local-dimensions-rules-progress-bar">';
            html += '<div class="local-dimensions-rules-progress-track" role="progressbar"';
            html += ' aria-valuenow="' + data.earnedpoints + '"';
            html += ' aria-valuemin="0"';
            html += ' aria-valuemax="' + data.totalrequired + '"';
            html += ' aria-label="' + escapeHtml(srProgressText) + '">';
            html += '<div class="local-dimensions-rules-progress-fill" style="width: ' + pct + '%;"></div>';
            html += '</div>';
            html += '</div>';

            // === Progress context ===
            const countText = strMap.rulesTotalCompetencies.replace('{$a}', data.childcount || 0);
            html += '<div class="local-dimensions-rules-progress-context' +
                (hasMissingMandatory ? ' local-dimensions-rules-progress-context-alert' : ' text-muted') + '">';
            html += escapeHtml(hasMissingMandatory ? strMap.rulesMissingMandatoryNotice : countText);
            html += '</div>';

            if (mandatoryCount > 0) {
                html += renderRulesFilterTabs(strMap, totalCount, mandatoryCount);
            }

            // === Children list ===
            // Children list as accessible list.
            if (data.children && data.children.length > 0) {
                html += '<ul class="local-dimensions-rules-child-list" role="list">';
                data.children.forEach(function(child) {
                    html += renderRulesChild(child, strMap, planId, isPoints);
                });
                html += '</ul>';
            }

            html += '</div>'; // End local-dimensions-rules-section.
            return html;
        }

        /**
         * Render a single child competency card in the Rules tab.
         *
         * @param {Object} child The child competency data
         * @param {Object} strMap Language strings map
         * @param {number} planId The plan ID
         * @param {boolean} isPoints Whether this is a points-based rule
         * @return {string} HTML for the child card
         */
        function renderRulesChild(child, strMap, planId, isPoints) {
            let cardClasses = 'local-dimensions-rules-child-card';
            if (child.required) {
                cardClasses += ' local-dimensions-rules-child-card-required';
            }
            let html = '<li class="' + cardClasses + '" data-required="' + (child.required ? 'true' : 'false') + '">';

            // Status icon with a visually hidden label. The icon is a mask painted by a colour
            // token (see the status icons in styles.css), so it follows the theme and dark mode.
            html += '<div class="local-dimensions-rules-child-icon-wrapper">';
            html += '<div class="local-dimensions-rules-child-icon">';
            if (child.isproficient) {
                html += '<span class="local-dimensions-icon local-dimensions-icon-rules-proficient" aria-hidden="true"></span>';
                html += '<span class="visually-hidden">' + escapeHtml(strMap.rulesSrProficient) + '</span>';
            } else if (child.hasgrade) {
                html += '<span class="local-dimensions-icon local-dimensions-icon-rules-inprogress" aria-hidden="true"></span>';
                html += '<span class="visually-hidden">' + escapeHtml(strMap.rulesSrInprogress) + '</span>';
            } else {
                html += '<span class="local-dimensions-icon local-dimensions-icon-rules-todo" aria-hidden="true"></span>';
                html += '<span class="visually-hidden">' + escapeHtml(strMap.rulesSrTodo) + '</span>';
            }
            html += '</div>';
            html += '</div>';

            // Content.
            html += '<div class="local-dimensions-rules-child-body">';
            const baseUrl = displaySettings.viewcompetencyurl || (M.cfg.wwwroot + '/local/dimensions/view-competency.php');
            const childUrl = baseUrl + '?id=' + planId + '&competencyid=' + child.id;
            html += '<a href="' + escapeHtml(childUrl) + '" class="local-dimensions-rules-child-name">';
            html += escapeHtml(child.shortname);
            html += '</a>';

            // Required tag.
            if (child.required) {
                html += ' <span class="local-dimensions-rules-required-tag">' + escapeHtml(strMap.rulesRequiredTag) + '</span>';
            }

            // Assessment line.
            html += '<div class="local-dimensions-rules-child-assessment text-muted">';
            html += escapeHtml(strMap.rulesAssessmentPrefix) + ' ';
            if (child.hasgrade) {
                html += escapeHtml(child.gradename);
            } else {
                html += escapeHtml(strMap.rulesTodo);
            }
            html += '</div>';
            html += '</div>';

            // Points (only for points-based rules).
            if (isPoints) {
                html += '<div class="local-dimensions-rules-child-points">';
                if (child.isproficient) {
                    html += '<span class="local-dimensions-rules-points-value">' + child.points + '</span>';
                } else {
                    html += '<span class="local-dimensions-rules-points-value local-dimensions-rules-points-pending">' +
                        child.points + '</span>';
                }
                html += ' <span class="local-dimensions-rules-points-unit">' + escapeHtml(strMap.rulesPts) + '</span>';
                html += '</div>';
            }

            html += '</li>'; // End local-dimensions-rules-child-card.
            return html;
        }

        /**
         * Render the rule headline: how this competency is earned.
         *
         * This is the answer the learner actually came for, so it leads the pane as plain
         * prose rather than sitting in a boxed aside with an info icon.
         *
         * @param {Object} data The rule data
         * @param {Object} strMap Language strings map
         * @return {string} HTML for the headline
         */
        function renderRuleHeadline(data, strMap) {
            const ruleText = data.outcometext || '';

            if (!ruleText) {
                return '';
            }

            let html = '<div class="local-dimensions-rules-headline">';
            html += '<div class="local-dimensions-rules-eyebrow">' + escapeHtml(strMap.rulesInfoTitle) + '</div>';
            html += '<p class="local-dimensions-rules-sentence">' + escapeHtml(ruleText) + '</p>';
            if (data.hasrequired && data.requiredwarningtext) {
                html += '<p class="local-dimensions-rules-note">' + escapeHtml(data.requiredwarningtext) + '</p>';
            }
            html += '</div>';

            return html;
        }

        /**
         * Render local pills to filter rule items.
         *
         * @param {Object} strMap Language strings map
         * @param {number} totalCount Total item count
         * @param {number} mandatoryCount Required item count
         * @return {string} HTML for filter tabs
         */
        function renderRulesFilterTabs(strMap, totalCount, mandatoryCount) {
            let html = '<div class="local-dimensions-rules-filter-wrapper">';
            html += '<div class="local-dimensions-rules-filter-tabs local-dimensions-filter-tabs" role="tablist"';
            html += ' aria-label="' + escapeHtml(strMap.rulesFilterLabel) + '">';
            html += '<button type="button" class="local-dimensions-rules-filter-tab local-dimensions-filter-tab active"';
            html += ' data-filter="all" role="tab" aria-selected="true">';
            html += escapeHtml(strMap.rulesFilterAll);
            html += '<span class="local-dimensions-filter-count">' + totalCount + '</span>';
            html += '</button>';
            html += '<button type="button" class="local-dimensions-rules-filter-tab local-dimensions-filter-tab"';
            html += ' data-filter="required" role="tab" aria-selected="false">';
            html += escapeHtml(strMap.rulesFilterRequired);
            html += '<span class="local-dimensions-filter-count">' + mandatoryCount + '</span>';
            html += '</button>';
            html += '</div>';
            html += '</div>';

            return html;
        }

        /**
         * Attach local filter listeners to a loaded Rules pane.
         *
         * @param {HTMLElement} container Rules pane content container
         */
        function initRulesFilters(container) {
            if (!container) {
                return;
            }

            container.querySelectorAll('.local-dimensions-rules-filter-tabs').forEach(function(tablist) {
                const buttons = Array.from(tablist.querySelectorAll('.local-dimensions-rules-filter-tab'));
                const section = tablist.closest('.local-dimensions-rules-section');
                if (!section || buttons.length === 0) {
                    return;
                }

                const cards = Array.from(section.querySelectorAll('.local-dimensions-rules-child-card'));

                const applyFilter = function(filter, focusButton) {
                    buttons.forEach(function(button) {
                        const isActive = button.dataset.filter === filter;
                        button.classList.toggle('active', isActive);
                        button.setAttribute('aria-selected', isActive ? 'true' : 'false');
                        if (focusButton && isActive) {
                            button.focus();
                        }
                    });

                    cards.forEach(function(card) {
                        const showCard = filter === 'all' || card.dataset.required === 'true';
                        card.hidden = !showCard;
                    });
                };

                buttons.forEach(function(button) {
                    button.addEventListener('click', function() {
                        applyFilter(this.dataset.filter, false);
                    });

                    button.addEventListener('keydown', function(e) {
                        const index = buttons.indexOf(this);
                        let nextIndex = -1;

                        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                            nextIndex = (index + 1) % buttons.length;
                        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                            nextIndex = (index - 1 + buttons.length) % buttons.length;
                        } else if (e.key === 'Home') {
                            nextIndex = 0;
                        } else if (e.key === 'End') {
                            nextIndex = buttons.length - 1;
                        }

                        if (nextIndex >= 0) {
                            e.preventDefault();
                            applyFilter(buttons[nextIndex].dataset.filter, true);
                        }
                    });
                });

                applyFilter('all', false);
            });
        }

        /**
         * Decide whether an evidence row is a competency-rule completion.
         *
         * Core writes evidence_competencyrule with evidence::ACTION_COMPLETE (2) only when the rule's
         * outcome is OUTCOME_COMPLETE; the evidence and recommend outcomes log it with ACTION_LOG.
         * See core_competency\api::apply_competency_rules_from_usercompetency().
         *
         * @param {Object} ev An evidence row
         * @return {boolean}
         */
        function isRuleCompletion(ev) {
            return ev.descidentifier === 'evidence_competencyrule' && Number.parseInt(ev.action, 10) === 2;
        }

        /**
         * Render one evidence row in the journey list.
         *
         * @param {Object} ev The evidence row
         * @param {number} index Its index in the payload array
         * @param {Object} strMap Language strings map
         * @param {string|null} scaleConfig The scale configuration JSON string
         * @return {string} HTML for the row
         */
        function renderEvidenceRow(ev, index, strMap, scaleConfig) {
            const typeInfo = getEvidenceTypeInfo(ev, strMap);
            const hasGrade = !!(ev.grade && ev.gradename && ev.gradename !== '-');
            const hasExtraDetails = ev.note || ev.url || hasGrade;
            /* Set by the server on a prior-learning row only, and only for a viewer who may open
               the record; anyone else's payload has no such key. */
            const hasFiles = ev.hasfiles === true;
            // Core's description may hold a link: the name takes its words.
            const rowName = [
                typeInfo.label,
                fromExporter(ev.description).trim(),
                ev.timecreated ? formatTimestamp(ev.timecreated, strMap.dateFormat) : ''
            ].filter(Boolean).join(', ');

            /* The grid, role="button" and its handlers live on this inner element rather than on
               the <li> itself - overriding an <li>'s implicit listitem role would drop it out of
               the journey <ul>, so a screen reader announces a list whose item count is wrong. */
            let html = '<div class="local-dimensions-ev-row' +
                (hasExtraDetails ? ' local-dimensions-ev-row-clickable' : '') +
                '" data-evidence-index="' + index + '"';
            if (hasExtraDetails) {
                html += ' role="button" tabindex="0"';
                /* A role="button" is named by its aria-label alone, so the marker's own hidden
                   label below would never be read out here. */
                html += ' aria-label="' + escapeHtml(strMap.evidenceViewDetails) + ': ' + escapeHtml(rowName) +
                    (hasFiles ? ', ' + escapeHtml(strMap.evidenceHasFiles) : '') + '"';
            }
            html += '>';

            html += '<span class="local-dimensions-ev-row-icon ' + typeInfo.colorClass + '">';
            html += '<i class="fa ' + typeInfo.icon + '" aria-hidden="true"></i>';
            if (hasFiles) {
                html += '<span class="local-dimensions-ev-row-files">';
                html += '<i class="fa fa-paperclip" aria-hidden="true"></i>';
                html += '<span class="visually-hidden">' + escapeHtml(strMap.evidenceHasFiles) + '</span>';
                html += '</span>';
            }
            html += '</span>';

            html += '<span class="local-dimensions-ev-row-body">';
            if (ev.description) {
                html += '<span class="local-dimensions-ev-row-desc">' + ev.description + '</span>';
            }
            html += '<span class="local-dimensions-ev-row-type">' + escapeHtml(typeInfo.label) + '</span>';
            html += '</span>';

            /* The grade sits in an auto column, so an author-written scale name long enough to
               widen it would push the date column out of line on every row. It is clipped and
               the full value is repeated in the tooltip; a row with no grade holds the column
               open with a dash so the grid stays rectangular. */
            if (hasGrade) {
                const proficient = isGradeProficient(ev.grade, scaleConfig);
                const gradename = escapeHtml(fromExporter(ev.gradename));
                html += '<span class="local-dimensions-tip local-dimensions-tip-bottom" data-dim-tip="' +
                    gradename + '">';
                html += '<span class="local-dimensions-ev-row-assess' +
                    (proficient ? ' local-dimensions-ev-row-assess-prof' : '') + '">' +
                    gradename + '</span>';
                html += '</span>';
            } else {
                html += '<span class="local-dimensions-ev-row-assess local-dimensions-ev-row-assess-none">&mdash;</span>';
            }

            html += '<span class="local-dimensions-ev-row-date">';
            if (ev.timecreated) {
                html += escapeHtml(formatTimestamp(ev.timecreated, strMap.dateFormat));
            }
            html += '</span>';

            html += '</div>';
            return '<li>' + html + '</li>';
        }

        /**
         * Render the Progress tab's evidence: what settled the competency, then how it got there.
         *
         * A decisive rule completion is lifted out into a result strip, so it does not read like
         * any other row; the rest stay a plain list in core's order, newest first.
         *
         * @param {Object} ucs The user competency summary
         * @param {Object} strMap Language strings map
         * @param {string|null} scaleConfig The scale configuration JSON string
         * @return {string} HTML for the evidence section
         */
        function renderEvidenceList(ucs, strMap, scaleConfig) {
            const evidence = ucs ? ucs.evidence : [];
            const uc = (ucs && (ucs.usercompetency || ucs.usercompetencyplan)) || {};

            if (!evidence || evidence.length === 0) {
                return '<p class="local-dimensions-ev-empty">' + escapeHtml(strMap.noEvidence) + '</p>';
            }

            let html = '<div class="local-dimensions-ev-list">';

            /* The decisive row leads and is then omitted from the journey below, so the same
               fact is not stated twice. Only the most recent rule completion is decisive - an
               earlier one was superseded - and core lists evidence newest first
               (api::list_evidence), so it is the first match. */
            const decisiveIndex = evidence.findIndex(isRuleCompletion);

            if (decisiveIndex >= 0) {
                const decisive = evidence[decisiveIndex];
                html += '<div class="local-dimensions-ev-result">';
                html += '<span class="local-dimensions-ev-result-icon">';
                html += '<i class="fa fa-gavel" aria-hidden="true"></i>';
                html += '</span>';
                html += '<span class="local-dimensions-ev-result-body">';
                html += '<span class="local-dimensions-ev-result-title">' +
                    escapeHtml(strMap.evidenceRuleCompleted) + '</span>';
                if (decisive.description) {
                    html += '<span class="local-dimensions-ev-result-desc">' + decisive.description + '</span>';
                }
                html += '</span>';
                html += '<button type="button" class="local-dimensions-ev-result-action" data-goto-rules>' +
                    escapeHtml(strMap.evidenceRuleViewRule) + '</button>';
                html += '</div>';

                /* A rule completion rates the competency only when it has no rating yet (unless the
                   evidence that triggered the rule carried overridegrade), so an earlier rating still
                   stands and the learner reads "the rule was met" beside a status that never moved.
                   Say so, and offer the review request that gets a human to look. */
                if (Number.parseInt(uc.proficiency, 10) !== 1) {
                    html += '<div class="local-dimensions-ev-stale" role="note">';
                    html += '<p class="local-dimensions-ev-stale-text">' + escapeHtml(strMap.evidenceRuleStale) + '</p>';
                    if (uc.isrequestreviewallowed) {
                        html += '<button type="button" class="local-dimensions-ev-stale-action" data-request-review>' +
                            escapeHtml(strMap.evidenceRuleSendReview) + '</button>';
                    } else if (uc.isstatuswaitingforreview) {
                        html += '<p class="local-dimensions-ev-stale-sent">' +
                            escapeHtml(strMap.evidenceRuleReviewSent) + '</p>';
                    }
                    html += '</div>';
                }
            }

            /* The heading and its count render only when a row survives the decisive row's removal.
               The wrapper keeps its class because initEvidenceList delegates every handler from it. */
            const journey = evidence.filter(function(ev, index) {
                return index !== decisiveIndex;
            });

            if (journey.length > 0) {
                html += '<div class="local-dimensions-ev-group">';
                html += escapeHtml(strMap.evidenceJourney);
                html += '<span class="local-dimensions-ev-group-count">' + journey.length + '</span>';
                html += '</div>';
                html += '<ul class="local-dimensions-ev-journey">';
                evidence.forEach(function(ev, index) {
                    if (index === decisiveIndex) {
                        return;
                    }
                    html += renderEvidenceRow(ev, index, strMap, scaleConfig);
                });
                html += '</ul>';
            }

            html += '</div>';
            return html;
        }

        /**
         * Check if a grade value is considered proficient according to the scale configuration.
         *
         * The scaleconfiguration is a JSON string whose FIRST element is a header carrying the
         * scale id, followed by one entry per configured scale value:
         * [{"scaleid":7},{"id":3,"scaledefault":1,"proficient":1},{"id":4,"scaledefault":0,"proficient":1}]
         *
         * Entries are keyed by their "id" (the grade) - position is meaningless, because core
         * omits any scale value that is neither the default nor proficient, so the array is
         * often sparse. A grade with no matching entry is not proficient. This mirrors
         * core_competency\competency_framework::get_proficiency_of_grade_from_scale_configuration().
         *
         * @param {number} gradeValue The grade (a scale item id)
         * @param {string} scaleConfig The JSON-encoded scale configuration string
         * @return {boolean} True if the grade is considered proficient
         */
        function isGradeProficient(gradeValue, scaleConfig) {
            try {
                const config = JSON.parse(scaleConfig);
                if (!Array.isArray(config)) {
                    return false;
                }
                const grade = Number.parseInt(gradeValue, 10);
                // Drop the scale-id header, then match on the entry's own id.
                return config.slice(1).some(function(part) {
                    return Number.parseInt(part.id, 10) === grade && Number.parseInt(part.proficient, 10) === 1;
                });
            } catch (e) {
                Log.warn('[local_dimensions] Invalid scale configuration JSON.');
                return false;
            }
        }

        /**
         * Wire the "About this scale" button to a modal showing the scale's own description.
         *
         * @param {HTMLElement} contentEl The content container element
         * @param {Object} strMap Language strings map
         * @param {string} scaleDescription Formatted description HTML from the web service
         */
        function initScaleAbout(contentEl, strMap, scaleDescription) {
            const button = contentEl.querySelector('[data-about-scale]');
            if (!button || !scaleDescription) {
                return;
            }

            button.addEventListener('click', function() {
                Modal.create({
                    title: strMap.scaleAbout,
                    /* Server-formatted through format_text with the competency's context, so it
                       is trusted HTML by the same contract the description panes already use. */
                    body: scaleDescription,
                    show: true,
                    removeOnClose: true
                }).then(function(modal) {
                    modal.getRoot().addClass('local-dimensions-modal');
                    return modal;
                }).catch(Notification.exception);
            });
        }

        /**
         * Wire the taxonomy-type button in the description footnote to its definition modal.
         *
         * @param {HTMLElement} contentEl The content container element
         * @param {Object} strMap Language strings map
         */
        function initTaxonomyDefinition(contentEl, strMap) {
            const button = contentEl.querySelector('[data-tax-key]');
            if (!button) {
                return;
            }
            button.addEventListener('click', function() {
                openTaxonomyDefinitionModal(button.dataset.taxKey, button.dataset.taxTerm, strMap);
            });
        }

        /**
         * Build the evidence-modal template context for one evidence row.
         *
         * @param {Object} ev The evidence object from the API
         * @param {number} index Its index in the evidence array
         * @param {number} total The evidence array length
         * @param {Object} strMap Language strings map
         * @param {string|null} scaleConfig The scale configuration JSON string
         * @return {Object} Template context
         */
        function buildEvidenceModalContext(ev, index, total, strMap, scaleConfig) {
            const typeInfo = getEvidenceTypeInfo(ev, strMap);
            const hasNote = !!ev.note?.trim();
            const hasUrl = !!ev.url;
            const hasGrade = !!(ev.grade && ev.gradename && ev.gradename !== '-');
            const hasActionUser = !!ev.actionuser?.fullname;
            const gradeProficient = hasGrade && scaleConfig ? isGradeProficient(ev.grade, scaleConfig) : false;

            return {
                typelabel: typeInfo.label,
                typeicon: typeInfo.icon,
                colorclass: typeInfo.colorClass,
                hasfiles: ev.hasfiles === true,
                strhasfiles: strMap.evidenceHasFiles,
                description: ev.description || '',
                hasnote: hasNote,
                note: hasNote ? ev.note : '',
                hasurl: hasUrl,
                url: hasUrl ? ev.url : '',
                urllabel: hasUrl ? ev.url : '',
                hasgrade: hasGrade,
                // Plain, for the template's double stash; description stays escaped for its triple stash.
                gradename: hasGrade ? fromExporter(ev.gradename) : '',
                gradeproficient: gradeProficient,
                hasactionuser: hasActionUser,
                actionusername: hasActionUser ? ev.actionuser.fullname : '',
                actionuserprofileurl: hasActionUser
                    ? (ev.actionuser.profileurl || M.cfg.wwwroot + '/user/profile.php?id=' + ev.usermodified)
                    : '',
                actionuseravatar: hasActionUser
                    ? (ev.actionuser.profileimageurlsmall || '')
                    : '',
                // Prefer server-formatted userdate (already localized by Moodle);
                // fall back to client-side formatting when absent.
                datestring: ev.userdate || formatTimestamp(ev.timecreated, strMap.dateFormat),
                strnote: strMap.evidenceNote,
                strlink: strMap.evidenceLink,
                strgrade: strMap.evidenceGrade,
                strauthor: strMap.evidenceAuthor,
                strdate: strMap.evidenceDate,
                stropenlink: strMap.evidenceOpenLink,
                haspager: total > 1,
                pagerlabel: strMap.evidencePosition
                    .replace('{$a->index}', index + 1)
                    .replace('{$a->total}', total),
                prevdisabled: index === 0,
                nextdisabled: index === total - 1,
                strprev: strMap.sliderPrev,
                strnext: strMap.sliderNext
            };
        }

        /**
         * Open a modal with full evidence details, paging across the competency's evidence.
         *
         * @param {Array} evidenceData The full evidence array from the API
         * @param {number} startIndex The evidence to open first
         * @param {Object} strMap Language strings map
         * @param {string|null} scaleConfig The scale configuration JSON string from the competency
         */
        function openEvidenceDetailModal(evidenceData, startIndex, strMap, scaleConfig) {
            const total = evidenceData.length;
            let current = startIndex;

            Modal.create({
                title: strMap.evidenceDetails,
                body: Templates.render('local_dimensions/evidence_detail_modal',
                    buildEvidenceModalContext(evidenceData[current], current, total, strMap, scaleConfig)),
                large: false,
                removeOnClose: true
            }).then(function(modal) {
                const root = modal.getRoot();
                root.addClass('local-dimensions-modal');
                Cues.dialogueStatus(root[0]);

                // Delegated on the root, so the handler survives each body re-render.
                root.on('click', '[data-ev-prev], [data-ev-next]', function(e) {
                    const step = e.currentTarget.hasAttribute('data-ev-next') ? 1 : -1;
                    const next = current + step;
                    if (next < 0 || next >= total) {
                        return;
                    }
                    current = next;
                    const context = buildEvidenceModalContext(evidenceData[current], current, total, strMap, scaleConfig);
                    modal.setBody(Templates.render('local_dimensions/evidence_detail_modal', context));
                    speakEvidenceStep(modal, step, context.pagerlabel);
                });

                modal.show();
                return modal;
            }).catch(Notification.exception);
        }

        /**
         * After a step of the evidence dialogue, give the focus back to its pager and say the new position.
         *
         * The body took the pressed button with it, so the focus waits for the new one's.
         *
         * @param {Object} modal The dialogue
         * @param {number} step 1 for the next record, -1 for the previous
         * @param {string} position The new position, spoken from outside the body
         */
        function speakEvidenceStep(modal, step, position) {
            const root = modal.getRoot()[0];
            modal.getBodyPromise().then(function() {
                const buttons = ['[data-ev-prev]', '[data-ev-next]'].map(function(selector) {
                    return root.querySelector(selector);
                });
                if (Cues.focusWasLost()) {
                    Cues.focusFirst(...(step > 0 ? buttons.reverse() : buttons));
                }
                Cues.dialogueStatus(root).textContent = position;
                return null;
            }).catch(Notification.exception);
        }

        /**
         * Return whether a horizontal track should expose scroll controls.
         *
         * @param {number} itemCount Number of visible cards in the track
         * @return {boolean}
         */
        function shouldShowScrollableControls(itemCount) {
            const isMobile = !!globalThis.matchMedia?.('(max-width: 575.98px)')?.matches;
            if (itemCount <= 1) {
                return false;
            }
            return itemCount > 2 || isMobile;
        }

        /**
         * Get the scroll offset of a card relative to its track.
         *
         * @param {HTMLElement} track Scroll track element
         * @param {HTMLElement} card Card element
         * @return {number}
         */
        function getTrackCardOffset(track, card) {
            const trackRect = track.getBoundingClientRect();
            const cardRect = card.getBoundingClientRect();
            return (cardRect.left - trackRect.left) + track.scrollLeft;
        }

        /**
         * Return all card offsets for a scroll track.
         *
         * @param {HTMLElement} track Scroll track element
         * @param {string} cardSelector Selector for cards inside the track
         * @return {number[]}
         */
        function getTrackCardOffsets(track, cardSelector) {
            return Array.prototype.map.call(track.querySelectorAll(cardSelector), function(card) {
                return getTrackCardOffset(track, card);
            });
        }

        /**
         * Cubic ease-in-out timing function.
         *
         * @param {number} progress Value between 0 and 1
         * @return {number}
         */
        function easeInOutCubic(progress) {
            if (progress < 0.5) {
                return 4 * progress * progress * progress;
            }
            return 1 - Math.pow(-2 * progress + 2, 3) / 2;
        }

        /**
         * Animate a track to a target scroll position.
         *
         * @param {HTMLElement} track Scroll track element
         * @param {number} targetLeft Target scrollLeft value
         * @param {Function} onComplete Callback after scroll settles
         */
        function animateTrackScroll(track, targetLeft, onComplete) {
            if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
                track.classList.remove('local-dimensions-animating');
                track.scrollLeft = targetLeft;
                onComplete();
                return;
            }

            const startLeft = track.scrollLeft;
            const distance = targetLeft - startLeft;
            if (Math.abs(distance) < 1) {
                track.classList.remove('local-dimensions-animating');
                track.scrollLeft = targetLeft;
                onComplete();
                return;
            }

            track.classList.add('local-dimensions-animating');

            if (track._dimsAnimFrame && globalThis.cancelAnimationFrame) {
                globalThis.cancelAnimationFrame(track._dimsAnimFrame);
            }

            const duration = Math.min(520, Math.max(300, Math.abs(distance) * 1.2));
            let startedAt = null;

            const step = function(timestamp) {
                if (startedAt === null) {
                    startedAt = timestamp;
                }
                const elapsed = timestamp - startedAt;
                const progress = Math.min(1, elapsed / duration);
                const eased = easeInOutCubic(progress);
                track.scrollLeft = startLeft + (distance * eased);

                if (progress < 1) {
                    track._dimsAnimFrame = globalThis.requestAnimationFrame(step);
                    return;
                }

                track.scrollLeft = targetLeft;
                track._dimsAnimFrame = null;
                if (globalThis.requestAnimationFrame) {
                    globalThis.requestAnimationFrame(function() {
                        track.classList.remove('local-dimensions-animating');
                    });
                } else {
                    track.classList.remove('local-dimensions-animating');
                }
                onComplete();
            };

            if (globalThis.requestAnimationFrame) {
                track._dimsAnimFrame = globalThis.requestAnimationFrame(step);
            } else {
                track.scrollLeft = targetLeft;
                track.classList.remove('local-dimensions-animating');
                onComplete();
            }
        }

        /**
         * Scroll one card into view when needed.
         *
         * @param {HTMLElement} track Scroll track element
         * @param {HTMLElement} card Card element
         * @param {number} edgeThreshold Edge tolerance in pixels
         * @param {Function} onComplete Callback after scrolling
         */
        function scrollTrackCardIntoView(track, card, edgeThreshold, onComplete) {
            const cardStart = getTrackCardOffset(track, card);
            const cardEnd = cardStart + card.offsetWidth;
            const viewStart = track.scrollLeft;
            const viewEnd = viewStart + track.clientWidth;

            if (cardStart >= viewStart + edgeThreshold && cardEnd <= viewEnd - edgeThreshold) {
                return;
            }

            const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
            const targetLeft = Math.min(maxScroll, Math.max(0, cardStart));
            animateTrackScroll(track, targetLeft, onComplete);
        }

        /**
         * Scroll to the next or previous card in a track.
         *
         * @param {HTMLElement} track Scroll track element
         * @param {string} cardSelector Selector for cards inside the track
         * @param {number} edgeThreshold Edge tolerance in pixels
         * @param {number} direction Positive for next, negative for previous
         * @param {Function} onComplete Callback after scrolling
         */
        function scrollToTrackAdjacentCard(track, cardSelector, edgeThreshold, direction, onComplete) {
            const offsets = getTrackCardOffsets(track, cardSelector);
            if (!offsets.length) {
                return;
            }

            const current = track.scrollLeft;
            let target = current;

            if (direction > 0) {
                for (const offset of offsets) {
                    if (offset > current + edgeThreshold) {
                        target = offset;
                        break;
                    }
                }
                if (target === current) {
                    target = offsets.at(-1);
                }
            } else {
                target = 0;
                for (let index = offsets.length - 1; index >= 0; index--) {
                    if (offsets[index] < current - edgeThreshold) {
                        target = offsets[index];
                        break;
                    }
                }
            }

            const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
            const targetLeft = Math.min(maxScroll, Math.max(0, target));
            animateTrackScroll(track, targetLeft, onComplete);
        }

        /**
         * Update scroll arrows and wrapper state for a horizontal track.
         *
         * @param {HTMLElement} wrapper Scroll wrapper
         * @param {HTMLElement} track Scroll track
         * @param {HTMLElement|null} prevBtn Previous button
         * @param {HTMLElement|null} nextBtn Next button
         * @param {number} edgeThreshold Edge tolerance in pixels
         * @param {boolean} showControls Whether controls should be shown
         */
        function updateScrollableArrows(wrapper, track, prevBtn, nextBtn, edgeThreshold, showControls) {
            const scrollLeft = track.scrollLeft;
            const maxScroll = track.scrollWidth - track.clientWidth;

            if (!showControls) {
                wrapper.classList.add('local-dimensions-controls-hidden');
                if (prevBtn) {
                    prevBtn.style.display = 'none';
                }
                if (nextBtn) {
                    nextBtn.style.display = 'none';
                }
                return;
            }

            wrapper.classList.remove('local-dimensions-controls-hidden');

            const atStart = scrollLeft <= edgeThreshold;
            const atEnd = scrollLeft >= maxScroll - edgeThreshold;
            const fits = maxScroll <= edgeThreshold;

            if (prevBtn) {
                prevBtn.style.display = '';
                prevBtn.classList.toggle('disabled', fits || atStart);
            }

            if (nextBtn) {
                nextBtn.style.display = '';
                nextBtn.classList.toggle('disabled', fits || atEnd);
            }
        }

        /**
         * Initialize a reusable horizontal scroll track.
         *
         * @param {Object} config Track configuration
         */
        function initScrollableTrack(config) {
            const wrapper = config.wrapper;
            const track = config.track;
            const prevBtn = config.prevBtn;
            const nextBtn = config.nextBtn;
            const cardSelector = config.cardSelector;
            const itemCount = config.itemCount;
            const edgeThreshold = config.edgeThreshold || 2;
            const updateArrows = function() {
                updateScrollableArrows(
                    wrapper,
                    track,
                    prevBtn,
                    nextBtn,
                    edgeThreshold,
                    shouldShowScrollableControls(itemCount)
                );
            };

            wrapper.classList.add('local-dimensions-controls-hidden');
            if (prevBtn) {
                prevBtn.style.display = 'none';
                prevBtn.addEventListener('click', function() {
                    scrollToTrackAdjacentCard(track, cardSelector, edgeThreshold, -1, updateArrows);
                });
            }
            if (nextBtn) {
                nextBtn.style.display = 'none';
                nextBtn.addEventListener('click', function() {
                    scrollToTrackAdjacentCard(track, cardSelector, edgeThreshold, 1, updateArrows);
                });
            }

            track.querySelectorAll(cardSelector).forEach(function(card) {
                card.addEventListener('click', function(event) {
                    if (event.target.closest('a, button')) {
                        return;
                    }
                    scrollTrackCardIntoView(track, card, edgeThreshold, updateArrows);
                });
            });

            track.addEventListener('scroll', updateArrows);
            wrapper._dimsUpdateArrows = updateArrows;
            updateArrows();

            if (globalThis.requestAnimationFrame) {
                globalThis.requestAnimationFrame(updateArrows);
            }
            setTimeout(updateArrows, 120);

            if (typeof ResizeObserver === 'function') {
                const resizeObserver = new ResizeObserver(updateArrows);
                resizeObserver.observe(track);
            }

            enableDragScroll(track);
        }

        /**
         * Wire the evidence list: open the modal from a row, jump to the Rules tab.
         *
         * @param {HTMLElement} contentEl The content container element
         * @param {Array} evidenceData The evidence array from the API
         * @param {Object} strMap Language strings map
         * @param {string|null} scaleConfig The scale configuration JSON string from the competency
         * @param {Object} ucs The user competency summary, for the review request
         * @param {number} planId The plan ID, whose cached data a review request makes stale
         */
        function initEvidenceList(contentEl, evidenceData, strMap, scaleConfig, ucs, planId) {
            const list = contentEl.querySelector('.local-dimensions-ev-list');
            if (!list) {
                return;
            }

            const requestReview = function(button) {
                const uc = (ucs && (ucs.usercompetency || ucs.usercompetencyplan)) || {};
                if (!uc.userid || !uc.competencyid) {
                    return;
                }
                button.disabled = true;
                Ajax.call([{
                    methodname: 'core_competency_user_competency_request_review',
                    args: {userid: uc.userid, competencyid: uc.competencyid}
                }])[0].then(function() {
                    /* The status just changed on the server. This pane shows it below; the next pane
                       built for the competency fetches again rather than offering the request twice. */
                    competencyData.delete(competencyDataKey(Number.parseInt(uc.competencyid, 10), planId));

                    // Swap the control for the sent state; core rejects a second request anyway.
                    const sent = document.createElement('p');
                    sent.className = 'local-dimensions-ev-stale-sent';
                    sent.textContent = strMap.evidenceRuleReviewSent;
                    // Disabling the button may already have dropped the focus: asked before it goes.
                    const held = Cues.focusWasLost();
                    button.replaceWith(sent);
                    if (held) {
                        Cues.focusFirst(sent);
                    }
                    return null;
                }).catch(function(e) {
                    const held = Cues.focusWasLost();
                    button.disabled = false;
                    if (held) {
                        // Before the error's dialogue, which gives the focus back to whatever holds it now.
                        Cues.focusFirst(button);
                    }
                    Notification.exception(e);
                });
            };

            const openRow = function(row) {
                const idx = Number.parseInt(row.dataset.evidenceIndex, 10);
                if (!Number.isNaN(idx) && evidenceData?.[idx]) {
                    openEvidenceDetailModal(evidenceData, idx, strMap, scaleConfig);
                }
            };

            list.addEventListener('click', function(e) {
                const review = e.target.closest('[data-request-review]');
                if (review) {
                    requestReview(review);
                    return;
                }
                const gotoRules = e.target.closest('[data-goto-rules]');
                if (gotoRules) {
                    /* The tab activator is a closure with no exported handle, so reach the
                       Rules tab the same way the user would - by clicking its button. */
                    const rulesTab = contentEl.querySelector('.local-dimensions-tab-btn[data-tab="rules"]');
                    if (rulesTab) {
                        rulesTab.click();
                    }
                    return;
                }
                const row = e.target.closest('.local-dimensions-ev-row-clickable');
                if (row) {
                    openRow(row);
                }
            });

            list.addEventListener('keydown', function(e) {
                if (e.key !== 'Enter' && e.key !== ' ') {
                    return;
                }
                const row = e.target.closest('.local-dimensions-ev-row-clickable');
                if (row) {
                    e.preventDefault();
                    openRow(row);
                }
            });
        }

        /**
         * Enable mouse drag scrolling on a scrollable element.
         *
         * @param {HTMLElement} el The element to enable drag scrolling on
         */
        function enableDragScroll(el) {
            let isDown = false;
            let startX;
            let scrollLeft;
            let hasDragged = false;
            let suppressNextClick = false;
            const dragThreshold = 6;

            el.addEventListener('mousedown', function(e) {
                // Ignore clicks on links/buttons.
                if (e.target.closest('a, button')) {
                    return;
                }
                isDown = true;
                hasDragged = false;
                el.classList.add('local-dimensions-dragging');
                startX = e.pageX - el.offsetLeft;
                scrollLeft = el.scrollLeft;
            });

            el.addEventListener('mouseleave', function() {
                if (isDown && hasDragged) {
                    suppressNextClick = true;
                }
                isDown = false;
                hasDragged = false;
                el.classList.remove('local-dimensions-dragging');
            });

            el.addEventListener('mouseup', function() {
                if (isDown && hasDragged) {
                    suppressNextClick = true;
                }
                isDown = false;
                hasDragged = false;
                el.classList.remove('local-dimensions-dragging');
            });

            el.addEventListener('mousemove', function(e) {
                if (!isDown) {
                    return;
                }
                const x = e.pageX - el.offsetLeft;
                const delta = x - startX;
                if (Math.abs(delta) > dragThreshold) {
                    hasDragged = true;
                }
                if (!hasDragged) {
                    return;
                }
                e.preventDefault();
                const walk = delta * 1.5;
                el.scrollLeft = scrollLeft - walk;
            });

            // Prevent click handlers from firing right after dragging.
            el.addEventListener('click', function(e) {
                if (!suppressNextClick) {
                    return;
                }
                suppressNextClick = false;
                e.preventDefault();
                e.stopPropagation();
            }, true);
        }

        /**
         * What completing an item does to the competency, when it decides something.
         *
         * Font Awesome 6 names: core 5.3 draws a version 4 name only through its shim.
         *
         * @param {number|string} outcome The link's ruleoutcome value
         * @param {Object} strMap Language strings map
         * @return {Object|null} The sentence (label) and the icon classes (icon), null unless the outcome is decisive
         */
        function outcomeOf(outcome, strMap) {
            const value = Number.parseInt(outcome, 10);
            if (value === OUTCOME_COMPLETE) {
                return {label: strMap.outcomeComplete, icon: 'fa-solid fa-trophy'};
            }
            if (value === OUTCOME_RECOMMEND) {
                return {label: strMap.outcomeRecommend, icon: 'fa-regular fa-paper-plane'};
            }
            return null;
        }

        /**
         * Render the badge saying what completing an activity does to the competency, in a drawer row.
         *
         * @param {number|string} outcome The link's ruleoutcome value
         * @param {Object} strMap Language strings map
         * @return {string} HTML for the badge, empty unless the outcome is a decisive one
         */
        function renderOutcomeBadge(outcome, strMap) {
            const decided = outcomeOf(outcome, strMap);
            if (decided === null) {
                return '';
            }

            return '<span class="local-dimensions-outcome-badge">' +
                '<i class="' + decided.icon + '" aria-hidden="true"></i>' +
                escapeHtml(decided.label) + '</span>';
        }

        /**
         * Render a course card's plugin slot (the course card contract, section 2): what completing the course
         * does to the competency, an icon and a sentence on a quiet ground.
         *
         * @param {number|string} outcome The link's ruleoutcome value
         * @param {Object} strMap Language strings map
         * @return {string} HTML for the slot, empty unless the outcome is a decisive one
         */
        function renderCourseExtra(outcome, strMap) {
            const decided = outcomeOf(outcome, strMap);
            if (decided === null) {
                return '';
            }

            return '<p class="local-dimensions-course-extra">' +
                '<i class="' + decided.icon + '" aria-hidden="true"></i>' +
                '<span>' + escapeHtml(decided.label) + '</span></p>';
        }

        /**
         * Render one linked activity as a compact row.
         *
         * A restricted activity keeps its row but carries the course URL, because that is the
         * page where core explains the restriction; the server has already resolved that.
         *
         * The icons are decoration: the activity's type and its state are hidden text, so the link's
         * name, which is its content, says them and what completing the activity does.
         *
         * @param {Object} activity One entry of a course's activities array
         * @param {Object} strMap Language strings map
         * @return {string} HTML for the row
         */
        function renderActivityRow(activity, strMap) {
            const name = activity.name || '';
            const hasLink = !!activity.url;
            let marker = '';
            let state = '';

            if (activity.locked) {
                marker = '<i class="fa fa-lock" aria-hidden="true"></i>';
                state = strMap.locked;
            } else if (activity.has_completion && activity.is_completed) {
                marker = '<i class="fa fa-check-circle local-dimensions-act-done" aria-hidden="true"></i>';
                state = strMap.courseCompleted;
            } else if (activity.has_completion) {
                marker = '<i class="fa fa-circle-o local-dimensions-act-todo" aria-hidden="true"></i>';
                state = strMap.notCompleted;
            }
            if (state) {
                marker += '<span class="visually-hidden">' + escapeHtml(state) + '</span>';
            }

            let html = '<li class="local-dimensions-course-act' +
                (activity.locked ? ' local-dimensions-course-act-locked' : '') + '">';
            html += hasLink
                ? '<a class="local-dimensions-course-act-row" href="' + escapeHtml(activity.url) + '">'
                : '<span class="local-dimensions-course-act-row">';
            html += '<span class="local-dimensions-course-act-icon activityiconcontainer smaller ' +
                escapeHtml(activity.purpose || '') + '">' +
                '<img class="activityicon" src="' + escapeHtml(activity.iconurl) + '" alt="" loading="lazy">' +
                '</span>';
            html += '<span class="local-dimensions-course-act-main">';
            if (activity.modtype) {
                html += '<span class="visually-hidden">' + escapeHtml(activity.modtype) + ':</span>';
            }
            html += '<span class="local-dimensions-course-act-name">' + escapeHtml(name) + '</span>';
            html += renderOutcomeBadge(activity.ruleoutcome, strMap);
            html += '</span>';
            html += '<span class="local-dimensions-course-act-state">' + marker + '</span>';
            html += hasLink ? '</a>' : '</span>';
            html += '</li>';

            return html;
        }

        /**
         * Render the section card's progress ring.
         *
         * The tracker's own ring markup (progress_card_body.mustache), enlarged by CSS: the circle
         * stays r=12 in a 32-unit viewBox (circumference 75.4), so the arc length is the percentage
         * times 0.754. Reusing the container also lets the percentagedisplaymode rules, which
         * target it and its text, apply here; in the hidden mode the arc still shows progress.
         *
         * @param {number} percentage The section's completion percentage
         * @param {Object} strMap Language strings map
         * @return {string} HTML for the ring
         */
        function renderSectionRing(percentage, strMap) {
            const dasharray = (percentage * 0.754).toFixed(2);
            const label = strMap.ariaSectionProgress.replace('{$a}', percentage);

            let html = '<span class="local-dimensions-progress-ring-container local-dimensions-progress-ring-lg"';
            html += ' role="progressbar" aria-valuenow="' + percentage + '" aria-valuemin="0" aria-valuemax="100"';
            html += ' aria-label="' + escapeHtml(label) + '">';
            html += '<svg class="local-dimensions-progress-ring" width="32" height="32" viewBox="0 0 32 32"';
            html += ' aria-hidden="true">';
            html += '<circle class="local-dimensions-progress-ring__bg" cx="16" cy="16" r="12" />';
            html += '<circle class="local-dimensions-progress-ring__progress" cx="16" cy="16" r="12"';
            html += ' style="stroke-dasharray: ' + dasharray + ' 75.4; stroke-dashoffset: 0;" />';
            html += '</svg>';
            /* Bare number, like the timeline's own ring: "100%" would not clear the arc, and
               the accessible label above already carries the unit. */
            html += '<span class="local-dimensions-progress-text" aria-hidden="true">' + percentage + '</span>';
            html += '</span>';
            return html;
        }

        /**
         * Render the shared state pill: the state's icon and sentence in its colour family.
         *
         * The server composes every part of it (the enrolment_state class), so the plan's card and
         * the tracker's read the same whichever enrolment provider answered.
         *
         * @param {Object} state The state payload of a course row
         * @return {string} HTML for the pill
         */
        function renderStatePill(state) {
            return '<span class="local-dimensions-state-pill ' + escapeHtml(state.family) + '">' +
                '<i class="fa ' + escapeHtml(state.icon) + '" aria-hidden="true"></i>' +
                '<span>' + escapeHtml(state.label) + '</span></span>';
        }

        /**
         * Render the state area of a card the viewer cannot open, in place of its progress row.
         *
         * The pill, then the day its enrolment opens when the server names one, else for a card that
         * offers nothing the course start date, then the state's own action and the route line beside
         * a relationship.
         * Such a card is not a link, so the action is the way in; in learn-more mode a card that
         * offers nothing gets the course page as its action, which is where its whole-card link used
         * to lead.
         *
         * @param {Object} course A course row from the web service
         * @param {Object} strMap Language strings map
         * @return {string} HTML for the state area
         */
        function renderLockedState(course, strMap) {
            const state = course.state;
            const isnone = state.key === 'none';
            let html = '<div class="local-dimensions-state-area">';
            html += renderStatePill(state);

            /* The day the enrolment window opens, whatever showlockeddate says. The server sends the
               chip's sentence ready to print on a none, suspended or ended card, and on a none card
               then sends lockdate 0. */
            if (state.openslabel) {
                html += '<span class="local-dimensions-course-when" data-region="enrolment-opens">';
                html += '<i class="fa fa-calendar" aria-hidden="true"></i>';
                html += escapeHtml(state.openslabel);
                html += '</span>';
            }

            /* A date that has already passed explains nothing, so it is dropped. showlockeddate is
               resolved per plan template in view-plan.php; lockdate is 0 when there is no date. */
            const lockdate = Number.parseInt(course.lockdate, 10) || 0;
            if (isnone && displaySettings.showlockeddate && lockdate * 1000 > Date.now()) {
                html += '<span class="local-dimensions-course-when">';
                html += '<i class="fa fa-calendar" aria-hidden="true"></i>';
                html += escapeHtml(strMap.availableAt.replace('{$a}', formatTimestamp(lockdate, strMap.dateFormat)));
                html += '</span>';
            }

            let actionlabel = state.actionlabel;
            let actionurl = state.actionurl;
            if (!actionurl && isnone && displaySettings.lockedcardmode === 'learnmore') {
                actionlabel = strMap.learnMore;
                actionurl = M.cfg.wwwroot + '/course/view.php?id=' + course.id;
            }
            // The card is not a link, so the state's own action is its main button (contract, section 3).
            if (actionurl) {
                html += '<a class="btn btn-primary btn-sm local-dimensions-course-cta" href="' + escapeHtml(actionurl) + '">' +
                    escapeHtml(actionlabel) + '</a>';
            }
            if (state.routeurl) {
                html += '<span class="local-dimensions-state-route">';
                html += '<i class="fa fa-arrow-right" aria-hidden="true"></i>';
                html += '<span>' + escapeHtml(state.routelabel) + '</span> ';
                html += '<a href="' + escapeHtml(state.routeurl) + '">' + escapeHtml(state.routelinklabel) + '</a>';
                html += '</span>';
            }
            html += '</div>';
            return html;
        }

        /**
         * Render the compact shape of an open card in place of its progress bar.
         *
         * A progress bar can only read 0% or 100% on a course with one trackable activity, and says
         * less than the section's own ring on a course with one visible section. Only the progress
         * row is replaced; the name, the outcome badge and the activities drawer stay.
         *
         * @param {Object} course A course row from the web service
         * @param {Object} strMap Language strings map
         * @param {boolean} showProgress Whether Boost Union's settings leave the card its percentage
         * @return {string} HTML, or an empty string when the normal progress bar should render
         */
        function renderCourseShape(course, strMap, showProgress) {
            if (course.cardmode === 'section' && course.section) {
                let html = '<span class="local-dimensions-course-single">';
                /* A section with nothing trackable has no percentage to claim, and the ring is a percentage, so
                   Boost Union's "Show course progress" set to No takes it away too. */
                if (course.section.tracked && showProgress) {
                    html += renderSectionRing(Number.parseInt(course.progress, 10) || 0, strMap);
                }
                if (course.section.hasownname) {
                    html += '<span class="local-dimensions-course-single-name">' +
                        escapeHtml(course.section.name) + '</span>';
                }
                html += '</span>';
                return html;
            }

            if (course.activity) {
                let html = '<span class="local-dimensions-course-single">';
                if (course.activity.tracked) {
                    html += '<i class="' + (course.activity.completed ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle') +
                        ' local-dimensions-course-single-mark' +
                        (course.activity.completed ? ' local-dimensions-course-single-done' : '') +
                        '" aria-hidden="true"></i>';
                }
                html += '<span class="local-dimensions-course-single-name">' +
                    escapeHtml(course.activity.name) + '</span>';
                if (course.activity.tracked) {
                    html += '<span class="local-dimensions-course-single-state' +
                        (course.activity.completed ? ' local-dimensions-course-single-done' : '') + '">' +
                        escapeHtml(course.activity.completed ? strMap.courseCompleted : strMap.notCompleted) +
                        '</span>';
                }
                html += '</span>';
                return html;
            }

            return '';
        }

        /**
         * Render the main action of a compact card (activity or section mode).
         *
         * In the compact modes the card itself links to the course, and this button, above the card's stretched
         * link, goes to the one activity or section the card summarises (the course card contract, section 3).
         *
         * @param {Object} course A course row from the web service
         * @param {Object} strMap Language strings map
         * @return {string} HTML, empty when the mode has no url to link to
         */
        function renderCourseGoLink(course, strMap) {
            const golabel = course.cardmode === 'activity' ? strMap.goToActivity : strMap.accessContent;
            const gourl = course.cardmode === 'activity'
                ? (course.activity && course.activity.url)
                : (course.section && course.section.url);
            if (!gourl) {
                return '';
            }
            return '<div class="local-dimensions-course-actions">' +
                '<a href="' + escapeHtml(gourl) + '" class="btn btn-primary btn-sm local-dimensions-course-go">' +
                escapeHtml(golabel) + '</a></div>';
        }

        /**
         * Render a course card's activities disclosure drawer, when there is one to show.
         *
         * The activities list (modules linked to this competency) and course.activity (the
         * course's card shape, regardless of any link, from calculator::resolve_card_shape()) come
         * from different queries and can share a name without being the same module, so they are
         * compared by cmid. A drawer listing only the activity the card already shows is omitted.
         *
         * @param {Object} course A course row from the web service
         * @param {Array} activities The course's linked activities
         * @param {Object} strMap Language strings map
         * @return {string} HTML, empty when there is nothing to disclose
         */
        function renderCourseActivitiesDrawer(course, activities, strMap) {
            const repeats = activities.length === 1 && course.activity
                && activities[0].cmid === course.activity.cmid;
            if (activities.length === 0 || repeats) {
                return '';
            }

            const panelId = 'local-dimensions-course-acts-' + (++activitiesPanelSeq);
            const countLabel = activities.length === 1
                ? strMap.activitiesCountOne
                : strMap.activitiesCount.replace('{$a}', activities.length);

            let html = '<button type="button" class="local-dimensions-course-acts-toggle"';
            html += ' aria-expanded="false" aria-controls="' + panelId + '">';
            html += '<i class="fa fa-list-ul" aria-hidden="true"></i>';
            html += '<span>' + escapeHtml(countLabel) + '</span>';
            html += '<i class="fa fa-chevron-down local-dimensions-course-acts-chevron" aria-hidden="true"></i>';
            html += '</button>';

            html += '<ul class="local-dimensions-course-acts" id="' + panelId + '" hidden>';
            activities.forEach(function(activity) {
                html += renderActivityRow(activity, strMap);
            });
            html += '</ul>';
            return html;
        }

        /**
         * Render the state and progress slot of an open timeline card (the course card contract, section 3).
         *
         * A completed course draws the green seal in place of the bar (D4), whatever Boost Union's progress setting
         * says (D13); a course still running draws the bar and its percentage unless that setting is No; a course
         * with no completion tracking draws nothing, never "0 %".
         *
         * @param {Object} course A course row from the web service
         * @param {Object} strMap Language strings map
         * @param {boolean} showProgress Whether Boost Union's settings leave the card its progress row
         * @param {boolean} isDone Whether the plan owner completed the course
         * @return {string} HTML, empty when there is nothing to draw
         */
        function renderCourseProgress(course, strMap, showProgress, isDone) {
            if (isDone) {
                return '<span class="local-dimensions-course-seal">' +
                    '<i class="fa-solid fa-circle-check" aria-hidden="true"></i>' +
                    '<span>' + escapeHtml(strMap.courseCompleted) + '</span></span>';
            }
            if (!course.hascompletion || !showProgress) {
                return '';
            }
            const progress = Number.parseInt(course.progress, 10) || 0;
            const label = strMap.courseCardProgress.replace('{$a}', progress);
            let html = '<div class="local-dimensions-course-progress-lg" role="progressbar" aria-valuenow="' + progress +
                '" aria-valuemin="0" aria-valuemax="100" aria-label="' + escapeHtml(label) + '">';
            html += '<div class="local-dimensions-course-progress-track">';
            html += '<div class="local-dimensions-course-progress-fill-lg" style="width: ' + progress + '%;"></div>';
            html += '</div>';
            html += '<span class="local-dimensions-course-progress-pct-lg" aria-hidden="true">' + progress + '%</span>';
            html += '</div>';
            return html;
        }

        /**
         * Render a course card's cover: the course image, else the theme's generated one (both in courseimage),
         * else the cover fallback token under the overlay gradient.
         *
         * @param {Object} course A course row from the web service
         * @return {string} HTML for the cover
         */
        function renderCourseCover(course) {
            const image = course.courseimage ? course.courseimage.trim() : '';
            if (image === '') {
                return '<div class="local-dimensions-course-img local-dimensions-course-img-placeholder"></div>';
            }
            return '<div class="local-dimensions-course-img">' +
                '<img src="' + escapeHtml(image) + '" alt="" loading="lazy"></div>';
        }

        /**
         * Render the related content: linked courses as a scrollable horizontal section, each
         * card disclosing the competency's activities inside that course.
         *
         * @param {Array} courses Visible courses array
         * @param {Object} strMap Language strings map
         * @param {number} competencyId The competency ID (for the tracker footer link)
         * @param {number} planId The plan ID (for the tracker footer link)
         * @return {string} HTML for the related-content section
         */
        function renderCourseCardsScrollable(courses, strMap, competencyId, planId) {
            const hasManyCourses = courses.length > 2;
            let html = '<section class="local-dimensions-section local-dimensions-courses-section">';

            html += '<div class="local-dimensions-courses-scroll-wrapper" data-course-count="' + courses.length + '">';

            /* The nav pill lives in the header rather than in a reserved lane under the track,
               so it stays put when a card's activity list expands. It has to remain inside the
               wrapper: initCourseScroll looks the buttons up from there. */
            html += '<div class="local-dimensions-courses-head">';
            html += '<span class="local-dimensions-courses-scroll-controls" role="group" aria-label="' +
                escapeHtml(strMap.relatedContent) + '">';
            html += '<button type="button" class="local-dimensions-scroll-btn local-dimensions-scroll-prev disabled"';
            html += ' aria-label="' + escapeHtml(strMap.sliderPrev) + '">';
            html += '<i class="fa fa-chevron-left" aria-hidden="true"></i>';
            html += '</button>';
            html += '<button type="button" class="local-dimensions-scroll-btn local-dimensions-scroll-next"';
            html += ' aria-label="' + escapeHtml(strMap.sliderNext) + '">';
            html += '<i class="fa fa-chevron-right" aria-hidden="true"></i>';
            html += '</button>';
            html += '</span>';
            html += '</div>';

            html += '<div class="local-dimensions-courses-scroll' +
                (hasManyCourses ? '' : ' local-dimensions-courses-no-scroll') + '">';

            courses.forEach(function(course) {
                const courseUrl = M.cfg.wwwroot + '/course/view.php?id=' + course.id;
                const courseName = course.fullname || course.shortname || '';
                const activities = course.activities || [];
                const iscompact = course.cardmode === 'activity' || course.cardmode === 'section';

                /* Only a card the viewer can open is a link and wears the open look. Any other state
                   recedes its cover only, keeping the name, the plugin slot and the drawer at full
                   strength, and draws no link: its state area carries the way in, when there is one,
                   as its main button. */
                const isReachable = !!course.state && course.state.key === 'enrolled';

                /* Boost Union's settings, decided on the server (local\card_settings); a row without them is
                   drawn whole. */
                const showCover = course.showcover !== false;
                const showProgress = course.showprogress !== false;
                const isDone = isReachable && !!course.hascompletion && (Number.parseInt(course.progress, 10) || 0) >= 100;

                html += '<div class="local-dimensions-course-card-lg' +
                    (isReachable ? '' : ' local-dimensions-course-card-blocked') +
                    (iscompact ? ' local-dimensions-course-card-compact' : '') +
                    (isDone ? ' local-dimensions-course-card-done' : '') +
                    (showCover ? '' : ' local-dimensions-course-card-nocover') + '">';

                if (showCover) {
                    html += renderCourseCover(course);
                }

                // Course body.
                html += '<div class="local-dimensions-course-body">';

                /* The title's link stretches over the whole card (contract, section 4): one target, one hover,
                   one link named by the course. A compact card's button and the drawer sit above it. */
                html += '<h3 class="local-dimensions-course-name-lg">';
                html += isReachable
                    ? '<a href="' + escapeHtml(courseUrl) + '" class="local-dimensions-course-link">' +
                        escapeHtml(courseName) + '</a>'
                    : escapeHtml(courseName);
                html += '</h3>';
                html += renderCourseExtra(course.ruleoutcome, strMap);

                if (isReachable) {
                    // An enrolled card shows no state pill: it is the ordinary case (D7).
                    const shape = renderCourseShape(course, strMap, showProgress);
                    html += shape === '' ? renderCourseProgress(course, strMap, showProgress, isDone) : shape;
                    if (iscompact) {
                        html += renderCourseGoLink(course, strMap);
                    }
                } else {
                    html += renderLockedState(course, strMap);
                }

                html += '</div>'; // End local-dimensions-course-body.

                // The card's foot, outside the link (D6).
                html += renderCourseActivitiesDrawer(course, activities, strMap);

                html += '</div>'; // End local-dimensions-course-card-lg.
            });

            html += '</div>'; // End local-dimensions-courses-scroll.

            /* The link to the tracker, from three courses up: a card sums a course up as one
               percentage, the tracker shows per-section progress, locks and availability dates.
               The threshold counts the cards shown, not the scroll-arrow condition, which also
               fires for two cards on a narrow screen and would make the link come and go on
               resize. No noredirect flag: the tracker's single-course redirect needs exactly one
               course to survive the same filter. */
            if (courses.length >= 3 && competencyId && planId) {
                const baseUrl = displaySettings.viewcompetencyurl
                    || (M.cfg.wwwroot + '/local/dimensions/view-competency.php');
                const trackerUrl = baseUrl + '?id=' + planId + '&competencyid=' + competencyId;
                html += '<div class="local-dimensions-courses-foot">';
                html += '<a class="local-dimensions-courses-more" href="' + escapeHtml(trackerUrl) + '">';
                html += escapeHtml(strMap.viewDetailedProgress);
                html += '<i class="fa fa-arrow-right" aria-hidden="true"></i>';
                html += '</a>';
                html += '</div>';
            }

            html += '</div>'; // End local-dimensions-courses-scroll-wrapper.
            html += '</section>';

            return html;
        }

        /**
         * Wire the per-card activity disclosures.
         *
         * A plain hidden toggle rather than a Bootstrap collapse: the data-API attribute
         * differs between Bootstrap 4 (4.5) and 5 (5.x) and is not bridged.
         *
         * @param {HTMLElement} contentEl The content container element
         */
        function initActivityDisclosures(contentEl) {
            contentEl.querySelectorAll('.local-dimensions-course-acts-toggle').forEach(function(toggle) {
                toggle.addEventListener('click', function() {
                    const panel = contentEl.querySelector('#' + toggle.getAttribute('aria-controls'));
                    if (!panel) {
                        return;
                    }
                    const expanded = toggle.getAttribute('aria-expanded') === 'true';
                    toggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
                    panel.hidden = expanded;
                });
            });
        }

        /**
         * Initialize course cards scroll navigation.
         *
         * @param {HTMLElement} contentEl The content container element
         */
        function initCourseScroll(contentEl) {
            const wrappers = contentEl.querySelectorAll('.local-dimensions-courses-scroll-wrapper');

            wrappers.forEach(function(wrapper) {
                const track = wrapper.querySelector('.local-dimensions-courses-scroll');
                const prevBtn = wrapper.querySelector('.local-dimensions-scroll-prev');
                const nextBtn = wrapper.querySelector('.local-dimensions-scroll-next');

                if (!track) {
                    return;
                }

                const courseCount = Number.parseInt(wrapper.dataset.courseCount, 10)
                    || track.querySelectorAll('.local-dimensions-course-card-lg').length;
                initScrollableTrack({
                    wrapper: wrapper,
                    track: track,
                    prevBtn: prevBtn,
                    nextBtn: nextBtn,
                    cardSelector: '.local-dimensions-course-card-lg',
                    itemCount: courseCount
                });
            });
        }

        /**
         * Render the description-pane footnote: the competency's place in the framework, and
         * an accented button that explains its taxonomy type.
         *
         * Path and taxonomy share one low-contrast line at the foot of the pane. Either half
         * may be absent (gated independently by showpath / showtaxonomycard), so the row renders
         * whenever at least one is present, with the taxonomy button pushed to the right.
         *
         * @param {Object} data The competency data
         * @param {Object} taxonomy The primary taxonomy ({key, term}) or null
         * @param {boolean} showPath Whether the path half is enabled
         * @param {Object} strMap Language strings map
         * @return {string} HTML for the footnote
         */
        function renderDescriptionFootnote(data, taxonomy, showPath, strMap) {
            let pathHtml = '';
            if (showPath && data.competency && data.framework?.shortname) {
                pathHtml = '<span class="local-dimensions-path-trail">' +
                    '<i class="fa fa-sitemap" aria-hidden="true"></i> ' +
                    escapeHtml(fromExporter(data.framework.shortname)) +
                    '</span>';
            }

            let taxHtml = '';
            if (taxonomy && taxonomy.term && strMap.taxonomyDefinitions[(taxonomy.key || '').toLowerCase()]) {
                taxHtml = '<button type="button" class="local-dimensions-tax-link" data-tax-key="' +
                    escapeHtml((taxonomy.key || '').toLowerCase()) + '" data-tax-term="' + escapeHtml(taxonomy.term) + '">' +
                    escapeHtml(taxonomy.term) +
                    ' <i class="fa fa-question-circle" aria-hidden="true"></i></button>';
            }

            if (!pathHtml && !taxHtml) {
                return '';
            }

            return '<div class="local-dimensions-desc-footnote">' + pathHtml +
                '<span class="local-dimensions-desc-footnote-spacer"></span>' + taxHtml + '</div>';
        }

        /**
         * Render related competencies.
         *
         * @param {Object} data The competency data
         * @param {Object} strMap Language strings map
         * @param {number} planId The plan ID (used to build links when showrelatedlink is enabled)
         * @return {string} HTML for related competencies
         */
        function renderRelatedCompetencies(data, strMap, planId) {
            let html = '';

            if (!data.relatedcompetencies || data.relatedcompetencies.length === 0) {
                return html;
            }

            const useLink = displaySettings.showrelatedlink && displaySettings.viewcompetencyurl && planId;

            html += '<section class="local-dimensions-section local-dimensions-related-section">';
            html += '<h3 class="local-dimensions-related-header">';
            html += escapeHtml(strMap.relatedDimensions);
            html += '</h3>';
            html += '<div class="local-dimensions-related-pills">';

            data.relatedcompetencies.forEach(function(related) {
                if (useLink && related.id) {
                    // Opens a new tab, so related=1 tells the tracker to skip its own return button.
                    const href = displaySettings.viewcompetencyurl + '?id=' + planId
                        + '&competencyid=' + related.id + '&related=1';
                    html += '<a href="' + escapeHtml(href) +
                        '" target="_blank" rel="noopener"' +
                        ' class="local-dimensions-related-pill-v2 local-dimensions-related-pill-link">'
                        + escapeHtml(fromExporter(related.shortname)) + '</a>';
                } else {
                    html += '<span class="local-dimensions-related-pill-v2">' +
                        escapeHtml(fromExporter(related.shortname)) + '</span>';
                }
            });

            html += '</div>';
            html += '</section>';

            return html;
        }

        /**
         * Return the main taxonomy already present in the payload.
         *
         * @param {Object} competencyData The competency summary data
         * @return {?Object} Taxonomy metadata
         */
        function getPrimaryTaxonomy(competencyData) {
            if (!competencyData?.taxonomy?.current) {
                return null;
            }

            const taxonomy = competencyData.taxonomy.current;
            if (!taxonomy.term) {
                return null;
            }

            return taxonomy;
        }

        /**
         * Open a modal explaining what a taxonomy type means.
         *
         * @param {string} key The core taxonomy key (behaviour, skill, ...)
         * @param {string} term The localised taxonomy term, for the title
         * @param {Object} strMap Language strings map
         */
        function openTaxonomyDefinitionModal(key, term, strMap) {
            const definition = strMap.taxonomyDefinitions[key];
            if (!definition) {
                return;
            }
            Modal.create({
                title: strMap.taxonomyWhatIs.replace('{$a}', escapeHtml(term)),
                body: definition,
                show: true,
                removeOnClose: true
            }).then(function(modal) {
                modal.getRoot().addClass('local-dimensions-modal');
                return modal;
            }).catch(Notification.exception);
        }

        /**
         * Get evidence type info (icon, label, color class).
         *
         * @param {Object} evidence The evidence object
         * @param {Object} strMap Language strings map
         * @return {Object} Type info with icon, label, colorClass
         */
        function getEvidenceTypeInfo(evidence, strMap) {
            // The descidentifier is the lang string id core wrote the evidence with, so it names the type directly.
            const descidentifier = evidence.descidentifier || '';

            if (descidentifier === 'evidence_coursemodulecompleted') {
                return {
                    icon: 'fa-check-circle',
                    label: strMap.evidenceTypeActivity,
                    colorClass: 'local-dimensions-evidence-activity'
                };
            }

            if (descidentifier === 'evidence_coursecompleted') {
                return {
                    icon: 'fa-graduation-cap',
                    label: strMap.evidenceTypeCoursegrade,
                    colorClass: 'local-dimensions-evidence-grade'
                };
            }

            if (descidentifier === 'evidence_competencyrule') {
                return {
                    icon: 'fa-gavel',
                    label: strMap.evidenceTypeRule,
                    colorClass: 'local-dimensions-evidence-rule'
                };
            }

            if (descidentifier === 'evidence_manualoverride' || descidentifier === 'evidence_manualoverrideinplan') {
                return {
                    icon: 'fa-pencil',
                    label: strMap.evidenceTypeManual,
                    colorClass: 'local-dimensions-evidence-manual'
                };
            }

            /* Prior learning stays one type whatever the record holds. Whether it holds files is
               the server's hasfiles flag, drawn beside this icon by renderEvidenceRow() and the
               evidence modal; desca is only the name the learner gave the record. */
            if (descidentifier === 'evidence_evidenceofpriorlearninglinked') {
                return {
                    icon: 'fa-trophy',
                    label: strMap.evidenceTypePrior,
                    colorClass: 'local-dimensions-evidence-prior'
                };
            }

            // Identifiers not matched above (e.g. core's evidence_manualoverrideincourse, or a plugin's
            // own) fall back to heuristics. Actions are core_competency\evidence::ACTION_LOG (0),
            // ACTION_COMPLETE (2) and ACTION_OVERRIDE (3); the JSON payload may carry them as strings.
            const action = Number.parseInt(evidence.action, 10) || 0;

            if (evidence.url?.includes('/mod/')) {
                return {
                    icon: 'fa-check-circle',
                    label: strMap.evidenceTypeActivity,
                    colorClass: 'local-dimensions-evidence-activity'
                };
            }

            if (evidence.url?.includes('/grade/')) {
                return {
                    icon: 'fa-graduation-cap',
                    label: strMap.evidenceTypeCoursegrade,
                    colorClass: 'local-dimensions-evidence-grade'
                };
            }

            if (action === 3) { // OVERRIDE - typically manual rating.
                return {
                    icon: 'fa-pencil',
                    label: strMap.evidenceTypeManual,
                    colorClass: 'local-dimensions-evidence-manual'
                };
            }

            if (action === 2) { // COMPLETE.
                return {
                    icon: 'fa-trophy',
                    label: strMap.evidenceTypePrior,
                    colorClass: 'local-dimensions-evidence-prior'
                };
            }

            // Default.
            return {
                icon: 'fa-info-circle',
                label: strMap.evidenceTypeOther,
                colorClass: 'local-dimensions-evidence-other'
            };
        }

        /**
         * Render assessment status section: a card with the rating, its proficiency pill and,
         * in its header row, the "About this scale" button.
         *
         * @param {Object} ucs The user competency summary
         * @param {Object} strMap Language strings map
         * @param {string} scaleDescription Formatted scale description, or '' to hide the button,
         *     which the web service already does when the setting is off
         * @return {string} HTML for the status section
         */
        function renderStatusSection(ucs, strMap, scaleDescription) {
            const uc = ucs.usercompetency || ucs.usercompetencyplan;
            if (!uc) {
                return '';
            }

            // JSON-encoded responses return numeric fields as strings; coerce for safe comparison.
            const isProficient = Number.parseInt(uc.proficiency, 10) === 1;
            const hasGrade = !!(uc.grade && uc.gradename);

            let html = '<div class="local-dimensions-status-card">';

            /* The header carries the label on the left and the scale explainer on the right, so
               the button sits with the rating it explains instead of below the whole block. */
            html += '<div class="local-dimensions-status-head">';
            html += '<span class="local-dimensions-status-eyebrow">' + escapeHtml(strMap.ratingLabel) + '</span>';
            if (scaleDescription) {
                html += '<button type="button" class="local-dimensions-status-scale" data-about-scale';
                html += ' aria-haspopup="dialog">';
                html += '<i class="fa fa-info-circle" aria-hidden="true"></i> ';
                html += escapeHtml(strMap.scaleAbout);
                html += '</button>';
            }
            html += '</div>';

            /* The rating leads and proficiency follows as a pill that qualifies it; with no rating
               there is nothing to qualify, so the pill is omitted rather than saying "No". Scale
               names are author-written and unbounded, so the rating is clipped and repeated in the
               tooltip rather than allowed to wrap the row. */
            html += '<div class="local-dimensions-status-headline">';
            if (hasGrade) {
                const gradename = escapeHtml(fromExporter(uc.gradename));
                html += '<span class="local-dimensions-tip local-dimensions-tip-bottom" data-dim-tip="' +
                    gradename + '">';
                html += '<span class="local-dimensions-status-rating">' + gradename + '</span>';
                html += '</span>';
                html += '<span class="local-dimensions-pill local-dimensions-pill-' +
                    (isProficient ? 'success' : 'warning') + '">';
                if (isProficient) {
                    html += '<i class="fa fa-check-circle" aria-hidden="true"></i> ';
                }
                html += escapeHtml(isProficient ? strMap.proficientLabel : strMap.statusNotYetProficient);
                html += '</span>';
            } else {
                html += '<span class="local-dimensions-status-rating local-dimensions-status-rating-empty">';
                html += escapeHtml(strMap.statusNotYetRated);
                html += '</span>';
            }
            html += '</div>';

            html += '</div>';

            return html;
        }

        /**
         * Render the description inside the collapsible wrapper that clips it behind a show more toggle.
         *
         * @param {string} description The competency description HTML
         * @param {Object} strMap Language strings map
         * @param {number} competencyId The competency identifier (used to build unique DOM ids)
         * @return {string} HTML for the description section
         */
        function renderDescriptionSection(description, strMap, competencyId) {
            const descId = 'local-dimensions-acc-desc-' + competencyId;
            let html = '<div class="local-dimensions-desc-tab-content">';

            // Same markup as the local_dimensions/collapsible_description partial; keep the two in step.
            // The module of that name activates it once inserted (see CollapsibleDescription.refresh()).
            html += '<div class="local-dimensions-collapsible" data-collapsible-description>';
            html += '<div id="' + descId + '-content" class="local-dimensions-collapsible-content" aria-hidden="false">';
            html += description;
            html += '</div>';
            html += '<div class="local-dimensions-collapsible-fade" aria-hidden="true"></div>';
            html += '<button type="button" class="local-dimensions-collapsible-toggle" aria-expanded="false"';
            html += ' aria-controls="' + descId + '-content"';
            html += ' data-label-show="' + escapeHtml(strMap.showMore) + '"';
            html += ' data-label-hide="' + escapeHtml(strMap.showLess) + '" hidden>';
            html += '<span class="local-dimensions-collapsible-toggle-label">' + escapeHtml(strMap.showMore) + '</span>';
            html += ' <i class="fa fa-chevron-down" aria-hidden="true"></i>';
            html += '</button>';
            html += '</div>';

            html += '</div>'; // End local-dimensions-desc-tab-content.

            return html;
        }

        /**
         * Format a Unix timestamp with a Moodle strftime-style format (callers pass strftimedatefullshort).
         *
         * Supports %A %a %d %B %b %Y %y %m, each once; names come from toLocaleDateString() in the page language.
         *
         * @param {number} timestamp Unix timestamp (seconds)
         * @param {string} formatStr The strftime format string (e.g. "%d %B %Y")
         * @return {string} Formatted date string
         */
        function formatTimestamp(timestamp, formatStr) {
            if (!timestamp) {
                return '';
            }
            const date = new Date(timestamp * 1000);
            let lang = document.documentElement.lang || 'en';
            lang = lang.replace('_', '-');

            try {
                const day = date.getDate();
                const monthLong = date.toLocaleDateString(lang, {month: 'long'});
                const monthShort = date.toLocaleDateString(lang, {month: 'short'});
                const year = date.getFullYear();
                const weekdayLong = date.toLocaleDateString(lang, {weekday: 'long'});
                const weekdayShort = date.toLocaleDateString(lang, {weekday: 'short'});

                return formatStr
                    .replace('%A', weekdayLong)
                    .replace('%a', weekdayShort)
                    .replace('%d', ('0' + day).slice(-2))
                    .replace('%B', monthLong)
                    .replace('%b', monthShort)
                    .replace('%Y', year)
                    .replace('%y', String(year).slice(-2))
                    .replace('%m', ('0' + (date.getMonth() + 1)).slice(-2));
            } catch (e) {
                Log.warn('[local_dimensions] Falling back to default locale date formatting.');
                return date.toLocaleDateString(lang);
            }
        }

        /**
         * Escape HTML special characters, safe for both text-content and quoted-attribute sinks.
         *
         * The textContent/innerHTML round trip encodes only &, <, > and non-breaking space, so both
         * quote characters are escaped as well: several call sites concatenate the result into a
         * double-quoted attribute, where a bare quote would close it early. That is harmless in a text
         * sink too: the entity decodes back to the literal character when the HTML is parsed.
         *
         * @param {string} text The text to escape
         * @return {string} The escaped text, safe for text content and single- or double-quoted
         *     attribute values
         */
        function escapeHtml(text) {
            if (!text) {
                return '';
            }
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#039;');
        }

        /**
         * Turn a text field of a core exporter back into plain text, so escapeHtml() escapes it once.
         *
         * Core's exporters return every PARAM_TEXT property (shortnames, scale names) already
         * HTML-escaped, and 5.x also turns quotes into entities. Written with escapeHtml() as it
         * comes, 'R&D' would show as 'R&amp;D'. A DOMParser document is inert: nothing in it
         * loads or runs, so decoding cannot execute markup.
         *
         * @param {string} text The exporter's escaped text
         * @return {string} The plain text
         */
        function fromExporter(text) {
            if (!text) {
                return '';
            }
            return new DOMParser().parseFromString(String(text), 'text/html').body.textContent || '';
        }

        /**
         * Initialize accordion functionality.
         *
         * @param {Object} settings Display settings from admin config
         */
        function init(settings) {
            // Load display settings from parameters passed by PHP.
            if (settings && typeof settings === 'object') {
                displaySettings = Object.assign(displaySettings, settings);
            }

            const summaryContainer = document.querySelector('.local-dimensions-plan-summary');
            if (!summaryContainer) {
                return;
            }

            // Get plan ID from data attribute.
            const planId = Number.parseInt(summaryContainer.dataset.planid, 10);

            const toggleButtons = document.querySelectorAll('.local-dimensions-accordion-toggle');

            toggleButtons.forEach(function(button) {
                button.addEventListener('click', function() {
                    const expanded = this.getAttribute('aria-expanded') === 'true';
                    const contentId = this.getAttribute('aria-controls');
                    const content = document.getElementById(contentId);
                    const accordionItem = this.closest('.local-dimensions-accordion-item');
                    const competencyId = accordionItem ? Number.parseInt(accordionItem.dataset.competencyId, 10) : null;

                    if (!content) {
                        return;
                    }

                    // Toggle state.
                    if (expanded) {
                        // Close accordion.
                        this.setAttribute('aria-expanded', 'false');
                        content.hidden = true;
                    } else {
                        // Close all other accordion items first.
                        toggleButtons.forEach(function(otherBtn) {
                            if (otherBtn !== button) {
                                const otherId = otherBtn.getAttribute('aria-controls');
                                const otherContent = document.getElementById(otherId);
                                otherBtn.setAttribute('aria-expanded', 'false');
                                if (otherContent) {
                                    otherContent.hidden = true;
                                }
                            }
                        });

                        // Open accordion.
                        this.setAttribute('aria-expanded', 'true');
                        content.hidden = false;

                        // Load competency summary via AJAX if not already loaded.
                        if (competencyId && planId) {
                            loadCompetencySummary(content, competencyId, planId);
                        }
                    }
                });

                // Keyboard support - Enter and Space.
                button.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.click();
                    }
                });
            });

            /* Seed the preference store with the whole state the server resolved, before any control
               can save. A save replaces the entire preference, so a key this page did not seed would
               be reset by the next save (choosing a sort would drop the grid layout). */
            const summary = document.querySelector('.local-dimensions-plan-summary');
            let viewstate = {};
            try {
                viewstate = JSON.parse((summary && summary.dataset.viewstate) || '{}');
            } catch (e) {
                viewstate = {};
            }
            LearnerPrefs.init(viewstate);

            // Initialize filter tabs functionality.
            initFilterTabs();
            initSearch();
            initSort();
            initFavourites();
            initViewToggle(planId, armJourney(summary, planId));

            // Wire up custom-field chip filters (no-op when none rendered).
            ChipFilters.init(CHIP_CONTAINER_ID, function(selection) {
                activeChipSelection = selection || {};
                applyFilter();
            });
            ChipFilters.initPanel(CHIP_CONTAINER_ID);
            initNoResultsClear();

            /* The line's presentation and keyboard: its folding, the search's morph and suggestions,
               the chips under it. It applies a filter by pressing the control this module listens to,
               and asks here what each one would leave. */
            Line.arm(document, {
                countFor: function(control) {
                    return countWith(control, false);
                },
                items: drawnItems,
                openItem: function(item) {
                    openSuggested(item, planId);
                },
                dropTerm: applyFilter,
            });

            // Apply initial filter (show incomplete only by default).
            applyFilter();

            // Mark as initialized to enable CSS transitions (prevents flickering).
            const accordionContainer = document.querySelector('.local-dimensions-competency-accordion');
            if (accordionContainer) {
                accordionContainer.classList.add('local-dimensions-filter-initialized');
            }

            // The competency the address named, once every row is armed and filtered.
            openRequested(planId);
            countSpeaks = true;
        }

        /**
         * Open the competency the address named (view-plan.php's competencyid), the way a press would.
         *
         * The server hands over only a competency this page lists to a viewer who gets its detail, so a
         * missing row means nothing to open. In the list the row's toggle is pressed, then the row is
         * brought into view with the focus on its toggle (openItem); in the grid the detail dialogue
         * opens, with the reader's stored width. Runs once per page load, under a pending token.
         *
         * @param {number} planId The plan id
         */
        function openRequested(planId) {
            const competencyId = Number.parseInt(displaySettings.opencompetencyid, 10);
            if (!(competencyId > 0)) {
                return;
            }
            const item = document.querySelector('.local-dimensions-accordion-item[data-competency-id="' + competencyId + '"]');
            if (!item) {
                return;
            }
            const pending = new Pending('local_dimensions/accordion:openrequested');
            revealItem(item);

            if (opensInDialogue()) {
                openDetailModal(item, planId).then(function() {
                    pending.resolve();
                    return null;
                }).catch(Notification.exception);
                return;
            }

            const toggle = item.querySelector('button.local-dimensions-accordion-toggle');
            if (toggle && toggle.getAttribute('aria-expanded') !== 'true') {
                toggle.click();
            }
            openItem(item);
            pending.resolve();
        }

        /**
         * Show a row the line's filters hide, for this view only.
         *
         * Reached from the address, so it is a GET: it sets the controls the way a press would (the "All"
         * cell checked, the star released, the chips cleared), so the line, its counts and the list agree
         * and the reader undoes it with a press, but it saves nothing. A press of the reader saves as
         * ever, and the stored view stays what the reader chose. Only what hides this row is changed:
         * "All" for a completed row under "To do", the star for a row outside the favourites, and as a
         * last resort the typed text and the chips cleared.
         *
         * @param {HTMLElement} item The accordion item
         */
        function revealItem(item) {
            const hidden = function() {
                return item.classList.contains('local-dimensions-hidden');
            };
            if (!hidden()) {
                return;
            }
            const allCell = document.querySelector(SCOPE_CELL_SELECTOR + '[data-filter="all"]');
            if (item.classList.contains('completed') && allCell && allCell.getAttribute('aria-checked') !== 'true') {
                setScope(allCell);
                applyFilter();
            }
            if (hidden() && isFavouritesOnly()) {
                setFavouriteFilter(false);
                applyFilter();
            }
            if (!hidden()) {
                return;
            }
            const input = document.querySelector('.local-dimensions-search-input');
            if (input) {
                input.value = '';
            }
            const chipClear = document.querySelector('[data-chip-clear]');
            if (chipClear) {
                chipClear.click();
            }
            applyFilter();
        }

        // Active chip filter selection (shortname => string[]).
        let activeChipSelection = {};

        /**
         * Normalize text for accent-insensitive comparison.
         * Strips diacritics and lowercases for matching.
         *
         * @param {string} str
         * @return {string}
         */
        function normalizeText(str) {
            return str.normalize('NFD').replaceAll(/[\u0300-\u036f]/g, '').toLowerCase();
        }

        /**
         * Return the currently active tab filter value ('incomplete' or 'all').
         *
         * @return {string}
         */
        function getActiveFilter() {
            const active = document.querySelector(SCOPE_CELL_SELECTOR + '[aria-checked="true"]');
            return active ? active.dataset.filter : 'incomplete';
        }

        /**
         * Return the current search query (normalized).
         *
         * @return {string}
         */
        function getSearchQuery() {
            const input = document.querySelector('.local-dimensions-search-input');
            return input ? normalizeText(input.value.trim()) : '';
        }

        /**
         * Check one scope cell and uncheck the others, without filtering or saving.
         *
         * @param {HTMLElement} chosen The cell to check
         */
        function setScope(chosen) {
            document.querySelectorAll(SCOPE_CELL_SELECTOR).forEach(function(other) {
                other.setAttribute('aria-checked', other === chosen ? 'true' : 'false');
            });
        }

        /**
         * Wire the scope's cells: the chosen one carries aria-checked, and the choice is remembered.
         *
         * The arrow keys and the roving focus are the line's (filter_line), which presses the cell it
         * reaches, so a key and a click run this one handler.
         */
        function initFilterTabs() {
            const cells = document.querySelectorAll(SCOPE_CELL_SELECTOR);

            cells.forEach(function(cell) {
                cell.addEventListener('click', function() {
                    setScope(cell);
                    applyFilter();
                    LearnerPrefs.save({filter: cell.dataset.filter});
                });
            });
        }

        /**
         * Initialize competency search input.
         *
         * The eraser, the morph and the suggestions are the line's (filter_line); this only filters,
         * a moment after the last key.
         */
        function initSearch() {
            const input = document.querySelector('.local-dimensions-search-input');
            if (!input) {
                return;
            }

            let debounceTimer = null;

            input.addEventListener('input', function() {
                // Debounce filtering (100ms).
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(function() {
                    applyFilter();
                }, 100);
            });
        }

        /**
         * The criteria in force: the scope, the star, the typed text and the chips.
         *
         * @return {Object} Keys: filter, favonly, query, chips.
         */
        function currentCriteria() {
            return {
                filter: getActiveFilter(),
                favonly: isFavouritesOnly(),
                query: getSearchQuery(),
                chips: activeChipSelection,
            };
        }

        /**
         * A row's chip values, parsed once.
         *
         * @param {HTMLElement} item The accordion item.
         * @return {Object} Shortname => value.
         */
        function valuesOf(item) {
            if (!rowValues.has(item)) {
                let parsed = null;
                try {
                    parsed = JSON.parse(item.dataset.filtervalues || '{}');
                } catch (e) {
                    parsed = null;
                }
                rowValues.set(item, parsed || {});
            }
            return rowValues.get(item);
        }

        /**
         * Whether a row passes a set of criteria: every one of them, together.
         *
         * @param {HTMLElement} item The accordion item.
         * @param {Object} criteria Keys: filter, favonly, query, chips.
         * @return {boolean}
         */
        function passes(item, criteria) {
            if (criteria.filter === 'incomplete' && item.classList.contains('completed')) {
                return false;
            }
            if (criteria.favonly && !item.classList.contains('local-dimensions-favourite')) {
                return false;
            }
            if (criteria.query.length > 0) {
                const title = item.querySelector('.local-dimensions-accordion-title');
                if (title && !normalizeText(title.textContent).includes(criteria.query)) {
                    return false;
                }
            }
            return ChipFilters.matchesSelection(criteria.chips, valuesOf(item));
        }

        /**
         * How many rows a control of the line would leave once pressed: a scope cell, the star or a chip.
         *
         * The suggestions ask without the typed text (the contract's "count it would give without the
         * typed text"), the panel's chips with it, since the panel counts what the list would show.
         *
         * @param {HTMLElement} control The control.
         * @param {boolean} keepQuery Whether the typed text still applies.
         * @return {number}
         */
        function countWith(control, keepQuery) {
            const criteria = currentCriteria();
            if (!keepQuery) {
                criteria.query = '';
            }
            if (control.matches(SCOPE_CELL_SELECTOR)) {
                criteria.filter = control.dataset.filter;
            } else if (control.matches(STAR_SELECTOR)) {
                criteria.favonly = true;
            } else if (control.dataset.chipValue !== undefined) {
                const group = control.closest('[data-chip-field]');
                const field = group ? group.dataset.chipField : '';
                const chips = Object.assign({}, criteria.chips);
                const values = (chips[field] || []).slice();
                if (values.indexOf(control.dataset.chipValue) === -1) {
                    values.push(control.dataset.chipValue);
                }
                chips[field] = values;
                criteria.chips = chips;
            }
            return Array.prototype.filter.call(
                document.querySelectorAll('.local-dimensions-accordion-item'),
                function(item) {
                    return passes(item, criteria);
                }
            ).length;
        }

        /**
         * The rows on screen, by name: what the line's suggestions offer after the filters.
         *
         * @return {Array} Entries of {label, element}.
         */
        function drawnItems() {
            return Array.prototype.filter.call(
                document.querySelectorAll('.local-dimensions-accordion-item'),
                function(item) {
                    return !item.classList.contains('local-dimensions-hidden');
                }
            ).map(function(item) {
                const title = item.querySelector('.local-dimensions-accordion-title');
                return {label: title ? title.textContent.trim() : '', element: item};
            });
        }

        /**
         * Open what a suggestion named: its detail dialogue in the Journey, where the list is not drawn, else its row.
         *
         * @param {HTMLElement} item The accordion item.
         * @param {number} planId The plan id
         */
        function openSuggested(item, planId) {
            const summary = document.querySelector('.local-dimensions-plan-summary');
            if (summary && summary.classList.contains('local-dimensions-journey-on')) {
                // The dialogue gives the focus back to what holds it now: the search, which a narrow line has folded.
                Cues.focusFirst(Line.focusTarget(document.querySelector('.local-dimensions-search-input')));
                openDetailModal(item, planId).catch(Notification.exception);
                return;
            }
            openItem(item);
        }

        /**
         * Take the reader to a row a suggestion named: into view, the focus on its header.
         *
         * A row without detail has no button in its header, so the row itself takes the focus.
         *
         * @param {HTMLElement} item The accordion item.
         */
        function openItem(item) {
            const toggle = item.querySelector('button.local-dimensions-accordion-toggle');
            const target = toggle || item;
            if (!toggle) {
                item.tabIndex = -1;
            }
            item.scrollIntoView({block: 'center'});
            target.focus({preventScroll: true});
        }

        /**
         * Apply combined tab filter + search query to accordion items.
         */
        function applyFilter() {
            const criteria = currentCriteria();
            // What the list would show with the star released, every other filter still in force.
            const released = Object.assign({}, criteria, {favonly: false});
            const accordionItems = document.querySelectorAll('.local-dimensions-accordion-item');
            let visiblecount = 0;
            let heldcount = 0;

            accordionItems.forEach(function(item) {
                if (passes(item, criteria)) {
                    item.style.display = '';
                    item.classList.remove('local-dimensions-hidden');
                    visiblecount++;
                } else {
                    item.style.display = 'none';
                    item.classList.add('local-dimensions-hidden');
                    if (passes(item, released)) {
                        heldcount++;
                    }
                }
            });

            /* The ghost card and the no-results block are both empty-state messages, so only
               one may show: while the star alone holds rows back the ghost is the more useful of
               the two, because pressing it brings them; when another filter hides everything it
               would bring nothing, and the no-results block says so. */
            const showghost = heldcount > 0;
            updateGhost(showghost, heldcount);

            const noresults = document.getElementById('local-dimensions-viewplan-noresults');
            if (noresults) {
                noresults.hidden = visiblecount > 0 || showghost;
            }
            if (countSpeaks) {
                Cues.announceCount(COUNT_STRINGS, noresults && !noresults.hidden ? null : visiblecount);
            }

            // The panel counts what each chip would leave, and the line follows the list.
            ChipFilters.paintCounts(CHIP_CONTAINER_ID, function(chip) {
                return countWith(chip, true);
            });
            Line.repaint();
            // The Journey shows the records of the competencies the list shows.
            Journey.refilter();
        }

        /**
         * Show or hide the ghost card and refresh its count.
         *
         * @param {boolean} show Whether the card belongs on screen at all
         * @param {number} count How many rows pressing it brings, under the other filters in force
         */
        function updateGhost(show, count) {
            const slot = document.querySelector('[data-ghost-slot]');
            if (!slot) {
                return;
            }
            slot.hidden = !show;
            if (!show) {
                return;
            }
            const label = slot.querySelector('[data-ghost-count]');
            if (!label) {
                return;
            }
            Str.get_string('fav_ghost', 'local_dimensions', count).then(function(text) {
                label.textContent = text;
                return null;
            }).catch(Notification.exception);
        }

        /**
         * Show the favourites filter only once there is a favourite to filter to.
         *
         * The same rule block_dimensions applies to its favourites pills: a filter that can only
         * return nothing is a dead end. Unstarring the last one also releases the filter, or the
         * learner would face an empty plan with the control gone.
         */
        function syncFavouriteToggle() {
            const star = document.querySelector(STAR_SELECTOR);
            if (!star) {
                return;
            }
            const count = document.querySelectorAll(
                '.local-dimensions-accordion-item.local-dimensions-favourite'
            ).length;
            if (!count && isFavouritesOnly()) {
                setFavouriteFilter(false);
                LearnerPrefs.save({favonly: false});
            }
            const label = star.querySelector('[data-fav-count]');
            if (label) {
                label.textContent = count;
            }
            star.hidden = !count;
        }

        /**
         * Whether the favourites star of the line is pressed.
         *
         * @return {boolean}
         */
        function isFavouritesOnly() {
            const star = document.querySelector(STAR_SELECTOR);
            return !!star && star.getAttribute('aria-pressed') === 'true';
        }

        /**
         * Press or release the favourites star of the line.
         *
         * The glyph carries the state as well as the colour (WCAG 1.4.1): a filled star pressed, an
         * outline star released, as the template draws it.
         *
         * @param {boolean} favonly Whether the star is pressed
         */
        function setFavouriteFilter(favonly) {
            const star = document.querySelector(STAR_SELECTOR);
            if (!star) {
                return;
            }
            star.setAttribute('aria-pressed', favonly ? 'true' : 'false');
            const glyph = star.querySelector('i');
            if (glyph) {
                glyph.className = favonly ? 'fa fa-star' : 'fa fa-star-o';
            }
        }

        /**
         * Where the focus goes once the favourites filter has hidden the row whose star was pressed.
         *
         * The star of the next row on screen, else of the one before, else the line's own, else the search.
         *
         * @param {HTMLElement} item The row that went
         */
        function focusAfterUnstar(item) {
            const items = Array.prototype.slice.call(document.querySelectorAll('.local-dimensions-accordion-item'));
            const at = items.indexOf(item);
            const row = items.slice(at + 1).concat(items.slice(0, at).reverse()).find(function(other) {
                return !other.classList.contains('local-dimensions-hidden');
            });
            Cues.focusFirst(row && row.querySelector('[data-fav-star]'), ...lineTargets());
        }

        /**
         * The line's controls that take the focus of one that went: its star, then its search.
         *
         * @return {Array}
         */
        function lineTargets() {
            return [
                document.querySelector(STAR_SELECTOR),
                Line.focusTarget(document.querySelector('.local-dimensions-search-input'))
            ];
        }

        /**
         * Wire the favourites controls: the per-row stars, the line's star and the ghost.
         *
         * A star toggle does not re-sort, even under "Favourites first": rows jumping away from
         * the pointer are worse than an order that settles on the next visit.
         */
        function initFavourites() {
            const summary = document.querySelector('.local-dimensions-plan-summary');
            if (!summary) {
                return;
            }

            let map = {};
            try {
                map = JSON.parse(summary.dataset.favourites || '{}');
            } catch (e) {
                map = {};
            }
            LearnerPrefs.initFavourites(summary.dataset.planid, map);

            document.querySelectorAll('[data-fav-star]').forEach(function(star) {
                star.addEventListener('click', function() {
                    const on = LearnerPrefs.toggleFavourite(star.dataset.competencyId);
                    star.setAttribute('aria-pressed', on ? 'true' : 'false');
                    /* The glyph, not only the colour, carries the state (WCAG 1.4.1), so the
                       icon has to follow the toggle exactly as the template renders it. */
                    const staricon = star.querySelector('i');
                    if (staricon) {
                        staricon.className = on ? 'fa fa-star' : 'fa fa-star-o';
                    }
                    const item = star.closest('.local-dimensions-accordion-item');
                    if (item) {
                        item.classList.toggle('local-dimensions-favourite', on);
                    }
                    syncFavouriteToggle();
                    applyFilter();
                    if (item && item.classList.contains('local-dimensions-hidden')) {
                        focusAfterUnstar(item);
                    }
                });
            });

            const star = document.querySelector(STAR_SELECTOR);
            if (star) {
                star.addEventListener('click', function() {
                    const favonly = !isFavouritesOnly();
                    setFavouriteFilter(favonly);
                    LearnerPrefs.save({favonly: favonly});
                    applyFilter();
                });
            }
            syncFavouriteToggle();

            const ghost = document.querySelector('[data-ghost]');
            if (ghost && star) {
                // Activating the ghost releases the star it is there to explain.
                ghost.addEventListener('click', function() {
                    if (isFavouritesOnly()) {
                        star.click();
                        Cues.focusFirst(...lineTargets());
                    }
                });
            }
        }

        /**
         * Reorder the loaded rows.
         *
         * Client-side over rows the server already ordered for the first paint, so a change
         * costs no round trip and every lazily-loaded detail pane stays attached to its row.
         * Each mode is computed from the plan order rather than from the current DOM order,
         * so the result never depends on which sort ran before it.
         *
         * @param {string} mode One of planorder, name, completed, favourites
         */
        function applySort(mode) {
            const container = document.getElementById('local-dimensions-viewplan-accordion');
            if (!container) {
                return;
            }

            const byPlan = Array.prototype.slice
                .call(container.querySelectorAll('.local-dimensions-accordion-item'))
                .sort(function(a, b) {
                    return Number(a.dataset.planorder) - Number(b.dataset.planorder);
                });

            const titleOf = function(item) {
                const title = item.querySelector('.local-dimensions-accordion-title');
                return title ? title.textContent.trim() : '';
            };
            const hasClass = function(name) {
                return function(item) {
                    return item.classList.contains(name);
                };
            };
            const partition = function(name) {
                return byPlan.filter(hasClass(name)).concat(byPlan.filter(function(item) {
                    return !item.classList.contains(name);
                }));
            };

            let sorted = byPlan;
            if (mode === 'name') {
                sorted = byPlan.slice().sort(function(a, b) {
                    return titleOf(a).localeCompare(titleOf(b));
                });
            } else if (mode === 'completed') {
                sorted = partition('completed');
            } else if (mode === 'favourites') {
                sorted = partition('local-dimensions-favourite');
            }

            sorted.forEach(function(item) {
                container.append(item);
            });

            // Re-appending the rows moved them all past the ghost; it belongs after them.
            const slot = container.querySelector('[data-ghost-slot]');
            if (slot) {
                container.append(slot);
            }
        }

        /**
         * Wire the sort menu.
         *
         * A plain block toggled by the hidden attribute, like the chip-filter panel: a
         * Bootstrap dropdown would need both data-toggle and data-bs-toggle to work on 4.5
         * and 5.x alike.
         */
        function initSort() {
            const toggle = document.querySelector('[data-sort-toggle]');
            const menu = toggle ? document.getElementById(toggle.getAttribute('aria-controls')) : null;
            if (!toggle || !menu) {
                return;
            }

            const closeMenu = function() {
                menu.hidden = true;
                toggle.setAttribute('aria-expanded', 'false');
            };

            toggle.addEventListener('click', function(event) {
                event.stopPropagation();
                const expanded = toggle.getAttribute('aria-expanded') === 'true';
                menu.hidden = expanded;
                toggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
            });

            document.addEventListener('click', function(event) {
                if (!menu.hidden && !menu.contains(event.target)) {
                    closeMenu();
                }
            });

            document.addEventListener('keydown', function(event) {
                if (event.key === 'Escape' && !menu.hidden) {
                    closeMenu();
                    toggle.focus();
                }
            });

            const options = menu.querySelectorAll('[data-sort]');
            options.forEach(function(option) {
                option.addEventListener('click', function() {
                    options.forEach(function(other) {
                        other.setAttribute('aria-checked', other === option ? 'true' : 'false');
                    });
                    widenFilterForSort(option.dataset.sort);
                    applySort(option.dataset.sort);
                    closeMenu();
                    toggle.focus();
                    LearnerPrefs.save({sort: option.dataset.sort});
                });
            });
        }

        /**
         * Let a sort widen the filter that would otherwise make it a no-op.
         *
         * "Completed first" changes nothing while only not-completed rows are shown, nor does
         * "favourites first" while only favourites are. Rather than disable the option, picking it
         * widens the filter far enough for the sort to show.
         *
         * @param {string} mode The sort the learner just picked
         */
        function widenFilterForSort(mode) {
            if (mode === 'completed') {
                const allCell = document.querySelector(SCOPE_CELL_SELECTOR + '[data-filter="all"]');
                if (allCell && allCell.getAttribute('aria-checked') !== 'true') {
                    allCell.click();
                }
                return;
            }

            if (mode === 'favourites') {
                const star = document.querySelector(STAR_SELECTOR);
                if (star && isFavouritesOnly()) {
                    star.click();
                }
            }
        }

        /**
         * Empty every accordion detail pane and forget it was ever loaded.
         *
         * A rendered detail carries ids of the form local-dimensions-tab-{tabid}-{competencyId}, with
         * no instance suffix, so a pane and a modal holding the same competency would duplicate them
         * and every aria-controls / aria-labelledby reference would resolve to the first copy in the
         * document. Exactly one surface may hold rendered detail at a time: switching layout tears
         * the outgoing one down before the incoming one is built. Rendering both at once would need
         * instance-suffixed ids.
         */
        function tearDownAccordionPanes() {
            document.querySelectorAll('.local-dimensions-accordion-content').forEach(function(content) {
                const toggle = document.getElementById(content.getAttribute('aria-labelledby'));
                if (toggle) {
                    toggle.setAttribute('aria-expanded', 'false');
                }
                content.hidden = true;

                const rendered = content.querySelector('.local-dimensions-competency-summary-content');
                if (rendered) {
                    rendered.innerHTML = '';
                    rendered.style.display = 'none';
                }
                const error = content.querySelector('.local-dimensions-competency-summary-error');
                if (error) {
                    error.style.display = 'none';
                }
            });
            // The panes go; the fetched data stays for whichever surface is built next.
            detailPanes.clear();
        }

        /**
         * Switch between the accordion list and the card grid.
         *
         * The same rows serve both layouts - only their presentation and their detail surface
         * change - so nothing is re-fetched to change mode, and the filters, the sort and the
         * favourites all keep working untouched.
         *
         * @param {string} mode Either list or grid
         */
        function applyViewMode(mode) {
            const container = document.getElementById('local-dimensions-viewplan-accordion');
            if (!container) {
                return;
            }
            tearDownAccordionPanes();
            container.classList.toggle('local-dimensions-grid-mode', mode === 'grid');
            const summary = document.querySelector('.local-dimensions-plan-summary');
            if (summary) {
                summary.dataset.viewmode = mode;
            }
            /* The stylesheet hides the list under the class the Journey earns here, once its module is armed
               and its frame is shown: a module that failed before that leaves the list on the page. */
            let journeyOn = false;
            if (mode === 'journey') {
                journeyOn = Journey.show();
            } else {
                Journey.hide();
            }
            if (summary) {
                summary.classList.toggle('local-dimensions-journey-on', journeyOn);
            }
            // The Journey has no "Organise", so the line is folded again for the controls the view leaves on it.
            Line.repaint();
        }

        /**
         * Whether a competency opens in the detail dialogue rather than in its row: the grid and the Journey.
         *
         * @return {boolean}
         */
        function opensInDialogue() {
            const summary = document.querySelector('.local-dimensions-plan-summary');
            const container = document.getElementById('local-dimensions-viewplan-accordion');
            return Boolean((summary && summary.dataset.viewmode === 'journey')
                || (container && container.classList.contains('local-dimensions-grid-mode')));
        }

        /**
         * Arm the Journey view (local_dimensions/plan_journey) on this page.
         *
         * It finds its frame only where the server drew one, for a viewer who gets the competencies' detail. A
         * record's competency opens through the detail dialogue, the entry a card of the grid uses; a record is
         * shown while the line's filters leave its competency's row in the list.
         *
         * @param {HTMLElement|null} summary The overview's container
         * @param {number} planId The plan id
         * @return {boolean} Whether the Journey is armed, so its view may be offered
         */
        function armJourney(summary, planId) {
            const row = function(competencyId) {
                return document.querySelector(
                    '.local-dimensions-accordion-item[data-competency-id="' + Number(competencyId) + '"]'
                );
            };
            return Journey.arm(summary, {
                openCompetency: function(competencyId) {
                    const item = row(competencyId);
                    if (item) {
                        openDetailModal(item, planId);
                    }
                },
                isShown: function(competencyId) {
                    const item = row(competencyId);
                    return Boolean(item) && !item.classList.contains('local-dimensions-hidden');
                },
                saysNothingFound: function() {
                    const noresults = document.getElementById('local-dimensions-viewplan-noresults');
                    return Boolean(noresults) && !noresults.hidden;
                },
            });
        }

        /**
         * Open one competency's detail in a modal, with a pager over the visible rows.
         *
         * Does nothing for a row with no detail region: the template omits it when the viewer may
         * not read the detail (candetail), and this early return keeps such a card from opening an
         * empty dialogue.
         *
         * @param {HTMLElement} item The accordion item whose detail to show
         * @param {number} planId The plan id
         * @return {Promise} Resolved once the dialogue is open, or at once when there is none to open
         */
        function openDetailModal(item, planId) {
            const competencyId = Number.parseInt(item.dataset.competencyId, 10);
            const content = document.getElementById('competency-content-' + competencyId);
            const shell = content && content.querySelector('.local-dimensions-accordion-body');
            const title = item.querySelector('.local-dimensions-accordion-title');
            if (!shell) {
                return Promise.resolve();
            }

            return Modal.create({
                // Plain text read from the page; core/modal writes its title as HTML.
                title: title ? escapeHtml(title.textContent.trim()) : '',
                body: '',
                large: true,
                show: true,
                removeOnClose: true
            }).then(function(modal) {
                const root = modal.getRoot()[0];
                root.classList.add('local-dimensions-modal');

                // The modal is appended to document.body, outside the percentagemode wrapper, so it needs the class too.
                const summary = document.querySelector('.local-dimensions-plan-summary');
                root.querySelector('.modal-body').classList.add(
                    'percentagemode-' + ((summary && summary.dataset.percentagemode) || 'hover')
                );

                const dialog = root.querySelector('.modal-dialog');
                if (dialog) {
                    // The expander only decorates the dialog; nothing below waits on its strings.
                    // eslint-disable-next-line promise/no-nesting
                    ModalExpander.attach(dialog, {
                        get: () => Boolean(LearnerPrefs.get().expanded),
                        set: (expanded) => LearnerPrefs.save({expanded: expanded}),
                    }).catch(Notification.exception);
                }

                Cues.dialogueStatus(root);
                showCompetencyInModal(modal, item, planId, false);
                return null;
            }).catch(Notification.exception);
        }

        /**
         * Fill an already-open modal with one competency's detail.
         *
         * Paging refills the same modal: destroying and recreating it would play the close and open
         * animations back to back, and the dialog would flash on every step.
         *
         * @param {Object} modal The open modal
         * @param {HTMLElement} item The accordion item whose detail to show
         * @param {number} planId The plan id
         * @param {boolean} stepped Whether the pager brought it here, so its position is spoken
         */
        function showCompetencyInModal(modal, item, planId, stepped) {
            const competencyId = Number.parseInt(item.dataset.competencyId, 10);
            const content = document.getElementById('competency-content-' + competencyId);
            const shell = content && content.querySelector('.local-dimensions-accordion-body');
            const title = item.querySelector('.local-dimensions-accordion-title');
            const modalbody = modal.getRoot()[0].querySelector('.modal-body');
            if (!shell || !modalbody) {
                return;
            }

            modal.setTitle(title ? escapeHtml(title.textContent.trim()) : '');

            /* Appended as nodes, never as an HTML string. The shell is cloned from a torn-down pane,
               so the copy carries the loading placeholder and its translated strings but no rendered
               ids; the pager must be the live element, or its late labels would land on a detached copy. */
            modalbody.textContent = '';
            modalbody.appendChild(buildModalPager(item, modal, planId, stepped));
            modalbody.appendChild(shell.cloneNode(true));

            /* The clone is a new pane, so it always renders; a competency this page has already
               fetched renders from the data cache without calling the web services again. */
            loadCompetencySummary(modalbody.querySelector('.local-dimensions-accordion-body'), competencyId, planId);
        }

        /**
         * The rows the learner can currently see, in their current order.
         *
         * @return {HTMLElement[]}
         */
        function visibleItems() {
            return Array.prototype.slice
                .call(document.querySelectorAll('.local-dimensions-accordion-item'))
                .filter(function(item) {
                    return !item.classList.contains('local-dimensions-hidden');
                });
        }

        /**
         * Build the modal's prev / position / next row, live so its labels can arrive late.
         *
         * @param {HTMLElement} item The item the modal is opening for
         * @param {Object} modal The open modal, refilled when the learner steps
         * @param {number} planId The plan id
         * @param {boolean} stepped Whether the pager brought the dialogue here
         * @return {HTMLElement}
         */
        function buildModalPager(item, modal, planId, stepped) {
            const items = visibleItems();
            const index = items.indexOf(item);
            const pager = document.createElement('div');
            pager.className = 'local-dimensions-modal-pager';
            if (items.length < 2 || index === -1) {
                return pager;
            }

            const step = function(offset, icon, key) {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'local-dimensions-modal-step';
                button.dataset.step = String(offset);
                const glyph = document.createElement('i');
                glyph.className = 'fa ' + icon;
                glyph.setAttribute('aria-hidden', 'true');
                button.appendChild(glyph);

                const target = items[index + offset];
                if (!target) {
                    button.disabled = true;
                } else {
                    button.addEventListener('click', function() {
                        const root = modal.getRoot()[0];
                        const stepButton = function(way) {
                            return root.querySelector('.local-dimensions-modal-step[data-step="' + way + '"]');
                        };
                        showCompetencyInModal(modal, target, planId, true);
                        // The same button of the new pager, or the other one at either end.
                        Cues.focusFirst(stepButton(offset), stepButton(-offset));
                    });
                }
                Str.get_string(key, 'local_dimensions').then(function(label) {
                    button.setAttribute('aria-label', label);
                    return null;
                }).catch(Notification.exception);
                return button;
            };

            const position = document.createElement('span');
            position.className = 'local-dimensions-modal-position';
            Str.get_string('modal_position', 'local_dimensions', {
                index: index + 1,
                total: items.length
            }).then(function(text) {
                position.textContent = text;
                // A pager another step has replaced says nothing.
                if (stepped && position.isConnected) {
                    const title = item.querySelector('.local-dimensions-accordion-title');
                    Cues.dialogueStatus(modal.getRoot()[0]).textContent =
                        (title ? title.textContent.trim() + ', ' : '') + text;
                }
                return null;
            }).catch(Notification.exception);

            pager.appendChild(step(-1, 'fa-chevron-left', 'evidence_slider_prev'));
            pager.appendChild(position);
            pager.appendChild(step(1, 'fa-chevron-right', 'evidence_slider_next'));
            return pager;
        }

        /**
         * Wire the view toggle (list, grid and, when armed, Journey) and the grid's card clicks.
         *
         * The Journey's buttons are drawn hidden and shown only once its module is armed and their handler is
         * attached, so a reader never meets a view that cannot open. A stored Journey the module could not arm
         * is painted as the list, without saving: the reader's choice stays theirs.
         *
         * @param {number} planId The plan id
         * @param {boolean} journeyArmed Whether local_dimensions/plan_journey found its frame
         */
        function initViewToggle(planId, journeyArmed) {
            const container = document.getElementById('local-dimensions-viewplan-accordion');
            if (!container) {
                return;
            }

            const press = function(view) {
                document.querySelectorAll('[data-view]').forEach(function(other) {
                    other.setAttribute('aria-pressed', other.dataset.view === view ? 'true' : 'false');
                });
            };
            document.querySelectorAll('[data-view]').forEach(function(button) {
                button.addEventListener('click', function() {
                    press(button.dataset.view);
                    applyViewMode(button.dataset.view);
                    LearnerPrefs.save({view: button.dataset.view});
                });
            });

            const summary = document.querySelector('.local-dimensions-plan-summary');
            const stored = summary ? summary.dataset.viewmode : 'list';
            if (journeyArmed) {
                document.querySelectorAll('[data-view="journey"]').forEach(function(button) {
                    button.hidden = false;
                });
                if (stored === 'journey') {
                    applyViewMode('journey');
                }
            } else if (stored === 'journey') {
                press('list');
                applyViewMode('list');
            }

            /* Capture phase on the container: in grid mode a click anywhere on a card opens the
               modal and never reaches the header button's own pane handler. The star is let through. */
            container.addEventListener('click', function(event) {
                if (!container.classList.contains('local-dimensions-grid-mode')) {
                    return;
                }
                if (event.target.closest('[data-fav-star]')) {
                    return;
                }
                const item = event.target.closest('.local-dimensions-accordion-item');
                if (!item) {
                    return;
                }
                event.preventDefault();
                event.stopPropagation();
                openDetailModal(item, planId);
            }, true);
        }

        /**
         * Wire the no-results "Clear filters" button.
         *
         * Any of the three inputs can produce the empty list, so the reset has to cover all
         * of them: the chip selection, the search box, and the completion tab.
         */
        function initNoResultsClear() {
            const button = document.querySelector('[data-noresults-clear]');
            if (!button) {
                return;
            }
            button.addEventListener('click', function() {
                const chipClear = document.querySelector('[data-chip-clear]');
                if (chipClear) {
                    // Runs the component's own clear, which re-fires the host callback.
                    chipClear.click();
                }

                const input = document.querySelector('.local-dimensions-search-input');
                if (input) {
                    input.value = '';
                }

                const allCell = document.querySelector(SCOPE_CELL_SELECTOR + '[data-filter="all"]');
                if (allCell && allCell.getAttribute('aria-checked') !== 'true') {
                    allCell.click();
                } else {
                    applyFilter();
                }
                // The button hides itself with the list back: the focus goes to the search.
                const target = Line.focusTarget(input);
                if (target) {
                    target.focus();
                }
            });
        }

        return {
            init: init
        };
    });
