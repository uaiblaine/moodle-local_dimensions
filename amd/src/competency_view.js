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
 * UI interactions for the view competency page (Competency Tracker Mode).
 *
 * @module     local_dimensions/competency_view
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define(['jquery', 'core/ajax', 'core/templates', 'core/str', 'core/notification',
    'local_dimensions/chip_filters', 'local_dimensions/collapsible_description',
    'local_dimensions/filter_line', 'local_dimensions/learner_prefs', 'local_dimensions/learner_cues'],
function($, Ajax, Templates, Str, Notification, ChipFilters, CollapsibleDescription, Line, LearnerPrefs, Cues) {

    /** @type {string} The filter line's scope cells (templates/filter_line.mustache). */
    var SCOPE_CELL_SELECTOR = '[data-region="local-dimensions-line-scope"] [data-filter]';
    /** @type {string} The chip filters' container on this page. */
    var CHIP_CONTAINER_ID = 'local-dimensions-viewcompetency-chip-filters';
    /** @type {Object} What the count of the cards left is spoken with. */
    var COUNT_STRINGS = {one: 'line_count_courses_one', many: 'line_count_courses'};
    /** @type {string} Every course card's wrapper, which the filters show and hide. */
    var CARD_SELECTOR = '.local-dimensions-course-card-wrapper';

    /** @type {Object} The active chip selection, shortname => values. */
    var activeChipSelection = {};

    /**
     * The scope in force, read off the line: the server drew the remembered choice checked, and
     * "To do" when the learner never chose.
     *
     * @return {string} 'incomplete' or 'all'.
     */
    function activeCourseTab() {
        var cell = document.querySelector(SCOPE_CELL_SELECTOR + '[aria-checked="true"]');
        return cell ? cell.dataset.filter : 'incomplete';
    }

    /**
     * The typed text, normalised by the line's own rule.
     *
     * @return {string}
     */
    function searchQuery() {
        var input = document.querySelector('.local-dimensions-search-input');
        return input ? Line.normalise(input.value) : '';
    }

    /**
     * The criteria in force: the scope, the typed text and the chips.
     *
     * @return {Object} Keys: filter, query, chips.
     */
    function currentCriteria() {
        return {filter: activeCourseTab(), query: searchQuery(), chips: activeChipSelection};
    }

    /**
     * A card's name, as drawn in its header.
     *
     * @param {HTMLElement} wrapper The card's wrapper.
     * @return {string}
     */
    function nameOf(wrapper) {
        var header = wrapper.querySelector('.card-header');
        return header ? header.textContent.trim() : '';
    }

    /**
     * Whether a card passes a set of criteria: every one of them, together.
     *
     * A card whose completion is not known yet (the batch has not answered) passes "To do": the
     * scope is not drawn until it can tell the truth, and hiding every card meanwhile would not.
     *
     * @param {HTMLElement} wrapper The card's wrapper.
     * @param {Object} criteria Keys: filter, query, chips.
     * @return {boolean}
     */
    function passes(wrapper, criteria) {
        if (criteria.filter === 'incomplete' && wrapper.getAttribute('data-completed') === '1') {
            return false;
        }
        if (criteria.query !== '' && Line.normalise(nameOf(wrapper)).indexOf(criteria.query) === -1) {
            return false;
        }
        var values = {};
        try {
            values = JSON.parse(wrapper.getAttribute('data-filtervalues') || '{}') || {};
        } catch (e) {
            values = {};
        }
        return ChipFilters.matchesSelection(criteria.chips, values);
    }

    /**
     * How many cards a control of the line would leave once pressed: a scope cell or a chip.
     *
     * The suggestions ask without the typed text, the panel's chips with it.
     *
     * @param {HTMLElement} control The control.
     * @param {boolean} keepQuery Whether the typed text still applies.
     * @return {number}
     */
    function countWith(control, keepQuery) {
        var criteria = currentCriteria();
        if (!keepQuery) {
            criteria.query = '';
        }
        if (control.matches(SCOPE_CELL_SELECTOR)) {
            criteria.filter = control.dataset.filter;
        } else if (control.dataset.chipValue !== undefined) {
            var group = control.closest('[data-chip-field]');
            var field = group ? group.dataset.chipField : '';
            var chips = Object.assign({}, criteria.chips);
            var values = (chips[field] || []).slice();
            if (values.indexOf(control.dataset.chipValue) === -1) {
                values.push(control.dataset.chipValue);
            }
            chips[field] = values;
            criteria.chips = chips;
        }
        return Array.prototype.filter.call(document.querySelectorAll(CARD_SELECTOR), function(wrapper) {
            return passes(wrapper, criteria);
        }).length;
    }

    /**
     * The cards on screen, by name: what the line's suggestions offer after the filters.
     *
     * @return {Array} Entries of {label, element}.
     */
    function drawnItems() {
        return Array.prototype.filter.call(document.querySelectorAll(CARD_SELECTOR), function(wrapper) {
            return wrapper.style.display !== 'none';
        }).map(function(wrapper) {
            return {label: nameOf(wrapper), element: wrapper};
        });
    }

    /**
     * Take the reader to a card a suggestion named: into view, the focus on its course link.
     *
     * A locked card has no link, so the card itself takes the focus.
     *
     * @param {HTMLElement} wrapper The card's wrapper.
     */
    function openItem(wrapper) {
        var link = wrapper.querySelector('.card-header a');
        var target = link || wrapper;
        if (!link) {
            wrapper.tabIndex = -1;
        }
        wrapper.scrollIntoView({block: 'center'});
        target.focus({preventScroll: true});
    }

    /**
     * Show the course cards that pass the scope, the typed text and the chip selection.
     *
     * A list left empty by the filters says so, with a way back; the panel counts what each chip
     * would leave; the line follows.
     *
     * @param {boolean} [quiet] Whether the page changes the list, not the reader, so its count is not spoken.
     */
    function applyCardFilters(quiet) {
        var criteria = currentCriteria();
        var visible = 0;
        document.querySelectorAll(CARD_SELECTOR).forEach(function(wrapper) {
            var on = passes(wrapper, criteria);
            wrapper.style.display = on ? '' : 'none';
            if (on) {
                visible++;
            }
        });
        var noresults = document.getElementById('local-dimensions-viewcompetency-noresults');
        if (noresults) {
            noresults.hidden = visible > 0;
        }
        if (quiet !== true) {
            Cues.announceCount(COUNT_STRINGS, visible > 0 ? visible : null);
        }
        ChipFilters.paintCounts(CHIP_CONTAINER_ID, function(chip) {
            return countWith(chip, true);
        });
        Line.repaint();
    }

    /**
     * Wire the search over the cards drawn, a moment after the last key.
     */
    function initSearch() {
        var input = document.querySelector('.local-dimensions-search-input');
        if (!input) {
            return;
        }
        var timer = null;
        input.addEventListener('input', function() {
            window.clearTimeout(timer);
            timer = window.setTimeout(function() {
                applyCardFilters();
            }, 100);
        });
    }

    /**
     * Wire the "no results" state's "Clear filters": the chips, the text and the scope, all three.
     */
    function initNoResultsClear() {
        var button = document.querySelector('[data-noresults-clear]');
        if (!button) {
            return;
        }
        button.addEventListener('click', function() {
            var chipClear = document.querySelector('[data-chip-clear]');
            if (chipClear) {
                chipClear.click();
            }
            var input = document.querySelector('.local-dimensions-search-input');
            if (input) {
                input.value = '';
            }
            var allCell = document.querySelector(SCOPE_CELL_SELECTOR + '[data-filter="all"]');
            if (allCell && allCell.getAttribute('aria-checked') !== 'true') {
                allCell.click();
            } else {
                applyCardFilters();
            }
            var target = Line.focusTarget(input);
            if (target) {
                target.focus();
            }
        });
    }

    /**
     * Apply the active chip selection to all course-card wrappers.
     *
     * @param {Object<string, string[]>} selection
     */
    function applyCardChipFilter(selection) {
        activeChipSelection = selection || {};
        applyCardFilters();
    }

    /**
     * Reveal and wire the completion tabs once the batch status call has answered.
     *
     * The counts cannot be server-rendered: whether a course is complete is only known after
     * get_courses_completion_status resolves. Rather than render a tab strip with unknown
     * numbers and a disabled state to explain them, the strip stays hidden until it can tell
     * the truth. Selector scoped to the toolbar - the chip buttons carry the same class.
     *
     * @param {number} completed How many courses are complete
     * @param {number} total How many courses there are
     */
    function initCourseTabs(completed, total) {
        var scope = document.querySelector('[data-region="local-dimensions-line-scope"]');
        if (!scope) {
            return;
        }
        var counts = {incomplete: total - completed, all: total};
        var cells = scope.querySelectorAll('[data-filter]');
        cells.forEach(function(cell) {
            var count = counts[cell.dataset.filter];
            var slot = cell.querySelector('[data-count]');
            if (slot) {
                slot.textContent = String(count);
                slot.hidden = false;
            }
            // A zero cell is not drawn unless it is the chosen one.
            cell.hidden = count === 0 && cell.getAttribute('aria-checked') !== 'true';
            cell.addEventListener('click', function() {
                cells.forEach(function(other) {
                    other.setAttribute('aria-checked', other === cell ? 'true' : 'false');
                });
                LearnerPrefs.save({trackerfilter: cell.dataset.filter});
                applyCardFilters();
            });
        });
        scope.hidden = false;
        applyCardFilters(true);
    }

    return {
        init: function(settings) {
            settings = settings || {};
            // Activate chip filters and collapsible hero description; both
            // are no-ops when the host page does not render them.
            ChipFilters.init(CHIP_CONTAINER_ID, applyCardChipFilter);
            ChipFilters.initPanel(CHIP_CONTAINER_ID);
            CollapsibleDescription.init();

            /* Seed the preference store with the whole state the server resolved, before any control
               can save: a save replaces the entire preference, so a key not seeded would be reset. */
            var tracker = document.querySelector('[data-region="local-dimensions-tracker"]');
            var viewstate = {};
            try {
                viewstate = JSON.parse((tracker && tracker.dataset.viewstate) || '{}');
            } catch (e) {
                viewstate = {};
            }
            LearnerPrefs.init(viewstate);

            initSearch();
            initNoResultsClear();
            Line.arm(document, {
                countFor: function(control) {
                    return countWith(control, false);
                },
                items: drawnItems,
                openItem: openItem,
                dropTerm: applyCardFilters,
            });
            applyCardFilters(true);

            var lockedcardmode = settings.lockedcardmode || 'blocked';
            var showlockeddate = settings.showlockeddate !== undefined ? settings.showlockeddate : true;
            var cardicon = settings.cardicon || '';
            var learnmorebuttoncolor = settings.learnmorebuttoncolor || '#0f6cbf';
            /* The marching-ants border is applied as an inline style on the injected SVG,
               which a stylesheet cannot override without !important, so the reduced-motion
               preference has to be honoured here rather than in a media query. */
            var reducedmotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            var animatelockedborder = !!settings.animatelockedborder && !reducedmotion;
            /* The plan and competency the page shows. Both card services take them, so the cards
               describe the plan's owner rather than the viewer, and answer only for the courses
               linked to this competency. */
            var planid = settings.planid || 0;
            var competencyid = settings.competencyid || 0;

            // Resolve the card icon CSS class from the stored identifier.
            var cardiconclass = '';
            if (cardicon) {
                cardiconclass = resolveIconClass(cardicon);
            }

            var containers = $('.local-dimensions-progress-container');
            var courseIds = [];

            // 1. Collect IDs.
            containers.each(function() {
                var id = $(this).data('courseid');
                if (id) {
                    courseIds.push(id);
                }
            });

            if (courseIds.length === 0) {
                return;
            }

            // Strings for the error/retry UI, filled in before any card is requested (see below).
            var loaderStrings = {};

            /**
             * The string that says in words what a section's icon shows.
             *
             * The order is the template's (progress_card_body.mustache), which draws the icon.
             *
             * @param {Object} section One entry of the card's sections.
             * @return {string} String id; aria_completion_percentage takes the percentage.
             */
            function sectionStateKey(section) {
                if (section.locked) {
                    return 'locked';
                }
                if (section.is_completed) {
                    return 'course_completed';
                }
                if (section.is_started) {
                    return 'aria_completion_percentage';
                }
                return section.has_activities ? 'item_not_completed' : 'no_completion_tracking';
            }

            /**
             * Put the card's labels built from a value on its context: the start date's line, the rings'
             * accessible labels, each section's state, each section link's name and the Continue link's.
             *
             * A section's icon is decoration, so its state goes into the link's name. A locked section's link
             * opens the course page, which explains the restriction: it is named by the section alone.
             *
             * Each is the lang string made here from the plain value, which the template prints escaped
             * once; the str helper would print the lang string itself unescaped.
             *
             * @param {Object} data Result payload from get_course_progress, completed by renderCourse.
             * @return {Promise} Resolves once every label is on the context.
             */
            function addCardLabels(data) {
                var requests = [];
                var setters = [];
                var add = function(key, param, setter) {
                    requests.push({key: key, component: 'local_dimensions', param: param});
                    setters.push(setter);
                };
                add('aria_completion_percentage', data.sectionpercentage, function(text) {
                    data.sectionpercentagelabel = text;
                });
                if (data.formatted_start_date) {
                    add('available_at', data.formatted_start_date, function(text) {
                        data.availableatlabel = text;
                    });
                }
                if (data.hascontinue) {
                    add('continue_to', data.continuename, function(text) {
                        data.continuelabel = text;
                    });
                }
                (data.sections || []).forEach(function(section) {
                    add('aria_completion_percentage', section.percentage || 0, function(text) {
                        section.percentagelabel = text;
                    });
                    add(sectionStateKey(section), section.percentage || 0, function(text) {
                        section.statelabel = text;
                    });
                    add('view_section', section.name, function(text) {
                        section.viewlabel = (section.locked ? section.name : text) + ', ' + section.statelabel;
                    });
                });
                return Str.get_strings(requests).then(function(strings) {
                    strings.forEach(function(text, index) {
                        setters[index](text);
                    });
                    return data;
                });
            }

            /**
             * Render a single course's progress data into its container.
             *
             * @param {Object} data Result payload from get_course_progress.
             * @return {Promise}
             */
            function renderCourse(data) {
                var container = $('.local-dimensions-progress-container[data-courseid="' + data.courseid + '"]');
                if (data.enabled && data.sections) {
                    $.each(data.sections, function(j, section) {
                        section.dasharray = (section.percentage * 0.754).toFixed(2);

                        /* The first section already under way but not finished is where the
                           learner left off. Locked sections are skipped: their URL points at
                           the course page, so "continue" there would lead nowhere useful. */
                        if (!data.hascontinue && section.is_started && !section.is_completed
                                && !section.locked && section.url) {
                            data.hascontinue = true;
                            data.continueurl = section.url;
                            data.continuename = section.name;
                        }
                    });
                }
                /* The course-level completion stamp, from the batch call that ran before this
                   card was ever requested. It is the course's own completion rule, which is a
                   different fact from every section happening to be done. */
                data.iscompleted = container
                    .closest('.local-dimensions-course-card-wrapper')
                    .attr('data-completed') === '1';
                /* The server picks the card shape and sends it as data.cardmode. Mustache
                   cannot compare a value, so the timeline branch gets a boolean of its own;
                   the activity and section branches key on their own payloads. */
                data.istimeline = data.cardmode === 'timeline';
                /* A one-section course has exactly one row, and its percentage is the
                   course's own: every tracked activity lives in that section. */
                data.sectionpercentage = (data.sections && data.sections.length === 1)
                    ? (data.sections[0].percentage || 0)
                    : 0;
                /* The section card draws the same ring the timeline draws for a started
                   section, only larger, so the arc length uses the same geometry and the
                   same factor: the r=12 circle's circumference is 75.4. Scaling is CSS's
                   job, which is why there is no second formula here. */
                data.sectiondasharray = (data.sectionpercentage * 0.754).toFixed(2);
                /* The state area comes from the server, label and destinations included. A locked
                   card that offers nothing (none) is the one the locked-card settings dress - the
                   learn-more button, the admin's icon and the start date. */
                var statekey = data.state ? data.state.key : '';
                var isnone = statekey === 'none';
                data.islearnmore = isnone && lockedcardmode === 'learnmore';
                /* The start date tells a learner that a later course or stage exists, so it shows
                   only while it is still ahead: a date that has passed says nothing true. A card
                   whose enrolment opens later carries state.openslabel, which the template prints
                   whatever this setting says; the service then sends is_future_date false. */
                data.showlockeddate = isnone && showlockeddate && !!data.is_future_date;
                data.customicon = isnone ? cardiconclass : '';
                data.courseurl = data.course_url || '';
                data.learnmorebuttoncolor = learnmorebuttoncolor;

                return addCardLabels(data)
                    .then(function() {
                        return Templates.renderForPromise('local_dimensions/progress_card_body', data);
                    })
                    .then(function(rendered) {
                        Templates.replaceNodeContents(container, rendered.html, rendered.js);
                        container.removeAttr('aria-busy');
                        container.find('[data-timeline-toggle]').on('click', function() {
                            var $toggle = $(this);
                            var expanded = $toggle.attr('aria-expanded') === 'true';
                            $toggle.attr('aria-expanded', expanded ? 'false' : 'true');
                            container.find('#' + $toggle.attr('aria-controls')).prop('hidden', expanded);
                        });
                        if (data.locked) {
                            var card = container.closest('.card');
                            var overlay = container.find('.local-dimensions-locked-overlay');
                            if (card.length && overlay.length) {
                                overlay.appendTo(card);
                                injectAnimatedBorder(card[0], overlay[0], animatelockedborder);
                            }
                        }
                        return null;
                    });
            }

            /**
             * Render a generic error state with a Retry button inside the card.
             *
             * @param {number} courseid
             * @param {Function} retryFn
             */
            function renderErrorState(courseid, retryFn) {
                var container = $('.local-dimensions-progress-container[data-courseid="' + courseid + '"]');
                var errorMsg = loaderStrings.error;
                var retryMsg = loaderStrings.retry;
                // Role="alert" surfaces the failure to assistive tech without
                // requiring focus; aria-label on the button names the action
                // even though the visible text already says "Retry".
                var $wrap = $('<div class="text-danger small p-3 text-center" role="alert"></div>');
                $('<p class="mb-2"></p>').text(errorMsg).appendTo($wrap);
                var $btn = $('<button type="button" class="btn btn-sm btn-outline-secondary local-dimensions-retry-btn"></button>')
                    .text(retryMsg)
                    .attr('aria-label', retryMsg);
                $btn.appendTo($wrap);
                container.removeAttr('aria-busy').empty().append($wrap);
                $btn.one('click', function() {
                    container.html(
                        '<div class="text-center p-3" role="status" aria-live="polite">' +
                            '<i class="fa fa-spinner fa-spin fa-2x text-primary" aria-hidden="true"></i>' +
                            '<span class="visually-hidden">' + loaderStrings.loading + '</span>' +
                        '</div>'
                    );
                    // The button went with the message: the card holds the focus while it loads again.
                    Cues.focusFirst(container.closest('.local-dimensions-course-card-wrapper')[0]);
                    retryFn();
                });
            }

            /* At most this many courses go to one get_course_progress call. A competency links a
               handful of courses, so the whole tracker is usually one HTTP request; a longer list is
               cut into calls that go out together, each drawing its cards when it answers. The
               server's work is the same either way: the shape only removes the round trips. */
            var PROGRESS_BATCH = 20;

            /**
             * The progress call for some courses, with the page's plan and competency.
             *
             * @param {number[]} ids
             * @return {Object} A core/ajax request.
             */
            function progressRequest(ids) {
                return {
                    methodname: 'local_dimensions_get_course_progress',
                    args: {courseids: ids, planid: planid, competencyid: competencyid}
                };
            }

            /**
             * Draw one course's row, or its error state when the template fails.
             *
             * @param {Object} row One get_course_progress result.
             * @return {Promise}
             */
            function drawRow(row) {
                return renderCourse(row).catch(function() {
                    renderErrorState(row.courseid, function() {
                        loadCourses([row.courseid]);
                    });
                });
            }

            /**
             * Draw the cards of one progress call when it answers.
             *
             * Never rejects: a course the answer leaves out, and every course of a call that failed,
             * gets the error state with its own retry, so one failure never holds the other cards.
             *
             * @param {number[]} ids The courses the call was sent.
             * @param {Promise} call The call's promise from core/ajax.
             * @return {Promise}
             */
            function drawProgress(ids, call) {
                var failed = function(courseid) {
                    renderErrorState(courseid, function() {
                        loadCourses([courseid]);
                    });
                };
                return Promise.resolve(call).then(function(results) {
                    var rows = (results || []).filter(function(row) {
                        return ids.indexOf(row.courseid) !== -1;
                    });
                    var answered = rows.map(function(row) {
                        return row.courseid;
                    });
                    ids.filter(function(courseid) {
                        return answered.indexOf(courseid) === -1;
                    }).forEach(failed);
                    return Promise.all(rows.map(drawRow));
                }).catch(function() {
                    ids.forEach(failed);
                });
            }

            /**
             * Load some courses' cards in one call: what a card's retry button does.
             *
             * @param {number[]} ids
             * @return {Promise}
             */
            function loadCourses(ids) {
                return drawProgress(ids, Ajax.call([progressRequest(ids)])[0]);
            }

            /**
             * Tag each card with its completion and reveal the completion tabs.
             *
             * @param {Object[]} statuses get_courses_completion_status results.
             */
            function applyStatuses(statuses) {
                var completedcount = 0;
                $.each(statuses, function(i, s) {
                    var $wrapper = $('.local-dimensions-course-card-wrapper[data-courseid="' + s.courseid + '"]');
                    var done = !!s.iscompleted;
                    $wrapper.attr('data-completed', done ? '1' : '0');
                    if (done) {
                        completedcount++;
                    }
                });
                // The completion tabs only become truthful here, so this is where they appear.
                initCourseTabs(completedcount, courseIds.length);
            }

            /**
             * Load every card: the completion status and the progress in as few requests as the cap allows.
             *
             * The status call and the first progress call share one HTTP request (core/ajax runs them in
             * order on the server); each further batch is a request of its own, sent at once. A card is
             * drawn only after the status call has settled, because the card reads data-completed. When
             * the status call fails, core runs nothing after it in that request: the first batch's cards
             * show their retry, and the completion tabs stay hidden.
             *
             * @return {Promise}
             */
            function loadAllCourses() {
                var batches = [];
                for (var i = 0; i < courseIds.length; i += PROGRESS_BATCH) {
                    batches.push(courseIds.slice(i, i + PROGRESS_BATCH));
                }
                var first = Ajax.call([{
                    methodname: 'local_dimensions_get_courses_completion_status',
                    args: {courseids: courseIds, planid: planid, competencyid: competencyid}
                }, progressRequest(batches[0])]);
                var calls = [first[1]].concat(batches.slice(1).map(function(ids) {
                    return Ajax.call([progressRequest(ids)])[0];
                }));
                var statusSettled = Promise.resolve(first[0]).then(applyStatuses).catch(function() {
                    return null;
                });
                return statusSettled.then(function() {
                    return Promise.all(batches.map(function(ids, k) {
                        return drawProgress(ids, calls[k]);
                    }));
                }).then(function() {
                    // Every card is drawn or shows its retry: the live region may now speak.
                    var grid = document.getElementById('local-dimensions-viewcompetency-grid');
                    if (grid) {
                        grid.removeAttribute('aria-busy');
                        var status = grid.querySelector('[data-region="local-dimensions-grid-loading"]');
                        if (status) {
                            status.remove();
                        }
                    }
                    return null;
                });
            }

            /* The error and retry text renders synchronously, so every request waits for the
               strings: a fast failure must not draw its message before they arrive. */
            Str.get_strings([
                {key: 'course_load_error', component: 'local_dimensions'},
                {key: 'course_load_retry', component: 'local_dimensions'},
                {key: 'course_loading', component: 'local_dimensions'}
            ]).then(function(s) {
                loaderStrings.error = s[0];
                loaderStrings.retry = s[1];
                loaderStrings.loading = s[2];
                return loadAllCourses();
            }).catch(Notification.exception);
        }
    };

    /**
     * Injects an SVG with an animated dashed <rect> inside the locked overlay.
     *
     * The SVG is absolutely positioned to fill the overlay and uses
     * pointer-events: none so it never blocks interaction.
     * A ResizeObserver keeps the SVG viewBox and rect dimensions
     * synchronised with the card's actual pixel size.
     *
     * @param {HTMLElement} card  The .card element (size source)
     * @param {HTMLElement} overlay  The .local-dimensions-locked-overlay element
     * @param {boolean} animate  Whether to animate the dash offset
     */
    function injectAnimatedBorder(card, overlay, animate) {
        var SVG_NS = 'http://www.w3.org/2000/svg';
        var STROKE_WIDTH = 2;
        var DASH_ARRAY = '8 8';
        var BORDER_RADIUS = 8; // Matches the card's 0.5rem radius at 16px base.

        var svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('class', 'local-dimensions-locked-border-svg');
        svg.setAttribute('aria-hidden', 'true');

        var rect = document.createElementNS(SVG_NS, 'rect');
        rect.setAttribute('fill', 'none');
        /* No stroke attribute: the colour comes from a token through this class in styles.css,
           so it follows the page's colour mode. */
        rect.setAttribute('class', 'local-dimensions-locked-border-rect');
        rect.setAttribute('stroke-width', STROKE_WIDTH);
        rect.setAttribute('stroke-dasharray', DASH_ARRAY);
        rect.setAttribute('rx', BORDER_RADIUS);
        rect.setAttribute('ry', BORDER_RADIUS);
        if (animate) {
            rect.style.animation = 'local-dimensions-dashoffset-move 2s linear infinite';
        }

        svg.appendChild(rect);
        overlay.insertBefore(svg, overlay.firstChild);

        /**
         * Updates SVG and rect dimensions to match the card.
         */
        function updateSize() {
            var w = card.offsetWidth;
            var h = card.offsetHeight;
            if (w === 0 || h === 0) {
                return;
            }
            svg.setAttribute('width', w);
            svg.setAttribute('height', h);
            svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);

            var half = STROKE_WIDTH / 2;
            rect.setAttribute('x', half);
            rect.setAttribute('y', half);
            rect.setAttribute('width', w - STROKE_WIDTH);
            rect.setAttribute('height', h - STROKE_WIDTH);
        }

        // Initial sizing.
        updateSize();

        // Keep in sync on resize.
        if (typeof ResizeObserver !== 'undefined') {
            var ro = new ResizeObserver(updateSize);
            ro.observe(card);
        }
    }

    /**
     * Resolves a stored icon identifier to its full CSS class string.
     *
     * Stored values come from the icon picker (local_dimensions\admin\setting_iconpicker):
     * - FA class, the form core icons are stored in: "fa-star" -> "fa fa-fw fa-star"
     * - FA Solid: "<component>:fa-book" -> "fa fa-fw fa-book"
     * - FA Brand: "<component>:fab-github" -> "fa fa-fw fab fa-github"
     * - A full class string ("fa fa-fw fa-star") is returned unchanged.
     *
     * @param {string} iconIdentifier The stored icon value
     * @return {string} The CSS class(es) for the icon
     */
    function resolveIconClass(iconIdentifier) {
        if (!iconIdentifier) {
            return '';
        }

        // If it contains a colon, it follows the component:name pattern.
        if (iconIdentifier.indexOf(':') !== -1) {
            var parts = iconIdentifier.split(':');
            var iconName = parts[1] || '';

            // FA brand icons: "xxx:fab-iconname" -> "fa fa-fw fab fa-iconname".
            if (iconName.indexOf('fab-') === 0) {
                return 'fa fa-fw fab fa-' + iconName.substring(4);
            }

            // FA solid icons: "xxx:fa-iconname" -> "fa fa-fw fa-iconname".
            if (iconName.indexOf('fa-') === 0) {
                return 'fa fa-fw ' + iconName;
            }

            // Legacy "core:i/xxx" values need the core icon map, which only the server
            // has; re-saving the setting stores the plain FA class instead.
            // eslint-disable-next-line no-console
            console.warn('[local_dimensions] Cannot resolve icon "' + iconIdentifier + '". ' +
                'Re-save the setting to update the stored value.');
            return 'fa fa-fw fa-' + iconName.replace(/\//g, '-');
        }

        // Direct FA class (e.g. "fa-wand-magic-sparkles").
        if (iconIdentifier.indexOf('fa-') === 0) {
            return 'fa fa-fw ' + iconIdentifier;
        }

        // Already a full class (e.g. "fa fa-fw fa-star").
        return iconIdentifier;
    }
});
