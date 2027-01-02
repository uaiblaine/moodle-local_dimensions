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
 * Tests of what the workspace reads again after a window of the page's script, and of where the focus goes.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {amd, asked, give, heldOf, hold, lose, requests, resetServer, site, template} from './server';
import {blur, button, change, does, field, focusOn, names, open, placed, row, said, settle, tab} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const openId = (): number => tab.plans.state.detail.id;
const services = (): string[] => requests.map(({service, args}) => (service === 'get' ? `get ${args.templateid}` : service)).sort();

/** A new template, as the form makes one, told of with what it was opened with. */
const make = (token: number, facts: object = {}): void => {
    site.templates.push(template(9, {shortname: 'New one', ...facts}));
    change('saved', 9, {created: true, token});
};

/** Open the form from the button that makes one. */
const asks = (): number => {
    focusOn(button());
    return tab.plans.token();
};

let unmount: () => void;

beforeEach(async() => {
    resetServer();
    site.templates = [template(1, {competencies: [501, 502, 503]}), template(2), template(3)];
    ({unmount} = await open());
    requests.length = 0;
});

describe('a template saved', () => {
    it('is read in the list, and in the middle when it is the open one', async() => {
        site.templates[0].shortname = 'T1 again';
        await does(() => change('saved', 1));
        expect(services()).toEqual(['get 1', 'list']);
        expect(names()).toContain('T1 again');
        requests.length = 0;
        await does(() => change('saved', 2));
        expect(services()).toEqual(['list']);
        expect(said).toEqual([]);
    });

    it('that is new is open, in sight and with the focus, for whoever waits for it', async() => {
        const token = asks();
        await does(() => make(token));
        expect(openId()).toBe(9);
        expect(document.activeElement).toBe(row(9));
        expect(row(9).scrollIntoView).toHaveBeenCalledTimes(1);
        expect(said).toEqual(['created New one']);
        expect(tab.notice.toast?.undo).toBe(false);
    });

    it('that is new has the focus once its row is there, however late that comes', async() => {
        const token = asks();
        hold('list');
        await does(() => make(token));
        expect(document.activeElement).toBe(button());
        await does(() => give('list'));
        expect(document.activeElement).toBe(row(9));
    });

    it('that is new takes no focus from whoever went on to write', async() => {
        const token = asks();
        hold('list');
        await does(() => make(token));
        focusOn(field());
        await does(() => give('list'));
        expect(names()).toContain('New one');
        expect(openId()).toBe(9);
        expect(document.activeElement).toBe(field());
    });

    it('that is new is only told to whoever chose another meanwhile, with a way to it', async() => {
        const token = asks();
        await does(() => tab.plans.select(2));
        await does(() => make(token));
        expect(openId()).toBe(2);
        expect(document.activeElement).toBe(button());
        expect(names()).toContain('New one');
        expect(tab.notice.toast).toMatchObject({text: 'created New one', undo: true, notice: {way: 'showit {$a}'}});
        expect(tab.notice.undo()).toBe(false);
        await does(() => tab.notice.press());
        expect(openId()).toBe(9);
        expect(document.activeElement).toBe(row(9));
    });

    it('that is new stays away from whoever chooses another before its answer', async() => {
        const token = asks();
        hold('get');
        await does(() => make(token));
        await does(() => tab.plans.select(2));
        await does(() => give('get', 1));
        await does(() => give('get', 0));
        expect(openId()).toBe(2);
        expect(tab.plans.state.detail.detail?.template.id).toBe(2);
        expect(tab.notice.toast?.notice?.way).toBe('showit {$a}');
        expect(document.activeElement).toBe(button());
    });

    it('that is new takes away a filter that leaves it out', async() => {
        await does(() => tab.plans.filterBy({id: 501, name: 'C501'}));
        expect(names()).toEqual(['T1']);
        const token = asks();
        await does(() => make(token));
        expect(names()).toContain('New one');
        expect(tab.plans.state.list.asked.has).toEqual([]);
    });
});

