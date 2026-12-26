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

use PHPUnit\Framework\Attributes\CoversNothing;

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
 */
#[CoversNothing]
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
     * The classic usage list asks for the kind that was pressed, takes the answer's word for a viewer without access, and
     * says what the answer left out: rows past its bound, and courses whose activities were not read.
     *
     * @return void
     */
    public function test_the_usage_modal_reads_the_word_and_says_what_was_cut(): void {
        $source = $this->source('structure');
        $open = $this->body($source, 'openUsageModal');
        $this->assertStringContainsString('args: {competencyid: Number(row.dataset.id), kind: labelkey},', $open);
        $this->assertStringContainsString("noaccess: usage.summary[labelkey].access === 'none',", $open);
        $this->assertStringContainsString('cut: await cutLines(usage, labelkey),', $open);

        $this->assert_in_order($this->body($source, 'cutLines'), [
            'if (shown < matching) {',
            "getString('hubv2_usage_shown', 'local_dimensions', {shown, total: matching})",
            'if (coursesread < coursestotal) {',
            "getString('hubv2_usage_read', 'local_dimensions', {read: coursesread, total: coursestotal})",
        ]);
    }

    /**
     * A competency whose node tells no number of activities has them counted by the service behind their list, and says
     * so when more courses are left to read. An answer for a competency no longer shown writes nothing. The answer's word
     * is read before its zeros: a viewer without access gets a dash for the courses and the activities, whose word is one,
     * and nothing more is asked on the page.
     *
     * @return void
     */
    public function test_the_classic_card_counts_the_activities_its_list_names(): void {
        $source = $this->source('competency_detail');
        $this->assertStringContainsString(
            "activities: node.activitycount === null ? '' : String(node.activitycount),",
            $this->code($source)
        );
        $this->assertStringNotContainsString("data.activities || '0'", $source);
        $this->assert_in_order($this->body($source, 'populateDetailBody'), [
            "if (data.activities === '') {",
            'countActivities(content, Number(data.id), isactive);',
        ]);
        $this->assert_in_order($this->body($source, 'countActivities'), [
            "if (noaccess) {\n        sayNoAccess(content);\n        return;",
            'window.setTimeout(',
            'if (!isactive()) {',
            "args: {competencyid, kind: 'activities', limitnum: 1},",
            'const {access, total, coursesread, coursestotal} = summary.activities;',
            "noaccess = access === 'none';",
            'if (!isactive()) {',
            "if (noaccess) {\n                sayNoAccess(content);\n            } else {",
            'target.textContent = coursesread < coursestotal ?',
        ]);
        $this->assert_in_order($this->body($source, 'sayNoAccess'), [
            "content.querySelector(SELECTORS.detailCourses).textContent = '-';",
            "content.querySelector(SELECTORS.detailActivities).textContent = '-';",
        ]);
    }

    /**
     * The tab drawn again forgets the row it had, which is off the page: "Add competency" would ask for a parent that is
     * deleted or of another structure. It keeps one that is on the page, selected by a move before init() runs, and the
     * footer with that row's actions.
     *
     * Changes that must make it fail: keep the row over a reload of the tab; forget it whatever row it is.
     *
     * @return void
     */
    public function test_the_tab_drawn_again_forgets_a_row_that_is_gone(): void {
        $source = $this->source('structure');
        $this->assert_in_order($this->body($source, 'init'), [
            'const region = document.querySelector(SELECTORS.region);',
            'activeRegion = region;',
            'if (activeRow && !region.contains(activeRow)) {',
            'activeRow = null;',
            'if (!activeRow && region.closest(',
            'ActionFooter.hide();',
            'if (WORKSPACE_VIEWS.includes(view)) {',
            "region.addEventListener('click'",
            'const parentid = activeRow ? activeRow.dataset.id : 0;',
        ]);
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
     * A write of the display preference carries the lens and the panes only when they were chosen since the last one, so a
     * page left open never puts its own back over what was chosen in another.
     *
     * @return void
     */
    public function test_a_write_carries_only_what_was_chosen_since(): void {
        $source = $this->code($this->source('preferences'));
        $this->assertStringContainsString(
            "const CHOSEN_ONLY = ['lens', 'outlinewidth', 'panelwidth', 'panelhidden'];",
            $source
        );
        $this->assert_in_order($this->body($source, 'displayPayload'), [
            'const payload = clone(display);',
            'CHOSEN_ONLY.filter((member) => !chosen.has(member)).forEach((member) => delete payload.structure[member]);',
            'chosen.clear();',
            'return payload;',
        ]);
        $this->assertStringContainsString(
            'CHOSEN_ONLY.filter((member) => member in partial.structure).forEach((member) => chosen.add(member));',
            $this->body($source, 'saveDisplay')
        );
    }

    /**
     * The hub's preferences are written through core's preference web service, never its REST route.
     *
     * core_user/repository's setUserPreference() posts to the REST route, which answers HTTP 400 when the
     * preference's cleaning callback changes the value. The display preference's callback puts the stored mode
     * and lens back, so in classic mode, or with a lens saved, every display write was refused and shown as a
     * lost connection. core_user_set_user_preferences stores the cleaned value; hub_mode_test and hub_map_test
     * write through it.
     *
     * @return void
     */
    public function test_the_hub_preferences_are_written_through_the_preference_web_service(): void {
        $source = $this->source('preferences');
        $this->assertStringNotContainsString(
            'core_user/repository',
            $source,
            'The REST helper refuses a value the cleaning callback changes.'
        );
        $this->assertStringContainsString(
            "methodname: 'core_user_set_user_preferences'",
            $this->body($source, 'writePreference'),
            'The write does not go through core\'s preference web service.'
        );
        $save = $this->body($source, 'scheduleSave');
        $this->assertStringContainsString('await writePreference(name, payload);', $save, 'A scheduled save is not written.');
        // The page is pending from the choice to the answer, so Behat cannot leave inside the delay.
        $this->assert_in_order($save, ['new Pending(', 'window.setTimeout(', 'pending.resolve();']);
    }

    /**
     * Only a transport failure is routed to the connection-lost toast.
     *
     * Moodle 5.3's fetch-based core/ajax rejects a lost connection with fetch's TypeError, a timeout
     * with an AbortError and a non-2xx answer with Error('HTTP <status>: <text>'). A web-service
     * exception carries an errorcode, and a script's own TypeError or core/ajax's
     * Error('missing response') are application errors that must reach the exception dialogue.
     *
     * @return void
     */
    public function test_only_a_transport_failure_counts_as_a_network_error(): void {
        $source = $this->source('errors');
        $check = $this->body($source, 'isNetworkError');
        $this->assertStringContainsString("'AbortError'", $check, 'The timeout shape (AbortError) is not recognised.');
        $this->assertStringContainsString("startsWith('HTTP ')", $check, 'The non-2xx shape (Error HTTP n) is not recognised.');
        // A 4xx is the server refusing the request: it reaches the dialogue, as Error('HTTP 4xx') or as the bare
        // text core's REST helper rejects with (Moodle's own message). A timeout and a 5xx stay connectivity
        // failures, by status or by their status text.
        $this->assertStringContainsString(
            "return !isRefusalStatus(parseInt(error.message.slice('HTTP '.length), 10));",
            $check,
            'An HTTP 4xx answer is counted as a lost connection.'
        );
        $this->assertStringContainsString(
            'return status >= 400 && status < 500 && status !== 408;',
            $this->body($source, 'isRefusalStatus'),
            'The refusal statuses are not the 4xx other than 408.'
        );
        $this->assertStringContainsString(
            'return TRANSPORT_STATUS_TEXTS.includes(error);',
            $check,
            'A bare string that is no timeout or 5xx status text is counted as a lost connection.'
        );
        $texts = $this->between($source, 'const TRANSPORT_STATUS_TEXTS = [', '];');
        foreach (['Request Timeout', 'Bad Gateway', 'Service Unavailable', 'Gateway Timeout', 'Gateway Time-out'] as $text) {
            $this->assertStringContainsString("'{$text}'", $texts, "The status text '{$text}' is not a connectivity failure.");
        }
        $this->assertStringNotContainsString("'Bad Request'", $texts, 'A refusal is listed as a connectivity failure.');
        $this->assertStringContainsString(
            "Notification.exception(typeof error === 'string' ? new Error(error) : error);",
            $this->body($source, 'notifyError'),
            'A refusal that arrives as a bare string is not shown.'
        );
        $this->assertStringContainsString('isFetchFailure(error)', $check, 'The dropped-connection shape is not checked.');
        $this->assertStringContainsString('error.errorcode', $check, 'A web-service exception is not excluded.');
        $this->assertStringContainsString("typeof error === 'string'", $check, 'A string rejection is not classified.');

        $fetch = $this->body($source, 'isFetchFailure');
        $this->assertStringContainsString('instanceof TypeError', $fetch, 'A fetch failure is not required to be a TypeError.');
        foreach (['Failed to fetch', 'NetworkError when attempting to fetch resource.', 'Load failed'] as $message) {
            $this->assertStringContainsString("'{$message}'", $fetch, "The engine message '{$message}' is not matched.");
        }

        $this->assertStringNotContainsString(
            'errorThrown',
            (string) file_get_contents(__DIR__ . '/../../amd/src/central/errors.js'),
            'The stale jQuery errorThrown mechanism is described again.'
        );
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
     * The context bar binds the tab event natively and imports no jQuery.
     *
     * Bootstrap 5 dispatches `shown.bs.tab` as a DOM event (core/dynamic_tabs binds it the same
     * way), so a jQuery listener adds a dependency for nothing.
     *
     * Change that must make it fail: re-add `import $ from 'jquery';` to amd/src/central/context.js.
     *
     * @return void
     */
    public function test_context_bar_imports_no_jquery(): void {
        $source = $this->source('context');
        $this->assertStringNotContainsString("'jquery'", $source);
        // Control: the native listener this replaces the jQuery one with is there.
        $this->assertStringContainsString("addEventListener('shown.bs.tab'", $source);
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
        $confirm = $this->between($source, 'export const confirmDelete = oneAtATime(async(', "\n});");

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
        // Neither page that lists the structure hands over the number it was drawn with.
        $root = dirname(__DIR__, 2);
        $this->assertStringNotContainsString('dataset.count', $source);
        $this->assertStringNotContainsString(
            'data-count',
            (string) file_get_contents($root . '/templates/central/frameworks_row.mustache')
        );
        $actions = $this->workspace_source('usestructures.tsx');
        $this->assertStringNotContainsString('count', $this->between($actions, 'frameworks.confirmDelete({', '})'));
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
        // Core's helper names the first button alone; the other's words are written once the dialogue is there.
        $this->assertMatchesRegularExpression(
            "/if \\(stay\\) \\{\\s*modal\\.setButtonText\\('cancel', stay\\);\\s*\\}/",
            $this->between($source, 'const ask = ', "\n});")
        );
        $this->assertMatchesRegularExpression(
            '/^title, question, label, stay\) =>\s*ask\(.*?\), stay\);/s',
            $this->between($source, 'const askSave = (', "\n\n")
        );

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

        $hub = $this->code((string) file_get_contents(dirname(__DIR__, 2) . '/js/esm/src/hubv2/Hub.tsx'));
        $this->assert_in_order($this->between($hub, 'const remove = (node: StructureNode): void => {', "\n    };"), [
            'askOnce(async() => {',
            'deleteCheck(node.id)',
            '.askDelete(',
            '}).catch(notifyError);',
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
        foreach (['/amd/src', '/js/esm/src'] as $folder) {
            foreach (new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($root . $folder)) as $file) {
                if (in_array($file->getExtension(), ['js', 'ts', 'tsx'], true)) {
                    $files[] = $file->getPathname();
                }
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
        // Control: the scan reads both folders, and every module that asks.
        sort($own);
        $this->assertSame([
            'Hub.tsx', 'askleave.ts', 'cohort_manager.js', 'competency_links.js', 'enrol_methods.js',
            'frameworks.js', 'participants_users.js', 'plans.js', 'related_competencies.js', 'roles_manager.js',
            'rule_reset.js', 'structure.js',
        ], $own);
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
     * Both ask the server for the parents' rules first. In the classic list an addition is over once its form is on the
     * page. In the workspace the question is let go as the form's window is asked for, and from there on the window
     * itself refuses the next press: its ref is written at once, before React has drawn anything. A move of the workspace
     * needs no wrapper: it asks nothing before it stands in the lane (test_every_move_goes_through_the_lane()).
     *
     * Changes that must make it fail: an addition or a classic move that does not go through the wrapper; the classic form not
     * waited for; the workspace's flag not tested, or kept after a failure; the window's ref not tested before anything
     * is asked, not written with the window, or written after it; the window opened from anywhere but showForm().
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

        $hub = $this->code((string) file_get_contents(dirname(__DIR__, 2) . '/js/esm/src/hubv2/Hub.tsx'));
        $this->assertMatchesRegularExpression(
            '/if \(asking\.current\) \{\s*return false;\s*\}\s*const run = \{\};\s*asking\.current = run;\s*'
                . 'try \{\s*return await ask\(\);\s*\} finally \{\s*if \(asking\.current === run\) \{\s*asking\.current = null;/',
            $hub
        );
        $this->assertMatchesRegularExpression(
            '/if \(event\.persisted\) \{\s*asking\.current = null;\s*removing\.current = null;\s*\}\s*\};\s*'
                . "window\.addEventListener\('pageshow', onShow\);/",
            $hub
        );
        $form = $this->between($hub, 'const openForm = (', "\n    };");
        $this->assertMatchesRegularExpression('/\): void => \{\s*if \(formRef\.current\) \{\s*return;\s*\}/', $form);
        $this->assert_in_order($form, [
            'if (formRef.current) {',
            'askOnce(async() => {',
            'await mayAddUnder(',
            'showForm({',
            '}).catch(notifyError);',
        ]);
        $this->assertMatchesRegularExpression(
            '/^next: FormState \| null\): void => \{\s*formRef\.current = next;\s*setForm\(next\);\s*$/',
            $this->between($hub, 'const showForm = (', "\n    };")
        );
        // The framework's form waits for modules, not for an answer; what opens it asks then, in Jest (usestructures.test.tsx).
        $this->assertStringContainsString(
            'formOpen: () => formRef.current !== null,',
            $this->between($hub, 'useStructures({', "\n    });")
        );
        // An answer that comes after its window was left closes no other.
        $this->assertMatchesRegularExpression(
            '/if \(formRef\.current === form\) \{\s*showForm\(null\);\s*\}\s*form\.saved\(answer\);/',
            $hub
        );
        $this->assertSame(1, substr_count($hub, 'formRef.current = '));
        $this->assertSame(1, substr_count($hub, 'setForm('));
        $create = $this->between($hub, 'const startCreate = (', "\n    };");
        $this->assert_in_order($create, ['askOnce(async() => {', 'await mayAddUnder(', '}).catch(notifyError);']);
    }

    /**
     * One of the workspace's sources, without its comments.
     *
     * @param string $name The module's file, under js/esm/src/hubv2.
     * @return string
     */
    private function workspace_source(string $name): string {
        return $this->code((string) file_get_contents(dirname(__DIR__, 2) . '/js/esm/src/hubv2/' . $name));
    }

    /**
     * Whatever changes an order or a parent in the workspace is sent by one function, and only from inside the lane: core's
     * steps have no lock around them, and each counts from the order the one before left.
     *
     * The files are listed from the tree, so a new one is held to it too. What the lane does is Jest's (lane.test.ts,
     * usemoves.test.tsx), and what a move decides moves.test.ts's.
     *
     * Changes that must make it fail: name one of core's three services anywhere else; send a step or a new competency's place
     * outside moves.run(); carry a move out without the lane.
     *
     * @return void
     */
    public function test_every_move_goes_through_the_lane(): void {
        $services = '/core_competency_(?:set_parent|move_up|move_down|move_\$)/';
        $naming = [];
        $sending = [];
        $running = [];
        foreach (glob(dirname(__DIR__, 2) . '/js/esm/src/hubv2/*.ts*') as $file) {
            $source = $this->workspace_source(basename($file));
            if (preg_match($services, $source)) {
                $naming[] = basename($file);
            }
            if (str_contains($source, 'sendMoves(')) {
                $sending[] = basename($file);
            }
            if (str_contains($source, 'runMove(')) {
                $running[] = basename($file);
            }
        }
        $this->assertSame(['repository.ts'], $naming);
        $this->assertSame(['Hub.tsx', 'usemoves.ts'], $sending);
        $this->assertSame(['usemoves.ts'], $running);

        $moves = $this->workspace_source('usemoves.ts');
        $this->assertSame(1, substr_count($moves, 'lane.run('));
        $this->assertStringContainsString("return track('move', lane.run(async(live) => {", $moves);
        $this->assert_in_order($this->between($moves, 'const inLane = ', "\n        };"), [
            'lane.run(async(live) => {',
            'const deps = depsOf(live);',
            'fly: (next) => {',
            'return runMove(next, deps);',
            '}, id));',
        ]);
        $carry = $this->between($moves, 'const carry = (', "\n        };");
        $this->assertStringContainsString('return inLane(async(tools) => {', $carry);

        // What the dock's run does in the lane is Jest's (usebulkruns.test.tsx).
        $hub = $this->workspace_source('Hub.tsx');
        $jobs = [
            'const stepMove = (' => 'await sendMoves(id, ',
            'const saveCreate = async(' => 'await fly(placeCreated(',
        ];
        foreach ($jobs as $start => $call) {
            $job = $this->between($hub, $start, "\n    };");
            $pattern = '/moves\.run\(async\(\{[a-z, ]+\}\) => \{.*' . preg_quote($call, '/') . '/s';
            $this->assertMatchesRegularExpression($pattern, $job, $start);
        }
        $this->assertSame(1, substr_count($hub, 'sendMoves(id'));
    }

    /**
     * A move is decided from what was read just before it: the new parent's own path, since core accepts a parent inside the
     * competency and breaks the branch up, and both parents, whose rules core erases. It is read again after its writes,
     * whether they went well or not.
     *
     * Changes that must make it fail: refuse an inside parent from the tree, or not at all; leave the parents out of the first
     * reading; go on over a rule nobody agreed to; read nothing after a write that failed.
     *
     * @return void
     */
    public function test_a_move_is_decided_from_a_fresh_reading(): void {
        $moves = $this->workspace_source('moves.ts');
        $this->assertStringContainsString(
            "if (place.parent === id || fresh.parents[place.parent]?.pathids?.includes(id)) {\n        return {kind: 'inside'};",
            $moves
        );
        $this->assertStringNotContainsString('isWithin', $moves);
        $this->assertStringContainsString('await deps.read({nodes: [id, ...parents], pages: asks});', $moves);
        $this->assertStringContainsString(
            "if (rules.some((rule) => !agreed.includes(rule.id))) {\n        return {kind: 'ask', rules};",
            $moves
        );
        $this->assert_in_order($this->between($moves, 'export const runMove = async(', "\n};"), [
            'await readBefore(ask, wanted);',
            'decide(ask, fresh);',
            'return await fly(flight, decision.calls, deps);',
        ]);
        $this->assertMatchesRegularExpression(
            '/let failure = await sendAll\([^\n]+\);\s*let sight = failure && !isRefusal\(failure\.error\) '
                . '\? await lookUntilStill\(flight, wanted\) : await tryLook\(flight, wanted\);/',
            $moves
        );
    }

    /**
     * A move being written holds what would leave nobody to tell how it ended: the page, the tab drawn again, and whatever
     * opens or writes something else. A page brought back from memory lets go of it all.
     *
     * Changes that must make it fail: do not ask before the page is left, or go on asking; draw the tab again over a move; let
     * the framework select or the classic view's button draw it at once; run an action that waits; keep the lane of a page the
     * browser kept in memory; offer the menu or the toolbar of the competency that is on its way.
     *
     * @return void
     */
    public function test_a_move_being_written_is_waited_for(): void {
        $moves = $this->workspace_source('usemoves.ts');
        $this->assert_in_order($this->between($moves, 'onsend: (next) => {', '},'), [
            'flight = next;',
            "window.addEventListener('beforeunload', askToStay);",
        ]);
        $this->assertStringContainsString(
            "window.removeEventListener('beforeunload', askToStay);",
            $this->between($moves, 'const rest = (', "\n        };")
        );
        $this->assertMatchesRegularExpression('/finally \{\s*if \(live\(\)\) \{\s*rest\(\);/', $moves);
        $this->assertMatchesRegularExpression('/if \(event\.persisted\) \{\s*moves\.resume\(\);\s*\}/', $moves);
        $this->assert_in_order($this->between($moves, 'resume: () => {', "\n            },"), [
            'const lost = flight;',
            'lane.empty();',
            'again(lost);',
        ]);

        $hub = $this->workspace_source('Hub.tsx');
        $this->assertMatchesRegularExpression(
            '/if \(waitsForMoves\(id\) && moves\.busy\(\)\) \{\s*'
                . 'moves\.afterwards\(\(\) => runAction\(id, targetid, item\), opensSomething\(id\)\);\s*return;/',
            $this->between($hub, 'const runAction = (', "\n    };")
        );
        $this->assertStringContainsString('!moves.holds(id) ? menuActionsFor(context) : [];', $hub);
        $this->assertStringContainsString('|| moves.holds(id)) {', $this->between($hub, 'const toolsFor = (', "\n    };"));
        $this->assertStringContainsString('moves.afterwards(() => startCreate(ROOT, null));', $hub);
        $rename = $this->between($hub, 'const saveRename = async(', "\n    };");
        $this->assertStringContainsString('await moves.whenQuiet();', $rename);

        // The tab's own switches ask first, as an answer that comes late does.
        $structure = $this->source('structure');
        $this->assertStringContainsString(
            'whenNothingIsOpen(() => showFramework(pane, Number(select.value) || 0).catch(refused));',
            $structure
        );
        $this->assertMatchesRegularExpression(
            '/if \(!inworkspace\) \{\s*return new Promise\(\(resolve, reject\) => \{\s*'
                . 'whenNothingIsOpen\(\(\) => showOtherView\(next\)/',
            $structure
        );
        $this->assertSame(1, substr_count($structure, 'showOtherView(next)'));
        // One way to switch, whichever switch was pressed: the one over the classic list, or the bar's.
        $this->assertStringContainsString("button.addEventListener('click', () => showView(button.dataset.view)", $structure);
        // Leaving for the list is told to usePlaces(), as every other way out of the structure is.
        $this->assertMatchesRegularExpression(
            '/isLayout\(next\) \? tab\.showView\(next\)\s*: places\.toList\(\(\) => tab\.showView\(next\)\)/',
            $this->between($hub, 'const switchView = (', "\n    };")
        );
    }

    /**
     * A row dragged is a move like any other: only a manager's row drags, not with several picked, not while something is open
     * or on its way there, not while a move is out; its drop goes through the one door of every move, unless something opened
     * meanwhile; and a press let go at once is a click, however far it went.
     *
     * What the pointer does is Jest's (usetreedrag.test.tsx).
     *
     * Changes that must make it fail: let a reader's row drag, or one with others picked, or one while a move is out; drop over
     * what opened during the drag; take a hurried click for a drop; scroll the list under a press that began at its edge or just
     * beside it; drop a row that waited for a move before the person went on with it; keep one that Escape gave up.
     *
     * @return void
     */
    public function test_a_drop_is_a_move_like_any_other(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $host = $this->between($hub, 'dragHost.current = {', "\n    };");
        $this->assertMatchesRegularExpression(
            '/bar: \(\) => \{\s*if \(!framework\.canmanage \|\| covered\(\)\) \{\s*'
                . "return 'silent';\s*\}\s*if \(pickedRef\.current\.ids\.length > 0\) \{\s*return 'picks';\s*\}\s*"
                . "return moves\.busy\(\) \? 'moves' : null;/",
            $host
        );
        $this->assertMatchesRegularExpression(
            '/drop: \(id, place\) => \{\s*if \(!covered\(\)\) \{\s*moveTo\(id, place\);\s*\}\s*\},/',
            $host
        );
        $this->assertStringContainsString(
            'moves.move(moveAsk(treeRef.current, id, place, agreed)).catch(notifyError);',
            $this->between($hub, 'const moveTo = (', "\n    };")
        );
        $this->assertStringContainsString('const covered = (): boolean => taken() || layered();', $hub);
        // Both halves: what is open over the panes, and a new parent being picked.
        $covered = $this->between($hub, 'const layered = ()', ';') . $this->between($hub, 'const overlaid = ()', ';');
        $open = ['overlaid()', 'formRef.current !== null', 'layers.some(', 'palette', 'movingRef.current !== null',
            'coreDialogueOpen()'];
        foreach ($open as $over) {
            $this->assertStringContainsString($over, $covered);
        }
        // Core writes aria-modal on the message drawer and the notifications popover of every page, closed ones included.
        $this->assertStringNotContainsString('aria-modal', $covered);
        $overlay = $this->workspace_source('overlay.ts');
        $this->assertStringContainsString(
            "export const coreDialogueOpen = (): boolean => document.querySelector('.modal.show') !== null;",
            $overlay
        );
        // What is on its way there counts as open.
        $this->assertStringContainsString(
            'const taken = (): boolean => formRef.current !== null || asking.current !== null;',
            $hub
        );

        $drag = $this->workspace_source('usetreedrag.ts');
        $this->assertStringContainsString('export const QUICK = 200;', $drag);
        $this->assertStringContainsString('const quick = event.timeStamp - press.at < QUICK;', $drag);
        $this->assert_in_order($this->between($drag, 'const onUp = (', "\n        };"), [
            "if (was === 'pressed' || (was === 'dragging' && (quick || last.kind === 'same'))) {",
            'at().select(id);',
            "} else if (was === 'dragging' && last.kind === 'place') {",
            'at().drop(id, last.place);',
        ]);
        $this->assertSame(1, substr_count($drag, '.drop('));
        // The last row in sight stands at the edge: a press on it, wherever, scrolls nothing until it goes towards the edge.
        $this->assertStringContainsString('|| !meansEdge(been, pointer.y, top, bottom) ? 0 : near;', $drag);
        $this->assertStringContainsString(
            'return step !== 0 && (step > 0 ? y - been.high : been.low - y) >= EDGE_PULL;',
            $this->workspace_source('droptarget.ts')
        );
        // The rows may move under a row that waited as it becomes a drag: let go before it was gone on with, it moves nothing.
        $this->assertMatchesRegularExpression(
            '/woke = \{\.\.\.pointer, at: performance\.now\(\), left: false\};\s*start\(\);/',
            $drag
        );
        $this->assert_in_order($this->between($drag, 'const onUp = (', "\n        };"), [
            'const unmeant = woke !== null && (!woke.left || event.timeStamp - woke.at < QUICK);',
            "if (unmeant) {\n                return;",
            'at().drop(id, last.place);',
        ]);
        $this->assertMatchesRegularExpression("/if \(phase === 'barred' && event\.key === 'Escape'\) \{\s*spend\(\);/", $drag);
    }

    /**
     * A question and whatever else has the person's attention are never open together, nor with a move: what was opened while
     * a move was read closes as its question is asked, a step whose turn comes under one is let go of, and no Undo starts
     * while a dialogue is on its way.
     *
     * What the moves do of it is Jest's (usemoves.test.tsx).
     *
     * Changes that must make it fail: leave the palette, a menu or the usage window open under the question; send a step
     * without asking; let an Undo start under a dialogue that was asked for; drop either without a word.
     *
     * @return void
     */
    public function test_nothing_moves_under_a_question_or_a_dialogue(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $host = $this->between($hub, 'movesHost.current = {', "\n    };");
        $this->assertMatchesRegularExpression('/^\s*taken,\s*$/m', $host);
        $this->assertMatchesRegularExpression(
            '/clear: \(\) => \{\s*setPalette\(false\);\s*setMenu\(null\);\s*setUsageWindow\(null\);\s*setBarlayer\(null\);\s*\},/',
            $host
        );
        $this->assertStringContainsString('layerOpen: () => layered() || menu !== null || drag.active(),', $host);
        $this->assertMatchesRegularExpression(
            '/^async\(\{live, free\}\) => \{\s*if \(!free\(\)\) \{\s*return;\s*\}/',
            $this->between($hub, 'const stepMove = (id: number, up: boolean): void => {' . "\n        moves.run(", "\n    };")
        );
        $moves = $this->workspace_source('usemoves.ts');
        $this->assertMatchesRegularExpression('/if \(next\) \{\s*at\(\)\.clear\(\);\s*\}\s*asked = next;/', $moves);
        $this->assertStringContainsString('free: () => asked === null && !held(),', $moves);
        $this->assertStringContainsString('if (offer === null || lane.busy() || held()) {', $moves);
        // A dialogue on its way shows nothing: that it holds a step or an Undo back is told.
        $this->assertMatchesRegularExpression(
            '/^\s*if \(!at\(\)\.taken\(\)\) \{\s*return false;\s*\}.*at\(\)\.say\(words\);\s*return true;$/s',
            $this->between($moves, 'const held = (): boolean => {', "\n        };")
        );
    }

    /**
     * How a move ended is never lost, nor told as something else: what went wrong goes on to the page's messages, escaped as
     * core draws them as markup, when the tab is drawn again; and a move read again offers no Undo, which could be of somebody
     * else's move. The dock's own run is Jest's (usebulkruns.test.tsx).
     *
     * Changes that must make it fail: draw the tab again without the words, or hand them on unescaped; offer to undo what a late
     * reading found; tell of a creation nobody answered as refused.
     *
     * @return void
     */
    public function test_how_a_move_ended_is_not_lost(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $this->assert_in_order($this->between($hub, 'before: () => {', "\n        },"), [
            'const words = failure();',
            'if (words !== null) {',
            "toast.add(escapeHtml(words), {type: 'danger', autohide: false})",
        ]);
        $create = $this->between($hub, 'const saveCreate = async(', "\n    };");
        $this->assert_in_order($create, [
            'made.id = id;',
            "moves.tell(words, outcome.kind === 'unknown' ? outcome.flight : null);",
            'if (made.id === null) {',
            'const words = await createdOrNot(parent, name);',
            'made.id === null && !isRefusal(error) ? await createdOrNot(parent, name) : messageOf(error);',
        ]);
        // Created is told from the moment core said so, whether its move had begun when the page was left or not.
        $this->assertMatchesRegularExpression(
            '/fly: \(next\) => \{\s*if \(next\.created !== undefined\) \{\s*flight = unsent\(next\);\s*\}\s*return runMove\(/',
            $this->workspace_source('usemoves.ts')
        );
        // To look for it in the tree is said only of a tree that was read.
        $this->assertStringContainsString(
            'return fill(isread ? labels.hubv2_editor_unknown : labels.hubv2_editor_unread, name);',
            $this->between($hub, 'const createdOrNot = async(', "\n    };")
        );
        // Another write takes "Read again" away only when it gave the same competency a place (usemoves.test.tsx).
        $this->assertStringContainsString('wrote([id]);', $this->between($hub, 'const stepMove = (', "\n    };"));
        $this->assertStringContainsString('wrote(node ? [node.id] : []);', $hub);
        $moves = $this->workspace_source('moves.ts');
        $this->assertStringContainsString(
            "return 'undo' in outcome ? {...outcome, undo: null} : outcome;",
            $this->between($moves, 'export const readAgain = async(', "\n};")
        );
    }

    /**
     * A write nobody answered is never told as refused, nor in the words core has for a developer: a deletion ends the dock's
     * run, what may have changed is read again, and what is told goes to the message once the editor or the dialogue that asked
     * is no longer open.
     *
     * How the dock's runs end and what is said of them is Jest's (bulk.test.ts, usebulkruns.test.tsx).
     *
     * Changes that must make it fail: take a lost deletion for a refusal, of one competency or of several; show core's words for a
     * lost rename; read nothing again after one, or after a lost rule; give words to an editor that was closed.
     *
     * @return void
     */
    public function test_a_write_nobody_answered_is_told_so(): void {
        $this->assertMatchesRegularExpression(
            '/if \(isRefusal\(error\)\) \{\s*run\.refused\.push\(id\);\s*continue;\s*\}\s*return \{\.\.\.run, lost: id, /',
            $this->workspace_source('bulk.ts')
        );
        $hub = $this->workspace_source('Hub.tsx');
        $this->assertMatchesRegularExpression(
            '/if \(isRefusal\(error\)\) \{\s*throw error;\s*\}\s*return null;\s*\}\);\s*if \(done === null\) \{\s*'
                . 'const words = await afterSilence\(.*?moves\.tell\(\{text: words, said: words, failed: true\}\);\s*return;/s',
            $this->between($hub, 'const remove = (', "\n    };")
        );
        $this->assertStringContainsString(
            "track('refresh', read()).then(() => words, () => [words, labels.hubv2_unread].join(' '));",
            $hub
        );
        $this->assertMatchesRegularExpression(
            '/if \(!isRefusal\(error\)\) \{\s*await refreshNode\(node\.id\)\.catch\(\(\) => null\);\s*\}\s*'
                . 'throw error;/',
            $this->between($hub, 'const storeRule = async(', "\n    };")
        );
        $this->assertMatchesRegularExpression(
            '/^[^;]*if \(open\) \{\s*return words;\s*\}\s*moves\.tell\(\{text: words, said: words, failed: true\}\);\s*'
                . 'return null;/',
            $this->between($hub, 'const answerIn = (', "\n    };")
        );
        // Each door that shows words of its own asks whether it is still the one open, and never shows core's of a lost request.
        $doors = [
            'const saveCreate = async(' => ['editorRef.current', 'await createdOrNot(parent, name)'],
            'const saveRename = async(' => ['editorRef.current', 'afterSilence(fill(labels.hubv2_editor_renameunknown, before), '],
        ];
        foreach ($doors as $start => [$shown, $unknown]) {
            $door = $this->between($hub, $start, "\n    };");
            $this->assert_in_order($door, ["const asked = {$shown};", 'isRefusal(error)', $unknown]);
            $this->assertSame(1, substr_count($door, 'messageOf(error)'), $start);
            $answers = substr_count($door, 'answerIn(');
            $this->assertGreaterThan(0, $answers, $start);
            $this->assertSame($answers, substr_count($door, "answerIn({$shown} === asked, words);"), $start);
        }
        $this->assertSame(count($doors), substr_count($hub, 'messageOf(error)'));
    }

    /**
     * No request of the workspace is waited for without end: core never settles some, and one inside the lane would hold every
     * later move, edit and deletion. One of the AMD modules' questions would hold every later question, step and Undo: what
     * they ask the server, their strings and the dialogue itself have the same limit, and the person's answer has none.
     *
     * Changes that must make it fail: ask core/ajax anywhere without the limit; read a parent, or ask for a string or a
     * dialogue, without it.
     *
     * @return void
     */
    public function test_no_request_is_waited_for_without_end(): void {
        $calls = [];
        foreach (glob(dirname(__DIR__, 2) . '/js/esm/src/hubv2/*.ts*') as $file) {
            preg_match_all('/^.*\bajax\.call\(.*$/m', $this->workspace_source(basename($file)), $lines);
            foreach ($lines[0] as $line) {
                $calls[] = basename($file);
                $this->assertStringContainsString('inTime(', $line);
            }
        }
        $this->assertSame(['repository.ts', 'repository.ts'], $calls);

        $rules = $this->source('rule_reset');
        $this->assertSame(1, substr_count($rules, 'Ajax.call('));
        $this->assertStringContainsString('const answer = await inTime(Ajax.call([{', $rules);
        $this->assertStringContainsString('const getString = (...wanted) => inTime(askString(...wanted));', $rules);
        $this->assertSame(1, substr_count($rules, 'askString('));
        $question = $this->source('question');
        $this->assertMatchesRegularExpression(
            '/const opened = open\(\(\) => resolve\(true\), \(\) => resolve\(false\)\);\s*'
                . 'const came = inTime\(opened\);\s*came\s*\.then\(/',
            $question
        );
        $this->assertSame(1, substr_count($question, 'inTime('));
        // One limit, on both sides.
        $limit = '/const PATIENCE = (\d+);/';
        $this->assertSame(1, preg_match($limit, $this->source('errors'), $modules));
        $this->assertSame(1, preg_match($limit, $this->workspace_source('repository.ts'), $workspace));
        $this->assertSame($workspace[1], $modules[1]);
    }

    /**
     * Whatever else the workspace writes ends the offer to undo the last move: a person who renames a competency and presses
     * Ctrl+Z means the name.
     *
     * Change that must make it fail: leave the offer standing over any of them.
     *
     * @return void
     */
    public function test_another_write_ends_the_offer_to_undo(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $runs = $this->workspace_source('usebulkruns.ts');
        $writes = [
            'const stepMove = (' => 'sendMoves(', 'const storeRule = async(' => 'updateRule(',
            'const remove = (' => 'deleteCompetency(', 'const saveCreate = async(' => 'createCompetency(',
            'const saveRename = async(' => 'renameCompetency(',
        ];
        foreach ($writes as $start => $write) {
            $this->assert_in_order($this->between($hub, $start, "\n    };"), ['wrote(', $write]);
        }
        $dock = ['const dress = (' => 'setAppearance(', 'const move = (' => 'fly(', 'const remove = (' => 'deleteCompetency('];
        foreach ($dock as $start => $write) {
            $this->assert_in_order($this->between($runs, $start, "\n    };"), ['moves.wrote(', $write]);
        }
        $this->assertStringContainsString('wrote();', $this->between($hub, 'const settled = useCallback(', '}, ['));
        $this->assertMatchesRegularExpression('/saved: \(answer\) => \{\s*wrote\(/', $hub);
        // The control: nothing the workspace writes with is missing above.
        foreach (['updateRule', 'deleteCompetency', 'setAppearance', 'createCompetency', 'renameCompetency'] as $write) {
            $this->assertSame(count(array_keys($writes, "{$write}(")), substr_count($hub, "{$write}("), $write);
            $this->assertSame(count(array_keys($dock, "{$write}(")), substr_count($runs, "{$write}("), $write);
        }
    }

    /**
     * The classic list refuses a move inside itself from the parent's path just read, before its question and again after it:
     * the page may be behind, and core would accept the move and break the branch up.
     *
     * Changes that must make it fail: do not read the path; ask or go on before it is looked at; do not look again after a
     * question that may have stood for long.
     *
     * @return void
     */
    public function test_the_classic_list_refuses_a_move_inside_itself(): void {
        $rules = $this->source('rule_reset');
        $this->assertStringContainsString('pathids: (answer.pathids || []).map(Number),', $this->body($rules, 'readParent'));
        $this->assertMatchesRegularExpression(
            '/if \(parentid !== id && !pathids\.includes\(id\)\) \{\s*return false;\s*\}\s*onInside\(\);.*return true;/s',
            $this->body($rules, 'refuseInside')
        );
        $this->assert_in_order($this->body($rules, 'confirmMove'), [
            'readParent(newparentid)]);',
            'if (await refuseInside(id, newparentid, pathids, onInside)) {',
            'return false;',
            'if (oldname === null && newname === null) {',
            'if (!await askSave(title, body, label)) {',
            'const {pathids: latest} = await readParent(newparentid);',
            'return !await refuseInside(id, newparentid, latest, onInside);',
        ]);
        $this->assert_in_order($this->body($this->source('structure'), 'reparentNode'), [
            'RuleReset.confirmMove(',
            'id,',
            '() => reloadPane(pane).catch(notifyError)',
            'if (!goon) {',
        ]);
    }

    /**
     * The walk to a finding, asked for while the check is still being read, waits for that reading and then goes.
     *
     * It gave up without a word: on a slow server F8 right after the page came opened the check and led nowhere. What the wait
     * is, is Jest's (insights.test.ts); that the workspace asks for it is read here, since drawing it whole is beyond Jest.
     *
     * Changes that must make it fail: take a reading that is on its way for one that is done; keep the wait from the newest
     * reading.
     *
     * @return void
     */
    public function test_the_walk_waits_for_a_reading_on_its_way(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $reads = $this->between($hub, 'const loadInsights = useCallback(', '}, [framework.id, insightsAsk, labels, turnCheck]);');
        $this->assertMatchesRegularExpression('/insightsAsk\.keep\(read\);\s+return read;/', $reads);
        $ensures = $this->between($hub, 'const ensureInsights = useCallback(', '}, [insightsAsk, loadInsights]);');
        $this->assertSame(1, preg_match_all('/return [^;]+;/', $ensures, $returns));
        $this->assertSame(['return insightsAsk.idle();'], $returns[0]);
        $this->assertStringContainsString('await ensureInsights();', $this->between($hub, 'const stepToFinding = ', "\n    };"));
    }

    /**
     * What draws the tab again waits while a form, a name, a dialogue or a list of the bar is open.
     *
     * A save of the framework's form may be answered after its window was left, with another form open: the reload would
     * take that form away, and what was typed in it, without a question. Who listens, the wait itself and the one way to
     * another structure or context are Jest's (useredraw.test.tsx, whenfree.test.ts, useplace.test.tsx, usestructures.test.tsx,
     * emptyhub.test.tsx); what the workspace over a structure counts as open is read here, since drawing it whole is beyond
     * Jest.
     *
     * Changes that must make it fail: forget one of what may be open; draw the tab from the workspace past usePlaces(); let the
     * tab go on as if nobody had taken the drawing.
     *
     * @return void
     */
    public function test_an_answer_that_comes_late_waits_for_what_is_open(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $this->assertMatchesRegularExpression(
            '/const layers = \[editor, moveDialog, question, bulk, usageWindow, barlayer\];\s*'
                . 'layersRef\.current = \[\.\.\.layers, dragged\]\.some\(\(layer\) => layer !== null\);/',
            $hub
        );
        $listens = $this->between($hub, 'useRedraw({', ";\n    const places");
        $this->assertStringContainsString(
            'busy: () => formRef.current !== null || layersRef.current || busy() || runs.busy() || writes.busy(),',
            $listens
        );
        $this->assertStringContainsString('}, [form, ...layers, dragged, moves.working, runs.working, writes.working]', $listens);
        // What went wrong with a move outlives the workspace it was told in.
        $this->assertStringContainsString("toast.add(escapeHtml(words), {type: 'danger', autohide: false})", $hub);

        // Every way out of the framework goes through usePlaces(), the one module that asks the tab for it.
        foreach (['.showFramework(', '.showContext(', 'whenNothingIsOpen('] as $door) {
            $callers = [];
            foreach (glob(dirname(__DIR__, 2) . '/js/esm/src/hubv2/*.ts*') as $path) {
                if (str_contains($this->code((string) file_get_contents($path)), $door)) {
                    $callers[] = basename($path);
                }
            }
            $this->assertSame(['useplace.ts'], $callers, $door);
        }
        $this->assertStringContainsString(
            'again: (from) => showAgain(from, true),',
            $this->between($hub, 'useStructures({', "\n    });")
        );
        // Where an answer leads takes nobody out of the place they have asked for since.
        $this->assert_in_order($this->between($hub, 'const leaveGone = (', "\n    };"), [
            'if (places.leaving()) {',
            'return;',
            "places.show(0, {from: 'structure', led: true});",
        ]);

        // The tab's side: what nobody takes runs at once.
        $structure = $this->source('structure');
        $this->assertMatchesRegularExpression(
            '/^\s*if \(document\.dispatchEvent\(new CustomEvent\(REDRAW_EVENT, \{cancelable: true, detail: \{task\}\}\)\)\) \{\s*'
                . 'task\(\);\s*\}\s*$/',
            $this->body($structure, 'whenNothingIsOpen')
        );
        // Both sides name the same event.
        $name = "/const REDRAW_EVENT = '([^']+)';/";
        $selection = (string) file_get_contents(dirname(__DIR__, 2) . '/js/esm/src/hubv2/selection.ts');
        $this->assertSame(1, preg_match($name, $structure, $sent));
        $this->assertSame(1, preg_match($name, $selection, $heard));
        $this->assertSame($sent[1], $heard[1]);
    }

    /**
     * The commands open over no menu of the bar or of the bulk dock: it would hold back the drawing of the tab that a command
     * asks for, and stand there again once they close. Its button has the focus first, which is where they give it back. The keys
     * that go from one finding to the next leave an open menu alone.
     *
     * The dock's menu is one of the bar's layers besides, so that Escape is its own before it is the picks'.
     *
     * Changes that must make it fail: open the commands without closing the structure's menu, the lens's or the dock's; let F8
     * through; keep the dock's menu to the dock.
     *
     * @return void
     */
    public function test_the_commands_close_a_menu_of_the_bar(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $this->assertStringContainsString(
            '[menubutton.current, lensButton.current, dockmore.current]',
            $this->between($hub, 'const barMenuButton = (', ';')
        );
        $this->assert_in_order($this->between($hub, 'const onRootKeyDown = (', "\n    };"), [
            'const barmenu = barMenuButton();',
            'if (menu === null && barmenu === null) {',
            'stepToFinding(',
            'setBarlayer(null);',
            'barmenu?.focus();',
            'setPalette(true);',
        ]);
        // The lens's menu is its button's own, which is told.
        $this->assertStringContainsString('asked={question !== null || palette}', $hub);
        $dock = $this->between($hub, '<Dock', '/>');
        $this->assertStringContainsString("open={barlayer === 'dock'}", $dock);
        $this->assertStringContainsString('more={dockmore}', $dock);
    }

    /**
     * The workspace and the hub with no structure both say, as they go, whether the page may be covered again.
     *
     * Change that must make it fail: leave either out, and the next workspace of the visit covers the page unasked.
     *
     * @return void
     */
    public function test_whatever_the_hub_draws_ends_the_visit_of_an_expanded_workspace(): void {
        $this->assertStringContainsString('useExpandedVisit(rootRef);', $this->workspace_source('Hub.tsx'));
        $this->assertStringContainsString('useExpandedVisit(root);', $this->workspace_source('EmptyHub.tsx'));
    }

    /**
     * A new structure, context or view is written down with the tab's answer and never before: a reload that fails leaves the
     * old content on the page, and the pane, the address and the saved place must go on naming it.
     *
     * Changes that must make it fail: write any of the three before the reload, or outside its commit; run the commit before
     * the answer, or for one that a newer reload took over.
     *
     * @return void
     */
    public function test_a_new_place_is_written_down_with_the_answer(): void {
        $reload = $this->body($this->source('tabs'), 'reloadPane');
        $this->assertSame(1, substr_count($reload, 'commit();'));
        $this->assert_in_order($reload, [
            'await getContent(',
            'await Templates.renderForPromise(',
            'if (pane[RELOAD_GENERATION] !== generation) {',
            'commit();',
            'await Templates.replaceNodeContents(',
        ]);

        $structure = $this->source('structure');
        $context = $this->source('context');
        $doors = [
            [$structure, 'showFramework', ['Object.assign(pane.dataset, place);', 'setUrlParams(', 'Preferences.saveNav(']],
            [$structure, 'showOtherView', ['Object.assign(pane.dataset, place);', 'setUrlParams(', 'Preferences.saveDisplay(']],
            [$context, 'showContext', ['drawContext(', 'applyContextToPanes(', 'Preferences.saveNav(']],
        ];
        foreach ($doors as [$source, $door, $writes]) {
            [$before, $commit] = explode('commit: () => {', $this->body($source, $door)) + [1 => ''];
            $this->assertStringContainsString('reloadPane(pane, {...paneArgs(pane), ...place', $before);
            foreach ($writes as $write) {
                $this->assertStringNotContainsString($write, $before);
                $this->assertStringContainsString($write, $commit);
            }
        }
        // The classic list's select goes back to the structure on the page.
        $this->assertStringContainsString('select.value = pane.dataset.frameworkid;', $this->body($structure, 'initListControls'));
    }

    /**
     * The address names the structure with the context it is in, as the server resolved them, after every drawing of the tab
     * while it is the one shown. Whoever is given it, with another context of their own saved, opens the same structure.
     *
     * Changes that must make it fail: leave the context out; write it for the locked entry, whose address has its own; write it
     * for a tab that the person has left.
     *
     * @return void
     */
    public function test_the_address_names_the_place_whole(): void {
        $structure = $this->source('structure');
        $this->assertStringContainsString('writePlace(region, pane);', $this->body($structure, 'init'));
        $this->assert_in_order($this->body($structure, 'writePlace'), [
            "if (!region.closest('.tab-pane.active')) {",
            'return;',
            'frameworkid: Number(region.dataset.frameworkid) || null',
            "if (pane.dataset.locked !== '1') {",
            'place.contexttype = region.dataset.contexttype',
            'place.categoryid = Number(region.dataset.categoryid) || 0;',
            'setUrlParams(place);',
        ]);
        // What a change of context leaves behind is cleared for the tabs that write none.
        $this->assertStringContainsString(
            'setUrlParams({competencyid: null, frameworkid: null, contexttype: null, categoryid: null});',
            $this->body($this->source('context'), 'applyContextToPanes')
        );
    }

    /**
     * The page's context line is covered by the workspace's bar, told by the pane's view: core empties the tab that is left, so
     * its region says nothing as it is come back to. It comes back when the workspace drew no bar in time, or broke. It stands
     * under the tabs, which so never move.
     *
     * Changes that must make it fail: read the region's view; ask nothing of the mark; follow no change of tab, or no drawing of
     * the tab; wait for no bar; leave the line over the strip; not write the view in the panes as the page is drawn.
     *
     * @return void
     */
    public function test_the_page_line_is_covered_while_the_workspace_has_a_bar(): void {
        $context = $this->source('context');
        $follow = $this->body($context, 'follow');
        $this->assertStringContainsString("pane.dataset.view !== 'list'", $follow);
        $this->assertStringNotContainsString('region.dataset.view', $follow);
        $this->assertStringContainsString('!(region && region.dataset.stalled)', $follow);
        $this->assertStringContainsString("bar.classList.toggle('d-none', covered);", $follow);
        $init = $this->body($context, 'init');
        $this->assertStringContainsString('strip.after(bar);', $init);
        $this->assertMatchesRegularExpression("/addEventListener\('shown\.bs\.tab', \(\) => \{\s*follow\(\);/", $init);

        $structure = $this->source('structure');
        $this->assert_in_order($this->body($structure, 'init'), [
            'pane.dataset.view = view;',
            'follow();',
            'watchWorkspace(region);',
        ]);
        $this->assert_in_order($this->body($structure, 'watchWorkspace'), [
            '!region.querySelector(\'[data-region="hub-bar"]\')',
            "region.dataset.stalled = '1';",
            'follow();',
        ]);
        $this->assertStringContainsString('data-region="hub-bar"', $this->workspace_source('Bar.tsx'));

        $page = (string) file_get_contents(dirname(__DIR__, 2) . '/central.php');
        $this->assertStringContainsString('$view = structure::resolve_view($view, ', $page);
        $this->assertStringContainsString(
            "\$contextbar->cover(\$activetab === 'structure' && in_array(\$view, structure::WORKSPACE_VIEWS, true));",
            $page
        );
    }

    /**
     * Nothing with an effect is worked out in the argument of useRef() or useState(): that runs at every drawing, not at
     * the mount alone. What the workspace kept over a reload was once taken so, by the workspace that was leaving.
     *
     * Change that must make it fail: take the carry in the argument of useRef() again.
     *
     * @return void
     */
    public function test_nothing_is_taken_at_every_drawing(): void {
        $calls = [];
        $kept = 0;
        $root = dirname(__DIR__, 2) . '/js/esm/src';
        foreach (new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($root)) as $file) {
            if (!in_array($file->getExtension(), ['ts', 'tsx'], true)) {
                continue;
            }
            // The type, whose parentheses are at most those of a function, then the argument up to its first bracket.
            $pattern = '/\buse(?:Ref|State)\b(?:<(?:[^;=]|=>)*?>)?\(\s*(?!\(\) =>)([^;\n]*)/';
            preg_match_all($pattern, $this->code((string) file_get_contents($file->getPathname())), $matches);
            $kept += count($matches[1]);
            foreach ($matches[1] as $argument) {
                if (preg_match('/(?<!new )\b(\w+)(?:<[^()]*>)?\(/', $argument, $call)) {
                    $calls[] = basename($file->getPathname()) . ': ' . $call[1];
                }
            }
        }
        // It only looks at the props.
        $this->assertSame(['Hub.tsx: isLayout'], $calls);
        $this->assertGreaterThan(50, $kept);

        $carry = $this->code((string) file_get_contents($root . '/hubv2/carry.ts'));
        $this->assertStringContainsString('useState(() => ({current: take(frameworkid)}))', $carry);
        $hub = $this->code((string) file_get_contents($root . '/hubv2/Hub.tsx'));
        $this->assertStringContainsString('const carried = useCarried(framework.id);', $hub);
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
            'return {gone: false, ruled: null, pathids: []};',
            "methodname: 'local_dimensions_get_structure_node'",
            'const node = answer.found && answer.node ? answer.node : null;',
            'gone: node === null,',
            'ruled: node !== null && node.ruletype ? node.shortname : null,',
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
            'askSave(',
        ]);
    }

    /**
     * Adding under a parent that is gone says so, opens nothing, and reads the page's tree again, in the workspace and in
     * the classic list: the form would offer the top level in its place.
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
        $hub = $this->code((string) file_get_contents(dirname(__DIR__, 2) . '/js/esm/src/hubv2/Hub.tsx'));
        $this->assertStringContainsString('.confirmAdd(parent, () => dropGone(parent));', $hub);
        $this->assert_in_order($this->between($hub, 'const rereadFrom = async(', "\n    };"), [
            'while (at !== ROOT) {',
            'await refreshNode(at);',
            'at = above;',
            'await reloadBranch(at);',
        ]);
        // One that is gone, and several at once, each with those above it that are gone too.
        $drops = ['const dropGone = (' => 'await rereadFrom(id);', 'const dropMissing = (' => 'await rereadFrom(parent);'];
        foreach ($drops as $start => $read) {
            $this->assert_in_order($this->between($hub, $start, "\n    };"), [
                $read,
                'setCount(await countCompetencies(framework.id));',
            ]);
        }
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
     * The workspace asks the same question before both of its ways of creating a competency.
     *
     * @return void
     */
    public function test_the_workspace_asks_before_a_rule_is_reset(): void {
        $source = $this->code((string) file_get_contents(__DIR__ . '/../../js/esm/src/hubv2/Hub.tsx'));

        $this->assertStringContainsString(
            "parent === ROOT || (await load('local_dimensions/central/rule_reset')).confirmAdd(parent, ",
            $source
        );
        $this->assertMatchesRegularExpression(
            "/if \(!node && !await mayAddUnder\(args\.parentid\)\) \{\s*return;\s*\}\s*showForm\(\{/",
            $source
        );
        $this->assertMatchesRegularExpression(
            "/if \(!await mayAddUnder\(parent\)\) \{\s*return;\s*\}\s*await track\('editor', openCreate\(parent, after\)\);/",
            $source
        );
        // The editor for a new competency opens there, and again only after one was created from it.
        $this->assertSame(1, substr_count($source, 'openCreate(parent, after)'));
        $this->assertSame(1, preg_match_all('/createCompetency\(framework\.id/', $source));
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
