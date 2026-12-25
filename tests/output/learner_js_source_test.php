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

namespace local_dimensions\output;

/**
 * Pins behaviour of the learner pages' JavaScript that no PHP test can run.
 *
 * The plugin has no JavaScript test runner, so these read amd/src the way bootstrap_compat_test
 * reads class names: each assertion names the shape a fix gave the code and fails when the shape
 * it replaced comes back.
 *
 * The class-level covers tag stays in docblock form on purpose: moodle-cs on the 4.05 leg cannot
 * see PHP attributes, and the plugin still supports 4.5.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @coversNothing
 */
final class learner_js_source_test extends \basic_testcase {
    /**
     * Read one of the learner pages' AMD sources.
     *
     * @param string $module The module name under amd/src.
     * @return string The source.
     */
    private function js_source(string $module): string {
        global $CFG;
        $path = $CFG->dirroot . '/local/dimensions/amd/src/' . $module . '.js';
        $this->assertFileExists($path);

        return (string) file_get_contents($path);
    }

    /**
     * The code without its comments, so an assertion reads what runs rather than what is said about it.
     *
     * The same reduction as hub_javascript_guards_test::code().
     *
     * @param string $js JavaScript source.
     * @return string
     */
    private function code(string $js): string {
        $js = (string) preg_replace('#/\*.*?\*/#s', '', $js);
        return (string) preg_replace('#(^|[^:])//[^\n]*#m', '$1', $js);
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

    /**
     * The body of a named function declaration, up to its closing brace at the same indent.
     *
     * @param string $source The module source.
     * @param string $name The function name.
     * @return string The function's body.
     */
    private function function_body(string $source, string $name): string {
        $pattern = '/^( *)function ' . preg_quote($name, '/') . '\([^)]*\) \{\n(.*?)\n\1\}$/ms';
        $this->assertSame(1, preg_match($pattern, $source, $match), "function {$name} not found");

        return $match[2];
    }

    /**
     * The body of an arrow function assigned to a top-level const.
     *
     * @param string $source The module source.
     * @param string $name The const name.
     * @return string The function's body.
     */
    private function arrow_body(string $source, string $name): string {
        $pattern = '/^(?:export )?const ' . preg_quote($name, '/') . ' = \([^)]*\) => \{\n(.*?)\n\};$/ms';
        $this->assertSame(1, preg_match($pattern, $source, $match), "const {$name} not found");

        return $match[1];
    }

    /**
     * The decisive rule completion is the newest one, which core lists first.
     *
     * api::list_evidence() orders by timecreated DESC, so keeping the last match of a forward walk
     * lifted the oldest completion into the result strip.
     *
     * @return void
     */
    public function test_the_decisive_rule_completion_is_the_newest(): void {
        $body = $this->function_body($this->js_source('accordion'), 'renderEvidenceList');

        $this->assertStringContainsString('const decisiveIndex = evidence.findIndex(isRuleCompletion);', $body);
        $this->assertStringNotContainsString('decisiveIndex = index', $body);
    }

    /**
     * The evidence icon never guesses "file" from the name the learner typed.
     *
     * desca is the learner's own name for a piece of prior-learning evidence, so any substring
     * test on it labels evidence by what someone chose to call it.
     *
     * @return void
     */
    public function test_evidence_type_ignores_the_learner_typed_name(): void {
        $source = $this->js_source('accordion');
        $this->assertDoesNotMatchRegularExpression('/\.desca\b/', $source);

        $body = $this->function_body($source, 'getEvidenceTypeInfo');
        $this->assertMatchesRegularExpression(
            "/descidentifier === 'evidence_evidenceofpriorlearninglinked'\) \{\s*return \{\s*icon: 'fa-trophy',"
                . "\s*label: strMap\.evidenceTypePrior,/",
            $body
        );
    }

    /**
     * The paperclip marks a prior-learning record with files only when the server said so, and is named.
     *
     * The server sets hasfiles on a prior-learning row only, and only for a viewer allowed to open the
     * owner's records; prior_learning_files_test holds that side. The client must draw the marker on
     * a strict true alone, so a row without the key (every other type, every other viewer) never shows
     * it. The icon is decoration: the name is the loaded evidence_hasfiles string, hidden text in the
     * marker and part of the row's aria-label, since a role="button" is named by that label alone.
     * The type itself stays prior learning, with its trophy.
     *
     * @return void
     */
    public function test_the_files_marker_follows_the_server_flag(): void {
        $source = $this->code($this->js_source('accordion'));

        $row = $this->function_body($source, 'renderEvidenceRow');
        $this->assertStringContainsString('const hasFiles = ev.hasfiles === true;', $row);
        $this->assertSame(1, preg_match_all('/\bhasfiles\b/', $row), 'the row reads the flag once');
        $this->assertMatchesRegularExpression(
            '/if \(hasFiles\) \{\s*'
                . preg_quote("html += '<span class=\"local-dimensions-ev-row-files\">';", '/') . '\s*'
                . preg_quote("html += '<i class=\"fa fa-paperclip\" aria-hidden=\"true\"></i>';", '/') . '\s*'
                . preg_quote(
                    "html += '<span class=\"visually-hidden\">' + escapeHtml(strMap.evidenceHasFiles) + '</span>';",
                    '/'
                ) . '\s*'
                . preg_quote("html += '</span>';", '/') . '\s*\}/',
            $row
        );
        $this->assertStringContainsString(
            "(hasFiles ? ', ' + escapeHtml(strMap.evidenceHasFiles) : '') + '\"'",
            $row
        );
        // The marker is drawn in that one place: never unconditionally, never by the type.
        $this->assertSame(1, substr_count($source, 'fa-paperclip'));
        $this->assertSame(1, substr_count($source, 'local-dimensions-ev-row-files'));

        $modal = $this->function_body($source, 'buildEvidenceModalContext');
        $this->assertStringContainsString('hasfiles: ev.hasfiles === true,', $modal);
        $this->assertStringContainsString('strhasfiles: strMap.evidenceHasFiles,', $modal);

        $this->assertSame('evidence_hasfiles', $this->string_slots($source)['evidenceHasFiles']);

        $type = $this->function_body($source, 'getEvidenceTypeInfo');
        $this->assertStringNotContainsString('hasfiles', $type);
        $this->assertMatchesRegularExpression(
            "/descidentifier === 'evidence_evidenceofpriorlearninglinked'\) \{\s*return \{\s*icon: 'fa-trophy',"
                . "\s*label: strMap\.evidenceTypePrior,\s*colorClass: 'local-dimensions-evidence-prior'\s*\};\s*\}/",
            $type
        );
    }

    /**
     * The evidence modal draws the same marker inside its hasfiles section only, with the label beside it.
     *
     * @return void
     */
    public function test_the_evidence_modal_marks_files_only_under_the_flag(): void {
        global $CFG;

        $template = (string) file_get_contents($CFG->dirroot . '/local/dimensions/templates/evidence_detail_modal.mustache');
        $markup = (string) preg_replace('/\{\{!.*?\}\}/s', '', $template);

        $this->assertMatchesRegularExpression(
            '/\{\{#hasfiles\}\}\s*<span class="local-dimensions-ev-modal-files">\s*'
                . '<i class="fa fa-paperclip" aria-hidden="true"><\/i>\s*\{\{strhasfiles\}\}\s*<\/span>\s*\{\{\/hasfiles\}\}/',
            $markup
        );
        $this->assertSame(1, substr_count($markup, 'fa-paperclip'));
        $this->assertSame(1, substr_count($markup, '{{#hasfiles}}'));
        $this->assertSame(1, substr_count($markup, '{{strhasfiles}}'));
    }

    /**
     * The rule progress line and bar speak the loaded strings, in the unit the rule counts.
     *
     * An item-count rule sends completed children in the same earnedpoints/totalrequired fields,
     * so announcing its bar in points misreports it.
     *
     * @return void
     */
    public function test_rule_progress_uses_the_loaded_unit(): void {
        $source = $this->js_source('accordion');
        $this->assertStringNotContainsString("' pts'", $source);

        $body = $this->function_body($source, 'renderRulesSection');
        $this->assertStringContainsString("(isPoints ? ' ' + escapeHtml(strMap.rulesPts) : '')", $body);
        $this->assertStringContainsString(
            'const srProgressText = (isPoints ? strMap.rulesSrProgress : strMap.rulesSrProgressItems)',
            $body
        );

        $slots = $this->string_slots($source);
        $this->assertSame('rules_pts', $slots['rulesPts']);
        $this->assertSame('rules_sr_progress', $slots['rulesSrProgress']);
        $this->assertSame('rules_sr_progress_items', $slots['rulesSrProgressItems']);

        foreach (['en', 'pt_br'] as $lang) {
            $string = [];
            include(__DIR__ . '/../../lang/' . $lang . '/local_dimensions.php');
            $this->assertArrayHasKey('rules_sr_progress_items', $string, $lang);
            $this->assertStringContainsString('{$a->earned}', $string['rules_sr_progress_items'], $lang);
            $this->assertStringContainsString('{$a->total}', $string['rules_sr_progress_items'], $lang);
        }
    }

    /**
     * Map each strMap name of the competency summary to the string key its index loads.
     *
     * The map is positional, so a key added or removed without renumbering shifts every later
     * name onto its neighbour's text. The key count and the highest index must agree too.
     *
     * @param string $source The accordion source.
     * @return array strMap name => lang string key.
     */
    private function string_slots(string $source): array {
        $body = $this->function_body($source, 'renderCompetencySummary');
        $this->assertSame(1, preg_match('/Str\.get_strings\(\[(.*?)\]\)\.then/s', $body, $list));
        preg_match_all("/\{key: '([a-z0-9_]+)', component: '[a-z_]+'\}/", $list[1], $keys);
        $keys = $keys[1];

        preg_match_all('/^\s+([A-Za-z]+): strings\[(\d+)\],?$/m', $body, $names, PREG_SET_ORDER);
        $slots = [];
        $highest = -1;
        foreach ($names as $name) {
            $index = (int) $name[2];
            $highest = max($highest, $index);
            $this->assertArrayHasKey($index, $keys, "strings[{$index}] loads nothing");
            $slots[$name[1]] = $keys[$index];
        }
        $this->assertSame(count($keys) - 1, $highest, 'a loaded string is never read');

        return $slots;
    }

    /**
     * The competency path footnote reads no key the summary payload never carries.
     *
     * Core's competency summary exports the path as comppath; nothing produces a compparents key.
     *
     * @return void
     */
    public function test_the_path_footnote_reads_no_phantom_key(): void {
        $this->assertStringNotContainsString('compparents', $this->js_source('accordion'));
    }

    /**
     * A favourites write is trimmed to what a Moodle 4.5 preference value can hold.
     *
     * The 4.5 column holds 1333 characters and set_user_preference() refuses a longer value, so an
     * unbounded map would make every later star fail to save.
     *
     * @return void
     */
    public function test_the_favourites_map_is_capped_before_it_is_saved(): void {
        $source = $this->js_source('learner_prefs');
        $this->assertStringContainsString('const MAX_FAV_LENGTH = 1333;', $source);

        $toggle = $this->arrow_body($source, 'toggleFavourite');
        $this->assertMatchesRegularExpression(
            '/favourites = fitFavourites\(favourites, favplan\);\s*scheduleSave\(PREF_FAV, favourites\);/',
            $toggle
        );
        $this->assertSame(1, substr_count($source, 'scheduleSave(PREF_FAV'), 'an unfitted favourites write');

        $fit = $this->arrow_body($source, 'fitFavourites');
        $this->assertSame(2, substr_count($fit, 'JSON.stringify(fitted).length > MAX_FAV_LENGTH'));
        $this->assertStringContainsString('delete fitted[others.shift()];', $fit);
        $this->assertStringContainsString('fitted[planid].length > 1', $fit);
    }

    /**
     * The tracker's error and retry text is never drawn before its strings arrive.
     *
     * The cards used to start loading at once with English placeholders, so a fast failure on a
     * non-English site showed English.
     *
     * @return void
     */
    public function test_tracker_cards_load_only_after_their_strings(): void {
        $source = $this->js_source('competency_view');
        foreach (["'Could not load progress.'", "'Retry'", "'Loading…'"] as $literal) {
            $this->assertStringNotContainsString($literal, $source);
        }

        $this->assertSame(
            1,
            preg_match(
                "/Str\.get_strings\(\[\s*\{key: 'course_load_error'.*?\]\)\.then\(function\(s\) \{(.*?)\n {12}\}\)"
                    . "\.catch\(Notification\.exception\);/s",
                $source,
                $chain
            )
        );
        $this->assertStringContainsString('loadAllCourses();', $chain[1]);
        // The declaration and that one call: nothing starts the cards outside the chain.
        $this->assertSame(2, preg_match_all('/\bloadAllCourses\(\)/', $source));
        $this->assertStringContainsString(
            'local_dimensions_get_courses_completion_status',
            $this->function_body($source, 'loadAllCourses')
        );
    }

    /**
     * Both tracker card services are sent the page's plan and competency, read from the init settings.
     *
     * Without them the services describe the caller, so a teacher opening a learner's tracker would see
     * their own progress and locks over the learner's course list. view-competency.php hands both to
     * init(); tracker_cards_owner_test reads them back from a rendered page.
     *
     * @return void
     */
    public function test_tracker_card_services_are_sent_the_plan(): void {
        $source = $this->code($this->js_source('competency_view'));

        $this->assert_in_order($source, [
            'init: function(settings) {',
            'settings = settings || {};',
            'var planid = settings.planid || 0;',
            'var competencyid = settings.competencyid || 0;',
            'function progressRequest(ids) {',
            'function loadAllCourses() {',
        ]);
        // Declared once, and never reassigned.
        $this->assertSame(1, preg_match_all('/\bplanid =/', $source));
        $this->assertSame(1, preg_match_all('/\bcompetencyid =/', $source));

        $this->assertMatchesRegularExpression(
            "/methodname: 'local_dimensions_get_course_progress',\s*"
                . "args: \{courseids: ids, planid: planid, competencyid: competencyid\}/",
            $this->function_body($source, 'progressRequest')
        );
        $this->assertMatchesRegularExpression(
            "/methodname: 'local_dimensions_get_courses_completion_status',\s*"
                . "args: \{courseids: courseIds, planid: planid, competencyid: competencyid\}/",
            $this->function_body($source, 'loadAllCourses')
        );
        // Each service is called from that one place only, so no call goes out without the plan.
        $this->assertSame(1, substr_count($source, "'local_dimensions_get_course_progress'"));
        $this->assertSame(1, substr_count($source, "'local_dimensions_get_courses_completion_status'"));
    }

    /**
     * The tracker asks for its cards in batches, the status call sharing the first batch's request.
     *
     * One request per course cost a round trip per card, one after another (40 to 72 ms each on the
     * 2026-11-17 fixture). The status call goes first in the shared request and every card is drawn
     * only after it settles, because a card reads the data-completed the status call writes.
     *
     * Changes that must make it fail: send a progress call per course (courseids: [courseid]); send the
     * status call in a request of its own; draw a batch before the status call settles; drop the cap.
     *
     * @return void
     */
    public function test_tracker_cards_load_in_batches_after_the_status(): void {
        $source = $this->code($this->js_source('competency_view'));

        $this->assertStringContainsString('var PROGRESS_BATCH = 20;', $source);
        $load = $this->function_body($source, 'loadAllCourses');
        $this->assertMatchesRegularExpression(
            '/batches\.push\(courseIds\.slice\(i, i \+ PROGRESS_BATCH\)\);/',
            $load
        );
        $this->assertMatchesRegularExpression(
            "/var first = Ajax\.call\(\[\{\s*methodname: 'local_dimensions_get_courses_completion_status',"
                . "[^\]]*\}, progressRequest\(batches\[0\]\)\]\);/",
            $load
        );
        $this->assert_in_order($load, [
            'var statusSettled = Promise.resolve(first[0]).then(applyStatuses)',
            'return statusSettled.then(function() {',
            'return drawProgress(ids, calls[k]);',
            "grid.removeAttribute('aria-busy');",
        ]);
        // No request names a single course except a card's own retry.
        $this->assertStringNotContainsString('courseids: [', $source);
        $this->assertSame(1, substr_count($source, 'loadCourses([row.courseid]);'));
        $this->assertSame(1, substr_count($source, 'loadCourses([courseid]);'));
    }

    /**
     * A progress call that fails, or leaves a course out, gives each of its cards the retry state.
     *
     * Changes that must make it fail: drop the catch of drawProgress; drop the check for unanswered courses.
     *
     * @return void
     */
    public function test_a_failed_batch_leaves_every_card_a_retry(): void {
        $source = $this->code($this->js_source('competency_view'));
        $draw = $this->function_body($source, 'drawProgress');

        $this->assertStringContainsString('return answered.indexOf(courseid) === -1;', $draw);
        $this->assertStringContainsString('}).forEach(failed);', $draw);
        $this->assertMatchesRegularExpression('/\}\)\.catch\(function\(\) \{\s*ids\.forEach\(failed\);\s*\}\);/', $draw);
    }

    /**
     * The tracker's locked-card settings dress only a card that offers nothing.
     *
     * Learn-more mode, the admin's icon and the start date belong to the none state: a card with a
     * state of its own (an application, a later enrolment, an open route) says that state, which the
     * server composed, and a Learn more button or a lock icon over it would hide it.
     *
     * @return void
     */
    public function test_tracker_locked_card_settings_dress_only_the_none_state(): void {
        $source = $this->code($this->js_source('competency_view'));

        $this->assert_in_order($source, [
            "var statekey = data.state ? data.state.key : '';",
            "var isnone = statekey === 'none';",
            "data.islearnmore = isnone && lockedcardmode === 'learnmore';",
            'data.showlockeddate = isnone && showlockeddate && !!data.is_future_date;',
            "data.customicon = isnone ? cardiconclass : '';",
        ]);
        // Each flag is written once, so nothing widens it afterwards.
        foreach (['data.islearnmore =', 'data.showlockeddate =', 'data.customicon ='] as $assignment) {
            $this->assertSame(1, substr_count($source, $assignment), $assignment);
        }
    }

    /**
     * Only a plan card the viewer can open is a link; every other state carries its own way in.
     *
     * The card's state comes from the course list service as a whole state area; the script reads its
     * key and nothing else of the old access field.
     *
     * @return void
     */
    public function test_plan_cards_link_only_an_enrolled_course(): void {
        $source = $this->code($this->js_source('accordion'));
        $cards = $this->function_body($source, 'renderCourseCardsScrollable');

        $this->assertStringContainsString("const isReachable = !!course.state && course.state.key === 'enrolled';", $cards);
        // The title is the card's one link (the course card contract, section 4); a card that is not open draws its name.
        $this->assertMatchesRegularExpression(
            "/html \+= isReachable\s*\? '<a href=\"' \+ escapeHtml\(courseUrl\) \+ '\" class=\"local-dimensions-course-link\">' \+"
                . "\s*escapeHtml\(courseName\) \+ '<\/a>'\s*: escapeHtml\(courseName\);/",
            $cards
        );
        // An enrolled card draws no state area, and a card that is not open keeps its pill in renderLockedState().
        $this->assertStringNotContainsString('renderStatePill', $cards);
        $this->assertStringNotContainsString('local-dimensions-state-area', $cards);
        $this->assert_in_order($cards, [
            'if (isReachable) {',
            'renderCourseShape(course, strMap, showProgress)',
            '} else {',
            'html += renderLockedState(course, strMap);',
        ]);
        $this->assertStringNotContainsString('course.access', $source);

        // The locked state area: learn-more mode lends the course page only to a card that offers nothing.
        $locked = $this->function_body($source, 'renderLockedState');
        $this->assertStringContainsString(
            "if (!actionurl && isnone && displaySettings.lockedcardmode === 'learnmore') {",
            $locked
        );
        $this->assertStringContainsString(
            'if (isnone && displaySettings.showlockeddate && lockdate * 1000 > Date.now()) {',
            $locked
        );
    }

    /**
     * The day enrolment opens is printed from the server's sentence, ahead of the course start, ungated.
     *
     * The plan card prints state.openslabel whatever showlockeddate says, and formats no date of its
     * own for it: the date is local_unlistedcourses', and the server already withdrew lockdate on such
     * a card. The tracker's card prints the same sentence from its template, so its script never
     * reads the date.
     *
     * @return void
     */
    public function test_cards_print_the_enrolment_opening_from_the_payload(): void {
        $accordion = $this->code($this->js_source('accordion'));
        $locked = $this->function_body($accordion, 'renderLockedState');

        $this->assert_in_order($locked, [
            'html += renderStatePill(state);',
            'if (state.openslabel) {',
            'html += escapeHtml(state.openslabel);',
            'const lockdate = Number.parseInt(course.lockdate, 10) || 0;',
        ]);
        $this->assertSame(1, preg_match('/if \(state\.openslabel\) \{\n(.*?)\n\s*\}/s', $locked, $match));
        $this->assertStringNotContainsString('showlockeddate', $match[1]);
        $this->assertDoesNotMatchRegularExpression('/state\.opens\b/', $accordion);

        $tracker = $this->code($this->js_source('competency_view'));
        $this->assertDoesNotMatchRegularExpression('/state\.opens\b/', $tracker);
    }

    /**
     * The tab strip reads a millisecond duration by its suffix, never by where "ms" first occurs.
     *
     * Code scanning alert 6 (js/incorrect-suffix-check): indexOf('ms') === length - 2 holds for any
     * one-character value, both sides being -1, so a theme setting the duration custom property to "s"
     * made the scroll duration NaN.
     *
     * Change that must make it fail: put the indexOf comparison back.
     *
     * @return void
     */
    public function test_filter_tabs_read_the_ms_suffix_at_the_end(): void {
        $body = $this->function_body($this->code($this->js_source('filter_tabs_nav')), 'parseDurationMs');

        $this->assertStringContainsString("if (value.slice(-2) === 'ms') {", $body);
        $this->assertStringNotContainsString('indexOf', $body);
    }

    /**
     * The filter tabs offer no teardown, since a re-initialisation after one would wrap twice.
     *
     * @return void
     */
    public function test_filter_tabs_offer_no_half_teardown(): void {
        $source = $this->js_source('filter_tabs_nav');

        $this->assertStringNotContainsString('destroy', $source);
        $this->assertMatchesRegularExpression('/return \{\s*FilterTabsNav: FilterTabsNav,\s*initAll: initAll,'
            . '\s*updateAll: updateAll\s*\};/', $source);
    }

    /**
     * Collapsible descriptions measure only what is still on the page, and wait on no video load.
     *
     * The accordion rebuilds its panes on every layout switch; a list that only grows keeps each
     * torn-down pane alive and measures it on every resize. A video element fires no load event.
     *
     * @return void
     */
    public function test_collapsible_descriptions_forget_detached_panes(): void {
        $source = $this->js_source('collapsible_description');

        $prune = $this->function_body($source, 'pruneDisconnected');
        $this->assertStringContainsString('if (container.isConnected) {', $prune);
        $this->assertStringContainsString('resizeObserver.unobserve(content);', $prune);

        $this->assertSame(2, substr_count($source, 'pruneDisconnected().forEach(measure);'));
        $this->assertStringNotContainsString('trackedContainers.forEach(measure)', $source);

        preg_match_all("/querySelectorAll\('([^']*)'\)/", $source, $selectors);
        $this->assertContains('img, iframe', $selectors[1]);
        foreach ($selectors[1] as $selector) {
            $this->assertStringNotContainsString('video', $selector);
        }
    }

    /**
     * An activity row says its type and its state in the link's content, with no aria-label hiding them.
     *
     * An aria-label replaces everything inside the link, so the completion badge went unsaid with it.
     *
     * @return void
     */
    public function test_an_activity_row_says_its_type_and_state(): void {
        $source = $this->code($this->js_source('accordion'));
        $row = $this->function_body($source, 'renderActivityRow');

        $this->assertStringNotContainsString('aria-label', $row);
        $this->assert_in_order($row, [
            'fa fa-lock', 'state = strMap.locked;',
            'local-dimensions-act-done', 'state = strMap.courseCompleted;',
            'local-dimensions-act-todo', 'state = strMap.notCompleted;',
            "marker += '<span class=\"visually-hidden\">' + escapeHtml(state) + '</span>';",
        ]);
        $this->assertStringContainsString("'<span class=\"visually-hidden\">' + escapeHtml(activity.modtype) + ':</span>'", $row);

        $slots = $this->string_slots($source);
        $this->assertSame('locked', $slots['locked']);
        $this->assertSame('course_completed', $slots['courseCompleted']);
        $this->assertSame('item_not_completed', $slots['notCompleted']);
    }

    /**
     * A section's state is put into words, in the template's order of icons, and ends its link's name.
     *
     * @return void
     */
    public function test_a_section_says_its_state(): void {
        $source = $this->code($this->js_source('competency_view'));

        $this->assert_in_order($this->function_body($source, 'sectionStateKey'), [
            'if (section.locked) {', "return 'locked';",
            'if (section.is_completed) {', "return 'course_completed';",
            'if (section.is_started) {', "return 'aria_completion_percentage';",
            "return section.has_activities ? 'item_not_completed' : 'no_completion_tracking';",
        ]);
        $this->assert_in_order($source, [
            'add(sectionStateKey(section), section.percentage || 0, function(text) {',
            'section.statelabel = text;',
            "section.viewlabel = (section.locked ? section.name : text) + ', ' + section.statelabel;",
        ]);
    }

    /**
     * The page brings every string a competency's detail asks for, so none is fetched when it opens.
     *
     * Core keeps the promise of a string it could not fetch, rejected, for the life of the page: a detail that had
     * to fetch one would fail again at every Retry.
     *
     * @return void
     */
    public function test_the_page_brings_every_string_of_the_detail(): void {
        $body = $this->function_body($this->js_source('accordion'), 'renderCompetencySummary');
        $this->assertSame(1, preg_match('/Str\.get_strings\(\[(.*?)\]\)\.then/s', $body, $list));
        preg_match_all("/\{key: '([a-z0-9_]+)', component: '([a-z_]+)'\}/", $list[1], $asked, PREG_SET_ORDER);
        $this->assertGreaterThan(80, count($asked));

        $page = (string) file_get_contents(dirname(__DIR__, 2) . '/view-plan.php');
        $brought = [];
        preg_match_all("/->string_for_js\('([a-z0-9_]+)', '([a-z_]+)'\);/", $page, $single, PREG_SET_ORDER);
        foreach ($single as $call) {
            $brought["{$call[2]}/{$call[1]}"] = true;
        }
        preg_match_all("/->strings_for_js\(\[(.*?)\], '([a-z_]+)'\);/s", $page, $lists, PREG_SET_ORDER);
        foreach ($lists as $call) {
            preg_match_all("/'([a-z0-9_]+)'/", $call[1], $keys);
            foreach ($keys[1] as $key) {
                $brought["{$call[2]}/{$key}"] = true;
            }
        }
        $missing = array_filter($asked, fn(array $string): bool => !isset($brought["{$string[2]}/{$string[1]}"]));
        $this->assertSame([], array_column($missing, 1), 'Strings the page does not bring.');
    }

    /**
     * The tracker brings every string a card is drawn with, for the reason the plan page brings the detail's: core keeps
     * a failed fetch for the life of the page, and Retry would fail for ever. The Journey's own line comes the same way.
     *
     * Changes that must make it fail: a string of the cards, or journey_fold, taken off the page's list.
     *
     * @return void
     */
    public function test_the_pages_bring_the_strings_of_what_is_retried(): void {
        $view = $this->code($this->js_source('competency_view'));
        preg_match_all("/\badd\('(\w+)',/", $this->function_body($view, 'addCardLabels'), $labels);
        preg_match_all("/'(\w+)'/", $this->function_body($view, 'sectionStateKey'), $states);
        $keys = array_unique(array_merge($labels[1], $states[1]));
        $this->assertCount(8, $keys, 'Control: the scan reads every label.');
        $page = (string) file_get_contents(dirname(__DIR__, 2) . '/view-competency.php');
        $this->assertSame(1, preg_match('/strings_for_js\(\[(.*?)\], .local_dimensions.\);/s', $page, $list));
        foreach ($keys as $key) {
            $this->assertStringContainsString("'{$key}'", $list[1], $key);
        }

        $this->assertStringContainsString("getString('journey_fold', 'local_dimensions'", $this->js_source('plan_journey'));
        $this->assertStringContainsString("'journey_fold'", (string) file_get_contents(dirname(__DIR__, 2) . '/view-plan.php'));
    }

    /**
     * An evidence row's button is named by its own evidence: two rows of one type are two names.
     *
     * Changes that must make it fail: drop the description, or the date, from the name.
     *
     * @return void
     */
    public function test_an_evidence_row_is_named_by_its_own_evidence(): void {
        $row = $this->function_body($this->code($this->js_source('accordion')), 'renderEvidenceRow');

        $this->assertMatchesRegularExpression(
            "/const rowName = \[\s*typeInfo\.label,\s*fromExporter\(ev\.description\)\.trim\(\),\s*"
                . "ev\.timecreated \? formatTimestamp\(ev\.timecreated, strMap\.dateFormat\) : ''\s*"
                . "\]\.filter\(Boolean\)\.join\(', '\);/",
            $row
        );
        $this->assertStringContainsString("escapeHtml(strMap.evidenceViewDetails) + ': ' + escapeHtml(rowName) +", $row);
    }

    /**
     * A competency's detail, or its rule, that fails to load says so in its own place with a Retry button.
     *
     * No dialogue: the box is an alert already. The clone the card layout shows carries the box and no
     * handler, so the handler is given when the box is shown.
     *
     * Changes that must make it fail: leave the box without its button's handler, or put the dialogue back.
     *
     * @return void
     */
    public function test_a_failed_detail_and_a_failed_rule_offer_a_retry(): void {
        $raw = $this->js_source('accordion');
        $source = $this->code($raw);
        $doors = [
            'loadCompetencySummary' => 'loadCompetencySummary(contentElement, competencyId, planId);',
            'loadRulesTabIfNeeded' => 'loadRulesTabIfNeeded(pane, strMap);',
        ];
        foreach ($doors as $function => $again) {
            $body = $this->function_body($source, $function);
            $this->assertSame(1, preg_match('/\}\)\.catch\(function\(error\) \{(.*)$/s', $body, $caught), $function);
            $this->assertStringNotContainsString('Notification', $caught[1], $function);
            $this->assert_in_order($caught[1], ['showLoadError(errorEl, ', $again]);
            // The next try starts from the spinner, never beside the last failure.
            $this->assertStringContainsString("errorEl.style.display = 'none';", $body, $function);
        }
        // A detail whose strings could not be fetched is a failed detail too, not an empty pane.
        $this->assertStringContainsString('return rendered;', $this->function_body($source, 'loadCompetencySummary'));

        $show = $this->function_body($source, 'showLoadError');
        $this->assert_in_order($show, [
            "box.style.display = 'block';",
            "box.querySelector('[data-action=\"retry-load\"]').onclick = function() {",
            'retry();',
            'Cues.focusFirst(holder);',
        ]);

        // Both boxes are alerts and hold the button: the plan page's template and the rules pane.
        $template = (string) file_get_contents(dirname(__DIR__, 2) . '/templates/view_plan_summary.mustache');
        $this->assertMatchesRegularExpression(
            '/<div class="local-dimensions-competency-summary-error [^"]*" role="alert"[^>]*>.*?data-action="retry-load"/s',
            $template
        );
        $pane = $this->function_body($source, 'renderRulesPane');
        $this->assertStringContainsString('local-dimensions-rules-error alert alert-danger" role="alert"', $pane);
        $this->assertStringContainsString('data-action="retry-load"', $pane);
        $slots = $this->string_slots($raw);
        $this->assertSame('error_loading_rules', $slots['rulesLoadError']);
        $this->assertSame('course_load_retry', $slots['loadRetry']);
    }

    /**
     * The focus helper picks an element that can hold the focus, and says when the focus was lost.
     *
     * @return void
     */
    public function test_the_focus_helper_never_leaves_the_focus_on_the_body(): void {
        $source = $this->code($this->js_source('learner_cues'));

        $this->assertStringContainsString(
            'candidates.find((candidate) => candidate && drawn(candidate) && !candidate.disabled);',
            $source
        );
        $this->assertStringContainsString(
            'return !active || active === document.body || active.disabled === true || !drawn(active);',
            $source
        );
        $this->assert_in_order($source, ["target.setAttribute('tabindex', '-1');", 'target.focus();']);
    }

    /**
     * Every control of the plan page that goes with its own press hands the focus on.
     *
     * Changes that must make it fail: drop one of the calls, or make it before the control has gone.
     *
     * @return void
     */
    public function test_the_plan_page_hands_the_focus_on(): void {
        $source = $this->code($this->js_source('accordion'));

        // The star of a row the favourites filter hides, and the line's star that hides itself.
        $this->assertMatchesRegularExpression(
            "/applyFilter\(\);\s*if \(item && item\.classList\.contains\('local-dimensions-hidden'\)\) \{"
                . "\s*focusAfterUnstar\(item\);/",
            $source
        );
        $this->assertMatchesRegularExpression('/star\.click\(\);\s*Cues\.focusFirst\(\.\.\.lineTargets\(\)\);/', $source);
        $this->assert_in_order($this->function_body($source, 'focusAfterUnstar'), [
            'items.slice(at + 1).concat(items.slice(0, at).reverse()).find(',
            "Cues.focusFirst(row && row.querySelector('[data-fav-star]'), ...lineTargets());",
        ]);

        // The evidence dialogue waits for the new body.
        $this->assert_in_order($source, [
            "modal.setBody(Templates.render('local_dimensions/evidence_detail_modal', context));",
            'speakEvidenceStep(modal, step, context.pagerlabel);',
            'modal.getBodyPromise().then(function() {',
            'if (Cues.focusWasLost()) {',
            'Cues.focusFirst(...(step > 0 ? buttons.reverse() : buttons));',
            'Cues.dialogueStatus(root).textContent = position;',
        ]);
        // The competency dialogue: the same button of the new pager, or the other at either end.
        $this->assert_in_order($source, [
            'showCompetencyInModal(modal, target, planId, true);',
            'Cues.focusFirst(stepButton(offset), stepButton(-offset));',
        ]);
        // The review request: the sentence that took the button's place, or the button after a failure.
        $this->assertMatchesRegularExpression(
            '/button\.replaceWith\(sent\);\s*if \(held\) \{\s*Cues\.focusFirst\(sent\);/',
            $source
        );
        $this->assertMatchesRegularExpression(
            '/button\.disabled = false;\s*if \(held\) \{\s*Cues\.focusFirst\(button\);\s*\}\s*Notification\.exception\(e\);/',
            $source
        );
    }

    /**
     * A tracker card's retry gives the focus to the card, and only then loads it again.
     *
     * @return void
     */
    public function test_a_tracker_cards_retry_keeps_the_focus_on_the_card(): void {
        $this->assertMatchesRegularExpression(
            "/Cues\.focusFirst\(container\.closest\('\.local-dimensions-course-card-wrapper'\)\[0\]\);\s*retryFn\(\);/",
            $this->code($this->js_source('competency_view'))
        );
    }

    /**
     * A dialogue's pager speaks from outside the body it replaces.
     *
     * @return void
     */
    public function test_a_dialogues_position_is_spoken_outside_its_body(): void {
        $cues = $this->code($this->js_source('learner_cues'));
        $this->assertStringContainsString("setAttribute('role', 'status')", $cues);

        $accordion = $this->code($this->js_source('accordion'));
        $this->assertStringContainsString('Cues.dialogueStatus(root[0]);', $accordion);
        $this->assertStringContainsString('if (stepped && position.isConnected) {', $accordion);

        global $CFG;
        $evidence = (string) file_get_contents($CFG->dirroot . '/local/dimensions/templates/evidence_detail_modal.mustache');
        $this->assertStringNotContainsString('aria-live', $evidence);
    }

    /**
     * The filters' count is spoken after the reader's change, never for what the page does while loading.
     *
     * @return void
     */
    public function test_only_the_readers_filters_speak_their_count(): void {
        $accordion = $this->code($this->js_source('accordion'));
        $this->assertStringContainsString('let countSpeaks = false;', $accordion);
        $this->assertMatchesRegularExpression('/if \(countSpeaks\) \{\s*Cues\.announceCount\(COUNT_STRINGS,/', $accordion);
        $this->assertMatchesRegularExpression('/openRequested\(planId\);\s*countSpeaks = true;/', $accordion);

        $tracker = $this->code($this->js_source('competency_view'));
        $this->assertMatchesRegularExpression(
            '/if \(quiet !== true\) \{\s*Cues\.announceCount\(COUNT_STRINGS, visible > 0 \? visible : null\);/',
            $tracker
        );
        $this->assertSame(2, substr_count($tracker, 'applyCardFilters(true);'));
        // A timer hands its callback arguments of its own in some browsers, so it never names the function itself.
        $this->assertStringNotContainsString('setTimeout(applyCardFilters', $tracker);

        $this->assert_in_order($this->code($this->js_source('learner_cues')), [
            'window.clearTimeout(waiting.timer);',
            "count === null ? ''",
            'if (line && waiting.timer === timer) {',
            'line.textContent = text;',
        ]);
    }

    /**
     * The ghost card counts the rows its press brings: hidden now, and shown once the star is released.
     *
     * Changes that must make it fail: a count of every row that is not a favourite, whatever the other filters
     * hide; the card shown when its press would bring nothing.
     *
     * @return void
     */
    public function test_the_ghost_card_counts_what_its_press_brings(): void {
        $filter = $this->function_body($this->code($this->js_source('accordion')), 'applyFilter');
        $this->assert_in_order($filter, [
            'const released = Object.assign({}, criteria, {favonly: false});',
            'if (passes(item, criteria)) {',
            '} else {',
            'if (passes(item, released)) {',
            'heldcount++;',
            'const showghost = heldcount > 0;',
            'updateGhost(showghost, heldcount);',
            'noresults.hidden = visiblecount > 0 || showghost;',
        ]);
    }
}
