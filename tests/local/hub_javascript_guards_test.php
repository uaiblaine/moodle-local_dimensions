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

namespace local_dimensions\local;

/**
 * Pins the Competency hub's JavaScript guards that no PHP code path can exercise.
 *
 * The plugin has no JavaScript test runner, so each guard is read out of its amd/src/central module,
 * the way hub_plain_names_test pins the HTML sinks: the function is extracted, comments are dropped,
 * and the guard must sit where it takes effect (after the await it protects, before the write it
 * gates). Most of them answer one question: when a response arrives after the state that asked for
 * it was replaced, is the answer dropped rather than written into the new state?
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @coversNothing
 */
final class hub_javascript_guards_test extends \basic_testcase {
    /**
     * Closing the Courses and activities modal reports the server's linked-course count.
     *
     * The cards on screen are only the pages Load more fetched, so counting them understates any
     * competency linked to more courses than one page holds.
     *
     * @return void
     */
    public function test_links_modal_reports_the_server_count_on_close(): void {
        $source = $this->source('competency_links');
        $this->assertSame(
            1,
            preg_match('/on\(ModalEvents\.hidden, \(\) => \{\n(.*?)\n    \}\);/s', $source, $match),
            'The hidden handler of the links modal was not found.'
        );
        $handler = $match[1];
        $this->assertMatchesRegularExpression(
            '/opts\.onClose\(\s*state\.totalknown\s*\?\s*state\.total\s*:\s*null\s*\)/',
            $handler
        );
        $this->assertStringNotContainsString('children.length', $handler);

        // The count is known only once a page has answered, and a reload forgets it again.
        $load = $this->body($source, 'loadCourses');
        $this->assert_in_order($load, ['state.total = response.total;', 'state.totalknown = true;']);
        $this->assertStringContainsString('state.totalknown = false;', $this->body($source, 'reloadCourses'));
        $this->assertMatchesRegularExpression('/\n        totalknown: false,\n/', $this->body($source, 'open'));
    }

    /**
     * A tree browser page that answers after a mode, query or framework switch is dropped.
     *
     * @return void
     */
    public function test_tree_browser_drops_a_page_for_a_reset_list(): void {
        $source = $this->source('competency_tree_browser');
        $guard = '/if \(generation !== state\.generation\) \{\s*return;\s*\}/';

        $this->assertMatchesRegularExpression('/state\.generation \+= 1;/', $this->body($source, 'resetList'));
        $this->assertStringContainsString('state.generation = 0;', $this->body($source, 'initBrowser'));

        $top = $this->body($source, 'loadTopPage');
        $this->assert_in_order($top, ['const generation = state.generation;', 'await browse(']);
        $this->assertMatchesRegularExpression($guard, $this->between($top, 'await browse(', 'appendNodes('));
        // A stale page must not clear the loading flag of the new list's first page.
        $this->assertMatchesRegularExpression(
            '/if \(generation === state\.generation\) \{\s*state\.loading = false;/',
            substr($top, (int) strpos($top, 'finally {'))
        );

        $children = $this->body($source, 'loadChildren');
        $this->assert_in_order($children, ['const generation = state.generation;', 'await browse(']);
        $this->assertMatchesRegularExpression($guard, $this->between($children, 'await browse(', 'appendNodes('));

        // Without it the stale call writes the empty message into the list the later switch is filling.
        $apply = $this->body($source, 'applyMode');
        $this->assert_in_order($apply, ['resetList(state);', 'const generation = state.generation;', 'await loadTopPage(state);']);
        $this->assertMatchesRegularExpression($guard, $this->between($apply, 'await loadTopPage(state);', 'state.emptylabel'));
    }

    /**
     * Every write of an enrolment status names the method its answer was fetched for.
     *
     * The method segment stays live while a call is in flight, so reading state.method after the
     * await writes a cohort answer onto the self enrolment status, or the reverse.
     *
     * @return void
     */
    public function test_enrol_status_writes_name_their_method(): void {
        $source = $this->source('enrol_methods');
        $this->assertMatchesRegularExpression('/\nconst setRowStatus = \(row, method, status\) => \{/', $source);
        $this->assertStringNotContainsString('state.', $this->body($source, 'setRowStatus'));

        $mark = $this->body($source, 'markProcessing');
        $this->assertStringContainsString("setRowStatus(row, method, 'processing');", $mark);
        $this->assertMatchesRegularExpression('/if \(method === state\.method\) \{\s*state\.pending\.add\(courseid\);/', $mark);

        $toggle = $this->body($source, 'onToggleStatus');
        $this->assert_in_order($toggle, ['const method = state.method;', 'await Ajax.call(']);
        $this->assertStringNotContainsString('state.method', $this->between($toggle, 'await Ajax.call(', 'addToast('));
    }

    /**
     * A queue poll answered after a method switch or a reload is dropped.
     *
     * @return void
     */
    public function test_enrol_poll_drops_a_stale_answer(): void {
        $poll = $this->body($this->source('enrol_methods'), 'poll');
        $this->assert_in_order($poll, ['const token = state.loadtoken;', 'const method = state.method;', 'await Ajax.call(']);
        $this->assertStringContainsString('method: method,', $this->between($poll, 'await Ajax.call(', '}])[0];'));
        $this->assertMatchesRegularExpression(
            '/if \(token !== state\.loadtoken \|\| method !== state\.method\) \{\s*return;\s*\}/',
            $this->between($poll, '}])[0];', 'state.pending.delete(')
        );
        $this->assertStringContainsString('setRowStatus(row, method, status);', $poll);
    }

