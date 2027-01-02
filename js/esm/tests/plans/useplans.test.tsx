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
 * Tests of the plans tab's requests: what an answer that comes late, crossed, refused or not at all does to the store.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent} from '@testing-library/react';
import type {TemplateDetail} from '../../src/plans/types';
import {amd, asked, detailOf, give, heldOf, hold, lose, refuse, requests, resetServer, saved, site, template} from './server';
import {button, does, focusOn, kept, names, open, placed, row, said, settle, tab} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const state = (): typeof tab.plans.state => tab.plans.state;
const openId = (): number => state().detail.id;
const shown = (): string | undefined => state().detail.detail?.template.shortname;

/** More than one page of templates. */
const many = (count: number): void => {
    site.templates = Array.from({length: count}, (nothing, index) =>
        template(index + 1, {shortname: `T${String(index + 1).padStart(3, '0')}`}));
};

beforeEach(() => {
    resetServer();
    saved.length = 0;
    site.templates = [
        template(1, {competencies: [501, 502]}), template(2), template(3, {contextid: 20, competencies: [501]}),
        template(4, {contextid: 20, visible: false}), template(5, {contextid: 30}),
    ];
});

describe('at first', () => {
    it('asks for nothing that came with the page', async() => {
        const {unmount} = await open();
        const {list} = state();
        unmount();
        requests.length = 0;
        const {rows: items, groups, total, hidden, hiddenmatching} = list;
        await open({page: {items, groups, filters: [], total, hidden, hiddenmatching, cancreate: true},
            detail: detailOf(2) as TemplateDetail & {found: true}});
        expect(requests).toEqual([]);
        expect(openId()).toBe(2);
        expect(names()).toEqual(['T1', 'T2', 'T3', 'T5']);
    });

    it('reads what did not come, opens the first and says that the address has none', async() => {
        await open({}, true);
        expect(openId()).toBe(1);
        expect(shown()).toBe('T1');
        expect(said).toEqual(['linkgone {$a}']);
    });
});

describe('the list', () => {
    it('believes the last thing asked alone, in whatever order the answers come', async() => {
        await open();
        hold('list');
        await does(() => tab.plans.goTo(placed(20)));
        await does(() => tab.plans.goTo(placed(30)));
        await does(() => give('list', 1));
        expect(names()).toEqual(['T5']);
        await does(() => give('list', 0));
        expect(names()).toEqual(['T5']);
        expect(state().list.asked.scope).toMatchObject({contextid: 30});
    });

    it('asks for what was chosen together, in one request', async() => {
        await open();
        requests.length = 0;
        await does(() => {
            tab.plans.showHidden(true);
            tab.plans.sortBy('due');
            tab.plans.filterBy({id: 501, name: 'C501'});
        });
        expect(asked('list')).toMatchObject([{showhidden: true, sort: 'due', competencyids: '501'}]);
        expect(saved).toEqual([{plansshowdisabled: true}, {plans: {sort: 'due'}}]);
        expect(names()).toEqual(['T1', 'T3']);
    });

    it('keeps what was asked for while another choice is on its way', async() => {
        await open();
        hold('list');
        await does(() => tab.plans.goTo(placed(20)));
        await does(() => tab.plans.showHidden(true));
        await does(() => give('list', 1));
        expect(names()).toEqual(['T3', 'T4 (hidden)']);
    });

    it('is filtered by what the server kept, and no more by what was taken away', async() => {
        site.competencies[502].readable = false;
        await open();
        await does(() => tab.plans.filterBy({id: 501, name: 'old name'}));
        await does(() => tab.plans.filterBy({id: 502, name: 'C502'}));
        expect(state().list.asked.has).toEqual([{id: 501, name: 'C501'}]);
        await does(() => tab.plans.unfilter(501));
        expect(names()).toHaveLength(4);
    });

    it('never takes what could not be read for none, and reads it again when asked', async() => {
        await open();
        hold('list');
        await does(() => tab.plans.showHidden(true));
        await does(() => lose('list'));
        expect(state().list.status).toBe('failed');
        hold();
        await does(() => tab.plans.again());
        expect(state().list.status).toBe('ready');
        expect(names()).toHaveLength(5);
    });

    it('is asked again when something was written while its answer was on its way', async() => {
        await open();
        hold('list');
        await does(() => tab.plans.readList());
        await does(() => tab.setVisible({id: 2, name: 'T2'}, false));
        expect(heldOf('list')).toBe(2);
        await does(() => give('list', 1));
        await does(() => give('list', 0));
        expect(names()).toEqual(['T1', 'T3', 'T5']);
    });
});

