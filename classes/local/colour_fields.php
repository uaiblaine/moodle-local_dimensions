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
 * The two colour fields of the hub's competency and learning plan template forms, with their contrast panel.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use local_dimensions\constants;

/**
 * Lays the colour fields out beside the panel that measures them.
 *
 * The page does the rest: core's react_autoinit mounts js/esm/src/hubv2/ColourFields.tsx in the element drawn here, in
 * whatever window the form is shown. Without JavaScript the fields are core's own.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
final class colour_fields {
    /** @var string The name of the element that closes the two columns, by which fields are put before it. */
    private const string END = 'local_dimensions_colourfields';

    /** @var string[] The fields that stand in the panel's column when they follow the colours in the form. */
    private const array BESIDE = [constants::CFIELD_TAG1, constants::CFIELD_TAG2, constants::CFIELD_TYPE];

    /**
     * Put the colour fields in a column of their own, the panel beside it.
     *
     * The text colour goes right after the background's, wherever an administrator has ordered it, and the narrow fields
     * that follow stay under them. Everything is within one section of the form: a field of another is not moved, but
     * for that one. Nothing is done in a form with neither colour.
     *
     * @param \MoodleQuickForm $mform The form, its custom fields already defined.
     * @return void
     */
    public static function lay_out(\MoodleQuickForm $mform): void {
        $background = 'customfield_' . constants::CFIELD_CUSTOMBGCOLOR;
        $text = 'customfield_' . constants::CFIELD_CUSTOMTEXTCOLOR;
        $colours = array_values(array_filter([$background, $text], $mform->elementExists(...)));
        if ($colours === []) {
            return;
        }

        $end = $mform->createElement('html', self::render($background, $text) . '</div>');
        $end->setName(self::END);
        $column = array_merge($colours, self::following($mform, $colours));
        $mform->insertElementBefore($end, $colours[0]);
        foreach ($column as $name) {
            self::move($mform, $name);
        }
        $start = $mform->createElement(
            'html',
            '<div class="local-dimensions-colour-layout"><div class="local-dimensions-colour-column">'
        );
        $start->setName(self::END . '_start');
        $mform->insertElementBefore($start, $colours[0]);
    }

    /**
     * The narrow fields that follow the first colour without another field between them.
     *
     * @param \MoodleQuickForm $mform The form.
     * @param string[] $colours The names of the colour fields it has.
     * @return string[] Their names, in the form's order.
     */
    private static function following(\MoodleQuickForm $mform, array $colours): array {
        $names = array_map(static fn($element): string => (string) $element->getName(), array_values($mform->_elements));
        $beside = array_map(static fn(string $shortname): string => 'customfield_' . $shortname, self::BESIDE);
        $following = [];
        foreach (array_slice($names, (int) array_search($colours[0], $names, true) + 1) as $name) {
            if (in_array($name, $beside, true)) {
                $following[] = $name;
            } else if (!in_array($name, $colours, true)) {
                break;
            }
        }
        return $following;
    }

    /**
     * Move a field to the end of the column. In a function of its own: the form keeps a reference to the variable that
     * holds the element.
     *
     * @param \MoodleQuickForm $mform The form.
     * @param string $name The field.
     * @return void
     */
    private static function move(\MoodleQuickForm $mform, string $name): void {
        $element = $mform->removeElement($name, false);
        $mform->insertElementBefore($element, self::END);
    }

    /**
     * What follows the fields: the end of their column and the place of the panel.
     *
     * The words travel with it, so that nothing is fetched and drawn a second time in a form that has just arrived.
     *
     * @param string $background The name of the background colour's field.
     * @param string $text The name of the text colour's field.
     * @return string HTML
     */
    private static function render(string $background, string $text): string {
        global $OUTPUT;

        $component = 'local_dimensions';
        $props = [
            'background' => $background,
            'text' => $text,
            'labels' => [
                'heading' => get_string('contrast_heading', $component),
                'standard' => get_string('contrast_wcagversion', $component),
                'ratio' => get_string('contrast_ratio', $component),
                'missing' => get_string('contrast_missing', $component),
                'excellent' => get_string('contrast_excellent', $component),
                'pass' => get_string('contrast_pass', $component),
                'attention' => get_string('contrast_attention', $component),
                'fail' => get_string('contrast_fail', $component),
                'aa' => get_string('contrast_wcag_aa', $component),
                'aaa' => get_string('contrast_wcag_aaa', $component),
                'min' => get_string('contrast_min', $component),
                'suggest' => get_string('contrast_suggest_heading', $component),
                'suggesttext' => get_string('contrast_suggest_text', $component),
                'suggestbackground' => get_string('contrast_suggest_bg', $component),
                'apply' => get_string('contrast_apply', $component),
                'applytext' => get_string('contrast_apply_text', $component),
                'applybackground' => get_string('contrast_apply_bg', $component),
                'decsep' => get_string('decsep', 'langconfig'),
                'pickbackground' => get_string('contrast_pick_bg', $component),
                'picktext' => get_string('contrast_pick_text', $component),
                'clearbackground' => get_string('contrast_clear_bg', $component),
                'cleartext' => get_string('contrast_clear_text', $component),
                'invalid' => get_string('hubv2_bulk_colour_invalid', $component),
            ],
        ];
        // The hex flags keep the markup inert until core's React helper reads it back.
        $json = json_encode($props, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_THROW_ON_ERROR);
        return '</div>' . $OUTPUT->render_from_template('local_dimensions/colour_fields', ['props' => $json]);
    }
}