    /**
     * A competency or course page, or an action answer, that arrives after a reload leaves the new tree alone.
     *
     * @return void
     */
    public function test_enrol_answers_after_a_reload_leave_the_new_tree_alone(): void {
        $source = $this->source('enrol_methods');
        $stale = '/if \(token !== state\.loadtoken\) \{\s*return;\s*\}/';

        $this->assert_in_order($this->body($source, 'reload'), ['state.loadtoken += 1;', 'textContent = \'\';']);
        $init = $this->body($source, 'init');
        $this->assert_in_order($init, ['state.loadtoken += 1;', 'const token = state.loadtoken;', 'await Promise.all(']);
        $this->assertMatchesRegularExpression($stale, $this->between($init, '} catch (e) {', 'error.hidden = false;'));
        $this->assertMatchesRegularExpression($stale, $this->between($init, 'throw e;', 'error.hidden = true;'));
        $this->assertMatchesRegularExpression('/\n        loadtoken: 0,\n/', $this->body($source, 'mount'));

        $competencies = $this->body($source, 'loadCompetencies');
        $this->assert_in_order($competencies, ['const token = state.loadtoken;', 'await Ajax.call(']);
        $this->assertMatchesRegularExpression($stale, $this->between($competencies, '}])[0];', 'const tree ='));
        $this->assertMatchesRegularExpression($stale, $this->between($competencies, 'renderGroupHtml(', 'appendNodeContents('));
        $this->assertMatchesRegularExpression(
            '/if \(token === state\.loadtoken\) \{\s*state\.root\.querySelector\(SELECTORS\.viscount\)/',
            $competencies
        );

        $courses = $this->body($source, 'loadCourses');
        $this->assert_in_order($courses, ['const token = state.loadtoken;', 'await Ajax.call(']);
        $this->assertMatchesRegularExpression($stale, $this->between($courses, '}])[0];', '[data-group='));
        $this->assertMatchesRegularExpression($stale, $this->between($courses, 'makeRow(', 'tbody.appendChild('));

        $queue = $this->body($source, 'queueAction');
        $this->assert_in_order($queue, ['const token = state.loadtoken;', 'const method = state.method;', 'await Ajax.call(']);
        $this->assertMatchesRegularExpression(
            '/if \(token === state\.loadtoken\) \{\s*data\.results\.forEach/',
            $this->between($queue, '}])[0];', 'markProcessing(')
        );
        $this->assertStringContainsString('markProcessing(state, Number(result.courseid), method);', $queue);

        $this->assertMatchesRegularExpression(
            '/if \(token === state\.loadtoken\) \{/',
            $this->between($this->body($source, 'onToggleStatus'), '}])[0];', 'paintRow(')
        );
    }

    /**
     * Only a transport failure is routed to the connection-lost toast.
     *
     * core/ajax rejects a dropped connection with jQuery's bare errorThrown, an empty string, and an HTTP
     * error with its status text; core's REST helper rejects with fetch's TypeError or a status text. A
     * status text that is a refusal, and every other object, must reach the exception dialogue, a script's
     * own TypeError and core/ajax's Error('missing response') included.
     *
     * @return void
     */
    public function test_only_a_transport_failure_counts_as_a_network_error(): void {
        $source = $this->source('errors');
        $check = $this->body($source, 'isNetworkError');
        // A refusal's status text reaches the dialogue. A timeout, an aborted request and a 5xx stay connectivity failures.
        $this->assertStringContainsString(
            'return TRANSPORT_STATUS_TEXTS.includes(error);',
            $check,
            'A bare string that is no timeout or 5xx status text is counted as a lost connection.'
        );
        $texts = $this->between($source, 'const TRANSPORT_STATUS_TEXTS = [', '];');
        $lost = ['timeout', 'Request Timeout', 'Bad Gateway', 'Service Unavailable', 'Gateway Timeout', 'Gateway Time-out'];
        foreach ($lost as $text) {
            $this->assertStringContainsString("'{$text}'", $texts, "The status text '{$text}' is not a connectivity failure.");
        }
        foreach (['Bad Request', 'Forbidden', 'Not Found'] as $text) {
            $this->assertStringNotContainsString("'{$text}'", $texts, "The refusal '{$text}' is a connectivity failure.");
        }
        $this->assertStringContainsString(
            "Notification.exception(typeof error === 'string' ? new Error(error) : error);",
            $this->body($source, 'notifyError'),
            'A refusal that arrives as a bare string is not shown.'
        );
        $this->assertStringContainsString('isFetchFailure(error)', $check, 'The dropped-connection shape is not checked.');
        $this->assertStringContainsString("typeof error === 'string'", $check, 'A string rejection is not classified.');

        $fetch = $this->body($source, 'isFetchFailure');
        $this->assertStringContainsString('instanceof TypeError', $fetch, 'A fetch failure is not required to be a TypeError.');
        foreach (['Failed to fetch', 'NetworkError when attempting to fetch resource.', 'Load failed'] as $message) {
            $this->assertStringContainsString("'{$message}'", $fetch, "The engine message '{$message}' is not matched.");
        }
    }

    /**
     * A pane drag the browser cancels ends the drag, as a pointerup would.
     *
     * A touch the browser turns into a pan fires pointercancel and never pointerup; a drag left open
     * keeps resizing on any later hover over the divider.
     *
     * @return void
     */
    public function test_a_cancelled_pane_drag_ends(): void {
        $source = $this->source('pane_resizer');
        foreach (['pointercancel', 'lostpointercapture'] as $event) {
            $this->assertSame(
                1,
                preg_match("/resizer\.addEventListener\('{$event}', (\w+)\);/", $source, $match),
                "No {$event} listener on the divider."
            );
            $handler = $this->body($source, $match[1], '    ');
            $this->assertStringContainsString("body.classList.remove('resizing');", $handler, $event);
            // The width the divider last showed survives a reload; a cancelled event's coordinates are not a drop point.
            $this->assertStringContainsString('persist(lastwidth);', $handler, $event);
            $this->assertStringNotContainsString('clientX', $handler, $event);
        }
        $this->assertStringContainsString('lastwidth = applyWidth(startwidth + event.clientX - startx);', $source);
    }

