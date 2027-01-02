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
 * Tests of copying a template and of ordering its competencies.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {NOW, amd, asked, give, hold, lose, resetServer, site, template} from './server';
import {does, field, focusOn, names, open, row, said, tab} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const openId = (): number => tab.plans.state.detail.id;
const copy = (id: number = 1): Promise<void> => does(() => tab.writes.duplicate(id));

beforeEach(async() => {
    resetServer();
    site.templates = [template(1, {competencies: [501, 502, 503, 504]}), template(2)];
    await open();
});

describe('a copy', () => {
    it('is the open one, with the focus and the filter of the list', async() => {
        await does(() => tab.plans.filterBy({id: 501, name: 'C501'}));
        focusOn(row(1));
        await copy();
        expect(openId()).toBe(3);
        expect(names()).toEqual(['T1', 'T1 (copy)']);
        expect(document.activeElement).toBe(row(3));
        expect(said).toEqual(['duplicated T1 (copy)']);
    });

    it('says that it has no date, where that of the original has passed', async() => {
        site.templates[0].duedate = NOW - 9;
        await copy();
        expect(said).toEqual(['duplicated T1 (copy) duplicated_nodate {$a}']);
    });

    it('is made once by two presses, and again by a later one', async() => {
        hold('duplicate');
        await copy();
        await copy();
        await copy(2);
        expect(asked('duplicate')).toEqual([{templateid: 1}, {templateid: 2}]);
        hold();
        await does(() => give('duplicate'));
        await does(() => give('duplicate'));
        await copy();
        expect(asked('duplicate')).toHaveLength(3);
    });

    it('takes nothing from whoever went on to another, nor the focus from whoever writes', async() => {
        hold('duplicate');
        await copy();
        await does(() => tab.plans.select(2));
        focusOn(field());
        await does(() => give('duplicate'));
        expect(openId()).toBe(2);
        expect(document.activeElement).toBe(field());
        expect(tab.notice.toast?.notice?.way).toBe('showit {$a}');
    });

    it('that is refused, or not known, is told, and the list read: there may be one', async() => {
        site.places[0].manages = false;
        await copy();
        expect(amd.notifyError).toHaveBeenCalledWith(expect.objectContaining({errorcode: 'nopermissions'}));
        site.places[0].manages = true;
        hold('duplicate');
        await copy();
        await does(() => lose('duplicate'));
        expect(amd.notifyError).toHaveBeenCalledTimes(2);
        expect(names()).toContain('T1 (copy)');
        expect(openId()).toBe(1);
    });
});

describe('the order', () => {
    it('is what comes back, and the place is said', async() => {
        await does(() => tab.writes.moveTo(501, 503));
        expect(names('competencies')).toEqual(['C502', 'C503', 'C501', 'C504']);
        expect(said).toEqual(['position 3 of 4']);
        await does(() => tab.writes.moveBy(501, -1));
        expect(names('competencies')).toEqual(['C502', 'C501', 'C503', 'C504']);
    });

    it('counts each move from what the one before it left', async() => {
        hold('order');
        await does(() => {
            tab.writes.moveBy(501, 1);
            tab.writes.moveBy(501, 1);
        });
        expect(asked('order')).toHaveLength(1);
        await does(() => give('order'));
        await does(() => give('order'));
        expect(asked('order').map(({competencyidto}) => competencyidto)).toEqual([502, 503]);
        expect(names('competencies')).toEqual(['C502', 'C503', 'C501', 'C504']);
    });

    it('is the template\'s it was asked in, whichever is open by then', async() => {
        hold('order');
        await does(() => {
            tab.writes.moveBy(501, 1);
            tab.writes.moveBy(501, 1);
        });
        await does(() => tab.plans.select(2));
        await does(() => give('order'));
        await does(() => give('order'));
        expect(asked('order').every(({templateid}) => templateid === 1)).toBe(true);
        expect(site.templates[0].competencies).toEqual([502, 503, 501, 504]);
        expect(openId()).toBe(2);
    });

    it('asks for nothing at an end', async() => {
        await does(() => tab.writes.moveBy(501, -1));
        await does(() => tab.writes.moveBy(504, 1));
        await does(() => tab.writes.moveTo(501, 501));
        expect(asked('order')).toEqual([]);
    });

    it('is read again when nobody knows whether it changed, and no place is said', async() => {
        hold('order');
        await does(() => tab.writes.moveBy(501, 1));
        await does(() => lose('order'));
        expect(names('competencies')).toEqual(['C502', 'C501', 'C503', 'C504']);
        expect(amd.notifyError).toHaveBeenCalledTimes(1);
        expect(said).toEqual([]);
    });
});
