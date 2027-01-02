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
 * Behat step definitions for local_dimensions.
 *
 * @package    local_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

// NOTE: no MOODLE_INTERNAL test here, this file may be required by behat before including /config.php.
require_once(__DIR__ . '/../../../../lib/behat/behat_base.php');

use Behat\Mink\Exception\ExpectationException;

/**
 * Step definitions for local_dimensions Behat features.
 *
 * @package    local_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class behat_local_dimensions extends behat_base {
    /** @var string|null The page background colour remembered by the colour-mode steps. */
    protected $rememberedbackground = null;

    /** @var string|null The address copied from the browser, for a later step to open. */
    protected $copiedaddress = null;

    /**
     * The names this plugin gives to parts of the hub's Learning plans tab, for core's steps to find.
     *
     * | Selector            | Locator                  | What it is                                             |
     * | Plan template       | The template's name      | Its row in the list of templates                       |
     * | Template competency | The competency's name    | Its row among those of the open template               |
     * | Hub menu            | The menu's name          | A menu of the hub that is open, of either tab          |
     * | Hub popover         | The popover's name       | A list or a question that hangs from a button          |
     *
     * @return behat_component_named_selector[]
     */
    public static function get_exact_named_selectors(): array {
        $row = static fn(string $region, string $class): string => "//*[@role='treeitem'][ancestor::*[@data-region='{$region}']]"
            . "[.//*[contains(concat(' ', normalize-space(@class), ' '), ' {$class} ')][normalize-space(.)=%locator%]]";
        return [
            new behat_component_named_selector('Plan template', [$row('plans-list', 'local-dimensions-plans-name')]),
            new behat_component_named_selector('Template competency', [$row('template', 'local-dimensions-plans-cname')]),
            new behat_component_named_selector('Hub menu', ["//*[@role='menu'][@aria-label=%locator%]"]),
            new behat_component_named_selector('Hub popover', ["//*[@role='dialog'][@aria-label=%locator%]"]),
        ];
    }

    /**
     * Creates a site-wide grading scale with the given comma-separated values.
     *
     * The competency edit modal offers every site scale in its "Scale" dropdown, so a
     * deterministic scale is needed to exercise the "Configure scale" dialogue.
     *
     * @Given /^a competency scale "(?P<name_string>(?:[^"]|\\")*)" with values "(?P<values_string>(?:[^"]|\\")*)" exists$/
     * @param string $name Scale name shown in the dropdown.
     * @param string $values Comma-separated scale values (e.g. "Bad,Good").
     */
    public function a_competency_scale_with_values_exists(string $name, string $values): void {
        \testing_util::get_data_generator()->create_scale([
            'name' => $name,
            'scale' => $values,
        ]);
    }

    /**
     * The background colour the page paints right now.
     *
     * Read from body, falling back to the html element when body paints nothing: a transparent body
     * shows the html element's colour, and comparing a plugin surface against "transparent" would
     * be comparing it against nothing at all.
     *
     * @return string The computed background colour, in the browser's own rgb() spelling.
     */
    protected function page_background_colour(): string {
        return trim((string) $this->getSession()->evaluateScript(
            'return (function() {'
                . ' var ground = window.getComputedStyle(document.body).backgroundColor;'
                . ' if (!ground || ground === "transparent" || ground === "rgba(0, 0, 0, 0)") {'
                . '     ground = window.getComputedStyle(document.documentElement).backgroundColor;'
                . ' }'
                . ' return ground;'
                . '})();'
        ));
    }

    /**
     * The computed background colour of the first element matching a CSS selector.
     *
     * @param string $selector A CSS selector.
     * @return string The computed background colour, in the browser's own rgb() spelling.
     */
    protected function element_background_colour(string $selector): string {
        $escaped = addcslashes($selector, "'\\");

        return trim((string) $this->getSession()->evaluateScript(
            'return (function() {'
                . ' var el = document.querySelector(\'' . $escaped . '\');'
                . ' if (!el) { return "NO SUCH ELEMENT"; }'
                . ' return window.getComputedStyle(el).backgroundColor;'
                . '})();'
        ));
    }

    /**
     * Puts the page into the host's colour mode.
     *
     * Sets Bootstrap's colour-mode attribute on the document element, as Moodle 5.3's theme_boost
     * does from its before_html_attributes hook and its colourmode AMD module. No theme shipped with
     * Moodle 4.5 to 5.2 sets it, hence this step. It is set from Behat, never from plugin code,
     * because whether a page is dark is the host's decision;
     * colour_tokens_test::test_plugin_never_writes_the_host_signal() fails if plugin code writes it.
     *
     * @Given /^the page colour mode is "(?P<mode_string>light|dark)"$/
     * @param string $mode The colour mode to force.
     * @return void
     */
    public function the_page_colour_mode_is(string $mode): void {
        $this->require_javascript();
        $attribute = \local_dimensions\local\colour_mode::HOST_ATTRIBUTE;
        $value = $mode === \local_dimensions\local\colour_mode::DARK
            ? \local_dimensions\local\colour_mode::DARK
            : \local_dimensions\local\colour_mode::LIGHT;
        $this->getSession()->executeScript(
            'document.documentElement.setAttribute("' . $attribute . '", "' . $value . '");'
        );
    }

    /**
     * Records the page's own background colour so a later step can compare against it.
     *
     * @Given /^I remember the page background colour$/
     * @return void
     */
    public function i_remember_the_page_background_colour(): void {
        $this->require_javascript();
        $this->rememberedbackground = $this->page_background_colour();
    }

    /**
     * Asserts the plugin surface tracks the page, whichever way the page went.
     *
     * The element must equal the page's current background: if setting the attribute moved the
     * page, the element must have moved with it; if the page did not move (Moodle 4.5 ships no dark
     * palette), neither may the element. So the step holds on every supported branch without a
     * branch tag.
     *
     * @Then /^the "(?P<selector_string>[^"]*)" element background should still match the page$/
     * @param string $selector A CSS selector for the element under test.
     * @return void
     */
    public function the_element_background_should_still_match_the_page(string $selector): void {
        $this->require_javascript();
        if ($this->rememberedbackground === null) {
            throw new ExpectationException(
                'Nothing has been remembered yet: put "I remember the page background colour" before this step.',
                $this->getSession()
            );
        }
        /*
         * Poll until the colours settle: the cards have a 0.12s background transition, so a read
         * taken right after the attribute write can return an in-between colour. Waiting cannot
         * turn a wrong colour into a right one, so the assertion is not weakened.
         */
        $page = $this->page_background_colour();
        $element = $this->element_background_colour($selector);
        for ($attempt = 0; $attempt < 30 && $element !== $page; $attempt++) {
            usleep(100000);
            $page = $this->page_background_colour();
            $element = $this->element_background_colour($selector);
        }
        if ($element !== $page) {
            throw new ExpectationException(
                'The "' . $selector . '" element paints ' . $element . ' while the page paints ' . $page
                    . ' (it was ' . $this->rememberedbackground . ' before). A plugin surface follows the '
                    . 'host page and nothing else.',
                $this->getSession()
            );
        }
        if ($page !== $this->rememberedbackground && $element === $this->rememberedbackground) {
            throw new ExpectationException(
                'The page moved from ' . $this->rememberedbackground . ' to ' . $page
                    . ' and the "' . $selector . '" element did not move with it.',
                $this->getSession()
            );
        }
    }

    /**
     * Asserts a resolved colour token, so an assertion names a token rather than a pixel.
     *
     * A custom property's computed value is the token stream as written, not a resolved colour, so
     * "#fd7e14" comes back as "#fd7e14" - unlike a real property, where getComputedStyle would
     * return rgb(253, 126, 20).
     *
     * @Then /^the "(?P<token_string>[^"]*)" colour token should resolve to "(?P<value_string>[^"]*)"$/
     * @param string $token Token name without the leading dashes.
     * @param string $value Expected resolved value. A space after a comma and a zero before a point say nothing: core writes a
     *                      page's values again in its own way when it is written right to left.
     * @return void
     */
    public function the_colour_token_should_resolve_to(string $token, string $value): void {
        $this->require_javascript();
        $escaped = addcslashes($token, "'\\");
        /* Read at body, where the token block is declared: custom properties inherit downwards
           only, so documentElement would return the empty string for every token. */
        $actual = (string) $this->getSession()->evaluateScript(
            'return window.getComputedStyle(document.body).getPropertyValue(\'--'
                . $escaped . '\');'
        );
        $normalise = static function (string $raw): string {
            return strtolower(trim(preg_replace(['/\s+/', '/, /', '/(?<![\d.])0(?=\.\d)/'], [' ', ',', ''], $raw)));
        };
        if ($normalise($actual) !== $normalise($value)) {
            throw new ExpectationException(
                'The --' . $token . ' token resolves to "' . trim($actual) . '" and not to "' . $value . '".',
                $this->getSession()
            );
        }
    }

    /**
     * Skips the scenario on a branch whose core ships no dark palette.
     *
     * Detected at runtime rather than from $CFG->branch: the step sets the attribute, reads
     * --bs-body-bg back, restores the previous state, and skips if the value did not change. The
     * answer then comes from the compiled theme itself, not from an assumption about the branch.
     *
     * @Given /^the site has a host colour mode$/
     * @throws \Moodle\BehatExtension\Exception\SkippedException
     * @return void
     */
    public function the_site_has_a_host_colour_mode(): void {
        $this->require_javascript();
        $attribute = \local_dimensions\local\colour_mode::HOST_ATTRIBUTE;
        $dark = \local_dimensions\local\colour_mode::DARK;
        $measured = (string) $this->getSession()->evaluateScript(
            'return (function() {'
                . ' var root = document.documentElement;'
                . ' var prior = root.getAttribute("' . $attribute . '");'
                . ' var before = window.getComputedStyle(root).getPropertyValue("--bs-body-bg").trim();'
                . ' root.setAttribute("' . $attribute . '", "' . $dark . '");'
                . ' var after = window.getComputedStyle(root).getPropertyValue("--bs-body-bg").trim();'
                . ' if (prior === null) { root.removeAttribute("' . $attribute . '"); }'
                . ' else { root.setAttribute("' . $attribute . '", prior); }'
                . ' return before + "|" + after;'
                . '})();'
        );
        [$before, $after] = array_pad(explode('|', $measured, 2), 2, '');
        if ($before === $after) {
            throw new \Moodle\BehatExtension\Exception\SkippedException(
                'This Moodle does not ship a host colour mode: --bs-body-bg stayed at "' . $before
                    . '" with the colour-mode attribute set, so there is no dark palette for the '
                    . 'plugin to follow. The relative invariant scenarios still run on this branch.'
            );
        }
    }

    /**
     * Convert page names to URLs for steps like 'When I am on the "[identifier]" "[page type]" page'.
     *
     * Recognised page names are:
     * | Page type       | Identifier meaning                               | Description            |
     * | View plan       | Learning plan name                               | The plan overview      |
     * | View plan competency | Learning plan name > competency idnumber    | The plan overview, opening that competency |
     * | View competency | Learning plan name > competency idnumber         | The competency tracker |
     * | Competency hub  | Course category idnumber                         | The hub's category entry |
     * | Competency hub link | Framework idnumber > competency idnumber     | The hub's address of a competency |
     *
     * @param string $type Identifies which type of page this is.
     * @param string $identifier Identifies the particular page.
     * @return moodle_url The corresponding URL.
     * @throws Exception With a meaningful error message if the specified page cannot be found.
     */
    protected function resolve_page_instance_url(string $type, string $identifier): moodle_url {
        switch (strtolower($type)) {
            case 'view plan':
                return new moodle_url('/local/dimensions/view-plan.php', [
                    'id' => $this->get_plan_id_by_name($identifier),
                ]);
            case 'view plan competency':
                [$planname, $idnumber] = array_map('trim', array_pad(explode('>', $identifier, 2), 2, ''));
                return new moodle_url('/local/dimensions/view-plan.php', [
                    'id' => $this->get_plan_id_by_name($planname),
                    'competencyid' => $this->get_competency_id_by_idnumber($idnumber),
                ]);
            case 'view competency':
                [$planname, $idnumber] = array_map('trim', array_pad(explode('>', $identifier, 2), 2, ''));
                return new moodle_url('/local/dimensions/view-competency.php', [
                    'id' => $this->get_plan_id_by_name($planname),
                    'competencyid' => $this->get_competency_id_by_idnumber($idnumber),
                ]);
            case 'competency hub':
                // The category's own entry (its "More" menu links here), which a reader of the category's
                // competencies may open too: the Site administration entry wants competencymanage.
                return new moodle_url('/local/dimensions/central.php', [
                    'pagecontextid' => \context_coursecat::instance($this->get_category_id($identifier))->id,
                ]);
            case 'competency hub link':
                [$framework, $idnumber] = array_map('trim', array_pad(explode('>', $identifier, 2), 2, ''));
                return new moodle_url('/local/dimensions/central.php', [
                    'contexttype' => 'system',
                    'frameworkid' => $this->get_framework_id_by_idnumber($framework),
                    'competencyid' => $this->get_competency_id_by_idnumber($idnumber),
                ]);
            default:
                throw new Exception('Unrecognised local_dimensions page type "' . $type . '."');
        }
    }

    /**
     * Asserts how many times a plan's view was logged.
     *
     * @Then the view of plan :planname should be logged :count time(s)
     * @param string $planname The learning plan name.
     * @param int $count The expected number of log rows.
     * @return void
     */
    public function the_view_of_plan_should_be_logged(string $planname, int $count): void {
        $this->assert_view_log_count('\core\event\competency_plan_viewed', $planname, null, $count);
    }

    /**
     * Asserts how many times a competency's view in a plan that is not complete was logged.
     *
     * @Then the view of competency :idnumber in plan :planname should be logged :count time(s)
     * @param string $idnumber The competency idnumber.
     * @param string $planname The learning plan name.
     * @param int $count The expected number of log rows.
     * @return void
     */
    public function the_view_of_competency_in_plan_should_be_logged(string $idnumber, string $planname, int $count): void {
        $this->assert_view_log_count('\core\event\competency_user_competency_viewed_in_plan', $planname, $idnumber, $count);
    }

    /**
     * Asserts how many times a competency's view in a completed plan was logged.
     *
     * @Then the completed-plan view of competency :idnumber in plan :planname should be logged :count time(s)
     * @param string $idnumber The competency idnumber.
     * @param string $planname The learning plan name.
     * @param int $count The expected number of log rows.
     * @return void
     */
    public function the_completed_plan_view_of_competency_should_be_logged(string $idnumber, string $planname, int $count): void {
        $this->assert_view_log_count('\core\event\competency_user_competency_plan_viewed', $planname, $idnumber, $count);
    }

    /**
     * Asserts how many requests the current page has sent to one web service.
     *
     * Read from the browser's resource timing entries. core/ajax names the methods of a request in its
     * URL (info=...) while the arguments travel in the body, so this counts calls to a method, not calls
     * about one competency. Polled, because an entry lands only once its response has arrived.
     *
     * The browser keeps 250 entries by default and silently drops the rest, which would undercount. The
     * first use of this step on a page enlarges the buffer; if the page had already filled it by then,
     * requests may be missing and the step fails, because no count read from it can be trusted.
     *
     * @Then the page should have called the :methodname web service :count time(s)
     * @param string $methodname The external function name.
     * @param int $count The expected number of requests.
     * @return void
     */
    public function the_page_should_have_called_the_web_service(string $methodname, int $count): void {
        $filled = (int) $this->getSession()->evaluateScript(
            'return (function() {'
                . ' if (window.localDimensionsTimingBuffer) { return 0; }'
                . ' var held = performance.getEntriesByType("resource").length;'
                . ' performance.setResourceTimingBufferSize(10000);'
                . ' window.localDimensionsTimingBuffer = true;'
                . ' return held >= 250 ? held : 0;'
                . '})();'
        );
        if ($filled > 0) {
            throw new ExpectationException(
                'The resource timing buffer was already full (' . $filled . ' entries), so requests may be missing from it.',
                $this->getSession()
            );
        }

        $script = 'return (function(name) {'
            . ' return performance.getEntriesByType("resource").filter(function(entry) {'
            . '     var match = entry.name.match(/[?&]info=([^&]*)/);'
            . '     return match !== null && decodeURIComponent(match[1]).split(",").indexOf(name) !== -1;'
            . ' }).length;'
            . '})(' . json_encode($methodname) . ');';

        $this->spin(
            function () use ($script, $methodname, $count): bool {
                $actual = (int) $this->getSession()->evaluateScript($script);
                if ($actual !== $count) {
                    throw new ExpectationException(
                        'Expected ' . $count . ' requests to ' . $methodname . ', found ' . $actual . '.',
                        $this->getSession()
                    );
                }
                return true;
            },
            [],
            behat_base::get_extended_timeout()
        );
    }

    /**
     * Polls the standard log store until one view event has left exactly the expected number of rows.
     *
     * Polled, not read once. The accordion logs a competency view from a fire-and-forget request sent
     * after the detail renders; core/ajax registers no pending-JS token for it, so Behat's own wait
     * does not cover it, and the log store only writes at the end of that request.
     *
     * @param string $eventname The fully qualified event class name.
     * @param string $planname The learning plan name.
     * @param string|null $idnumber The competency idnumber, or null for a plan-level event.
     * @param int $expected The expected number of log rows.
     * @return void
     */
    protected function assert_view_log_count(string $eventname, string $planname, ?string $idnumber, int $expected): void {
        $planid = $this->get_plan_id_by_name($planname);
        $competencyid = $idnumber === null ? null : $this->get_competency_id_by_idnumber($idnumber);

        $this->spin(
            function () use ($eventname, $planid, $competencyid, $expected): bool {
                global $DB;

                $actual = 0;
                foreach ($DB->get_records('logstore_standard_log', ['eventname' => $eventname]) as $row) {
                    $other = (array) json_decode((string) $row->other, true);
                    $rowplanid = $competencyid === null ? (int) $row->objectid : (int) ($other['planid'] ?? 0);
                    $rowcompetencyid = $competencyid === null ? null : (int) ($other['competencyid'] ?? 0);
                    if ($rowplanid === $planid && $rowcompetencyid === $competencyid) {
                        $actual++;
                    }
                }
                if ($actual !== $expected) {
                    throw new ExpectationException(
                        'Expected ' . $expected . ' "' . $eventname . '" log rows, found ' . $actual . '.',
                        $this->getSession()
                    );
                }
                return true;
            },
            [],
            behat_base::get_extended_timeout()
        );
    }

    /**
     * Moves a competency under a parent in the same framework.
     *
     * Core's generator takes a parent only as an id, which a feature cannot know. Updating the
     * persistent recomputes the path and leaves the parent's rule alone, so a rule set by the
     * generator survives the move.
     *
     * @Given the competency :childidnumber is a child of :parentidnumber
     * @param string $childidnumber The idnumber of the competency to move.
     * @param string $parentidnumber The idnumber of its new parent.
     * @return void
     */
    public function the_competency_is_a_child_of(string $childidnumber, string $parentidnumber): void {
        $child = new \core_competency\competency($this->get_competency_id_by_idnumber($childidnumber));
        $child->set('parentid', $this->get_competency_id_by_idnumber($parentidnumber));
        $child->update();
    }

    /**
     * Fills a framework with domains of so many competencies each, for a map that is too large to list in a feature.
     *
     * They are named by their place: "Domain 2" is the second, and "Item 2.10" the tenth under it.
     *
     * @Given the framework :idnumber has :domains domains of :each competencies
     * @param string $idnumber The idnumber of the framework.
     * @param int $domains How many domains.
     * @param int $each How many competencies under each.
     * @return void
     */
    public function the_framework_has_domains_of_competencies(string $idnumber, int $domains, int $each): void {
        $generator = $this->get_competency_generator();
        $frameworkid = $this->get_framework_id_by_idnumber($idnumber);
        for ($domain = 1; $domain <= $domains; $domain++) {
            $parent = $generator->create_competency([
                'competencyframeworkid' => $frameworkid,
                'shortname' => "Domain {$domain}",
                'idnumber' => "D{$domain}",
            ]);
            for ($item = 1; $item <= $each; $item++) {
                $generator->create_competency([
                    'competencyframeworkid' => $frameworkid,
                    'parentid' => $parent->get('id'),
                    'shortname' => "Item {$domain}.{$item}",
                    'idnumber' => "I{$domain}-{$item}",
                ]);
            }
        }
    }

    /**
     * Takes the link between a competency and a course away, as somebody else does while a page shows it.
     *
     * @Given the competency :idnumber is no longer linked to course :shortname
     * @param string $idnumber The idnumber of the competency.
     * @param string $shortname The short name of the course.
     * @return void
     */
    public function the_competency_is_no_longer_linked_to_course(string $idnumber, string $shortname): void {
        global $DB;
        $link = \core_competency\course_competency::get_record([
            'competencyid' => $this->get_competency_id_by_idnumber($idnumber),
            'courseid' => (int) $DB->get_field('course', 'id', ['shortname' => $shortname], MUST_EXIST),
        ], MUST_EXIST);
        $link->delete();
    }

    /**
     * Makes the first value of a framework's scale its default one, which core's generator does not mark as proficient.
     *
     * A feature cannot write the configuration itself: it names the scale by its id.
     *
     * @Given the default scale value of framework :idnumber is not proficient
     * @param string $idnumber The idnumber of the framework.
     * @return void
     */
    public function the_default_scale_value_of_framework_is_not_proficient(string $idnumber): void {
        $framework = \core_competency\competency_framework::get_record(['idnumber' => $idnumber], MUST_EXIST);
        $marks = json_decode($framework->get('scaleconfiguration'), true);
        $scale = array_shift($marks);
        $others = array_filter($marks, static fn(array $mark): bool => (int) $mark['id'] !== 1);
        $others = array_map(static fn(array $mark): array => ['scaledefault' => 0] + $mark, array_values($others));
        $first = ['id' => 1, 'scaledefault' => 1, 'proficient' => 0];
        $framework->set('scaleconfiguration', json_encode([$scale, $first, ...$others]));
        $framework->update();
    }

    /**
     * Records a logged evidence row, carrying a note, on a user's competency.
     *
     * @Given :username has an evidence note :note on competency :idnumber
     * @param string $username The learner.
     * @param string $note The note the evidence carries, which makes its row open a detail dialogue.
     * @param string $idnumber The competency idnumber.
     * @return void
     */
    public function has_an_evidence_note_on_competency(string $username, string $note, string $idnumber): void {
        $this->get_competency_generator()->create_evidence([
            'usercompetencyid' => $this->get_user_competency_id($username, $idnumber),
            'action' => \core_competency\evidence::ACTION_LOG,
            'descidentifier' => 'evidence_manualoverride',
            'note' => $note,
        ]);
    }

    /**
     * Records a rule completion on a user's competency without rating it.
     *
     * The rating stays unset, which is the stale state the progress tab answers with a review request.
     *
     * @Given the rule of competency :idnumber was met by :username
     * @param string $idnumber The competency idnumber.
     * @param string $username The learner.
     * @return void
     */
    public function the_rule_of_competency_was_met_by(string $idnumber, string $username): void {
        $this->get_competency_generator()->create_evidence([
            'usercompetencyid' => $this->get_user_competency_id($username, $idnumber),
            'action' => \core_competency\evidence::ACTION_COMPLETE,
            'grade' => 1,
            'descidentifier' => 'evidence_competencyrule',
        ]);
    }

    /**
     * Checks that the keyboard focus is inside an element, on whatever of it holds the focus.
     *
     * Core's own step names the one element that has the focus, which for a dialogue is a detail of its author's.
     *
     * @Then the keyboard focus should be inside the :element :selectortype
     * @param string $element The locator of the element.
     * @param string $selectortype Its selector type.
     * @return void
     */
    public function the_keyboard_focus_should_be_inside(string $element, string $selectortype): void {
        $this->spin(
            function () use ($element, $selectortype): bool {
                $xpath = json_encode($this->find($selectortype, $element)->getXpath(), JSON_THROW_ON_ERROR);
                $inside = $this->evaluate_script(<<<JS
                    return (function() {
                        const node = document.evaluate({$xpath}, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null)
                            .singleNodeValue;
                        return node !== null && node.contains(document.activeElement);
                    })();
                    JS);
                if (!$inside) {
                    throw new ExpectationException(
                        'The keyboard focus is not inside the "' . $element . '" "' . $selectortype . '".',
                        $this->getSession()
                    );
                }
                return true;
            },
            [],
            behat_base::get_reduced_timeout()
        );
    }

    /**
     * A competency's row, or the framework's, in the tree of the hub's workspace.
     *
     * @param string $name The name in the row.
     * @return \Behat\Mink\Element\NodeElement The row.
     */
    protected function get_competency_row(string $name): \Behat\Mink\Element\NodeElement {
        $has = static fn(string $class): string => "contains(concat(' ', normalize-space(@class), ' '), ' {$class} ')";
        return $this->find('xpath', '//ul[' . $has('local-dimensions-hubv2-tree') . "]/li[@role='treeitem'][.//span["
            . $has('local-dimensions-hubv2-oname') . '][.=' . behat_context_helper::escape($name) . ']]');
    }

    /**
     * Drags a row of the workspace's tree with the mouse over a part of another row, and keeps the button down.
     *
     * Core's own step lets go in the middle of its target, so it reaches no place between two rows, and it is over in about
     * the time under which the workspace takes a press for a hurried click (QUICK in usetreedrag.ts). This one waits longer
     * than that before it ends. The button is let go by the step after it.
     *
     * @When I drag the competency row :source over the :part of the competency row :target
     * @param string $source The name in the row to drag.
     * @param string $part The part of the other row: top, middle or bottom.
     * @param string $target The name in the other row.
     * @return void
     */
    public function i_drag_the_competency_row_over(string $source, string $part, string $target): void {
        // How far from the row's middle, in halves of its height: before it, inside it and after it.
        $parts = ['top' => -0.8, 'middle' => 0, 'bottom' => 0.8];
        if (!isset($parts[$part])) {
            throw new ExpectationException('A row has a top, a middle and a bottom, not a "' . $part . '".', $this->getSession());
        }
        $from = $this->get_webdriver_element_from_node_element($this->get_competency_row($source));
        $to = $this->get_webdriver_element_from_node_element($this->get_competency_row($target));
        $driver = $this->getSession()->getDriver()->getWebDriver();
        // The offset counts from the middle of the element, as WebDriver has it.
        $offset = (int) round($parts[$part] * $to->getSize()->getHeight() / 2);
        $driver->action()->clickAndHold($from)->moveToElement($to, 0, $offset)->perform();
        usleep(400000);
    }

    /**
     * Lets go of what the mouse drags, where it is.
     *
     * @When I let go of the competency row
     * @return void
     */
    public function i_let_go_of_the_competency_row(): void {
        $this->getSession()->getDriver()->getWebDriver()->action()->release()->perform();
    }

    /**
     * A card of the workspace's map, for the mouse.
     *
     * @param string $name The name on the card.
     * @return \Facebook\WebDriver\WebDriverElement The card.
     */
    protected function get_map_card(string $name): \Facebook\WebDriver\WebDriverElement {
        return $this->get_webdriver_element_from_node_element($this->find('xpath', "//div[contains(concat(' ', "
            . "normalize-space(@class), ' '), ' react-flow__node ')][starts-with(@aria-label, "
            . behat_context_helper::escape("{$name},") . ')]'));
    }

    /**
     * The ground of the workspace's map, for the mouse.
     *
     * @return \Facebook\WebDriver\WebDriverElement The ground.
     */
    protected function get_map_ground(): \Facebook\WebDriver\WebDriverElement {
        return $this->get_webdriver_element_from_node_element(
            $this->find('css', '.local-dimensions-hubv2-canvas .react-flow__pane')
        );
    }

    /**
     * Waits until the workspace's map and its cards have stood still for a while. The map goes to what was moved or found, a moment
     * after the message says so, and the cards glide to their new places, with the view or without it: a card that is taken hold of
     * meanwhile is no longer under the mouse as the button goes down, nor is a place still free that was so as it was looked for.
     *
     * @return void
     */
    protected function wait_for_map_to_rest(): void {
        [$last, $since] = [null, 0];
        $this->spin(
            function () use (&$last, &$since): bool {
                $place = $this->evaluate_script(
                    'return [...document.querySelectorAll(".local-dimensions-hubv2-canvas "
                        + ":is(.react-flow__viewport, .react-flow__node)")].map(({style}) => style.transform).join();'
                );
                if ($place !== $last) {
                    [$last, $since] = [$place, microtime(true)];
                }
                return microtime(true) - $since > 0.5;
            },
            [],
            behat_base::get_reduced_timeout(),
            new ExpectationException('The map does not come to rest.', $this->getSession())
        );
    }

    /**
     * Draws a rectangle on the workspace's map with the mouse, from the middle of a card to the middle of another.
     *
     * With picking by area on, a press on a card draws as one on the empty map does.
     *
     * @When I draw a rectangle on the map from the card :first to the card :second
     * @param string $first The name on the card it begins at.
     * @param string $second The name on the card it ends at.
     * @return void
     */
    public function i_draw_a_rectangle_on_the_map(string $first, string $second): void {
        $this->wait_for_map_to_rest();
        $driver = $this->getSession()->getDriver()->getWebDriver();
        // In two moves: the first shows that it is no click.
        $driver->action()->clickAndHold($this->get_map_card($first))->moveByOffset(12, 12)
            ->moveToElement($this->get_map_card($second))->release()->perform();
    }

    /**
     * Drags a line with the mouse from a card of the workspace's map to another, and keeps the button down.
     *
     * While a press relates two, a drag from a card draws a line and moves nothing. As with a row, it takes longer than a
     * hurried press does (QUICK in usetreedrag.ts), which would be one on the card where it began. The button is let go by the
     * step after it.
     *
     * @When I drag a line from the card :first to the card :second
     * @param string $first The name on the card it begins at.
     * @param string $second The name on the card it ends at.
     * @return void
     */
    public function i_drag_a_line_to_the_card(string $first, string $second): void {
        $this->wait_for_map_to_rest();
        $driver = $this->getSession()->getDriver()->getWebDriver();
        // The first move is still on the card, where a hand that trembles draws nothing.
        $driver->action()->clickAndHold($this->get_map_card($first))->moveByOffset(12, 12)
            ->moveToElement($this->get_map_card($second))->perform();
        usleep(400000);
    }

    /**
     * Drags a line with the mouse from a card of the workspace's map to a place where no card is, and keeps the button down.
     *
     * @When I drag a line from the card :name to the empty map
     * @param string $name The name on the card it begins at.
     * @return void
     */
    public function i_drag_a_line_to_the_empty_map(string $name): void {
        $this->wait_for_map_to_rest();
        // The first place, from the middle outwards, with nothing within 40 px of it: beside a card is on the card still. Counted
        // from the middle of what the window shows of the ground, as WebDriver does.
        $place = $this->evaluate_script('return (function() {
            const pane = document.querySelector(".local-dimensions-hubv2-canvas .react-flow__pane");
            const box = pane.getBoundingClientRect();
            const [left, right] = [Math.max(0, box.left), Math.min(window.innerWidth, box.right)];
            const [top, bottom] = [Math.max(0, box.top), Math.min(window.innerHeight, box.bottom)];
            const [x, y] = [Math.floor((left + right) / 2), Math.floor((top + bottom) / 2)];
            const free = (dx, dy) => [[0, 0], [40, 0], [-40, 0], [0, 40], [0, -40], [40, 40], [-40, -40], [40, -40], [-40, 40]]
                .every(([across, down]) => document.elementFromPoint(x + dx + across, y + dy + down) === pane);
            const places = [];
            for (let dx = left - x + 60; dx < right - x - 60; dx += 20) {
                for (let dy = top - y + 60; dy < bottom - y - 60; dy += 20) {
                    places.push([Math.round(dx), Math.round(dy)]);
                }
            }
            places.sort((one, other) => Math.hypot(...one) - Math.hypot(...other));
            return places.find(([dx, dy]) => free(dx, dy)) || null;
        })();');
        if ($place === null) {
            throw new ExpectationException('The map has no empty place to drag to.', $this->getSession());
        }
        $this->getSession()->getDriver()->getWebDriver()->action()->clickAndHold($this->get_map_card($name))->moveByOffset(12, 12)
            ->moveToElement($this->get_map_ground(), (int) $place[0], (int) $place[1])->perform();
        usleep(400000);
    }

    /**
     * Lets go of the line the mouse draws, where it is.
     *
     * @When I let go of the line
     * @return void
     */
    public function i_let_go_of_the_line(): void {
        $this->getSession()->getDriver()->getWebDriver()->action()->release()->perform();
    }

    /**
     * Presses, with the mouse, the line of a relation on the workspace's map.
     *
     * A line hears no pointer: the map looks for the one nearest to a press on its ground. So the press is on the ground, at the
     * line's middle, or at the first place along it that no card covers, once the map stands still. The two are the cards
     * the line joins: for a competency in a closed branch, the card of the branch.
     *
     * @When I press the relation line between :first and :second on the map
     * @param string $first The name on a card.
     * @param string $second The name on the other card.
     * @return void
     */
    public function i_press_the_relation_line(string $first, string $second): void {
        global $DB;
        $ids = array_map(static fn(string $name): int =>
            (int) $DB->get_field('competency', 'id', ['shortname' => $name], MUST_EXIST), [$first, $second]);
        sort($ids);
        [$one, $other] = $ids;
        // Of two that are drawn, or of a card that stands for what is under it, whichever way round its key has them.
        $lines = array_map(
            static fn(string $key): string => '.react-flow__edge[data-id="l-' . $key . '"] path',
            ["{$one}-{$other}", "c{$one}~c{$other}", "c{$other}~c{$one}"]
        );
        // Where to press, counted from the middle of what the window shows of the ground, as WebDriver does.
        $script = 'return (function(lines) {
            const path = document.querySelector(lines);
            const pane = document.querySelector(".local-dimensions-hubv2-canvas .react-flow__pane");
            if (!path || !pane) {
                return null;
            }
            const box = pane.getBoundingClientRect();
            const middle = (from, to, end) => Math.floor((Math.max(0, from) + Math.min(end, to)) / 2);
            const [x, y] = [middle(box.left, box.right, window.innerWidth), middle(box.top, box.bottom, window.innerHeight)];
            const scale = path.getScreenCTM();
            const places = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8].map((part) => {
                const at = path.getPointAtLength(path.getTotalLength() * part);
                return [Math.round(at.x * scale.a + scale.e), Math.round(at.y * scale.d + scale.f)];
            });
            const free = places.find(([left, top]) => document.elementFromPoint(left, top) === pane);
            return free ? [free[0] - x, free[1] - y] : null;
        })(' . json_encode(implode(', ', $lines)) . ');';
        $last = null;
        $place = $this->spin(
            function () use ($script, &$last) {
                $place = $this->evaluate_script($script);
                $still = $place !== null && $place === $last;
                $last = $place;
                return $still ? $place : false;
            },
            [],
            behat_base::get_reduced_timeout(),
            new ExpectationException(
                'No line between "' . $first . '" and "' . $second . '" can be pressed on the map.',
                $this->getSession()
            )
        );
        $this->getSession()->getDriver()->getWebDriver()->action()
            ->moveToElement($this->get_map_ground(), (int) $place[0], (int) $place[1])->click()->perform();
    }

    /**
     * Checks that a card of the workspace's map is in sight from edge to edge: inside the map's own box, by the two rectangles.
     *
     * The map moves for it once its size has been at rest for a moment, so this waits.
     *
     * @Then the card :name should be whole in the map
     * @param string $name The name on the card.
     * @return void
     */
    public function the_card_should_be_whole_in_the_map(string $name): void {
        $label = json_encode("{$name},", JSON_THROW_ON_ERROR);
        $this->spin(
            function () use ($name, $label): bool {
                $whole = $this->evaluate_script(<<<JS
                    return (function() {
                        const map = document.querySelector('.local-dimensions-hubv2-canvas');
                        const card = [...document.querySelectorAll('.react-flow__node')]
                            .find((node) => (node.getAttribute('aria-label') || '').startsWith({$label}));
                        if (!map || !card) {
                            return false;
                        }
                        const [outer, inner] = [map.getBoundingClientRect(), card.getBoundingClientRect()];
                        return inner.left >= outer.left && inner.right <= outer.right
                            && inner.top >= outer.top && inner.bottom <= outer.bottom;
                    })();
                    JS);
                if (!$whole) {
                    throw new ExpectationException('The card "' . $name . '" is not whole in the map.', $this->getSession());
                }
                return true;
            },
            [],
            behat_base::get_reduced_timeout()
        );
    }

    /**
     * Opens a template of the Learning plans tab by its row in the list, and waits until it is the one in the middle.
     *
     * While it is read the one before it stays drawn and answers to nothing, so a press on that would be lost.
     *
     * @When I open the learning plan template :name
     * @param string $name The template's name.
     * @return void
     */
    public function i_open_the_learning_plan_template(string $name): void {
        $this->execute('behat_general::i_click_on', [$name, 'local_dimensions > Plan template']);
        $this->find('xpath', "//*[@data-region='template'][not(.//*[@aria-disabled='true'][@data-action])]"
            . "//h3[normalize-space(.)=" . behat_context_helper::escape($name) . ']');
    }

    /**
     * Presses Tab until the keyboard focus is on an element, as somebody does who has no mouse.
     *
     * Core's own step counts the presses, so every control added on the way would change the scenarios. This one fails where
     * the element is not on the way at all.
     *
     * @When I press Tab until the focus is on the :element :selectortype
     * @param string $element The locator of the element.
     * @param string $selectortype Its selector type.
     * @return void
     */
    public function i_press_tab_until_the_focus_is_on(string $element, string $selectortype): void {
        $xpath = json_encode($this->find($selectortype, $element)->getXpath(), JSON_THROW_ON_ERROR);
        for ($presses = 0; $presses < 80; $presses++) {
            behat_base::type_keys($this->getSession(), [behat_keys::TAB]);
            $there = $this->evaluate_script(<<<JS
                return document.activeElement === document.evaluate({$xpath}, document, null,
                    XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
                JS);
            if ($there) {
                return;
            }
        }
        throw new ExpectationException('Tab does not lead to the "' . $element . '" "' . $selectortype . '".', $this->getSession());
    }

    /**
     * Presses Shift+F10, the keyboard's way to a context menu; core's step for a named key has no F keys.
     *
     * @When I press Shift+F10
     * @return void
     */
    public function i_press_shift_f10(): void {
        behat_base::type_keys($this->getSession(), [behat_keys::SHIFT, behat_keys::F10]);
    }

    /**
     * Presses F8 or Shift+F8, which walk the checker's findings; core's step for a named key has no F keys.
     *
     * @When /^I press (?P<shift_string>Shift\+)?F8$/
     * @param string|null $shift Whether Shift is held, as the step wrote it.
     * @return void
     */
    public function i_press_f8(?string $shift = null): void {
        behat_base::type_keys($this->getSession(), (string) $shift === '' ? [behat_keys::F8] : [behat_keys::SHIFT, behat_keys::F8]);
    }

    /**
     * Copies the address the browser shows, as somebody does who sends it to a colleague.
     *
     * @Given I copy the address of the page
     * @return void
     */
    public function i_copy_the_address_of_the_page(): void {
        $this->copiedaddress = $this->getSession()->getCurrentUrl();
    }

    /**
     * Opens the address copied before, whoever is logged in now.
     *
     * @When I open the address copied
     * @return void
     */
    public function i_open_the_address_copied(): void {
        if ($this->copiedaddress === null) {
            throw new ExpectationException('No address was copied.', $this->getSession());
        }
        $this->execute('behat_general::i_visit', [$this->copiedaddress]);
    }

    /**
     * Checks that two competencies hold the same data: their own fields, their custom fields and their files.
     *
     * What two competencies cannot share is left out: ids, the ID number, their place among their siblings and the
     * times. A step that compared two empty competencies would prove nothing, so each must have custom field data, a
     * description and an image.
     *
     * @Then competencies :first and :second should hold the same data, custom fields and files
     * @param string $first The idnumber of one competency.
     * @param string $second The idnumber of the other.
     * @return void
     */
    public function competencies_should_hold_the_same(string $first, string $second): void {
        $one = $this->get_competency_content($this->get_competency_id_by_idnumber($first));
        $other = $this->get_competency_content($this->get_competency_id_by_idnumber($second));
        if ($one['fields']['description'] === '' || !$one['customfields'] || !$one['files']) {
            throw new ExpectationException('Competency "' . $first . '" holds too little to compare.', $this->getSession());
        }
        foreach ($one as $part => $content) {
            if ($content !== $other[$part]) {
                throw new ExpectationException(
                    'The ' . $part . ' of "' . $first . '" and "' . $second . '" differ: '
                        . json_encode($content) . ' and ' . json_encode($other[$part]),
                    $this->getSession()
                );
            }
        }
    }

    /**
     * What a competency holds, without what is its alone.
     *
     * @param int $competencyid The competency.
     * @return array Its fields, its custom fields' data by shortname, and its files by area and name.
     */
    protected function get_competency_content(int $competencyid): array {
        global $DB;

        $fields = (array) $DB->get_record('competency', ['id' => $competencyid], '*', MUST_EXIST);
        foreach (['id', 'idnumber', 'sortorder', 'timecreated', 'timemodified'] as $own) {
            unset($fields[$own]);
        }

        $customfields = $DB->get_records_sql(
            "SELECT f.shortname, d.intvalue, d.decvalue, d.shortcharvalue, d.charvalue, d.value, d.valueformat,
                    d.valuetrust, d.contextid
               FROM {customfield_data} d
               JOIN {customfield_field} f ON f.id = d.fieldid
               JOIN {customfield_category} c ON c.id = f.categoryid
              WHERE d.instanceid = :instanceid AND c.component = :component AND c.area = :area
           ORDER BY f.shortname",
            ['instanceid' => $competencyid, 'component' => 'local_dimensions', 'area' => 'competency']
        );

        $files = [];
        $storage = get_file_storage();
        foreach (['bgimage', 'cardimage'] as $type) {
            $area = \local_dimensions\picture_manager::get_filearea('competency', $type);
            $stored = $storage->get_area_files(
                \core\context\system::instance()->id,
                'local_dimensions',
                $area,
                $competencyid,
                'filename',
                false
            );
            foreach ($stored as $file) {
                $files[$area . $file->get_filepath() . $file->get_filename()] = $file->get_contenthash();
            }
        }

        return [
            'fields' => $fields,
            'customfields' => array_map(static fn(\stdClass $row): array => (array) $row, $customfields),
            'files' => $files,
        ];
    }

    /**
     * The core_competency data generator.
     *
     * @return \core_competency_generator
     */
    protected function get_competency_generator(): \core_competency_generator {
        return \testing_util::get_data_generator()->get_plugin_generator('core_competency');
    }

    /**
     * The id of a user's competency record, created when the user has none yet.
     *
     * @param string $username The learner.
     * @param string $idnumber The competency idnumber.
     * @return int
     */
    protected function get_user_competency_id(string $username, string $idnumber): int {
        global $DB;

        $userid = (int) $DB->get_field('user', 'id', ['username' => $username], MUST_EXIST);
        $competencyid = $this->get_competency_id_by_idnumber($idnumber);
        $existing = \core_competency\user_competency::get_record(['userid' => $userid, 'competencyid' => $competencyid]);
        if ($existing) {
            return (int) $existing->get('id');
        }

        return (int) $this->get_competency_generator()->create_user_competency([
            'userid' => $userid,
            'competencyid' => $competencyid,
        ])->get('id');
    }

    /**
     * The id of a learning plan, looked up by name.
     *
     * @param string $name The learning plan name.
     * @return int
     */
    protected function get_plan_id_by_name(string $name): int {
        global $DB;

        return (int) $DB->get_field('competency_plan', 'id', ['name' => $name], MUST_EXIST);
    }

    /**
     * A course category's id from its idnumber.
     *
     * @param string $idnumber The category's idnumber.
     * @return int The id.
     * @throws Exception When no category has it.
     */
    protected function get_category_id(string $idnumber): int {
        global $DB;
        $id = $DB->get_field('course_categories', 'id', ['idnumber' => $idnumber]);
        if (!$id) {
            throw new Exception('No course category has the idnumber "' . $idnumber . '".');
        }
        return (int) $id;
    }

    /**
     * The id of a competency, looked up by idnumber.
     *
     * @param string $idnumber The competency idnumber.
     * @return int
     */
    protected function get_competency_id_by_idnumber(string $idnumber): int {
        global $DB;

        return (int) $DB->get_field('competency', 'id', ['idnumber' => $idnumber], MUST_EXIST);
    }

    /**
     * The id of a competency framework, looked up by idnumber.
     *
     * @param string $idnumber The framework idnumber.
     * @return int
     */
    protected function get_framework_id_by_idnumber(string $idnumber): int {
        global $DB;

        return (int) $DB->get_field('competency_framework', 'id', ['idnumber' => $idnumber], MUST_EXIST);
    }
}
