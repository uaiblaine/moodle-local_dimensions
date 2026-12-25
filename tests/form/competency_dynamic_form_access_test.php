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

/**
 * The competency modal resolves its context from the competency being edited, not only from the posted framework.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers     \local_dimensions\form\competency_dynamic_form
 */
final class competency_dynamic_form_access_test extends \advanced_testcase {
    /**
     * Two categories, each with a framework and a competency; the current user manages competencies in A only.
     *
     * @return array Keys: fwa, fwb, compa, compb (ids).
     */
    private function build_fixture(): array {
        $this->resetAfterTest();
        $this->setAdminUser();
        $dg = $this->getDataGenerator();
        $lpg = $dg->get_plugin_generator('core_competency');
        $catctx = [];
        $out = [];
        foreach (['a', 'b'] as $key) {
            $category = $dg->create_category();
            $catctx[$key] = \context_coursecat::instance((int) $category->id);
            $framework = $lpg->create_framework(['contextid' => $catctx[$key]->id]);
            $competency = $lpg->create_competency([
                'competencyframeworkid' => $framework->get('id'),
                'shortname' => 'Competency ' . strtoupper($key),
            ]);
            $out['fw' . $key] = (int) $framework->get('id');
            $out['comp' . $key] = (int) $competency->get('id');
        }

        $user = $dg->create_user();
        $roleid = $dg->create_role();
        assign_capability('moodle/competency:competencymanage', CAP_ALLOW, $roleid, $catctx['a']->id);
        role_assign($roleid, (int) $user->id, $catctx['a']->id);
        $this->setUser($user);
        return $out;
    }

    /**
     * Build the form the way core's dynamic form web service does.
     *
     * @param array $data The posted values.
     * @return competency_dynamic_form
     */
    private function open_form(array $data): competency_dynamic_form {
        return new competency_dynamic_form(null, null, 'post', '', [], true, $data, true);
    }

    /**
     * A competency of another category cannot be opened by naming one's own framework beside it.
     *
     * @return void
     */
    public function test_foreign_competency_with_own_framework_is_refused(): void {
        $f = $this->build_fixture();

        $this->expectException(\invalid_parameter_exception::class);
        $this->open_form(['id' => $f['compb'], 'competencyframeworkid' => $f['fwa']]);
    }

    /**
     * A competency of another category, with its true framework, is refused for want of the capability.
     *
     * @return void
     */
    public function test_foreign_competency_with_its_own_framework_lacks_the_capability(): void {
        $f = $this->build_fixture();

        $this->expectException(\required_capability_exception::class);
        $this->open_form(['id' => $f['compb'], 'competencyframeworkid' => $f['fwb']]);
    }

    /**
     * A competency id that does not exist is refused.
     *
     * @return void
     */
    public function test_missing_competency_is_refused(): void {
        $f = $this->build_fixture();

        $this->expectException(\dml_missing_record_exception::class);
        $this->open_form(['id' => $f['compb'] + 1000, 'competencyframeworkid' => $f['fwa']]);
    }

    /**
     * The control: the manager of A opens A's competency and the form loads its fields.
     *
     * @return void
     */
    public function test_own_competency_loads(): void {
        $f = $this->build_fixture();

        $form = $this->open_form(['id' => $f['compa'], 'competencyframeworkid' => $f['fwa']]);
        $form->set_data_for_dynamic_submission();
        $this->assertStringContainsString('value="Competency A"', $form->render());
    }