    /**
     * The points rule refuses what core_competency's own validation refuses, before the save.
     *
     * competency_rule_points::validate_config() rejects a fractional or negative value anywhere, so
     * a clamped sum alone lets such a config through to a server exception.
     *
     * @return void
     */
    public function test_points_rule_refuses_fractional_and_negative_points(): void {
        $read = $this->body($this->source('rule_config'), 'readPointsConfig');
        $this->assertStringContainsString('Number.isInteger(requiredpoints)', $read);
        $this->assertMatchesRegularExpression(
            '/competencies\.every\(\(comp\) => Number\.isInteger\(comp\.points\) && comp\.points >= 0\)/',
            $read
        );
        $this->assertMatchesRegularExpression('/if \(!wholepoints \|\| requiredpoints < 1 \|\| total < requiredpoints\)/', $read);
        $this->assertStringNotContainsString('Math.max(', $read);
    }

    /**
     * The hub's flash reads its colour from the plugin's warning tint, not a literal.
     *
     * A literal is the light theme's yellow on every page, dark ones included; the token follows the
     * theme's --bs-* palette like every other colour the plugin paints.
     *
     * @return void
     */
    public function test_flash_colour_comes_from_the_warning_tint_token(): void {
        $flash = $this->body($this->source('flash'), 'flashRow');
        $this->assertDoesNotMatchRegularExpression('/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(/i', $flash);
        $this->assertSame(
            1,
            preg_match("/const (\w+) = style\.getPropertyValue\('(--local-dimensions-[a-z-]+)'\)\.trim\(\);/", $flash, $match),
            'The flash colour is not read from a plugin token.'
        );
        $this->assertSame('--local-dimensions-warning-tint', $match[2]);
        $this->assertMatchesRegularExpression(
            '/\[\{backgroundColor: ' . $match[1] . '\}, \{backgroundColor: \'transparent\'\}\]/',
            $flash
        );

        // The token read must be one the stylesheet declares, or the flash silently never runs.
        $styles = (string) file_get_contents(__DIR__ . '/../../styles.css');
        $this->assertMatchesRegularExpression('/\n    ' . preg_quote($match[2], '/') . ': /', $styles);
    }

    /**
     * The footer's competency rule action is offered only for a competency with child competencies.
     *
     * A rule is computed from the children, so the footer renders its button disabled for a
     * competency without any, from the selected row's own flag; and the action handler opens the rule
     * editor only under the same condition.
     *
     * @return void
     */
    public function test_rule_action_needs_child_competencies(): void {
        $source = $this->source('structure');

        $footer = $this->between(
            $this->body($source, 'selectRow'),
            "Templates.renderForPromise('local_dimensions/central/structure_footer_actions', {",
            '})'
        );
        $this->assertMatchesRegularExpression("/\n\s*canrule: row\.dataset\.haschildren === '1',\n/", $footer);

        // The footer dispatches through handleDetailAction(), where every row action is routed.
        $dispatch = $this->body($source, 'handleDetailAction');
        $this->assertMatchesRegularExpression(
            "/closest\(SELECTORS\.rules\)\) \{\s*if \(activeRow\.dataset\.haschildren === '1'\) \{\s*"
                . "showRuleConfig\(activeRow\);\s*\}\s*\}/",
            $dispatch
        );
        $this->assertSame(1, substr_count($source, 'showRuleConfig(activeRow)'));
    }

    /**
     * The import sends the choice made for every decision of a row, not the first one alone.
     *
     * Change that must make it fail: read one checked radio of the row.
     *
     * @return void
     */
    public function test_the_import_sends_every_choice_of_a_row(): void {
        $collect = $this->body($this->source('plans_transfer'), 'collectSelections');

        $this->assertMatchesRegularExpression(
            '/const remedies = \[\.\.\.row\.querySelectorAll\(.\$\{SELECTORS\.remedy\}:checked.\)\]'
                . '\.map\(\(radio\) => radio\.value\);/',
            $collect
        );
        $this->assertStringContainsString('remedies: remedies,', $collect);
    }

    /**
     * After an import is applied, the dialogue itself says what was written, where the reader looks.
     *
     * Changes that must make it fail: the line above the rows left as it was drawn; a written row's group left closed;
     * the preview read again saying that nothing was written.
     *
     * @return void
     */
    public function test_the_import_says_what_it_wrote(): void {
        $source = $this->source('plans_transfer');

        $paint = $this->body($source, 'paintResults');
        $this->assert_in_order($paint, [
            'await Templates.replaceNode(row, result.html, \'\');',
            'openGroupOf(painted);',
            'flashRow(painted);',
            "getString('central_plans_import_applied', 'local_dimensions', {",
            'await sayStatus(body, message, tone)',
        ]);
        $this->assertStringContainsString('setGroupOpen(', $this->body($source, 'openGroupOf'));

        $this->assert_in_order($this->body($source, 'applySelections'), [
            'state.written.add(result.itemkey)',
            'await paintResults(',
        ]);
        $this->assert_in_order($this->body($source, 'refreshPreview'), [
            'modal.setBody(result.html);',
            'if (state.written.size > 0) {',
            "getString('central_plans_import_writtenbefore', 'local_dimensions', state.written.size)",
        ]);

        $preview = (string) file_get_contents(__DIR__ . '/../../templates/central/plans_import_preview.mustache');
        $this->assertMatchesRegularExpression(
            '/data-region="import-status" role="status">.*?data-region="import-statustext">'
                . '\{\{#str\}\}central_plans_import_nothingwritten,/s',
            $preview
        );
    }