describe('another place', () => {
    it('changes with its answer alone, and then the page is told', async() => {
        await open();
        kept.length = 0;
        hold('list');
        await does(() => tab.plans.goTo(placed(20)));
        expect(state().list.asked.scope).toEqual({kind: 'whole'});
        expect(kept).toEqual([]);
        await does(() => give('list'));
        expect(kept[0]?.list.asked.scope).toMatchObject({contextid: 20});
        expect(openId()).toBe(3);
    });

    it('that is refused leaves everything, and says so', async() => {
        await open();
        site.places[1].reads = site.places[1].manages = false;
        const before = state();
        kept.length = 0;
        await does(() => tab.plans.goTo(placed(20)));
        expect(said).toEqual(['refused Health']);
        expect(state().list).toEqual(before.list);
        expect(state().detail).toBe(before.detail);
        expect(kept).toEqual([]);
        expect(amd.notifyError).not.toHaveBeenCalled();
    });

    it('that is refused takes nothing else that was asked with it', async() => {
        await open();
        hold('list');
        await does(() => tab.plans.goTo(placed(77)));
        await does(() => tab.plans.showHidden(true));
        hold();
        await does(() => give('list', 1));
        expect(state().list.asked).toMatchObject({scope: {kind: 'whole'}, withhidden: true});
        expect(names()).toContain('T4 (hidden)');
    });

    it('that is refused leaves no rows that were to be read again', async() => {
        await open();
        hold('list');
        await does(() => tab.plans.goTo(placed(77)));
        site.templates.push(template(6));
        await does(() => tab.plans.readList());
        hold();
        await does(() => give('list', 1));
        expect(names()).toContain('T6');
    });

    it('is not what is refused when the server refuses something else', async() => {
        await open();
        refuse('list', 'sitepolicynotagreed');
        await does(() => tab.plans.goTo(placed(20)));
        expect(said).toEqual([]);
        expect(amd.notifyError).toHaveBeenCalledWith(expect.objectContaining({errorcode: 'sitepolicynotagreed'}));
        expect(state().list.status).toBe('failed');
    });

    it('keeps the open template where its list has it', async() => {
        site.templates.push(template(6, {contextid: 20, shortname: 'A first'}));
        await open();
        await does(() => tab.plans.select(3));
        requests.length = 0;
        await does(() => tab.plans.goTo(placed(20)));
        expect(openId()).toBe(3);
        expect(asked('get')).toEqual([]);
    });

    it('is told to the template\'s service: a hidden category\'s opens from its own list', async() => {
        site.places[1] = {...site.places[1], hidden: true, manages: false};
        await open();
        await does(() => tab.plans.goTo(placed(20)));
        expect(asked('get')).toContainEqual({templateid: 3, contextid: 20});
        expect(shown()).toBe('T3');
    });

    it('with no template has none open', async() => {
        site.places.push({...site.places[2], id: 40, name: 'Empty'});
        await open();
        await does(() => tab.plans.goTo(placed(40)));
        expect(state().detail).toMatchObject({id: 0, detail: null});
    });
});

describe('the next page', () => {
    it('starts after what the server would list', async() => {
        many(150);
        await open();
        await does(() => tab.setVisible({id: 2, name: 'T002'}, false));
        await does(() => tab.plans.more());
        expect(asked('list').at(-1)).toMatchObject({limitfrom: 99, limitnum: 100});
        expect(new Set(names()).size).toBe(150);
    });

    it('is read with all before it when somebody changed the list', async() => {
        many(150);
        await open();
        site.templates.push(template(900, {shortname: 'A first'}));
        await does(() => tab.plans.more());
        expect(names()[0]).toBe('A first');
        expect(names()).toHaveLength(151);
    });

    it('that is lost leaves the rows, and comes when it is asked for again', async() => {
        many(150);
        await open();
        hold('list');
        await does(() => tab.plans.more());
        await does(() => lose('list'));
        expect(state().list.status).toBe('morefailed');
        expect(names()).toHaveLength(100);
        hold();
        await does(() => tab.plans.again());
        expect(names()).toHaveLength(150);
    });

    it('that comes after another list was asked for is none of that one', async() => {
        many(150);
        site.templates.push(template(900, {contextid: 20}));
        await open();
        hold('list');
        await does(() => tab.plans.more());
        await does(() => tab.plans.goTo(placed(20)));
        await does(() => give('list', 1));
        await does(() => give('list', 0));
        expect(names()).toEqual(['T900']);
        // Nor does it have the list read once more.
        expect(asked('list')).toHaveLength(3);
    });
});

