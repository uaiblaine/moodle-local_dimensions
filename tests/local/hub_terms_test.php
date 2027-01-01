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
 * Local Dimensions - Tests for the words the hub uses
 *
 * @package    local_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use PHPUnit\Framework\Attributes\CoversNothing;

/**
 * The hub calls one thing by one name: the tree, the relation between two competencies, and the two sections of the
 * competency's form.
 *
 * @package    local_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversNothing]
final class hub_terms_test extends \basic_testcase {
    /**
     * The strings of one language.
     *
     * @param string $lang The language's directory.
     * @return array The strings, by identifier.
     */
    private function strings(string $lang): array {
        $string = [];
        include(__DIR__ . "/../../lang/{$lang}/local_dimensions.php");
        $this->assertNotEmpty($string, "No string of {$lang} was read.");
        return $string;
    }

    /**
     * The strings holding a word, whatever its case.
     *
     * @param array $strings The strings, by identifier.
     * @param string $prefix What their identifiers start with.
     * @param string $word The word.
     * @return string[] Their identifiers.
     */
    private function holding(array $strings, string $prefix, string $word): array {
        return array_keys(array_filter(
            $strings,
            static fn(string $value, string $id): bool => str_starts_with($id, $prefix) && mb_stripos($value, $word) !== false,
            ARRAY_FILTER_USE_BOTH
        ));
    }

    /**
     * A relation is "related" in both languages, never also "referenced".
     *
     * Changes that must make it fail: say 'não foi referenciada a "{$a->b}"' or 'Desfazer a referência' in lang/pt_br.
     *
     * @return void
     */
    public function test_a_relation_has_one_name(): void {
        $words = [
            'en' => ['related', ['referenced', 'reference to']],
            'pt_br' => ['relacionada', ['referenciada', 'referência']],
        ];
        foreach ($words as $lang => [$name, $others]) {
            $strings = $this->strings($lang);
            $this->assertContains('hubv2_rel_made', $this->holding($strings, 'hubv2_rel_', $name));
            foreach ($others as $other) {
                $this->assertSame([], $this->holding($strings, 'hubv2_', $other), $lang);
            }
        }
    }

    /**
     * In Portuguese the tree is "árvore" everywhere, its English name nowhere.
     *
     * Change that must make it fail: call hubv2_cmd_viewoutline 'Mostrar o outline' in lang/pt_br.
     *
     * @return void
     */
    public function test_the_tree_has_one_name_in_portuguese(): void {
        $strings = $this->strings('pt_br');
        $this->assertContains('hubv2_cmd_viewoutline', $this->holding($strings, 'hubv2_', 'árvore'));
        $this->assertSame([], $this->holding($strings, '', 'outline'));
    }

    /**
     * In Portuguese the parent of a competency is "pai" everywhere, as in the forms and in the warnings, and "mãe" nowhere.
     *
     * Change that must make it fail: have hubv2_keys_close say 'Fechar, ou ir para a mãe' in lang/pt_br.
     *
     * @return void
     */
    public function test_a_parent_has_one_name_in_portuguese(): void {
        $strings = $this->strings('pt_br');
        $this->assertContains('hubv2_reparent', $this->holding($strings, 'hubv2_', 'pai'));
        $this->assertSame([], $this->holding($strings, '', 'mãe'));
    }

    /**
     * The form's section with the colours is the one called "Aparência", and the section on behaviour is not.
     *
     * Change that must make it fail: swap the two values in lang/pt_br.
     *
     * @return void
     */
    public function test_the_form_sections_say_what_they_hold(): void {
        $strings = $this->strings('pt_br');
        $this->assertSame('Aparência', $strings['fieldcategory_look']);
        $this->assertSame('Comportamento', $strings['fieldcategory_feel']);
    }
}
