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
 * Tests for the competency an address names that is not here: it is told once, and neither the pane nor the address names it again.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {PARAM} from '../../src/hubv2/deeplink';
import {dropLink, meetLink} from '../../src/hubv2/linkgone';

const PAGE = '/local/dimensions/central.php';

/**
 * A tab's pane that was asked for with a competency, in a page whose address names one.
 *
 * @param {string} id What the pane names.
 * @param {string} address What the address names.
 * @returns {HTMLElement} The pane.
 */
const pane = (id: string, address = id): HTMLElement => {
    window.history.replaceState(null, '', `${PAGE}?tab=structure&${PARAM}=${address}#structure`);
    const element = document.createElement('div');
    element.dataset.competencyid = id;
    return element;
};
const named = (): string | null => new URL(window.location.href).searchParams.get(PARAM);

describe('a link to a competency that is not here', () => {
    it('is told once, by whichever drawing of the tab comes first', () => {
        const tab = pane('901');
        expect(dropLink(tab)).toBe(true);
        expect([tab.dataset.competencyid, named()]).toEqual(['0', null]);
        expect(window.location.href).toContain('tab=structure#structure');
        // The second drawing was asked for before the pane forgot, and reads the pane as it is now.
        expect(dropLink(tab)).toBe(false);
        // One that was asked for with the same link by another pane's data says it no more either.
        expect(dropLink(pane('901'))).toBe(false);
        // Control: another link.
        expect(dropLink(pane('902'))).toBe(true);
    });

    it('is not told of one that was here, which somebody has deleted since', () => {
        meetLink(903);
        const tab = pane('903');
        expect([dropLink(tab), tab.dataset.competencyid, named()]).toEqual([false, '0', null]);
    });

    it('leaves the address to what was selected since', () => {
        expect(dropLink(pane('904', '12'))).toBe(true);
        expect(named()).toBe('12');
    });

    it('is nothing where the pane names none, or there is none', () => {
        expect([dropLink(pane('0', '12')), dropLink(null)]).toEqual([false, false]);
        expect(named()).toBe('12');
    });
});
