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

namespace local_dimensions\form;

use core_competency\api;
use core_competency\competency;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * What the competency form does with its parent when the tree changed under it.
 *
 * Core resets the completion rules of the parents a competency leaves and joins, so a form left open must not move what
 * nobody asked to move, nor erase a rule nobody was told of.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(competency_dynamic_form::class)]
final class competency_form_parent_test extends \advanced_testcase {
    /** @var string A rule core has. */
    private const string RULE = \core_competency\competency_rule_all::class;

    /** @var competency[] The competencies of the framework, by idnumber. */
    private array $tree = [];

    /**
     * Three domains and a leaf under the first.
     *
     * @return void
     */
    private function tree(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $frameworkid = (int) $ccg->create_framework()->get('id');
        foreach (['A' => '', 'B' => '', 'C' => '', 'X' => 'A'] as $idnumber => $parent) {
            $this->tree[$idnumber] = $ccg->create_competency([
                'competencyframeworkid' => $frameworkid,
                'shortname' => $idnumber === 'B' ? 'B & co' : $idnumber,
                'idnumber' => $idnumber,
                'parentid' => $parent === '' ? 0 : (int) $this->tree[$parent]->get('id'),
            ]);
        }
    }

    /**
     * The id of a competency.
     *
     * @param string $idnumber Its idnumber, '' for the top level.
     * @return int
     */
    private function id(string $idnumber): int {
        return $idnumber === '' ? 0 : (int) $this->tree[$idnumber]->get('id');
    }

    /**
     * Give a competency a rule, as another manager would.
     *
     * @param string $idnumber The competency.
     * @return void
     */
    private function rule(string $idnumber): void {
        $record = competency::get_record(['id' => $this->id($idnumber)]);
        $record->set('ruletype', self::RULE);
        $record->set('ruleoutcome', competency::OUTCOME_COMPLETE);
        $record->update();
        $this->assertSame(self::RULE, $this->stored($idnumber)->get('ruletype'));
    }

    /**
     * A competency as it is stored now.
     *
     * @param string $value What it goes by.
     * @param string $field The field that holds it.
     * @return competency
     */
    private function stored(string $value, string $field = 'idnumber'): competency {
        return competency::get_record([$field => $value], MUST_EXIST);
    }

    /**
     * Ask core's web service for the form, or send it.
     *
     * @param array $data What is sent.
     * @return array The answer.
     */
    private function call(array $data): array {
        $_POST['sesskey'] = sesskey();
        return \core_form\external\dynamic_form::execute(competency_dynamic_form::class, http_build_query($data, '', '&'));
    }

    /**
     * What a form would send as it stands: the hidden fields it was drawn with, and its parent.
     *
     * @param string $html The form.
     * @param array $typed What the person changed.
     * @return array
     */
    private function post(string $html, array $typed): array {
        $document = new \DOMDocument();
        libxml_use_internal_errors(true);
        $document->loadHTML('<?xml encoding="utf-8"?>' . $html);
        libxml_clear_errors();
        $xpath = new \DOMXPath($document);
        $sent = [];
        foreach (['id', 'competencyframeworkid', 'drawnparentid', 'drawnrules', 'shortname', 'idnumber'] as $name) {
            $sent[$name] = $xpath->evaluate("string(//input[@name='{$name}']/@value)");
        }
        $sent['parentid'] = $xpath->evaluate("string(//select[@name='parentid']/option[@selected]/@value)");
        $sent['description'] = ['text' => '', 'format' => FORMAT_HTML];
        return competency_dynamic_form::mock_generate_submit_keys($typed + $sent);
    }

    /**
     * The form of a competency, or of a new one, as it is drawn now.
     *
     * @param string $idnumber The competency, '' for a new one.
     * @param string $parent The parent it is opened with.
     * @return string HTML
     */
    private function draw(string $idnumber, string $parent): string {
        $answer = $this->call([
            'id' => $this->id($idnumber),
            'competencyframeworkid' => (int) $this->tree['A']->get('competencyframeworkid'),
            'parentid' => $this->id($parent),
        ]);
        $this->assertFalse($answer['submitted']);
        return $answer['html'];
    }

    /**
     * A name corrected in a form left open over another manager's move leaves the move and the new parent's rule alone.
     * The control moves the competency by choosing another parent, and core resets the rules then.
     *
     * Change that must make it fail: compare the chosen parent with the stored one alone, as before.
     *
     * @return void
     */
    public function test_a_parent_nobody_touched_is_not_moved_back(): void {
        $this->tree();
        $form = $this->draw('X', 'A');
        api::set_parent_competency($this->id('X'), $this->id('B'));
        $this->rule('B');
        $this->rule('A');

        $answer = $this->call($this->post($form, ['shortname' => 'Corrected']));
        $this->assertTrue($answer['submitted']);
        $this->assertSame('Corrected', $this->stored('X')->get('shortname'));
        $this->assertSame($this->id('B'), (int) $this->stored('X')->get('parentid'));
        $this->assertSame(self::RULE, $this->stored('B')->get('ruletype'));
        $this->assertSame(self::RULE, $this->stored('A')->get('ruletype'));

        $answer = $this->call($this->post($this->draw('X', 'B'), ['parentid' => $this->id('A')]));
        $this->assertTrue($answer['submitted']);
        $this->assertSame($this->id('A'), (int) $this->stored('X')->get('parentid'));
        $this->assertNull($this->stored('B')->get('ruletype'));
    }