describe('a template', () => {
    it('is the last one chosen, in whatever order the answers come', async() => {
        await open();
        hold('get');
        await does(() => tab.plans.select(2));
        await does(() => tab.plans.select(3));
        await does(() => give('get', 1));
        expect(shown()).toBe('T3');
        await does(() => give('get', 0));
        expect(shown()).toBe('T3');
        expect(state().detail.status).toBe('ready');
    });

    it('chosen twice is what the second reading says', async() => {
        await open();
        hold('get');
        await does(() => tab.plans.select(2));
        await does(() => tab.plans.select(3));
        site.templates[1].shortname = 'New name';
        await does(() => tab.plans.select(2));
        await does(() => give('get', 2));
        await does(() => give('get', 0));
        expect(shown()).toBe('New name');
        expect(names()).toContain('New name');
    });

    it('stays drawn until the next one comes', async() => {
        await open();
        hold('get');
        await does(() => tab.plans.select(2));
        expect(names('competencies')).toEqual(['C501', 'C502']);
        expect(state().detail.status).toBe('reading');
    });

    it('that is open is not read again by a press, which goes back to it from a competency', async() => {
        await open();
        await does(() => tab.plans.describe(501));
        requests.length = 0;
        await does(() => tab.plans.select(1));
        expect(requests).toEqual([]);
        expect(state().competency).toBeNull();
    });

    it('that could not be read says so, whatever else came, and is read again when asked', async() => {
        await open();
        hold('get');
        await does(() => tab.plans.select(2));
        await does(() => lose('get'));
        expect(state().detail).toMatchObject({id: 2, status: 'failed'});
        hold();
        await does(() => tab.plans.retry());
        expect(shown()).toBe('T2');
    });

    it('that could not be read is read again by a press', async() => {
        await open();
        hold('get');
        await does(() => tab.plans.select(2));
        await does(() => lose('get'));
        hold();
        await does(() => tab.plans.select(2));
        expect(shown()).toBe('T2');
    });

    it('does not fail for the failure of another', async() => {
        await open();
        hold('get');
        await does(() => tab.plans.select(2));
        await does(() => tab.plans.select(3));
        await does(() => lose('get', 0));
        expect(state().detail.status).toBe('reading');
    });

    it('that is gone is told once; its row goes and the next is open', async() => {
        await open();
        site.templates = site.templates.filter(({id}) => id !== 2 && id !== 3);
        await does(() => tab.plans.select(2));
        expect(said).toEqual(['gone {$a}']);
        expect(names()).toEqual(['T1', 'T5']);
        expect(shown()).toBe('T5');
        expect(state().list.total).toBe(2);
    });

    it('that is gone with nothing else has none open', async() => {
        site.templates = [template(1)];
        await open();
        site.templates = [];
        await does(() => tab.plans.refresh());
        expect(state().detail).toMatchObject({id: 0, detail: null});
        expect(names()).toEqual([]);
    });
});

it('is read whole by "Refresh", with the focus where it was', async() => {
    await open();
    focusOn(button());
    site.templates[0].shortname = 'Other';
    await does(() => tab.plans.refresh());
    expect(shown()).toBe('Other');
    expect(names()).toContain('Other');
    expect(document.activeElement).toBe(button());
});

it('asks the server for nothing as somebody walks the lists', async() => {
    await open();
    requests.length = 0;
    focusOn(row(1));
    for (const key of ['ArrowDown', 'ArrowDown', 'End', 'Home', 't', 'ArrowDown']) {
        fireEvent.keyDown(document.activeElement as Element, {key});
        await settle();
    }
    expect(document.activeElement).not.toBe(row(1));
    focusOn(row(501));
    fireEvent.keyDown(row(501), {key: 'ArrowDown'});
    await settle();
    expect(document.activeElement).toBe(row(502));
    expect(requests).toEqual([]);
    expect(openId()).toBe(1);
});

it('takes no answer once it is gone', async() => {
    const {unmount} = await open();
    hold('get', 'list');
    await does(() => tab.plans.select(2));
    await does(() => tab.plans.goTo(placed(77)));
    const before = tab.plans.now();
    unmount();
    site.templates = [];
    await does(() => {
        give('get');
        give('list');
    });
    expect(tab.plans.now()).toBe(before);
    expect(said).toEqual([]);
});
