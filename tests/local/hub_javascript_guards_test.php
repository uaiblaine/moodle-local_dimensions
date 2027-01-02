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
     * A competency whose node tells no number of activities has them counted by the service behind their list, and says
     * so when more courses are left to read. An answer for a competency no longer shown writes nothing. The answer's word
     * is read before its zeros: a viewer without access gets a dash for the courses and the activities, whose word is one,
     * and nothing more is asked on the page.
     *
     * @return void
     */
    public function test_the_card_counts_the_activities_its_list_names(): void {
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
     * The Competencies tab drawn hides the page's footer, which has a learning plan's actions and would lie over the workspace:
     * while it is the tab shown, and not when it comes late, over the tab that the person has gone to.
     *
     * What it does is Jest's (pagescript.test.ts); here, that the Learning plans tab is the one that shows the footer.
     *
     * @return void
     */
    public function test_the_footer_is_the_learning_plans_tabs(): void {
        $shows = [];
        foreach (glob(dirname(__DIR__, 2) . '/amd/src/central/*.js') as $path) {
            if (str_contains($this->code((string) file_get_contents($path)), 'ActionFooter.show(')) {
                $shows[] = basename($path, '.js');
            }
        }
        $this->assertSame(['plans'], $shows);
        $this->assertStringContainsString('ActionFooter.hide();', $this->body($this->source('structure'), 'init'));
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
            "const CHOSEN_ONLY = ['lens', 'arrangement', 'outlinewidth', 'panelwidth', 'panelhidden'];",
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
     * preference's cleaning callback changes the value. The display preference's callback puts the stored lens
     * back, so with a lens saved every display write was refused and shown as a lost connection.
     * core_user_set_user_preferences stores the cleaned value; hub_map_test writes through it.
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
     * A second press on Delete while the first is asked or carried out opens no second question, and the next one does.
     *
     * A template's deletion asks the server before its dialogue, so the button is still within reach when the call is out. The
     * workspace's opens its window at once (DeletionQuestion.test.tsx).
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

        $this->assert_in_order(
            $this->between($this->source('plans_windows'), 'const deleteTemplate = oneAtATime(async(', "\n});"),
            ['local_dimensions_template_delete_check', 'await askDelete(']
        );
        // With plans, the template's own dialogue: the press is over when it is closed, whichever way, and carried out.
        $this->assert_in_order($this->between($this->source('plans_windows'), 'const deleteTemplate = ', "\n});"), [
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
     * The workspace asks nothing through core: its questions are layers of its own (Question.tsx, DeletionQuestion.tsx), which
     * hold back the drawing of the tab, and core's are not.
     *
     * Change that must make it fail: a file of js/esm/src that names either module, by an import or by the loader.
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
        $workspace = 0;
        foreach ($files as $path) {
            $source = $this->code((string) file_get_contents($path));
            if (str_contains($path, '/js/esm/src/')) {
                $workspace++;
                $this->assertDoesNotMatchRegularExpression('~central/question|core/notification~', $source, basename($path));
            }
            if (preg_match('/\b(?:save|delete)Cancel(?:Promise)?\b/', $source)) {
                $cores[] = basename($path);
            }
            if (preg_match('/\bask(?:Save|Delete)\(/', $source)) {
                $own[] = basename($path);
            }
        }
        $this->assertSame(['question.js'], $cores);
        // Control: the scan reads both folders, and every module that asks.
        $this->assertGreaterThan(100, $workspace);
        sort($own);
        $this->assertSame([
            'cohort_manager.js', 'enrol_methods.js', 'participants_users.js', 'plans_windows.js', 'roles_manager.js',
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
            'plans_windows' => ['if (!await askSave('],
        ];
        foreach ($callers as $module => $fragments) {
            foreach ($fragments as $fragment) {
                $this->assertStringContainsString($fragment, $this->source($module), $module);
            }
        }
        // The window of a removal rejects, and the tab that opened it says so.
        $this->assertMatchesRegularExpression(
            '/Windows\.removeCompetency\(\{[^}]*\}\)\.catch\(notifyError\)/',
            $this->source('plans')
        );
    }

    /**
     * The words about a template's plans are those of the server's number, with a sentence of their own for one.
     *
     * @return void
     */
    public function test_a_templates_plans_are_counted_on_the_press(): void {
        $plans = $this->source('plans_windows');
        $this->assertStringNotContainsString('plancount', $this->source('plans'));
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
        $plans = $this->source('plans_windows');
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
     * A second press on what adds a competency opens no second question and no second form.
     *
     * It asks the server for the parent's rule first. The question is let go as the form's window is asked for, and from
     * there on the window itself refuses the next press: its ref is written at once, before React has drawn anything. A
     * move needs no wrapper: it asks nothing before it stands in the lane (test_every_move_goes_through_the_lane()).
     *
     * Changes that must make it fail: the flag not tested, or kept after a failure; the window's ref not tested before
     * anything is asked, not written with the window, or written after it; the window opened from anywhere but showForm().
     *
     * @return void
     */
    public function test_a_second_press_adds_once(): void {
        $hub = $this->code((string) file_get_contents(dirname(__DIR__, 2) . '/js/esm/src/hubv2/Hub.tsx'));
        $this->assertMatchesRegularExpression(
            '/if \(asking\.current\) \{\s*return false;\s*\}\s*const run = \{\};\s*asking\.current = run;\s*'
                . 'try \{\s*return await ask\(\);\s*\} finally \{\s*if \(asking\.current === run\) \{\s*asking\.current = null;/',
            $hub
        );
        $this->assertMatchesRegularExpression(
            '/if \(event\.persisted\) \{\s*asking\.current = null;\s*\}\s*\};\s*'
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
            '/if \(formRef\.current === form\) \{\s*showForm\(null\);\s*\}\s*form\.saved\(answer, late\);/',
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
        $this->assertStringContainsString('=> inLane(async(tools) => {', $carry);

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
     * Changes that must make it fail: do not ask before the page is left, or go on asking; draw the tab again over a move;
     * run an action that waits; keep the lane of a page the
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
    }

    /**
     * A row dragged is a move like any other: only a manager's row drags, not with several picked nor while a press picks, not
     * while something is open or on its way there, not while a move is out; its drop goes through the one door of every move,
     * unless something opened meanwhile; and a press let go at once is a click, however far it went.
     *
     * What the pointer does is Jest's (usetreedrag.test.tsx).
     *
     * Changes that must make it fail: let a reader's row drag, or one with others picked, or one under a press that picks, or
     * one while a move is out; drop over what opened during the drag; take a hurried click for a drop; scroll the list under a
     * press that began at its edge or just beside it; drop a row that waited for a move before the person went on with it; keep
     * one that Escape gave up.
     *
     * @return void
     */
    public function test_a_drop_is_a_move_like_any_other(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $host = $this->between($hub, 'dragHost.current = {', "\n    };");
        $this->assertMatchesRegularExpression(
            '/bar: \(\) => \{\s*if \(!framework\.canmanage \|\| covered\(\)\) \{\s*'
                . "return 'silent';\s*\}\s*if \(several\.mode && pickedRef\.current\.ids\.length === 0\) \{[^}]*"
                . "return 'silent';\s*\}\s*if \(pickedRef\.current\.ids\.length > 0\) \{\s*return 'picks';\s*\}\s*"
                . "return moves\.busy\(\) \? 'moves' : null;/",
            $host
        );
        $this->assertMatchesRegularExpression(
            '/drop: \(id, place\) => \{\s*if \(!covered\(\)\) \{\s*moveTo\(id, place\);\s*\}\s*\},/',
            $host
        );
        // One the tree does not hold has a parent nobody here knows, and is moved from none.
        $this->assertMatchesRegularExpression(
            '/const ask = moveAsk\(treeRef\.current, id, place, agreed\);\s*if \(ask\) \{\s*moves\.move\(ask\)/',
            $this->between($hub, 'const moveTo = (', "\n    };")
        );
        $this->assertStringContainsString('const covered = (): boolean => taken() || layered();', $hub);
        // Both halves: what is open over the panes, and a press that links two.
        $covered = $this->between($hub, 'const layered = ()', ';') . $this->between($hub, 'const overlaid = ()', ';');
        $open = ['overlaid()', 'formRef.current !== null', 'layers.some(', 'palette', 'link.on()', 'coreDialogueOpen()'];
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
            'const taken = (): boolean => formRef.current !== null || asking.current !== null || deletion.open()'
                . " || rules.open()\n        || links.open();",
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
     * What the workspace asks of the mode in which a press links two (uselinkmode.ts): it ends for a place the person asks
     * for, where a drawing nobody asked for waits, as for all that is open; it keeps the rows from being dragged and the
     * items from being picked; and it is no layer, so that Ctrl+Z undoes with it on what was linked last. The mode, the
     * drawing and the places are driven together by uselinkmode.test.tsx, and the line drawn between two cards by
     * useconnector.test.tsx, wired as this holds them.
     *
     * Changes that must make it fail: leave another structure waiting until it ends; drag a row, or pick, while it is on;
     * count it among the layers that Ctrl+Z waits for; take a press on the empty map for letting go of the current one; let a
     * line drawn between two cards decide or write by itself, or keep it as the workspace is laid out in another way; lose
     * what is typed in the search as the page turns narrow; leave the search open under a question; keep a pair of which one
     * is gone, or that was read since to be none; bring the current card clear of what says so with a toolbar it does not have
     * then; say nothing of a relation that is long on its way.
     *
     * @return void
     */
    public function test_the_mode_that_links_two_is_asked_where_it_counts(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $this->assertMatchesRegularExpression('/usePlaces\([^;]*\(\) => link\.end\(true\)\);/', $hub);
        $this->assertStringContainsString('link.on()', $this->between($hub, 'const layered = (', ";\n"));
        $this->assertStringContainsString('link.on()', $this->between($hub, 'const picksNow = (', ";\n"));
        $host = $this->between($hub, 'movesHost.current = {', "\n    };");
        $this->assertDoesNotMatchRegularExpression('/link\.|layered\(/', $this->between($host, 'layerOpen: () => ', ",\n"));
        $changes = $this->between($hub, 'const onNodesChange = (', "\n    };");
        $this->assertMatchesRegularExpression('/if \(link\.on\(\)\) \{\s*return;\s*\}.*getByType\(\'select\'\)/s', $changes);
        $connector = $this->between($hub, 'const connector = useConnector(', "\n    });");
        foreach (['link.verdict', 'link.draw(', 'link.drop', 'link.giveUp'] as $act) {
            $this->assertStringContainsString($act, $connector);
        }
        // What gives it up as the workspace is laid out in another way: the panes, a narrow page, the whole of it.
        foreach (['layout', 'stacked', 'expanded'] as $way) {
            $this->assertMatchesRegularExpression('/laid: [^,]*\b' . $way . '\b/', $connector);
        }
        $this->assertStringContainsString('link.closed();', $this->between($hub, 'const closeLayers = (', "\n    };"));
        // What is typed in its search is kept where a width that changes draws that anew.
        $search = $this->between($hub, 'const linkSearch = (', "\n    );");
        $this->assertStringContainsString('link.typed()', $search);
        $this->assertStringContainsString('link.type}', $search);
        $this->assertStringContainsString('link.holds()', $this->between($hub, 'const dropGone = (', "\n    };"));
        $this->assertStringContainsString('madeAfter(', $this->between($hub, 'relationsHost.current = {', "\n    };"));
        // What is read later wins over what this visit made: one competency's own list, and everybody's.
        $this->assertStringContainsString('madeSince(', $this->between($hub, '= useRelated(', ";\n"));
        $this->assertStringContainsString('madeSince(', $this->between($hub, 'const loadInsights = useCallback(', "\n    }, ["));
        $this->assertStringContainsString('!link.on()', $this->between($hub, 'const boxOf = (', "\n    };"));
        // A relation that is long on its way is told to who sees and to who listens.
        $this->assertStringContainsString('relations.slowly', $this->between($hub, 'const message = (pane', "\n    };"));
        $this->assertStringContainsString('role="status">{relations.slowly}<', $hub);
    }

    /**
     * How the workspace leads to the mode in which a press links two, which decides everything else by itself (linkmode.ts):
     * it is told who may relate, and only they have its button, and whether there is anybody to relate; what is the press
     * before it once more, by a key held down or a double click, is told as that, also where it is of another item or comes once
     * the mode is over, and so is one on what came under a pointer that is still (gestures.ts); a click on a card comes to
     * it before React Flow, which says nothing of the card that is current; and as it begins it ends what else a press meant and
     * reads who is related.
     *
     * Changes that must make it fail: let a reader relate, or give them the button; count a held key or the second click of a
     * double one as another press; join to the one chosen what came under the pointer by itself; forget a press that
     * travelled, which may be the first of the two; ask it after React Flow, or after the picks; keep the picks or the
     * rectangle as it begins; begin without reading the relations; leave it on, or begin it, in a structure with no competency.
     *
     * @return void
     */
    public function test_the_mode_that_links_two_is_led_to(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $lent = $this->between($hub, 'linkHost.current = {', "\n    };");
        $this->assertStringContainsString('may: framework.canmanage', $lent);
        $this->assertMatchesRegularExpression('/useLinkMode\([^;]*count === 0\);/', $hub);
        $clears = $this->between($lent, 'clear: () => {', "\n        },");
        foreach (['closeLayers(', 'area.turn(false)', 'several.clear(', 'ensureInsights('] as $ends) {
            $this->assertStringContainsString($ends, $clears);
        }
        $this->assertStringContainsString('framework.canmanage', $this->between($hub, 'const relateTool = (', ";\n"));
        $this->assertMatchesRegularExpression(
            '/const takeLink = [^;]*!ownsPress\([^;]*&& linkPress\(id, pane, pressOf\(id, event\)\);/',
            $hub
        );
        $press = $this->between($hub, 'const linkPress = (', "\n    };");
        $this->assert_in_order($press, [
            'readLinkPress(pressed.current, next,', 'still: hand.still()', 'read === null', 'pressed.current = pressAfter(',
            'hand.pressed(next)', "read === 'press'", 'activate(id, pane)', 'link.remind()',
        ]);
        foreach (['map', 'outline'] as $pane) {
            $this->assertStringContainsString("linkPress(id, '{$pane}', {id, ...up, linking: true})", $hub);
        }
        $this->assertStringContainsString('event.repeat', $this->between($hub, "case 'select':", 'break;'));
        $heard = $this->between($hub, 'onClickCapture={(event) => {', "\n                                }}");
        $this->assert_in_order($heard, ['takeLink(', 'stopPropagation()', 'pickClick(']);
    }

    /**
     * What the mode does for who gives competencies another parent, as the workspace lends it: each goes through the one door
     * of every move, last among its new siblings, and is judged by the tree of this moment; a place given in "Move to", or its
     * end with nothing done, is told to the mode; what lands takes along whoever is chosen, or waits, below it (landing.ts),
     * and takes nobody back who has gone on since; what is told of it names it; a question that goes unanswered is told, one
     * of its own for each competency, and none is left open for a competency that is not there; and no relation is drawn
     * meanwhile. They are driven together by reparent.test.tsx, wired as this holds them.
     *
     * Changes that must make it fail: send a move of its own, or to another place; judge by the tree as it was drawn; leave the
     * child chosen once "Move to" moved it, or that dialogue unsaid as it closes; give the focus of a question, or of an Undo, to
     * the competency it was about where the next one is chosen; forget the one chosen below what moved, or let go of it without
     * a word; tell of a move without its name; close a question as if it were answered, or answer it as if it were not;
     * select and show what lands to who chose the next one; draw the lines of the relations.
     *
     * @return void
     */
    public function test_the_mode_gives_a_parent_through_the_one_door(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $lent = $this->between($hub, 'linkHost.current = {', "\n    };");
        $this->assertStringContainsString('move: (id, parent) => moveTo(id, atTheEnd(parent)),', $lent);
        $this->assertStringContainsString('...placesIn(treeRef.current)', $lent);
        $this->assertStringContainsString('link.placed(id);', $this->between($hub, 'const commitMove = (', "\n    };"));
        $dialogue = $this->between($hub, 'subjects={movesubjects}', "\n                    />");
        $this->assertMatchesRegularExpression(
            "/onClose=\\{\\(\\) => \\{\\s*closeMoveDialog\\('unanswered'\\);\\s*link\\.closed\\(\\);/",
            $dialogue
        );
        $this->assertStringContainsString("closeMoveDialog('picked');", $dialogue);
        $commit = $this->between($hub, 'const commitMove = (', "\n    };");
        $this->assertStringContainsString("closeMoveDialog('answered');", $commit);
        $close = $this->between($hub, 'const closeMoveDialog = (', "\n    };");
        $this->assertStringContainsString('moves.closeQuestion(end);', $close);
        $this->assertStringContainsString('key={dialogueKey(question)}', $this->between($hub, '{movednode ? (', 'labels='));
        $missing = $this->between($hub, 'useClosedOver(movedid !== null && !moveto, () => {', "\n    });");
        $this->assert_in_order($missing, ["closeMoveDialog('unanswered');", 'link.closed();']);
        $names = $this->between($hub, "        names: (id) => ", ",\n");
        $this->assertSame("link.kindNow() === 'parent' || selectedRef.current !== id", $names);
        $this->assertStringContainsString('link.goesOnFrom(movednode.id)', $dialogue);
        $this->assertStringContainsString(
            'link.goesOnFrom(id)',
            $this->between($hub, 'focus: (id) => giveFocusBack(', 'focusPlace:')
        );
        $this->assertStringContainsString('link.pick(', $dialogue);
        $land = $this->between($hub, 'const land = async(', "\n    };");
        $this->assert_in_order($land, [
            'await landing(() => treeRef.current, placed,', 'link.holds().includes(other)', 'moves.holds(other)',
            'link.lost(lost);', 'if (link.wentOn(id)) {', 'commit(() => next);', 'return;', 'centreOn.current',
            'commit(() => next);', 'choose(id);',
        ]);
        $this->assertStringContainsString('hidden: reparents', $this->between($hub, 'const lines = useMapLines(', ";\n"));
    }

    /**
     * A question and whatever else has the person's attention are never open together, nor with a move: what was opened while
     * a move was read closes as its question is asked, a step whose turn comes under one is let go of, and no Undo starts
     * while a dialogue is on its way.
     *
     * What the moves do of it is Jest's (usemoves.test.tsx).
     *
     * Changes that must make it fail: leave the palette, a menu or the usage window open under the question; send a step
     * without asking; let an Undo start under a dialogue that was asked for; drop either without a word; open a deletion's window,
     * a rule's or the links', under a question on its way, or the commands over a window; go to a competency whose rule was saved,
     * or that was linked; end the offer to undo a move as the links are read again; read no insights again for a rule that somebody
     * changed.
     *
     * @return void
     */
    public function test_nothing_moves_under_a_question_or_a_dialogue(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $host = $this->between($hub, 'movesHost.current = {', "\n    };");
        $this->assertMatchesRegularExpression('/^\s*taken,\s*$/m', $host);
        $this->assertStringContainsString('clear: closeLayers,', $host);
        $layers = $this->between($hub, 'const closeLayers = (', "\n    };");
        foreach (['Palette(false)', 'Menu(null)', 'UsageWindow(null)', 'Barlayer(null)', 'Keylist(null)'] as $layer) {
            $this->assertStringContainsString("set{$layer};", $layers);
        }
        $this->assertStringContainsString('linesRef.current?.close();', $layers);
        $this->assertStringContainsString("sheet.lower('asked');", $layers);
        $open = $this->between($host, 'layerOpen: () => ', ",\n");
        foreach (['overlaid()', 'menu !== null', 'drag.active()'] as $layer) {
            $this->assertStringContainsString($layer, $open);
        }
        // The window of a deletion opens over no question on its way.
        $this->assertMatchesRegularExpression(
            '/if \(!asking\.current\) \{\s*deletion\.ask\(subject\);\s*\}/',
            $this->between($hub, 'const askDeletion = (', "\n    };")
        );
        $this->assertSame(1, substr_count($hub, 'deletion.ask('));
        // Nor does the one of a rule.
        $this->assertMatchesRegularExpression(
            '/if \(!asking\.current\) \{\s*rules\.ask\(node\);\s*\}/',
            $this->between($hub, 'const editRule = (', "\n    };")
        );
        $this->assertSame(1, substr_count($hub, 'rules.ask('));
        // What is read once a rule was written takes nobody to it: they may have gone elsewhere meanwhile.
        $rule = $this->between($hub, 'const putRead = (', "\n    };") . $this->between($hub, 'ruleHost.current = {', "\n    };");
        foreach (['reveal(', 'relocate(', 'refreshNode(', 'choose('] as $takes) {
            $this->assertStringNotContainsString($takes, $rule);
        }
        $this->assertStringContainsString('putRead(fresh);', $rule);
        // Nor does a rule found to be another as nothing was written stay unsaid: the panel, the card and the lens have it from the
        // insights. When it is found is Jest's (RuleWindow.test.tsx).
        $this->assertMatchesRegularExpression(
            '/put: \(fresh\) => \{\s*putRead\(fresh\);\s*rereadAfter\(\'rule\'\);\s*\},/',
            $rule
        );
        // The window of the links is the same: it opens over nothing, and what was linked is read again once, which takes nobody
        // anywhere and ends no offer to undo a move that was made since.
        $this->assertMatchesRegularExpression(
            '/if \(!asking\.current\) \{\s*links\.ask\(node, framework\.visible\);\s*\}/',
            $this->between($hub, 'const openLinks = (', "\n    };")
        );
        $this->assertSame(1, substr_count($hub, 'links.ask('));
        $linked = $this->between($hub, 'linksHost.current = {', "\n    };");
        foreach (['reveal(', 'relocate(', 'refreshNode(', 'choose(', 'settled(', 'wrote('] as $takes) {
            $this->assertStringNotContainsString($takes, $linked);
        }
        $this->assert_in_order($linked, ['putRead(fresh);', "rereadAfter('links');"]);
        // Under any window the commands, the list of the keys and the walk of the findings are no keys of the workspace's.
        $this->assert_in_order($this->between($hub, 'const onRootKeyDown = (', "\n    };"), [
            'windows.some((layer) => layer !== null)',
            'return;',
            'asksForKeys(event, event.target as Element)',
            'stepToFinding(',
            'setPalette(true);',
        ]);
        $this->assertMatchesRegularExpression(
            '/^async\(\{live, free\}\) => \{\s*if \(!free\(\)\) \{\s*return;\s*\}/',
            $this->between($hub, 'const stepMove = (id: number, up: boolean): void => {' . "\n        moves.run(", "\n    };")
        );
        $moves = $this->workspace_source('usemoves.ts');
        $this->assertMatchesRegularExpression('/if \(next\) \{\s*at\(\)\.clear\(\);\s*\}\s*asked = next;/', $moves);
        $this->assertStringContainsString('free: () => asked === null && !held(),', $moves);
        $this->assertStringContainsString('if (offer === null || !undoable() || held()) {', $moves);
        // A dialogue on its way shows nothing: that it holds a step or an Undo back is told.
        $this->assertMatchesRegularExpression(
            '/^\s*if \(!at\(\)\.taken\(\)\) \{\s*return false;\s*\}.*at\(\)\.say\(words\);\s*return true;$/s',
            $this->between($moves, 'const held = (): boolean => {', "\n        };")
        );
    }

    /**
     * A competency read again with another number of children than its branch has them read again, since a rule of all children is
     * judged by how many there are. Whether they differ is asked before the competency is put, which takes the new number; and one
     * of them that was selected and is gone is described no more.
     *
     * How the number is told and taken is Jest's (tree.test.ts), and so are the dock's readings (usebulkruns.test.tsx); that the
     * workspace asks for it, wherever it puts what was read of one competency, is read here, since drawing it whole is beyond Jest.
     *
     * Changes that must make it fail: put the competency and leave its branch as it was; ask once it is put; put one that was read
     * again as any other, from a dialogue's end, the panel's numbers or the rule's window.
     *
     * @return void
     */
    public function test_a_branch_with_another_number_of_children_is_read_again(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $this->assert_in_order($this->between($hub, 'const putAgain = useCallback(', "\n    }, ["), [
            "choose(null, 'followed')",
            'recount.put(fresh, {',
            'read: readBranch',
        ]);
        // One that keeps an older number is put for nobody: what is left is its parent's own row, whose branch was just read.
        $this->assertStringNotContainsString('replaceNode(', $hub);
        $this->assertSame(1, substr_count($hub, 'putFresh(current, '));
        $this->assertStringContainsString(
            'recount.after(readInsights(framework.id))',
            $this->between($hub, 'const loadInsights = useCallback(', "\n    }, [")
        );
        foreach (['refreshNode' => "\n    }, [", 'refreshNumbers' => "\n    }, [", 'putRead' => "\n    };"] as $puts => $end) {
            $this->assertStringContainsString('putAgain(', $this->between($hub, "const {$puts} = ", $end), $puts);
        }
    }

    /**
     * Simulating a rule writes nothing, and is in no address and no preference: nothing it is made of reaches the server or the
     * page's store. Each of its modules is found in the tree, so one that is added is held too.
     *
     * Changes that must make it fail: have any of them import repository.ts or moves.ts, or load a script of the page; keep the
     * marks in the browser's storage.
     *
     * @return void
     */
    public function test_a_simulation_reaches_nothing_that_writes(): void {
        $folder = __DIR__ . '/../../js/esm/src/hubv2/';
        $modules = array_filter(
            array_map('basename', glob($folder . '*.ts*')),
            static fn(string $name): bool => preg_match('/^(sim|Sim|usesimul)/', $name) === 1
        );
        $this->assertGreaterThanOrEqual(6, count($modules), 'The modules of a simulation were not found.');
        foreach ($modules as $name) {
            $source = $this->workspace_source($name);
            $this->assertDoesNotMatchRegularExpression(
                '~from \'\./(repository|amd|moves|usemoves|deeplink|carry|lenskeep|pending)\'~',
                $source,
                $name
            );
            $this->assertDoesNotMatchRegularExpression(
                '/\b(fetch|localStorage|sessionStorage|history|location)\b[.(]/',
                $source,
                $name
            );
        }
        $hub = $this->workspace_source('Hub.tsx');
        $this->assertDoesNotMatchRegularExpression('/(saveDisplay|rememberLens)\([^;]*simulat/', $hub);
    }

    /**
     * What the workspace does for a simulation, and what stands aside while it is on: whoever sees the structure is offered it, by
     * the registry, from each of its doors; it turns its lens on, reads the rules again once and opens the branch of who is
     * current; another lens ends it; a competency that is gone takes its mark along before it leaves the tree, and one that left
     * it is asked about; nothing takes a move, a relation or a structure's state back, by the key, the message or a line; the
     * window of a rule says that it is none, and what it reads is judged; and nothing is drawn from a card. What each comes to is
     * Jest's (simulating.test.tsx, useawaymarks.test.tsx, commands.test.ts, usemoves.test.tsx, RuleWindow.test.tsx), wired as this
     * holds it.
     *
     * Changes that must make it fail, in js/esm/src/hubv2/Hub.tsx: take any of these out.
     *
     * @return void
     */
    public function test_a_simulation_is_wired_into_the_workspace(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $begun = $this->between($hub, 'begun: () => {', "\n            },");
        $this->assert_in_order($begun, ["changeLens('rules')", 'loadInsights()', 'openBranch(id']);
        $this->assertSame(1, substr_count($begun, 'loadInsights()'));
        $this->assertStringContainsString(
            'link.unpressed()',
            $begun,
            'Who began to press is led to a branch that was read late.'
        );
        $this->assertMatchesRegularExpression(
            "/if \(next !== 'rules' && link\.marking\(\)\) \{[^}]*link\.end\(true\);/",
            $this->between($hub, 'const changeLens = (', "\n    };")
        );
        $gone = $this->between($hub, 'const branchGone = useCallback(', "\n    }, [");
        $this->assertStringContainsString('forgetMarks(ids, treeRef.current);', $gone);
        $this->assertStringContainsString('undoHeld: link.marking,', $this->between($hub, 'movesHost.current = {', "\n    };"));
        $context = $this->between($hub, 'const contextFor = (', "\n    };");
        $this->assertStringContainsString('simulating: link.marking(),', $context);
        $this->assertStringContainsString('undo: offersUndo(toast, simulating)', $hub);
        $this->assertStringContainsString(
            '|| !link.marking()',
            $this->between($hub, 'notify: (id, words, undo, way) =>', "\n            }),"),
            'A structure that was hidden is shown again by its message.'
        );
        $this->assertMatchesRegularExpression('/useAwayMarks\(link\.simulating,[^;]*gone: branchGone,/', $hub);
        $seen = $this->between($hub, 'seen: (fresh) => {', "\n        },");
        $this->assert_in_order($seen, ['link.marking()', 'putRead(fresh);']);
        $this->assertStringContainsString('simulating={simulating}', $this->between($hub, '<RuleWindow', '/>'));
        $drawn = $this->between($hub, 'const lines = useMapLines({', "\n    }, maplinesHost);");
        $this->assertStringContainsString('!simulating', $drawn);
        $this->assertStringContainsString('line: ofPairs(connector.line),', $hub);
        $lent = $this->between($hub, 'linkHost.current = {', "\n    };");
        $this->assertStringContainsString('completed: simulation.completed,', $lent);
        // Its doors: the lens's menu, on a wide page and on a narrow one, the legend of that lens and the panel.
        foreach (
            [
                'onSimulate={toggleSimulation}', "id === 'simulate'", "onSimulate: waySimulated(lens === 'rules')",
                'onSimulate={waySimulated()}',
            ] as $door
        ) {
            $this->assertStringContainsString($door, $hub);
        }
        $this->assertStringContainsString(
            'const pairing = link.mode !== null;',
            $hub,
            'What only a press that links two has is asked of that.'
        );
        foreach (['drawsAll\([^;]*\bpairing\b', 'const relateTool = [^;]*\bon: pairing\b'] as $asks) {
            $this->assertMatchesRegularExpression("/{$asks}/", $hub);
        }
    }

    /**
     * While a rule is simulated the cards, the rows, the lines and the legend show what follows from the marks and not what the
     * lens says, by one simulation; the rule's window is offered by the registry, for the competency asked about; and whatever a
     * press means then, the map gives its cards back as what says so comes to lie over it, each card says what Enter does, and one
     * that has the focus because the mode gave it is not drawn as refused. What each shows is Jest's (simmarks.test.ts,
     * SimList.test.tsx, useuncovered.test.tsx, boardnote.test.ts, usegivenfocus.test.tsx), wired as this holds it.
     *
     * Changes that must make it fail, in js/esm/src/hubv2/Hub.tsx: draw the lens's marks, its lines or its legend meanwhile; offer
     * the rule by the right to the structure; leave the modes that link two with their cards covered.
     *
     * @return void
     */
    public function test_a_simulation_is_shown_by_what_follows_from_it(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $this->assertMatchesRegularExpression('/if \(sim\) \{\s*return simMarks\(/', $hub);
        $this->assertMatchesRegularExpression('/\bsim \? \{[^}]*entries: simEntries\(labels, sim,/', $hub);
        $decor = $this->between($hub, 'const decor = useMemo(', "\n    }), [");
        $this->assertStringContainsString('flowsUp(sim, child)', $decor);
        $this->assertMatchesRegularExpression('/counts: [^?]*!sim\b/', $decor);
        $this->assertStringContainsString('simulated={sim &&', $hub);
        $list = $this->between($hub, 'const simulatedList = (', "\n    });");
        $this->assertStringContainsString("mayset: (id) => actionState('rule', contextFor(id)) === 'enabled',", $list);
        $this->assertStringContainsString("onRule: (id) => runAction('rule', id),", $list);
        $this->assertStringContainsString('useUncovered(means, standsAt(', $hub);
        $this->assertStringContainsString('framing.go(clearAim(', $hub);
        $this->assertStringContainsString('walkWords(labels, mapway, means)', $hub);
        $start = $this->between($hub, 'start: (first) => {', "\n        },");
        $this->assert_in_order($start, ['focusStop();', 'handed.give(', 'return;']);
        $this->assertStringContainsString('useGivenFocus([!linking, link.refused !== null].includes(true))', $hub);
    }

    /**
     * What takes the focus to the page and is no dialogue leaves nothing open over it: the inline editor, and the item with which
     * the mode begins in which a press links two. Either can come long after it was asked for, once a move was written or a branch
     * was read, and the person may have opened the commands or the list of the keys meanwhile.
     *
     * Changes that must make it fail: open the editor without closing what lies over the page, from any of the places that open
     * it; begin the mode under the list of the keys.
     *
     * @return void
     */
    public function test_nothing_stays_open_over_the_inline_editor(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $this->assert_in_order($this->between($hub, 'const openEditor = (', "\n    };"), ['closeLayers();', 'setEditor(next);']);
        // Every other place gives it up, or asks for it there.
        preg_match_all('/setEditor\((\w*)/', $hub, $found);
        sort($found[1]);
        $this->assertSame(['next', 'null', 'null'], $found[1]);
        $this->assertGreaterThanOrEqual(3, substr_count($hub, 'openEditor({'));
        $this->assertStringContainsString('closeLayers();', $this->between($hub, 'linkHost.current = {', "\n    };"));
        $mode = $this->between($this->workspace_source('uselinkmode.ts'), 'begin: (', "\n            }),");
        $this->assert_in_order($mode, ['at().clear();', 'at().start(']);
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
     * How the dock's runs end and what is said of them is Jest's (bulk.test.ts, usebulkruns.test.tsx), and so is a rule's save
     * (RuleWindow.test.tsx).
     *
     * Changes that must make it fail: take a lost deletion for a refusal, of one competency or of several; show core's words for a
     * lost rename; read nothing again after one; give words to an editor that was closed.
     *
     * @return void
     */
    public function test_a_write_nobody_answered_is_told_so(): void {
        $this->assertMatchesRegularExpression(
            '/if \(isRefusal\(error\)\) \{\s*run\.refused\.push\(id\);\s*continue;\s*\}\s*return \{\.\.\.run, lost: id, /',
            $this->workspace_source('bulk.ts')
        );
        $hub = $this->workspace_source('Hub.tsx');
        // That a lost deletion comes here, and a refused one does not, is Jest's (DeletionQuestion.test.tsx).
        $this->assertMatchesRegularExpression(
            '/unknown: async\(\) => \{\s*const words = await afterSilence\(.*?rereadDeleted\(\[node\.parentid\]\)\);.*?'
                . 'moves\.tell\(\{text: words, said: words, failed: true\}\);/s',
            $this->between($hub, 'const remove = (', "\n    });")
        );
        $this->assertStringContainsString(
            "track('refresh', read()).then(() => words, () => [words, labels.hubv2_unread].join(' '));",
            $hub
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
     * later move, edit and deletion. One of the AMD modules' questions would hold every later one: the dialogue itself has the
     * same limit, and the person's answer has none.
     *
     * Changes that must make it fail: ask core/ajax anywhere without the limit; ask for a dialogue without it.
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
        $this->assertSame(array_fill(0, 4, 'repository.ts'), $calls);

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
     * "See where it is used" of a branch and of a structure turns the lens on and opens what holds the uses, since a mark is never
     * that of what is below. What is opened, and what the lens counts, is Jest's (whereused.test.ts); so is what stands where
     * several were deleted (roving.test.tsx), which both panes are told of.
     *
     * Change that must make it fail: turn the lens on alone, for either.
     *
     * @return void
     */
    public function test_what_is_used_is_marked_where_it_is_opened(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $this->assertStringContainsString('markUses(id, use.measure);', $this->between($hub, 'const showUse = (', "\n    };"));
        $this->assertStringContainsString(
            '() => markUses(ROOT, counted)',
            $this->between($hub, 'seeUse: () => {', "\n            },")
        );
        $this->assert_in_order($this->between($hub, 'const markUses = (', "\n    };"), [
            'changeMeasure(measure);', 'openUses(within, measure', 'choices.current === asked', 'bringToSight(first);',
        ]);
        // The first of them stays in sight, though the row with the focus is far above it.
        $this->assertStringContainsString(
            '[centreQuietly.current, centreStill.current] = [true, true];',
            $this->between($hub, 'const bringToSight = (', "\n    };")
        );
        $this->assertStringContainsString(
            'listRef.current?.contains(row) && !(centreQuietly.current && centreStill.current)) {',
            $this->between($hub, 'const walk = centreFor.current;', '}, [graph, landed]);')
        );
        $this->assertStringContainsString(
            '[outlineStop, mapStop].forEach((stop) => stop.standAt(beside));',
            $this->between($hub, 'runsHost.current = {', "\n    };")
        );
    }

    /**
     * One thing at a time takes the map somewhere, and one place knows: what goes there by itself ends the way of what went before,
     * half-way there, and where the map then stands depends on how fast the page is. So every way goes through useframing.ts, whose
     * behaviour is Jest's (useframing.test.tsx); but for the edge of the map that a line is drawn to, which is under the hand. Who
     * lands while a press links two comes into sight by the least, as the next one to press is beside it, and whoever is centred on
     * has the map from a branch opened there before.
     *
     * Changes that must make it fail: move the map through React Flow from anywhere else; take a landing in the mode to the middle;
     * leave an opened branch its claim on the map as somebody else is centred on.
     *
     * @return void
     */
    public function test_one_thing_at_a_time_takes_the_map_somewhere(): void {
        $moves = '/\.(?:setCenter|setViewport|fitView|fitBounds|zoomIn|zoomOut|zoomTo)\(/';
        $files = glob(__DIR__ . '/../../js/esm/src/hubv2/*.ts*');
        $this->assertGreaterThan(100, count($files));
        $found = [];
        foreach ($files as $file) {
            $name = basename($file);
            $code = $this->workspace_source($name);
            // The clock of the glide is the framing's own hand: it moves the view in the frame that moves the cards.
            if (!in_array($name, ['useframing.ts', 'useglide.ts'], true) && preg_match_all($moves, $code, $calls)) {
                $found[$name] = $calls[0];
            }
        }
        $this->assertSame(['Hub.tsx' => ['.setViewport(']], $found);
        $hub = $this->workspace_source('Hub.tsx');
        $this->assertStringContainsString(
            'flow.setViewport(view)',
            $this->between($hub, 'const connector = useConnector(', "\n    });")
        );
        $land = $this->between($hub, 'const land = async(', "\n    };");
        $this->assertStringContainsString('centreLeast.current = link.on();', $land);
        $centres = $this->between($hub, 'const walk = centreFor.current;', '}, [graph, landed]);');
        $this->assertStringContainsString("panTo(key, centreLeast.current ? 'least' : 'middle');", $centres);
        $this->assertStringContainsString('settleReveal();', $centres);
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
            'const stepMove = (' => 'sendMoves(',
            'const saveCreate = async(' => 'createCompetency(',
            'const saveRename = async(' => 'renameCompetency(',
        ];
        foreach ($writes as $start => $write) {
            $this->assert_in_order($this->between($hub, $start, "\n    };"), ['wrote(', $write]);
        }
        $dock = ['const dress = (' => 'setAppearance(', 'const move = (' => 'fly(', 'const carryOut = (' => 'deleteCompetency('];
        foreach ($dock as $start => $write) {
            $this->assert_in_order($this->between($runs, $start, "\n    };"), ['moves.wrote(', $write]);
        }
        // A deletion hands both over, and that this one comes first is Jest's (DeletionQuestion.test.tsx).
        $this->assertMatchesRegularExpression(
            '/remove: \(\) => deleteCompetency\(node\.id\),\s*wrote,/',
            $this->between($hub, 'const remove = (', "\n    });")
        );
        $writes['const remove = ('] = 'deleteCompetency(';
        $this->assertStringContainsString('wrote();', $this->between($hub, 'const settled = useCallback(', '}, ['));
        $this->assertMatchesRegularExpression('/saved: \(answer\) => \{\s*wrote\(/', $hub);
        // The one place a rule is written, whose offer ends before the write (RuleWindow.test.tsx counts them too).
        $rule = $this->workspace_source('userule.ts');
        $this->assert_in_order($this->between($rule, 'const write = async(', "\n    };"), ['moves.wrote(', 'updateRule(']);
        $this->assertSame([0, 1], [substr_count($hub, 'updateRule('), substr_count($rule, 'updateRule(')]);
        // The one place a relation is made or undone, in the lane, whose offer ends before the write (userelations.test.tsx).
        $this->assert_in_order(
            $this->between($this->workspace_source('userelations.ts'), 'const carry = async(', "\n    };"),
            ['moves.run(', 'moves.wrote(', 'await work()', 'moves.related(']
        );
        // The control: nothing the workspace writes with is missing above.
        foreach (['deleteCompetency', 'setAppearance', 'createCompetency', 'renameCompetency'] as $write) {
            $this->assertSame(count(array_keys($writes, "{$write}(")), substr_count($hub, "{$write}("), $write);
            $this->assertSame(count(array_keys($dock, "{$write}(")), substr_count($runs, "{$write}("), $write);
        }
    }

    /**
     * Core draws the text of a message of the page as markup, and a name reaches the workspace as plain text: whatever is not one
     * of the plugin's own strings is escaped where it is handed over.
     *
     * The two files listed hand over what was built before, each name in it escaped.
     *
     * Changes that must make it fail: hand a sentence that holds a name to toast.add() without escapeHtml().
     *
     * @return void
     */
    public function test_a_message_of_the_page_is_given_no_name_as_markup(): void {
        $bare = [];
        $all = 0;
        foreach (glob(dirname(__DIR__, 2) . '/js/esm/src/hubv2/*.ts*') as $file) {
            preg_match_all(
                '/(?:\btoast|central\/toast\'\)\))\.add\(\s*([\w.]+)/',
                $this->workspace_source(basename($file)),
                $calls
            );
            foreach ($calls[1] as $first) {
                $all++;
                if ($first !== 'escapeHtml' && !str_starts_with($first, 'labels.')) {
                    $bare[] = basename($file) . ' ' . $first;
                }
            }
        }
        $this->assertGreaterThan(8, $all);
        $this->assertSame(['Hub.tsx words', 'usestructures.tsx words'], $bare);
    }

    /**
     * Core's two services that write a relation are named by the workspace's repository and by no other script: whoever relates two
     * competencies another way would say nothing of what became of it. Every way in the workspace, a press, a line drawn between
     * two cards, a hit of the search, a line's toolbar and the list of what was made, ends in the one hook that asks the
     * repository.
     *
     * Changes that must make it fail: call either from another module; import writeRelation() anywhere but in userelations.ts.
     *
     * @return void
     */
    public function test_a_relation_is_written_in_one_place(): void {
        $root = dirname(__DIR__, 2);
        $callers = ['core' => [], 'repository' => [], 'mode' => []];
        foreach (["{$root}/amd/src", "{$root}/js/esm/src"] as $directory) {
            foreach (new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($directory)) as $file) {
                if (!in_array($file->getExtension(), ['js', 'ts', 'tsx'], true)) {
                    continue;
                }
                $source = (string) file_get_contents($file->getPathname());
                if (preg_match('/core_competency_(add|remove)_related_competency/', $source)) {
                    $callers['core'][] = $file->getFilename();
                }
                if (preg_match('/\bwriteRelation\b/', $source) && $file->getFilename() !== 'repository.ts') {
                    $callers['repository'][] = $file->getFilename();
                }
                if (preg_match('/\brelations\.write\(/', $source)) {
                    $callers['mode'][] = $file->getFilename();
                }
            }
        }
        sort($callers['mode']);
        $this->assertSame([
            'core' => ['repository.ts'], 'repository' => ['userelations.ts'], 'mode' => ['Hub.tsx', 'usemaplines.tsx'],
        ], $callers);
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
        $reads = $this->between($hub, 'const loadInsights = useCallback(', "\n    }, [");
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
            '/const windows = \[moveDialog, question, bulk, keylist, usageWindow, deletion\.layer, addquestion\.layer, '
                . 'rules\.layer, links\.layer,\s*sheet\.layer\];\s*'
                . 'const layers = \[editor, \.\.\.windows, barlayer\];\s*'
                . 'layersRef\.current = \[\.\.\.layers, dragged\]\.some\(\(layer\) => layer !== null\);/',
            $hub
        );
        $listens = $this->between($hub, 'useRedraw({', ";\n    const places");
        $this->assertStringContainsString(
            'busy: () => formRef.current !== null || layersRef.current || busy() || runs.busy()'
                . " || deletion.busy() || rules.busy()\n            || links.busy() || writes.busy() || link.on(),",
            $listens
        );
        $this->assertMatchesRegularExpression(
            '/\}, \[form, \.\.\.layers, dragged, moves\.working, runs\.working, deletion\.working, '
                . 'rules\.working, links\.working, writes\.working,\s+linking\]/',
            $listens
        );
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
     * Changes that must make it fail: open the commands without closing the structure's menu, the view options, the lens's or the
     * dock's; let F8 through; keep the dock's menu to the dock.
     *
     * @return void
     */
    public function test_the_commands_close_a_menu_of_the_bar(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $this->assertStringContainsString(
            '{menu: menubutton, view: viewbutton, dock: dockmore}',
            $this->between($hub, 'const barMenuButton = (', "\n    };")
        );
        $this->assertStringContainsString('lensButton.current', $this->between($hub, 'const barMenuButton = (', "\n    };"));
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
     * A new structure or context is written down with the tab's answer and never before: a reload that fails leaves the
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
     * The page's context line is drawn covered for the workspace, which has a bar of its own, and stands under the tabs, which so
     * never move. When it comes back is in js/esm/tests/hubv2/pagetabs.test.ts.
     *
     * Changes that must make it fail: leave the line over the strip; draw it over the workspace.
     *
     * @return void
     */
    public function test_the_page_line_is_covered_while_the_workspace_has_a_bar(): void {
        $this->assertStringContainsString('strip.after(bar);', $this->body($this->source('context'), 'init'));
        // The part of the workspace that its page waits for.
        $this->assertStringContainsString("'[data-region=\"hub-bar\"]'", $this->source('context'));
        $this->assertStringContainsString('data-region="hub-bar"', $this->workspace_source('Bar.tsx'));

        $page = (string) file_get_contents(dirname(__DIR__, 2) . '/central.php');
        $this->assertStringContainsString("\$contextbar->cover(\$activetab === 'structure');", $page);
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
        $this->assertSame(['useview.ts: isLayout'], $calls);
        $this->assertGreaterThan(50, $kept);

        $carry = $this->code((string) file_get_contents($root . '/hubv2/carry.ts'));
        $this->assertStringContainsString('useState(() => ({current: take(frameworkid)}))', $carry);
        $hub = $this->code((string) file_get_contents($root . '/hubv2/Hub.tsx'));
        $this->assertStringContainsString('const carried = useCarried(framework.id);', $hub);
    }

    /**
     * Adding under a parent that is gone says so, opens nothing, and reads the tree again: the form would offer the top level
     * in its place. Under one whose structure cannot be read nothing is opened either, and nothing leaves the tree.
     *
     * What tells the two apart, and the question about a rule, is Jest's (addunder.test.ts).
     *
     * Changes that must make it fail: go on when the parent is gone, as when it has no rule; leave the tree as it was, or take
     * out of it what may only no longer be read; name a competency there without escaping it.
     *
     * @return void
     */
    public function test_nothing_is_added_under_a_parent_that_is_gone(): void {
        $hub = $this->workspace_source('Hub.tsx');
        $may = $this->between($hub, 'const mayAddUnder = async(', "\n    };");
        $this->assert_in_order($may, [
            'if (parent === ROOT) {',
            'return true;',
            'addUnder(await track(\'rule\', readPlaces(askUnder(parent))))',
            "case 'go':",
            'return true;',
            "case 'ask':",
            'return addquestion.ask({',
            "now.kind === 'gone' ? labels.competency_add_parent_gone",
            // The page's message is drawn as markup, and this one has a name in it.
            'escapeHtml(fill(labels.hubv2_add_unread, nameNow(parent)))',
            'return false;',
        ]);
        $this->assertSame(2, substr_count($may, 'return true;'));
        $this->assertMatchesRegularExpression("/if \(now\.kind === 'gone'\) \{\s*dropGone\(parent\);\s*\}/", $may);
        $this->assertSame(1, substr_count($may, 'dropGone('));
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
     * The workspace asks the same question before both of its ways of creating a competency.
     *
     * @return void
     */
    public function test_the_workspace_asks_before_a_rule_is_reset(): void {
        $source = $this->code((string) file_get_contents(__DIR__ . '/../../js/esm/src/hubv2/Hub.tsx'));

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