    /**
     * A parent chosen in a form left open over another manager's move is refused once, on its field and naming where the
     * competency is; the form drawn again, sent as it is, moves it.
     *
     * @return void
     */
    public function test_a_parent_chosen_over_a_move_is_asked_again(): void {
        $this->tree();
        $form = $this->draw('X', 'A');
        api::set_parent_competency($this->id('X'), $this->id('B'));

        $answer = $this->call($this->post($form, ['parentid' => $this->id('C')]));
        $this->assertFalse($answer['submitted']);
        $this->assertStringContainsString(
            get_string('competency_parent_moved', 'local_dimensions', 'B &#38; co'),
            str_replace('&amp;', '&#38;', $answer['html'])
        );
        $this->assertSame($this->id('B'), (int) $this->stored('X')->get('parentid'));

        $again = $this->post($answer['html'], []);
        $this->assertSame((string) $this->id('C'), $again['parentid']);
        $this->assertSame((string) $this->id('B'), $again['drawnparentid']);
        $this->assertTrue($this->call($again)['submitted']);
        $this->assertSame($this->id('C'), (int) $this->stored('X')->get('parentid'));
    }

    /**
     * A rule set on the parent after the form was drawn is not erased by a new competency without a word: refused once,
     * the parent named, then saved. One that was there when the form was drawn (the control) was on it already.
     *
     * @return void
     */
    public function test_a_rule_set_since_is_said_before_it_is_erased(): void {
        $this->tree();
        $new = ['shortname' => 'New', 'idnumber' => 'NEW'];
        $form = $this->draw('', 'A');
        $this->rule('A');

        $answer = $this->call($this->post($form, $new));
        $this->assertFalse($answer['submitted']);
        $this->assertStringContainsString('got a completion rule', $answer['html']);
        $this->assertFalse(competency::record_exists_select('idnumber = :idnumber', ['idnumber' => 'NEW']));
        $this->assertSame(self::RULE, $this->stored('A')->get('ruletype'));
        $this->assertTrue($this->call($this->post($answer['html'], []))['submitted']);
        $this->assertSame($this->id('A'), (int) $this->stored('NEW')->get('parentid'));
        $this->assertNull($this->stored('A')->get('ruletype'));

        $this->rule('A');
        $known = $this->draw('', 'A');
        $this->assertTrue($this->call($this->post($known, ['shortname' => 'Other', 'idnumber' => 'OTHER']))['submitted']);
    }

    /**
     * The form drawn again after a refusal names every rule its next save removes, those the refusal did not speak of
     * included: its notice has them all, with the parent the competency is under now, and the script that paints it.
     *
     * Change that must make it fail: draw the form again without its script.
     *
     * @return void
     */
    public function test_the_form_drawn_again_names_every_rule(): void {
        $this->tree();
        $form = $this->draw('X', 'A');
        api::set_parent_competency($this->id('X'), $this->id('B'));
        $this->rule('B');
        $this->rule('C');

        $answer = $this->call($this->post($form, ['parentid' => $this->id('C')]));
        $this->assertFalse($answer['submitted']);
        $document = new \DOMDocument();
        libxml_use_internal_errors(true);
        $document->loadHTML('<?xml encoding="utf-8"?>' . $answer['html']);
        libxml_clear_errors();
        $notice = (new \DOMXPath($document))->query('//*[@data-region="parent-rule-notice"]')->item(0);
        $this->assertSame((string) $this->id('B'), $notice->getAttribute('data-parentid'));
        $rules = json_decode($notice->getAttribute('data-rules'), true);
        $this->assertSame([$this->id('B') => 'B & co', $this->id('C') => 'C'], $rules);
        $this->assertStringContainsString('local_dimensions/central/rule_reset', $answer['javascript']);
        $this->assertSame((string) $this->id('C'), $this->post($answer['html'], [])['parentid']);
    }