    /**
     * What a run did is told even when the dialogue was closed, or read the file again, before the answer.
     *
     * Changes that must make it fail: no word when the line above the rows has gone; a line of a closed dialogue taken
     * for one the reader sees; the results painted under a preview still on its way.
     *
     * @return void
     */
    public function test_a_late_answer_of_the_import_is_told(): void {
        $source = $this->source('plans_transfer');

        $this->assert_in_order($this->body($source, 'sayStatus'), [
            'const text = await message;',
            'if (!line || !line.isConnected) {',
            'return false;',
            '.textContent = text;',
            'return true;',
        ]);
        $this->assert_in_order($this->body($source, 'paintResults'), [
            'if (!await sayStatus(body, message, tone)) {',
            'await addToast(message, {type: tone});',
        ]);
        $this->assert_in_order($this->body($source, 'applySelections'), [
            "methodname: 'local_dimensions_apply_import_templates',",
            'await Promise.allSettled([state.reading]);',
            'await paintResults(body, response);',
        ]);
        $open = $this->body($source, 'openPreviewModal');
        $this->assertStringContainsString('state.reading = refreshPreview(modal, state);', $open);
        $this->assertSame(1, substr_count($open, 'refreshPreview('), 'Every read of the file is one a run can wait for.');
    }

    /**
     * The import's Apply button is offered only while a row can still be ticked and no run is on its way.
     *
     * Changes that must make it fail: the button enabled again after every run; a run that does not hold it.
     *
     * @return void
     */
    public function test_the_import_offers_apply_only_while_a_row_waits(): void {
        $source = $this->source('plans_transfer');

        $sync = $this->body($source, 'syncApply');
        $this->assertStringContainsString('modal.getBody()[0].querySelector(SELECTORS.itemCheck) !== null', $sync);
        $this->assertStringContainsString("modal.setButtonDisabled('save', state.applying || !waiting);", $sync);
        $this->assertSame(1, substr_count($source, "setButtonDisabled('save'"), 'One place decides about the button.');

        $this->assert_in_order($this->body($source, 'applySelections'), [
            'state.applying = true;',
            'syncApply(modal, state);',
            "methodname: 'local_dimensions_apply_import_templates',",
            '} finally {',
            'state.applying = false;',
            'syncApply(modal, state);',
        ]);
        $this->assert_in_order($this->body($source, 'refreshPreview'), [
            'modal.setBody(loading.outerHTML);',
            'syncApply(modal, state);',
            'modal.setBody(result.html);',
            'syncApply(modal, state);',
        ]);
    }

    /**
     * Whether a structure may be deleted is asked on the press, before the confirmation, and never read from the page.
     *
     * @return void
     */
    public function test_a_structures_deletion_is_asked_on_the_press(): void {
        $source = $this->source('frameworks');
        $confirm = $this->between($source, 'const confirmDelete = oneAtATime(async(', "\n});");

        $this->assert_in_order($confirm, [
            "methodname: 'local_dimensions_framework_delete_check'",
            'if (!answer.candelete) {',
            "getString('central_frameworks_delete_blocked', 'local_dimensions')",
            'return false;',
            'deleteQuestion(escapeHtml(name), answer.competencycount)',
            'if (!await askDelete(title, body)) {',
            'return false;',
            "methodname: 'core_competency_delete_competency_framework'",
        ]);
        $this->assertStringNotContainsString('deletable', $source);
        // A sentence of its own for a structure with none and with one.
        $this->assert_in_order($this->body($source, 'deleteQuestion'), [
            'if (count === 0) {',
            "getString('central_frameworks_delete_confirm_none', 'local_dimensions', name)",
            'if (count === 1) {',
            "getString('central_frameworks_delete_confirm_one', 'local_dimensions', name)",
            "getString('central_frameworks_delete_confirm', 'local_dimensions', {name: name, count: count})",
        ]);
        // The page that lists the structure does not hand over the number it was drawn with.
        $root = dirname(__DIR__, 2);
        $this->assertStringNotContainsString('dataset.count', $source);
        $this->assertStringNotContainsString(
            'data-count',
            (string) file_get_contents($root . '/templates/central/frameworks_row.mustache')
        );
    }

    /**
     * A second press on Delete while the first is asked or carried out opens no second question, and the next one does.
     *
     * Each deletion here asks the server before its dialogue, so the button is still within reach when the call is out.
     *
     * Changes that must make it fail: a deletion that does not go through the wrapper; the flag not tested, or kept
     * after a failure or on a page the browser brings back from memory, whose requests core never settles; a dialogue
     * closed with Escape, its cross or a click outside, or one that failed to load, that settles nothing.
     *
     * @return void
     */
    public function test_a_second_press_opens_no_second_question(): void {
        $source = $this->source('question');
        $this->assertMatchesRegularExpression(
            '/if \(running\) \{\s*return false;\s*\}\s*const run = \{\};\s*running = run;\s*'
                . 'try \{\s*return await task\(\.\.\.args\);\s*\} finally \{\s*if \(running === run\) \{\s*running = null;/',
            $this->body($source, 'oneAtATime')
        );
        $this->assertMatchesRegularExpression(
            "/addEventListener\('pageshow', \(event\) => \{\s*if \(event\.persisted\) \{\s*running = null;/",
            $this->body($source, 'oneAtATime')
        );
        $this->assert_in_order($this->between($source, 'const ask = ', "\n});"), [
            'open(() => resolve(true), () => resolve(false))',
            'on(ModalEvents.hidden, () => resolve(false))',
            '.catch(reject);',
        ]);
        // No label for the deletion: core writes any other value, null included, over the button's own text.
        $this->assertStringContainsString('Notification.deleteCancel(title, question, undefined, yes, no)', $source);
        $this->assertStringContainsString('Notification.saveCancel(title, question, label, yes, no)', $source);

        $deletions = [
            'frameworks' => ['confirmDelete', 'local_dimensions_framework_delete_check'],
            'structure' => ['confirmDelete', 'DeleteCheck.check(id)'],
            'plans' => ['deleteTemplate', 'local_dimensions_template_delete_check'],
        ];
        foreach ($deletions as $module => [$function, $asked]) {
            $source = $this->source($module);
            $this->assert_in_order(
                $this->between($source, "const {$function} = oneAtATime(async(", "\n});"),
                [$asked, 'await askDelete(']
            );
        }
        // With plans, the template's own dialogue: the press is over when it is closed, whichever way, and carried out.
        $this->assert_in_order($this->between($this->source('plans'), 'const deleteTemplate = ', "\n});"), [
            'if (plancount > 0) {',
            'templatePlanWords(plancount)',
            'await new Promise((resolve) => {',
            'on(ModalEvents.delete, (event) => {',
            'on(ModalEvents.hidden, () => resolve(null));',
            'await remove(',
        ]);
    }