describe('a template deleted', () => {
    it('that was the open one leaves the next one open, with the focus that its row had', async() => {
        focusOn(row(1));
        site.templates = site.templates.slice(1);
        await does(() => change('deleted', 1));
        expect(names()).toEqual(['T2', 'T3']);
        expect(openId()).toBe(2);
        expect(document.activeElement).toBe(row(2));
        expect(services()).toEqual(['get 2', 'list']);
        expect(said).toEqual([]);
    });

    it('that was not leaves the open one, and gives a lost focus to the nearest row', async() => {
        focusOn(row(2));
        blur();
        site.templates = site.templates.filter(({id}) => id !== 2);
        await does(() => change('deleted', 2));
        expect(openId()).toBe(1);
        expect(document.activeElement).toBe(row(3));
    });

    it('takes no focus from whoever went on', async() => {
        focusOn(row(1));
        focusOn(field());
        site.templates = site.templates.slice(1);
        await does(() => change('deleted', 1));
        expect(document.activeElement).toBe(field());
    });

    it('is not told as gone by an answer that was on its way', async() => {
        hold('get');
        site.templates = site.templates.slice(1);
        await does(() => tab.plans.retry());
        await does(() => change('deleted', 1));
        await does(() => give('get'));
        await does(() => give('get'));
        expect(said).toEqual([]);
        expect(openId()).toBe(2);
    });

    it('does not come back with a list, or an answer, that was on its way', async() => {
        hold('list', 'get');
        await does(() => tab.plans.refresh());
        site.templates = site.templates.slice(1);
        await does(() => change('deleted', 1));
        expect(heldOf('list')).toBe(2);
        await does(() => give('list', 1));
        await does(() => give('list', 0));
        await does(() => give('get', 0));
        expect(names()).toEqual(['T2', 'T3']);
        expect(openId()).toBe(2);
        expect(said).toEqual([]);
    });
});

describe('the competencies', () => {
    it.each([
        'competencies', 'competency', 'people',
    ] as const)('after "%s" are read with the template alone, and its row', async(what) => {
        site.templates[0].competencies = [501, 503];
        site.templates[0].plans.active = 7;
        await does(() => change(what, 1));
        expect(services()).toEqual(['get 1']);
        expect(names('competencies')).toEqual(['C501', 'C503']);
        expect(tab.plans.state.list.rows[0]).toMatchObject({competencycount: 2, activeplans: 7});
    });

    it('of a template that is not open any more mend its row alone', async() => {
        site.templates[1].plans.active = 4;
        await does(() => change('people', 2));
        expect(tab.plans.state.list.rows[1].activeplans).toBe(4);
        expect(openId()).toBe(1);
        expect(tab.plans.state.detail.detail?.template.id).toBe(1);
    });

    it('keep the one described, or the nearest, and the focus with it', async() => {
        await does(() => tab.plans.describe(502));
        focusOn(row(502));
        site.templates[0].competencies = [501, 503];
        await does(() => change('competencies', 1));
        expect(tab.plans.state.competency).toBe(503);
        expect(document.activeElement).toBe(row(503));
    });

    it('give a focus that was lost back', async() => {
        focusOn(row(502));
        blur();
        await does(() => change('competency', 1));
        expect(document.activeElement).toBe(row(502));
    });
});

it('reads everything after an import', async() => {
    site.templates.push(template(9));
    // The window is still open as it tells, with the focus in it.
    focusOn(field());
    await does(() => change('imported', 0));
    expect(services()).toEqual(['get 1', 'list']);
    expect(names()).toContain('T9');
    expect(openId()).toBe(1);
    expect(document.activeElement).toBe(field());
});

it('changes nothing after a window that was closed with nothing done', async() => {
    await does(() => tab.plans.describe(502));
    focusOn(row(502));
    const before = tab.plans.state;
    await does(() => change('people', 1));
    expect(tab.plans.state.list).toEqual(before.list);
    expect(tab.plans.state).toMatchObject({competency: 502, serial: before.serial, detail: {id: 1, detail: before.detail.detail}});
    expect(document.activeElement).toBe(row(502));
    expect(said).toEqual([]);
});

it('reads once what two windows ask for together', async() => {
    await does(() => {
        change('saved', 1);
        change('people', 1);
        change('saved', 1);
    });
    expect(services()).toEqual(['get 1', 'list']);
    expect(amd.notifyError).not.toHaveBeenCalled();
});

it('hears nothing once it is gone', async() => {
    unmount();
    change('imported', 0);
    await settle();
    expect(requests).toEqual([]);
});

it('tells nothing of a new one that could not be read, and says so in the middle', async() => {
    const token = asks();
    hold('get');
    await does(() => make(token));
    await does(() => lose('get'));
    expect(said).toEqual([]);
    expect(tab.plans.state.detail).toMatchObject({id: 9, status: 'failed'});
    expect(asked('list')).toHaveLength(1);
});

it('opens a new one of another place from there', async() => {
    await does(() => tab.plans.goTo(placed(20)));
    const token = asks();
    await does(() => make(token, {contextid: 20}));
    expect(asked('get').at(-1)).toEqual({templateid: 9, contextid: 20});
    expect(names()).toEqual(['New one']);
});