    /**
     * A form refused for another field, by its own check or by a rule of the field, is drawn with the parent the competency
     * is under now and the rules of now, which its notice names: with the old parent, the notice would speak of a move that
     * the save does not make. A button that saves nothing checks nothing: what was sent stays, for the save to ask about.
     *
     * Changes that must make it fail: show the parent as it is now only when the refusal is the parent's; do so for a form
     * nothing refused.
     *
     * @return void
     */
    public function test_a_form_refused_for_another_field_shows_the_parent_of_now(): void {
        $this->tree();
        $form = $this->draw('X', 'A');
        api::set_parent_competency($this->id('X'), $this->id('B'));
        $this->rule('B');

        foreach ([['idnumber' => 'C'], ['shortname' => '']] as $refused) {
            $answer = $this->call($this->post($form, $refused));
            $this->assertFalse($answer['submitted']);
            $again = $this->post($answer['html'], ['idnumber' => 'X', 'shortname' => 'X']);
            $this->assertSame((string) $this->id('B'), $again['parentid']);
            $this->assertSame((string) $this->id('B'), $again['drawnparentid']);
            $this->assertSame((string) $this->id('B'), $again['drawnrules']);
        }
        $this->assertTrue($this->call($again)['submitted']);
        $this->assertSame($this->id('B'), (int) $this->stored('X')->get('parentid'));
        $this->assertSame(self::RULE, $this->stored('B')->get('ruletype'));

        $post = $this->post($form, ['parentid' => $this->id('C')]);
        $unchecked = new class (null, null, 'post', '', [], true, $post, true) extends competency_dynamic_form {
            #[\Override]
            protected function get_form_identifier() {
                return str_replace('\\', '_', competency_dynamic_form::class);
            }

            #[\Override]
            public function no_submit_button_pressed() {
                return true;
            }
        };
        $unchecked->set_data_for_dynamic_submission();
        $kept = $this->post($unchecked->render(), []);
        $this->assertSame([(string) $this->id('C'), $post['drawnparentid']], [$kept['parentid'], $kept['drawnparentid']]);
        $this->assertStringContainsString(
            get_string('competency_parent_moved', 'local_dimensions', 'B &#38; co'),
            str_replace('&amp;', '&#38;', $this->call($kept)['html'])
        );
    }

    /**
     * A competency of another framework, with a rule, which no form of this one may name or touch.
     *
     * @return competency
     */
    private function elsewhere(): competency {
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        return $ccg->create_competency([
            'competencyframeworkid' => (int) $ccg->create_framework()->get('id'),
            'shortname' => 'Elsewhere',
            'ruletype' => self::RULE,
            'ruleoutcome' => competency::OUTCOME_COMPLETE,
        ]);
    }

    /**
     * A parent the form no longer offers, one deleted while it was open or of another framework, is no choice of the top
     * level: the save is refused on the field, in the same words for both, the competency stays where it is, and the
     * form drawn again shows it there. The control chooses the top.
     *
     * @return void
     */
    public function test_a_parent_not_offered_moves_nothing(): void {
        $this->tree();
        $foreign = $this->elsewhere();
        $form = $this->draw('X', 'A');
        $gone = $this->id('C');
        api::delete_competency($gone);
        foreach ([$gone, (int) $foreign->get('id')] as $parentid) {
            $answer = $this->call($this->post($form, ['parentid' => $parentid, 'shortname' => 'Typed']));
            $this->assertFalse($answer['submitted']);
            $this->assertStringContainsString(get_string('competency_parent_gone', 'local_dimensions'), $answer['html']);
            $this->assertStringNotContainsString('Elsewhere', $answer['html']);
            $this->assertStringNotContainsString('value="' . $parentid . '"', $answer['html']);
            $this->assertSame('X', $this->stored('X')->get('shortname'));
            $this->assertSame($this->id('A'), (int) $this->stored('X')->get('parentid'));
            // Drawn where it stands and with what was typed: sent as it is, it moves nothing.
            $again = $this->post($answer['html'], []);
            $this->assertSame([(string) $this->id('A'), 'Typed'], [$again['parentid'], $again['shortname']]);
        }
        $this->assertTrue($this->call($again)['submitted']);
        $this->assertSame($this->id('A'), (int) $this->stored('Typed', 'shortname')->get('parentid'));
        $this->assertSame(self::RULE, competency::get_record(['id' => $foreign->get('id')])->get('ruletype'));

        $this->assertTrue($this->call($this->post($this->draw('X', 'A'), ['parentid' => 0]))['submitted']);
        $this->assertSame(0, (int) $this->stored('X')->get('parentid'));
    }

