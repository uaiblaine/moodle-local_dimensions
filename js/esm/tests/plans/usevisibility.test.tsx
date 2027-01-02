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
 * Tests of hiding and showing a template, and of what ends the offer to undo it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {TOLD} from '../../src/hubv2/MoveToast';
import {NOW, amd, asked, give, hold, lose, refuse, resetServer, site, template} from './server';
import {change, does, field, focusOn, names, open, row, said, tab} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const T2 = {id: 2, name: 'T2'};
const hide = (): Promise<void> => does(() => tab.setVisible(T2, false));
const show = (): Promise<void> => does(() => tab.setVisible(T2, true));
const undo = (): Promise<void> => does(() => tab.notice.press());
const text = (): string | undefined => tab.notice.toast?.text;
const stored = (id: number = 2): boolean | undefined => site.templates.find((one) => one.id === id)?.visible;
const HIDDEN = 'nowhidden T2';
const VISIBLE = 'nowvisible T2';

beforeEach(async() => {
    resetServer();
    site.templates = [template(1), template(2), template(3)];
    await open();
});

describe('hiding', () => {
    it('changes the row at once, busy until it is written, and then says so', async() => {
        hold('visibility');
        await hide();
        expect(names()).toContain('T2 (hidden)');
        expect(row(2)).toHaveAttribute('aria-busy', 'true');
        expect(text()).toBeUndefined();
        await does(() => give('visibility'));
        expect(row(2)).toHaveAttribute('aria-busy', 'false');
        expect(text()).toBe(HIDDEN);
        expect(said.at(-1)).toMatch(/^nowhidden T2 undo_key .*Z$/);
        expect(tab.notice.toast?.undo).toBe(true);
    });

    it('is not undone by a reading that was on its way', async() => {
        hold('get');
        await does(() => tab.plans.select(2));
        await hide();
        await does(() => give('get', 1));
        await does(() => give('get', 0));
        expect(names()).toContain('T2 (hidden)');
        expect(tab.plans.state.detail.detail?.template.visible).toBe(false);
    });

    it('that is refused puts the row back, in the server\'s words', async() => {
        site.places[0].manages = false;
        // Before anything is read again.
        hold('get');
        await hide();
        expect(names()).toContain('T2');
        expect(row(2)).toHaveAttribute('aria-busy', 'false');
        expect(amd.notifyError).toHaveBeenCalledWith(expect.objectContaining({errorcode: 'nopermissions'}));
        expect(text()).toBeUndefined();
    });

    it('of one that is gone says that once, and takes its row', async() => {
        site.templates = site.templates.filter(({id}) => id !== 2);
        await hide();
        expect(said).toEqual(['gone {$a}']);
        expect(names()).toEqual(['T1', 'T3']);
        expect(amd.notifyError).not.toHaveBeenCalled();
    });

    it('that nobody answered is not known, and the row is what is read next', async() => {
        hold('visibility');
        await hide();
        site.templates[1].visible = true;
        await does(() => lose('visibility'));
        expect(tab.notice.toast).toMatchObject({text: 'visibility_unknown T2', failed: true, undo: false});
        expect(names()).toContain('T2');
        await hide();
        await does(() => lose('visibility'));
        expect(names()).toContain('T2 (hidden)');
        expect(row(2)).toHaveAttribute('aria-busy', 'false');
        expect(amd.notifyError).not.toHaveBeenCalled();
    });

    it('goes before showing it again, and the last press alone is told', async() => {
        hold('visibility');
        await hide();
        await show();
        expect(asked('visibility')).toHaveLength(1);
        expect(names()).toContain('T2');
        await does(() => give('visibility'));
        expect(text()).toBeUndefined();
        expect(asked('visibility')).toHaveLength(2);
        await does(() => give('visibility'));
        expect(said).toHaveLength(1);
        expect(text()).toBe(VISIBLE);
        expect(stored()).toBe(true);
    });

    it('of one does not wait for another\'s', async() => {
        hold('visibility');
        await hide();
        await does(() => tab.setVisible({id: 3, name: 'T3'}, false));
        expect(asked('visibility')).toHaveLength(2);
    });
});