    /**
     * An ID number the structure already uses is refused with a sentence, not with the key of a string core lacks.
     *
     * @return void
     */
    public function test_a_taken_id_number_is_named_in_words(): void {
        global $DB;
        $f = $this->build_fixture();
        $DB->set_field('competency', 'idnumber', 'TAKEN', ['id' => $f['compa']]);

        $form = $this->open_form(['id' => 0, 'competencyframeworkid' => $f['fwa'], 'parentid' => 0]);
        $data = ['id' => 0, 'competencyframeworkid' => $f['fwa'], 'shortname' => 'Another', 'idnumber' => 'TAKEN'];
        $errors = $form->validation($data, []);

        $this->assertSame(get_string('idnumbertaken'), $errors['idnumber']);
        $this->assertStringNotContainsString('[[', $errors['idnumber']);
        $this->assertDebuggingNotCalled();
        $this->assertArrayNotHasKey('idnumber', $form->validation(array_merge($data, ['idnumber' => 'FREE']), []), 'Control');
    }

    /**
     * The form carries, for the parents it offers, which have a completion rule core would reset.
     *
     * Change that must make it fail: leave the stored parent, or the names, out of the notice's data.
     *
     * @return void
     */
    public function test_the_form_names_the_parents_whose_rule_a_new_parent_resets(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $lpg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $lpg->create_framework();
        $create = fn(string $name, int $parentid = 0): int => (int) $lpg->create_competency([
            'competencyframeworkid' => $framework->get('id'),
            'shortname' => $name,
            'parentid' => $parentid,
        ])->get('id');
        $ruled = $create('Rules & "more"');
        $plain = $create('No rule');
        $child = $create('Child', $ruled);
        // Set last: core resets a parent's rule when a child is created under it.
        \core_competency\api::update_competency((object) [
            'id' => $ruled,
            'ruletype' => \core_competency\competency_rule_all::class,
            'ruleoutcome' => \core_competency\competency::OUTCOME_COMPLETE,
        ]);

        foreach (['edit' => $child, 'add' => 0] as $case => $id) {
            $form = $this->open_form(['id' => $id, 'competencyframeworkid' => (int) $framework->get('id'), 'parentid' => $ruled]);
            $form->set_data_for_dynamic_submission();
            $html = $form->render();
            $this->assertSame(1, preg_match('/<div[^>]*data-region="parent-rule-notice"[^>]*>/', $html, $tag), $case);
            $this->assertStringContainsString('data-competencyid="' . $id . '"', $tag[0], $case);
            $this->assertStringContainsString('data-parentid="' . ($id ? $ruled : 0) . '"', $tag[0], $case);
            $this->assertSame(1, preg_match('/data-rules="([^"]*)"/', $tag[0], $data), $case);
            $rules = json_decode(html_entity_decode($data[1], ENT_QUOTES), true);
            $this->assertSame([$ruled => 'Rules & "more"'], $rules, $case);
            $this->assertArrayNotHasKey($plain, $rules, $case);
        }
    }

    /**
     * The parent list draws the tree: each competency under its own parent, siblings in their order, and the
     * competency being edited left out with everything under it.
     *
     * @return void
     */
    public function test_the_parents_are_listed_as_a_tree(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $lpg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $fwid = (int) $lpg->create_framework()->get('id');
        $ids = [];
        foreach (['A' => 0, 'B' => 0, 'B1' => 'B', 'A1' => 'A', 'A1x' => 'A1', 'A2' => 'A'] as $name => $parent) {
            $ids[$name] = (int) $lpg->create_competency([
                'competencyframeworkid' => $fwid,
                'shortname' => $name,
                'parentid' => $parent ? $ids[$parent] : 0,
            ])->get('id');
        }
        $listed = function (array $data): array {
            $form = $this->open_form($data);
            $select = (new \ReflectionProperty(\moodleform::class, '_form'))->getValue($form)->getElement('parentid');
            return array_slice(array_map(static fn(array $option): string => $option['text'], $select->_options), 1);
        };

        $this->assertSame(
            ['A', '— A1', '— — A1x', '— A2', 'B', '— B1'],
            $listed(['id' => 0, 'competencyframeworkid' => $fwid])
        );
        $this->assertSame(['A', '— A2', 'B', '— B1'], $listed(['id' => $ids['A1'], 'competencyframeworkid' => $fwid]));
    }
}