    /**
     * A new competency whose parent was deleted while its form was open, or is of another framework, is not created at
     * the top level: it is refused on the field, and nothing is stored. The control chooses the top.
     *
     * @return void
     */
    public function test_a_new_competency_under_a_parent_that_is_gone_is_refused(): void {
        $this->tree();
        $foreign = $this->elsewhere();
        $new = ['shortname' => 'New', 'idnumber' => 'NEW'];
        $form = $this->draw('', 'C');
        $gone = $this->id('C');
        api::delete_competency($gone);
        foreach ([$gone, (int) $foreign->get('id')] as $parentid) {
            $post = $this->post($form, $new + ['parentid' => $parentid]);
            $this->assertSame((string) $parentid, (string) $post['parentid']);
            $answer = $this->call($post);
            $this->assertFalse($answer['submitted']);
            $this->assertStringContainsString(get_string('competency_parent_gone', 'local_dimensions'), $answer['html']);
            $this->assertStringNotContainsString('Elsewhere', $answer['html']);
            $this->assertFalse(competency::record_exists_select('idnumber = :idnumber', ['idnumber' => 'NEW']));
        }

        $this->assertTrue($this->call($this->post($answer['html'], ['parentid' => 0]))['submitted']);
        $this->assertSame(0, (int) $this->stored('NEW')->get('parentid'));
    }

    /**
     * A form left open keeps saving when the parent it was drawn with is gone and its competency is elsewhere: nobody chose
     * a parent, so nothing is refused and nothing moves. Refused for another field, it is drawn where the competency is,
     * and not at the top level, which would be saved next.
     *
     * Changes that must make it fail: refuse the untouched parent as if it were chosen; draw the form again without the
     * stored parent.
     *
     * @return void
     */
    public function test_a_parent_nobody_touched_that_is_gone_is_no_choice(): void {
        $this->tree();
        $form = $this->draw('X', 'A');
        api::set_parent_competency($this->id('X'), $this->id('B'));
        api::delete_competency($this->id('A'));
        $this->rule('B');

        // An ID number that is taken: the error is that field's, and none is the parent's.
        $answer = $this->call($this->post($form, ['shortname' => 'Typed', 'idnumber' => 'C']));
        $this->assertFalse($answer['submitted']);
        $this->assertStringContainsString(get_string('idnumbertaken', 'error'), $answer['html']);
        $this->assertStringNotContainsString(get_string('competency_parent_gone', 'local_dimensions'), $answer['html']);
        $again = $this->post($answer['html'], ['idnumber' => 'X']);
        $this->assertSame([(string) $this->id('B'), (string) $this->id('B')], [$again['parentid'], $again['drawnparentid']]);

        foreach ([$this->post($form, ['shortname' => 'First']), ['shortname' => 'Second'] + $again] as $post) {
            $this->assertTrue($this->call($post)['submitted']);
            $this->assertSame($post['shortname'], $this->stored('X')->get('shortname'));
            $this->assertSame($this->id('B'), (int) $this->stored('X')->get('parentid'));
            $this->assertSame(self::RULE, $this->stored('B')->get('ruletype'));
        }

        // Control: the same parent, chosen in a form drawn with another, is refused.
        $answer = $this->call($this->post($this->draw('X', 'B'), ['parentid' => $this->id('A')]));
        $this->assertFalse($answer['submitted']);
        $this->assertStringContainsString(get_string('competency_parent_gone', 'local_dimensions'), $answer['html']);
    }

    /**
     * The form of a new competency is not drawn for a parent that is gone, or is of another framework: the select would show
     * the top level, and the save would go there. The controls are a parent that is there, and the top level.
     *
     * @return void
     */
    public function test_a_form_under_a_parent_that_is_gone_is_not_drawn(): void {
        $this->tree();
        $foreign = $this->elsewhere();
        $gone = $this->id('C');
        api::delete_competency($gone);
        $args = ['id' => 0, 'competencyframeworkid' => (int) $this->tree['A']->get('competencyframeworkid')];
        foreach ([$gone, (int) $foreign->get('id')] as $parentid) {
            try {
                $this->call($args + ['parentid' => $parentid]);
                $this->fail('A form was drawn.');
            } catch (\moodle_exception $e) {
                $this->assertSame('competency_add_parent_gone', $e->errorcode);
                $this->assertStringNotContainsString('Elsewhere', $e->getMessage());
            }
        }
        foreach ([$this->id('A'), 0] as $parentid) {
            $form = $this->post($this->call($args + ['parentid' => $parentid])['html'], []);
            $this->assertSame((string) $parentid, $form['parentid']);
        }
    }

    /**
     * A move is refused once for a rule set since on the parent it leaves, as on the one it joins.
     *
     * @return void
     */
    public function test_a_move_says_the_rule_of_the_parent_it_leaves(): void {
        $this->tree();
        $form = $this->draw('X', 'A');
        $this->rule('A');

        $answer = $this->call($this->post($form, ['parentid' => $this->id('C')]));
        $this->assertFalse($answer['submitted']);
        $this->assertStringContainsString('got a completion rule', $answer['html']);
        $this->assertSame($this->id('A'), (int) $this->stored('X')->get('parentid'));
        $this->assertTrue($this->call($this->post($answer['html'], []))['submitted']);
        $this->assertSame($this->id('C'), (int) $this->stored('X')->get('parentid'));
    }
}