describe('the offer to undo', () => {
    it('shows it again, and says so with nothing more to undo', async() => {
        await hide();
        await undo();
        expect(stored()).toBe(true);
        expect(text()).toBe(VISIBLE);
        expect(tab.notice.toast?.undo).toBe(false);
        expect(document.activeElement).toBe(row(2));
    });

    it('is taken by its key once', async() => {
        await hide();
        let first = false;
        let second = true;
        await does(() => {
            first = tab.notice.undo();
            second = tab.notice.undo();
        });
        expect([first, second]).toEqual([true, false]);
        expect(asked('visibility')).toHaveLength(2);
    });

    it.each([
        ['another template hidden', () => tab.setVisible({id: 3, name: 'T3'}, false)],
        ['a copy made', () => tab.writes.duplicate(1)],
        ['what a window wrote', () => change('people', 1)],
    ])('ends with a later write: %s', async(what, write) => {
        await hide();
        hold('visibility', 'duplicate', 'get');
        await does(write);
        expect(tab.notice.toast?.undo).toBe(false);
        expect(tab.notice.undo()).toBe(false);
        expect(text()).toBe(HIDDEN);
    });

    it('is not made once something else was written', async() => {
        hold('visibility');
        await hide();
        await does(() => tab.setVisible({id: 3, name: 'T3'}, false));
        await does(() => give('visibility', 1));
        await does(() => give('visibility', 0));
        expect(text()).toBe('nowhidden T3');
        expect(tab.notice.toast?.undo).toBe(true);
    });

    it('ends with another message, and with its time', async() => {
        await hide();
        await does(() => tab.notice.tell({text: 'other'}));
        expect(tab.notice.undo()).toBe(false);
        await show();
        await does(() => tab.notice.told());
        expect(tab.notice.undo()).toBe(false);
        expect(TOLD).toBe(20000);
    });

    it('writes nothing over what somebody else did meanwhile, and says so', async() => {
        await hide();
        site.templates[1].visible = true;
        await undo();
        expect(asked('visibility')).toHaveLength(1);
        expect(tab.notice.toast).toMatchObject({text: 'notundone T2', failed: true});
        expect(names()).toContain('T2');
        expect(row(2)).toHaveAttribute('aria-busy', 'false');
    });

    it('writes nothing when what is there cannot be read', async() => {
        await hide();
        refuse('get', 'sitepolicynotagreed');
        await undo();
        expect(asked('visibility')).toHaveLength(1);
        expect(stored()).toBe(false);
        expect(names()).toContain('T2 (hidden)');
        expect(amd.notifyError).toHaveBeenCalled();
    });

    it('is not made of what somebody else changed right after', async() => {
        hold('get');
        await hide();
        await does(() => lose('get'));
        expect(tab.notice.toast?.undo).toBe(true);
        hold('visibility');
        await show();
        site.templates[1].visible = false;
        await does(() => give('visibility'));
        expect(text()).toBe(HIDDEN);
        expect(tab.notice.toast?.undo).toBe(false);
    });
});

describe('the members of the cohorts', () => {
    const cohorts = async(facts: object): Promise<string | undefined> => {
        Object.assign(site.templates[1], {visible: false, ...facts});
        await show();
        return text();
    };

    it('are told of after a show, and after a hide that was undone', async() => {
        expect(await cohorts({cohorts: 2})).toBe(`${VISIBLE} cohortsget {$a}`);
        await hide();
        expect(text()).toBe(HIDDEN);
        await undo();
        expect(text()).toBe(`${VISIBLE} cohortsget {$a}`);
    });

    it('are not where there is none, nor once the date is past', async() => {
        expect(await cohorts({cohorts: 0})).toBe(VISIBLE);
        expect(await cohorts({cohorts: 2, duedate: NOW - 1})).toBe(VISIBLE);
        expect(await cohorts({cohorts: 2, duedate: NOW + 1})).toMatch(/cohortsget/);
    });
});

it('leaves the focus with somebody who is writing', async() => {
    hold('visibility');
    await hide();
    focusOn(field());
    await does(() => give('visibility'));
    expect(document.activeElement).toBe(field());
});
