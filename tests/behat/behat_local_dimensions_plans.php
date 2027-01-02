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
 * Behat steps of the Learning plans tab of the Competency hub.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

// NOTE: no MOODLE_INTERNAL test here, this file may be required by behat before including /config.php.

require_once(__DIR__ . '/../../../../lib/behat/behat_base.php');

use Behat\Mink\Exception\ExpectationException;

/**
 * Steps of the Learning plans tab of the Competency hub.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class behat_local_dimensions_plans extends behat_base {
    /**
     * A competency's row in the open template, for the mouse.
     *
     * @param string $name The competency's name.
     * @return \Facebook\WebDriver\WebDriverElement The row.
     */
    protected function get_template_competency(string $name): \Facebook\WebDriver\WebDriverElement {
        $has = static fn(string $class): string => "contains(concat(' ', normalize-space(@class), ' '), ' {$class} ')";
        return $this->get_webdriver_element_from_node_element($this->find('xpath', "//section[@data-region='template']"
            . "//div[@role='treeitem'][.//span[" . $has('local-dimensions-plans-cname') . '][.='
            . behat_context_helper::escape($name) . ']]'));
    }

    /**
     * Drags a competency of the open template with the mouse over a half of another one, and keeps the button down.
     *
     * It waits longer than a hurried press takes (QUICK in usetreedrag.ts), which would be a click on the row it began on. The
     * button is let go of by the step "I let go of the competency row".
     *
     * @When I drag the template competency :source over the :part of :target
     * @param string $source The name in the row to drag.
     * @param string $part The half of the other row: top or bottom.
     * @param string $target The name in the other row.
     * @return void
     */
    public function i_drag_the_template_competency_over(string $source, string $part, string $target): void {
        // How far from the row's middle, in halves of its height.
        $parts = ['top' => -0.6, 'bottom' => 0.6];
        if (!isset($parts[$part])) {
            throw new ExpectationException('A row has a top and a bottom, not a "' . $part . '".', $this->getSession());
        }
        $from = $this->get_template_competency($source);
        $to = $this->get_template_competency($target);
        // The offset counts from the middle of the element, as WebDriver has it.
        $offset = (int) round($parts[$part] * $to->getSize()->getHeight() / 2);
        $this->getSession()->getDriver()->getWebDriver()->action()->clickAndHold($from)->moveToElement($to, 0, $offset)->perform();
        usleep(400000);
    }

    /**
     * Presses a competency of the open template for longer than a click takes, with a hand that trembles.
     *
     * @When I press the template competency :name with a trembling hand
     * @param string $name The name in the row.
     * @return void
     */
    public function i_press_the_template_competency_with_a_trembling_hand(string $name): void {
        $driver = $this->getSession()->getDriver()->getWebDriver();
        $driver->action()->clickAndHold($this->get_template_competency($name))->moveByOffset(3, 2)->perform();
        usleep(400000);
        $driver->action()->release()->perform();
    }
}