    /**
     * The plugin asks through its own module alone: a question core asks through a promise of its own is never
     * answered when its dialogue does not load, nor, for a deletion, when it is closed without a button.
     *
     * @return void
     */
    public function test_no_question_goes_through_cores_promises(): void {
        $root = dirname(__DIR__, 2);
        $files = [];
        foreach (new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($root . '/amd/src')) as $file) {
            if ($file->getExtension() === 'js') {
                $files[] = $file->getPathname();
            }
        }
        $cores = [];
        $own = [];
        foreach ($files as $path) {
            $source = $this->code((string) file_get_contents($path));
            if (preg_match('/\b(?:save|delete)Cancel(?:Promise)?\b/', $source)) {
                $cores[] = basename($path);
            }
            if (preg_match('/\bask(?:Save|Delete)\(/', $source)) {
                $own[] = basename($path);
            }
        }
        $this->assertSame(['question.js'], $cores);
        // Control: the scan reads every module that asks.
        sort($own);
        $this->assertSame([
            'cohort_manager.js', 'competency_links.js', 'enrol_methods.js', 'frameworks.js',
            'participants_users.js', 'plans.js', 'related_competencies.js', 'roles_manager.js', 'rule_reset.js',
            'structure.js',
        ], $own);
    }

    /**
     * Every removal of the hub's dialogues is asked one press at a time: its strings are fetched before its question.
     *
     * Change that must make it fail: a removal that does not go through the wrapper.
     *
     * @return void
     */
    public function test_every_removal_is_asked_once(): void {
        $removals = [
            'cohort_manager' => ['removeCohort'],
            'participants_users' => ['deletePlan'],
            'plans' => ['removeCompetency', 'deleteTemplate'],
            'competency_links' => ['removeCourse', 'removeModule'],
            'related_competencies' => ['removeRelated'],
            'roles_manager' => ['onRemove'],
            'enrol_methods' => ['queueAction'],
            'frameworks' => ['confirmDelete'],
            'structure' => ['confirmDelete'],
        ];
        foreach ($removals as $module => $functions) {
            foreach ($functions as $function) {
                $this->assertStringContainsString("const {$function} = oneAtATime(async(", $this->source($module), $module);
            }
        }
        // Control: nothing else of the hub asks, but the rules' own question, whose callers are wrapped
        // (test_a_second_press_adds_and_moves_once).
        $asking = [];
        foreach (glob(dirname(__DIR__, 2) . '/amd/src/central/*.js') as $path) {
            if (preg_match('/(?<!function )\bask(?:Save|Delete)\(/', $this->code((string) file_get_contents($path)))) {
                $asking[] = basename($path, '.js');
            }
        }
        $this->assertEqualsCanonicalizing(array_merge(array_keys($removals), ['rule_reset']), $asking);
    }

    /**
     * A lost answer of the enrolment queue does not end the poll, which alone takes a row off "Processing"; it is told once.
     *
     * Changes that must make it fail: stop polling whatever the error; ask again while a question waits for its answer.
     *
     * @return void
     */
    public function test_a_lost_poll_asks_again(): void {
        $polling = $this->body($this->source('enrol_methods'), 'ensurePolling');
        $this->assert_in_order($polling, [
            'poll(state).then((asked) => {',
            'if (asked !== false) {',
            'state.polllost = false;',
            '}).catch((error) => {',
            'if (!isNetworkError(error)) {',
            'stopPolling(state);',
            '} else if (state.polllost) {',
            'return;',
            'state.polllost = true;',
            'notifyError(error);',
        ]);
        // One question at a time, and a page the browser brings back from memory asks again (oneAtATime()).
        $this->assertStringContainsString('const poll = oneAtATime(async(state) => {', $this->source('enrol_methods'));
        $this->assertSame(1, substr_count($polling, 'stopPolling('));
    }

    /**
     * No module of the hub hands a rejection to core's exception dialogue itself, nor do the plan's actions: core/ajax
     * rejects a dropped connection with a bare string here, of which core's exception() draws a dialogue with no words.
     *
     * Change that must make it fail: catch(Notification.exception) in any module of the hub.
     *
     * @return void
     */
    public function test_the_hub_tells_every_error_through_its_own_module(): void {
        $modules = [];
        foreach (glob(dirname(__DIR__, 2) . '/amd/src/central/*.js') as $path) {
            if (str_contains($this->code((string) file_get_contents($path)), 'Notification.exception')) {
                $modules[] = basename($path);
            }
        }
        $this->assertSame(['errors.js'], $modules);
        $actions = $this->code((string) file_get_contents(dirname(__DIR__, 2) . '/amd/src/plan_actions.js'));
        $this->assertStringNotContainsString('Notification.exception', $actions);
        $this->assertStringContainsString('notifyError(error);', $actions);
        // With the connection gone, neither the words nor core's message template can be fetched.
        $errors = $this->source('errors');
        $this->assertStringContainsString("Prefetch.prefetchStrings('local_dimensions', ['errornetwork']);", $errors);
        $this->assertStringContainsString("Prefetch.prefetchTemplates(['core/local/toast/message']);", $errors);
        // Core's alert() throws on a null title.
        $this->assertStringNotContainsString('Notification.alert(null', $this->source('structure'));
    }

    /**
     * A click outside a dialogue takes it off the page, on every page that opens one: Moodle 4.5's core hides it only,
     * and the next dialogue of its kind would find the hidden one's fields.
     *
     * Changes that must make it fail: a page that does not listen; a dialogue hidden and not destroyed.
     *
     * @return void
     */
    public function test_a_click_outside_removes_the_dialogue(): void {
        $root = dirname(__DIR__, 2);
        foreach (['central.php', 'view-plan.php'] as $page) {
            $this->assertStringContainsString(
                "\$PAGE->requires->js_call_amd('local_dimensions/modal_backdrop', 'init');",
                (string) file_get_contents("{$root}/{$page}"),
                $page
            );
        }
        $this->assert_in_order($this->code((string) file_get_contents($root . '/amd/src/modal_backdrop.js')), [
            '$(document).on(ModalEvents.outsideClick, ',
            "'.local-dimensions-modal, .local-dimensions-related-modal', (event, modal) => {",
            '!modal.removeOnClose',
            ".find('form').length > 0",
            'return;',
            'event.preventDefault();',
            'modal.destroy();',
        ]);
        // Every dialogue removed on closing wears one of the two classes, and no button of its own only hides it.
        foreach (glob($root . '/amd/src/{,central/}*.js', GLOB_BRACE) as $path) {
            $source = $this->code((string) file_get_contents($path));
            $removed = preg_match_all('/removeOnClose: true|setRemoveOnClose\(true\)/', $source);
            $this->assertGreaterThanOrEqual(
                $removed,
                preg_match_all('/local-dimensions-(?:related-)?modal\b(?!-)/', $source),
                basename($path)
            );
            if ($removed > 0) {
                $this->assertStringNotContainsString('modal.hide()', $source, basename($path));
            }
        }
    }

    /**
     * A question that did not load is told to whoever pressed, not taken for a refusal.
     *
     * @return void
     */
    public function test_a_question_that_did_not_load_is_told(): void {
        $participants = $this->source('participants_users');
        $this->assertStringContainsString('deletePlan(state, row).catch(notifyError);', $participants);
        $this->assert_in_order($this->body($participants, 'deletePlan'), [
            'await askSave(',
            'if (goon) {',
            "'local_dimensions_delete_template_user_plan'",
        ]);
        $callers = [
            'cohort_manager' => ['removeCohort(state, row).catch(notifyError);', 'if (!await askSave('],
            'roles_manager' => ['onRemove(state, row).catch(notifyError);', 'if (!await askSave('],
            'enrol_methods' => ["queueAction(state, 'remove').catch(notifyError);", 'if (!await askSave('],
            'plans' => ["removeCompetency(pane, target.dataset.id, target.dataset.name || '').catch(notifyError)",
                'if (!await askSave('],
            'related_competencies' => ["removeRelated(state, event.target.closest('[data-relatedid]')).catch(notifyError);",
                'if (!await askDelete('],
            'competency_links' => ["removeCourse(state, event.target.closest('[data-courseid]')).catch(notifyError);",
                'if (!await askDelete('],
        ];
        foreach ($callers as $module => $fragments) {
            foreach ($fragments as $fragment) {
                $this->assertStringContainsString($fragment, $this->source($module), $module);
            }
        }
    }

    /**
     * The words about a template's plans are those of the server's number, with a sentence of their own for one.
     *
     * @return void
     */
    public function test_a_templates_plans_are_counted_on_the_press(): void {
        $plans = $this->source('plans');
        $this->assertStringNotContainsString('dataset.plancount', $plans);
        $template = (string) file_get_contents(dirname(__DIR__, 2) . '/templates/central/plans.mustache');
        $this->assertStringNotContainsString('data-plancount', $template);
        $this->assert_in_order($this->body($plans, 'templatePlanWords'), [
            'if (count === 1) {',
            "{key: 'managetemplates_delete_inplans_one', component: 'local_dimensions'},",
            "{key: 'managetemplates_delete_unlink_note_one', component: 'local_dimensions'},",
            "{key: 'managetemplates_delete_deleteplans_note_one', component: 'local_dimensions'},",
            "{key: 'managetemplates_delete_inplans', component: 'local_dimensions', param: count},",
        ]);
    }

    /**
     * With a completed plan the template's dialogue says why unlinking is not there, and Delete without a choice deletes
     * nothing and says so.
     *
     * @return void
     */
    public function test_a_templates_deletion_needs_a_choice(): void {
        $plans = $this->source('plans');
        $this->assert_in_order($this->body($plans, 'completedPlanWords'), [
            'if (count === 0) {',
            "return Promise.resolve('');",
            'if (count === 1) {',
            "getString('managetemplates_delete_completed_one', 'local_dimensions')",
            "getString('managetemplates_delete_completed', 'local_dimensions', count)",
        ]);
        $delete = $this->between($plans, 'const deleteTemplate = ', "\n});");
        $this->assert_in_order($delete, [
            'const {plancount, completedcount} = await',
            'completedPlanWords(completedcount)',
            'completednote: completednote,',
        ]);
        $this->assertMatchesRegularExpression(
            '/on\(ModalEvents\.delete, \(event\) => \{.*?if \(!checked\) \{\s*event\.preventDefault\(\);\s*'
                . 'missing\.textContent = chooselabel;\s*return;\s*\}\s*resolve\(checked\.value === \'delete\'\);/s',
            $delete
        );
    }

    /**
     * A second press on what adds a competency, or a second drop, opens no second question and no second form.
     *
     * Both ask the server for the parents' rules first. An addition is over once its form is on the page. A move is let
     * go once it is answered: the next one, while the first is being saved, is another move and is not dropped.
     *
     * Changes that must make it fail: an addition or a move that does not go through the wrapper; the form not waited
     * for.
     *
     * @return void
     */
    public function test_a_second_press_adds_and_moves_once(): void {
        $structure = $this->source('structure');
        $this->assert_in_order($this->between($structure, 'const openForm = oneAtATime(async(', "\n});"), [
            'await RuleReset.confirmAdd(',
            'await form.show();',
        ]);
        $rules = $this->source('rule_reset');
        $this->assertStringContainsString('export const confirmMove = oneAtATime(async(', $rules);
    }

    /**
     * The chosen structure is said to a screen reader, not only drawn, and only one card says it.
     *
     * Changes that must make it fail: drop the attribute, or leave it on the card chosen before.
     *
     * @return void
     */
    public function test_the_chosen_structure_is_said(): void {
        $source = $this->source('frameworks');

        $this->assertStringContainsString("select: '[data-action=\"select-framework\"]',", $source);
        $this->assert_in_order($this->body($source, 'selectFramework'), [
            "node.querySelector(SELECTORS.select).removeAttribute('aria-current');",
            "row.querySelector(SELECTORS.select).setAttribute('aria-current', 'true');",
        ]);
        // Every card has the button both lines read.
        $card = (string) file_get_contents(dirname(__DIR__, 2) . '/templates/central/frameworks_row.mustache');
        $this->assertSame(1, substr_count($card, '<button type="button" class="local-dimensions-central-fwcard-select" '
            . 'data-action="select-framework">'));
    }

    /**
     * The add and move questions read the parents again, stay silent without a rule, and escape every name.
     *
     * core_competency\api::create_competency() and set_parent_competency() reset the rules without a word.
     *
     * @return void
     */
    public function test_the_rule_questions_read_the_parents_again(): void {
        $source = $this->source('rule_reset');

        $this->assert_in_order($this->body($source, 'readParent'), [
            'if (!(id > 0)) {',
            'return {gone: false, ruled: null};',
            "methodname: 'local_dimensions_get_structure_node'",
            'const node = answer.found && answer.node ? answer.node : null;',
            'return {gone: node === null, ruled: node !== null && node.ruletype ? node.shortname : null};',
        ]);
        $this->assert_in_order($this->body($source, 'confirmAdd'), [
            'await readParent(parentid);',
            'if (name === null) {',
            'return true;',
            "getString('addingcompetencywillresetparentrule', 'tool_lp', escapeHtml(name))",
            'return askSave(',
        ]);
        $this->assert_in_order($this->body($source, 'confirmMove'), [
            'Promise.all([readParent(oldparentid), readParent(newparentid)]);',
            'if (oldname === null && newname === null) {',
            'return true;',
            'escapeHtml(name)',
            'escapeHtml(newparentname)',
            "getString('hubv2_moverule_oldparent', 'local_dimensions', escapeHtml(oldname))",
            "getString('hubv2_moverule_newparent', 'local_dimensions', escapeHtml(newname))",
            'return askSave(',
        ]);
    }

    /**
     * Adding under a parent that is gone says so, opens nothing, and reads the tab again: the form would offer the top
     * level in its place.
     *
     * Changes that must make it fail: go on when the parent is gone, as when it has no rule; leave the tree as it was.
     *
     * @return void
     */
    public function test_nothing_is_added_under_a_parent_that_is_gone(): void {
        $this->assertMatchesRegularExpression(
            "/if \(gone\) \{\s*onGone\(\);\s*await addToast\(getString\('competency_add_parent_gone', 'local_dimensions'\)"
                . ", \{type: 'danger'\}\);\s*return false;\s*\}\s*if \(name === null\) \{/",
            $this->body($this->source('rule_reset'), 'confirmAdd')
        );
        $this->assertStringContainsString(
            'RuleReset.confirmAdd(Number(args.parentid) || 0, () => reloadPane(pane).catch(notifyError))',
            $this->source('structure')
        );
    }

    /**
     * The tab drawn again forgets the row it had, which is off the page: "Add competency" would ask for a parent that is
     * deleted or of another structure. It keeps one that is on the page, selected by a move before init() runs.
     *
     * Changes that must make it fail: keep the row over a reload of the tab; forget it whatever row it is.
     *
     * @return void
     */
    public function test_the_tab_drawn_again_forgets_a_row_that_is_gone(): void {
        $source = $this->source('structure');
        $init = $this->body($source, 'init');
        $this->assert_in_order($init, [
            'const region = document.querySelector(SELECTORS.region);',
            'activeRegion = region;',
            'if (activeRow && !region.contains(activeRow)) {',
            'activeRow = null;',
            'if (!activeRow && region.closest(',
            'ActionFooter.hide();',
            "region.addEventListener('click'",
            'const parentid = activeRow ? activeRow.dataset.id : 0;',
        ]);
    }

    /**
     * The structure's scale handlers, which listen on the whole page, touch the form the event came from and only a
     * structure's: the competency's form has a scale and a configuration of the same names.
     *
     * Change that must make it fail: look the fields up in the document, as before.
     *
     * @return void
     */
    public function test_a_change_of_scale_empties_its_own_form_alone(): void {
        $source = $this->source('frameworks');
        $this->assert_in_order($this->body($source, 'scaleFields'), [
            "element.closest('form');",
            "form && form.querySelector('[data-region=\"scaleconfig-summary\"]');",
            'return summary ? {',
            "form.querySelector('[name=\"scaleconfiguration\"]')",
            '} : null;',
        ]);
        $this->assert_in_order($this->body($source, 'setupScaleConfigDelegation'), [
            'openScaleConfigForForm(scaleFields(button));',
            'const fields = scaleFields(event.target);',
            'if (fields) {',
            "fields.hidden.value = '';",
        ]);
        $this->assertDoesNotMatchRegularExpression('/document\.querySelector\([^)]*scale/', $source);
        $this->assertStringContainsString(
            'data-region="scaleconfig-summary"',
            (string) file_get_contents(dirname(__DIR__, 2) . '/classes/form/framework_dynamic_form.php')
        );
    }

    /**
     * The structure's scale window writes the scale's id as text: core's dialogue compares it with a select's value by type, and
     * over a number opens without the marks.
     *
     * Change that must make it fail: write the number.
     *
     * @return void
     */
    public function test_the_scale_window_writes_the_id_as_text(): void {
        $body = $this->body($this->source('framework_scaleconfig'), 'serialize');
        $this->assertStringContainsString('{scaleid: String(scaleid)}', $body);
    }

    /**
     * The classic list asks before the create form opens and before a dragged node changes its parent, and puts
     * a node kept where it was back in its place.
     *
     * @return void
     */
    public function test_the_classic_list_asks_before_a_rule_is_reset(): void {
        $source = $this->source('structure');

        $this->assertMatchesRegularExpression(
            '/if \(editingid === 0 && !await RuleReset\.confirmAdd\(Number\(args\.parentid\) \|\| 0, [^\n]*\)\) \{\s*return;\s*\}'
                . '\s*const form = new ModalForm\(/',
            $this->body($source, 'openForm')
        );
        $this->assert_in_order($this->body($source, 'reparentNode'), [
            'const goon = await RuleReset.confirmMove(',
            'Number(row.dataset.parentid),',
            'if (!goon) {',
            'return false;',
            "methodname: 'core_competency_set_parent_competency'",
        ]);
        $this->assertSame(1, substr_count($source, "'core_competency_set_parent_competency'"));
        $this->assertMatchesRegularExpression('/if \(!moved\) \{\s*putNodeBack\(node, home\);/', $source);
        // A move that failed puts the row back; one that was saved asks for the tree again.
        $this->assertMatchesRegularExpression(
            '/\.catch\(\(error\) => \{\s*putNodeBack\(node, home\);\s*notifyError\(error\);/',
            $source
        );
        $this->assert_in_order($this->body($source, 'reparentNode'), [
            "methodname: 'core_competency_set_parent_competency'",
            'try {',
            'await reloadPane(pane);',
            '} catch (error) {',
            'notifyError(error);',
            'await reloadPane(pane).catch(() => null);',
            'return true;',
        ]);
    }

    /**
     * The form's notice names the stored parent only while editing and moving, and writes text, never HTML.
     *
     * @return void
     */
    public function test_the_forms_rule_notice_follows_the_chosen_parent(): void {
        $source = $this->source('rule_reset');

        $this->assert_in_order($this->body($source, 'noticeLines'), [
            "const adding = data.competencyid === '0';",
            'if (!adding && chosen === data.parentid) {',
            'adding || rules[data.parentid] === undefined',
            'rules[chosen] === undefined',
        ]);
        $paint = $this->body($source, 'paintNotice');
        $this->assert_in_order($paint, ['await noticeLines(', 'if (select.value !== chosen) {', 'paragraph.textContent = line;']);
        $this->assertStringNotContainsString('innerHTML', $source);
        $this->assertStringContainsString("select.addEventListener('change', ", $source);
    }

    /**
     * A finished enrolment method paints the state, role, date and key the server reports, before the row is drawn.
     *
     * @return void
     */
    public function test_a_finished_method_paints_what_the_server_says(): void {
        $source = $this->source('enrol_methods');

        $this->assert_in_order($this->body($source, 'poll'), [
            'setRowStatus(row, method, status);',
            'setRowDetails(row, method, item);',
            'paintRow(state, row);',
        ]);
        $details = $this->body($source, 'setRowDetails');
        $this->assertStringContainsString("const active = item?.active ? '1' : '0';", $details);
        $this->assertStringContainsString("selfKey: item?.haskey ? '1' : '0'", $details);
        $this->assertStringContainsString("(state.selfneedskey ? ' ' + state.labels.hintselfkey : '')", $source);
    }

    /**
     * The code of a module under amd/src/central, without its comments.
     *
     * @param string $module The module name, without the extension.
     * @return string
     */
    private function source(string $module): string {
        $path = __DIR__ . '/../../amd/src/central/' . $module . '.js';
        $this->assertFileExists($path);
        return $this->code((string) file_get_contents($path));
    }

    /**
     * The body of a const-declared arrow function, from the line after its opening brace to its closing one.
     *
     * The modules close a function with a brace at the declaration's own indent followed by a
     * semicolon, with a parenthesis between the two when the function is an argument (oneAtATime()), so the first
     * such line after the declaration ends it.
     *
     * @param string $source The module source.
     * @param string $name The function name.
     * @param string $indent The declaration's indent (empty for a top-level function).
     * @return string
     */
    private function body(string $source, string $name, string $indent = ''): string {
        $pattern = '/\n' . $indent . '(?:export )?const ' . preg_quote($name, '/')
            . ' = (?:async)?\(?[^\n]*?\)? => \{\n(.*?)\n' . $indent . '\}\)?;/s';
        $this->assertSame(1, preg_match($pattern, $source, $match), "Function {$name} was not found.");
        return $match[1];
    }

    /**
     * The code without its comments, so an assertion reads what runs rather than what is said about it.
     *
     * @param string $js JavaScript source.
     * @return string
     */
    private function code(string $js): string {
        $js = (string) preg_replace('#/\*.*?\*/#s', '', $js);
        return (string) preg_replace('#(^|[^:])//[^\n]*#m', '$1', $js);
    }

    /**
     * The text between the first occurrence of one marker and the next occurrence of another after it.
     *
     * @param string $text The text to search.
     * @param string $from The opening marker.
     * @param string $to The closing marker.
     * @return string
     */
    private function between(string $text, string $from, string $to): string {
        $start = strpos($text, $from);
        $this->assertNotFalse($start, "Marker '{$from}' was not found.");
        $end = strpos($text, $to, $start + strlen($from));
        $this->assertNotFalse($end, "Marker '{$to}' was not found after '{$from}'.");
        return substr($text, $start + strlen($from), $end - $start - strlen($from));
    }

    /**
     * Assert that the fragments occur in the text, each after the previous one.
     *
     * @param string $text The text to search.
     * @param array $fragments Literal fragments, in the order they must appear.
     * @return void
     */
    private function assert_in_order(string $text, array $fragments): void {
        $offset = 0;
        foreach ($fragments as $fragment) {
            $position = strpos($text, $fragment, $offset);
            $this->assertNotFalse($position, "'{$fragment}' was not found in order.");
            $offset = $position + strlen($fragment);
        }
    }
}
