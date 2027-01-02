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
 * Tests of the middle of the plans tab: who is offered what by each way in, what a press and a key do to a competency, and what is
 * drawn while a template is on its way or could not be read.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, screen, within} from '@testing-library/react';
import {SLOW} from '../../src/hubv2/useslowly';
import {asked, change, detailWith, draw, row} from './parts';
import type {Facts} from './parts';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

/** One the viewer reads and no more; they are told of no course. */
const READ: Facts = {courseaccess: 'none', template: {canmanage: false},
    competencies: [{canedit: false}, {canedit: false}, {canedit: false}]};

const title = (): HTMLElement => screen.getByRole('heading', {level: 3, name: 'Nursing'});
const tools = (id: number): HTMLElement | null => within(row(id)).queryByRole('toolbar');
const names = (element: HTMLElement): string[] => within(element).queryAllByRole('button')
    .map((button) => button.getAttribute('aria-label') ?? button.textContent ?? '');
const items = (): string[] => screen.getAllByRole('menuitem').map((item) => item.textContent ?? '');
const section = (): HTMLElement => document.querySelector('[data-region="template"]') as HTMLElement;

describe('the title', () => {
    it('has the template\'s name, its first action and its menu, which are the only ways a reader has', () => {
        const {unmount} = draw();
        expect(names(section()).slice(0, 2)).toEqual(['edit {$a}', 'actionsof Nursing']);
        fireEvent.click(screen.getByRole('button', {name: 'edit {$a}'}));
        fireEvent.click(screen.getByRole('button', {name: 'actionsof Nursing'}));
        fireEvent.click(screen.getByRole('menuitem', {name: /^duplicate/}));
        fireEvent.click(screen.getByRole('button', {name: /^people/}));
        fireEvent.click(screen.getByRole('button', {name: /^add/}));
        expect(asked).toEqual(['edit 7', 'template duplicate 7', 'people 7', 'addcompetencies 7']);
        unmount();
        draw({detail: detailWith(READ)});
        expect(names(section())).toEqual(['actionsof Nursing', 'order_plan {$a}', 'order_structure {$a}']);
        fireEvent.click(screen.getByRole('button', {name: 'actionsof Nursing'}));
        expect(items()).toEqual(['exportone {$a}']);
    });

    it('has no menu for who could do nothing by it', () => {
        draw({detail: detailWith({...READ, template: {canmanage: false, canread: false}})});
        expect(names(section())).toEqual(['order_plan {$a}', 'order_structure {$a}']);
    });

    it.each([
        ['a visible one', {}, []],
        ['a hidden one', {template: {visible: false}}, ['hidden {$a}']],
        ['one whose date has passed', {template: {past: true}, counts: {active: 0}}, ['ended_label {$a}']],
        ['one past its date with active plans', {template: {past: true}, counts: {active: 1}}, ['late_label {$a}']],
    ] as [string, Facts, string[]][])('says what %s is', (_, facts, said) => {
        draw({detail: detailWith(facts)});
        expect([...section().querySelectorAll('.local-dimensions-hubv2-status')].map((label) => label.textContent)).toEqual(said);
    });

    it('shows the visibility that is being written, before it is', () => {
        draw({before: [{type: 'flies', id: 7, visible: false, serial: 1}]});
        expect(within(section()).getByText('hidden {$a}')).toBeInTheDocument();
        expect(section().querySelector('.spinner-border')).not.toBeNull();
    });

    it('has the panel describe the template again as it is pressed', () => {
        draw({before: [{type: 'described', competency: 502}]});
        expect(screen.getByRole('complementary', {name: 'C502'})).toBeInTheDocument();
        fireEvent.click(title());
        expect(screen.getByRole('complementary', {name: 'Nursing'})).toBeInTheDocument();
    });

    it('keeps the headings in their levels: the name, then its competencies with how many', () => {
        draw();
        expect(within(section()).getAllByRole('heading').map((one) => [one.tagName, one.textContent]))
            .toEqual([['H3', 'Nursing'], ['H4', 'core_competency:competencies {$a} 3']]);
    });
});

describe('the competencies', () => {
    it('are a tree of one level with one Tab stop, each named by itself and described by what is under its name', () => {
        draw({detail: detailWith({courseaccess: 'none', competencies: [
            {idnumber: 'A-1', frameworkid: 1, frameworkname: 'One'}, {frameworkid: 1},
            {idnumber: 'B-1', frameworkid: 2, frameworkname: 'Two'}]}), before: [{type: 'described', competency: 503}]});
        const tree = screen.getByRole('tree', {name: 'competencies Nursing'});
        const rows = within(tree).getAllByRole('treeitem');
        expect(rows.map((one) => one.tabIndex)).toEqual([-1, -1, 0]);
        expect(rows.map((one) => one.getAttribute('aria-selected'))).toEqual(['false', 'false', 'true']);
        expect(rows.map((one) => `${one.getAttribute('aria-posinset')}/${one.getAttribute('aria-setsize')}`))
            .toEqual(['1/3', '2/3', '3/3']);
        expect(rows.map((one) => one.getAttribute('aria-level'))).toEqual(['1', '1', '1']);
        expect(row(501)).toHaveAccessibleName('C501');
        // The structure of most of them goes unsaid.
        expect(row(501)).toHaveAccessibleDescription('core:idnumber {$a} A-1');
        expect(row(502)).not.toHaveAttribute('aria-describedby');
        expect(row(503)).toHaveAccessibleDescription('core:idnumber {$a} B-1 · Two');
        // What is cut is whole in its title.
        expect(within(row(503)).getByTitle('C503')).toBeInTheDocument();
        expect(within(row(503)).getByTitle('B-1 · Two')).toBeInTheDocument();
        // No button in a row is another stop.
        expect([...tree.querySelectorAll('button')].every((button) => button.tabIndex === -1)).toBe(true);
    });

    it('have a colour\'s band where somebody chose one, and nothing of what is no colour', () => {
        draw({detail: detailWith({competencies: [{bgcolor: '#1d7a46'}, {bgcolor: ''}, {bgcolor: 'url(x)'}]})});
        expect([501, 502, 503].map((id) => row(id).querySelectorAll('.local-dimensions-hubv2-band').length)).toEqual([1, 0, 0]);
    });

    it('are described by the panel as they are pressed, the focus on the row', () => {
        draw();
        fireEvent.click(row(502));
        expect(asked).toEqual(['describe 502']);
        expect(row(502)).toHaveFocus();
        expect(screen.getByRole('complementary', {name: 'C502'})).toBeInTheDocument();
    });

    it('have a toolbar under the pointer and on the one described, which offers what the menu does', () => {
        draw();
        expect([501, 502, 503].map((id) => tools(id) !== null)).toEqual([false, false, false]);
        fireEvent.mouseEnter(row(501));
        expect(names(tools(501) as HTMLElement)).toEqual(['movetoposition {$a}', 'removenow {$a}', 'actionsof C501']);
        fireEvent.click(within(row(501)).getByRole('button', {name: /^movetoposition/}));
        // Neither the row's press nor the button's own focus: what opens gives it back to the row.
        expect(asked).toEqual(['moveto 501']);
        expect(row(501)).toHaveFocus();
        fireEvent.mouseLeave(row(501));
        fireEvent.click(row(502));
        expect([501, 502, 503].map((id) => tools(id) !== null)).toEqual([false, true, false]);
    });

    it('have the button of their menu alone for a finger, on every row', () => {
        draw({coarse: true});
        expect([501, 502, 503].flatMap((id) => names(tools(id) as HTMLElement)))
            .toEqual(['actionsof C501', 'actionsof C502', 'actionsof C503']);
    });

    it('do nothing by a button that is off', () => {
        draw({detail: detailWith({competencies: [{}]})});
        fireEvent.mouseEnter(row(501));
        const move = within(row(501)).getByRole('button', {name: /^movetoposition/});
        expect(move).toHaveAttribute('aria-disabled', 'true');
        fireEvent.click(move);
        expect(asked).toEqual([]);
    });

    it.each([
        ['who manages them', {}, ['moveup', 'movedown', 'movetoposition', 'links', 'editcompetency', 'using', 'removenow']],
        ['a reader', READ, ['using']],
    ] as [string, Facts, string[]][])('have the same menu by key, by right click and by its button, for %s', (_, facts, all) => {
        draw({detail: detailWith(facts)});
        const words = (): string[] => items().map((item) => item.split(' ')[0]);
        const close = (): void => {
            fireEvent.keyDown(document.activeElement as HTMLElement, {key: 'Escape'});
        };
        act(() => row(502).focus());
        fireEvent.keyDown(row(502), {key: 'F10', shiftKey: true});
        expect(words()).toEqual(all);
        close();
        fireEvent.contextMenu(row(502));
        expect(words()).toEqual(all);
        close();
        fireEvent.mouseEnter(row(502));
        fireEvent.click(within(row(502)).getByRole('button', {name: 'actionsof C502'}));
        expect(words()).toEqual(all);
        fireEvent.click(screen.getByRole('menuitem', {name: /^using/}));
        expect(asked.filter((one) => !one.startsWith('page'))).toEqual(['competency using 502']);
    });

    it.each([
        ['Enter', {key: 'Enter'}, ['describe 502']],
        ['the space bar', {key: ' '}, ['describe 502']],
        ['Alt+Enter', {key: 'Enter', altKey: true}, ['editcompetency 502']],
        ['Delete', {key: 'Delete'}, ['remove 502']],
        ['Alt+up', {key: 'ArrowUp', altKey: true}, ['moveup 502']],
        ['Alt+down', {key: 'ArrowDown', altKey: true, repeat: true}, ['movedown 502']],
        ['the arrow back', {key: 'ArrowLeft'}, ['out']],
        ['Escape', {key: 'Escape'}, ['describe ', 'out']],
        ['a key held down', {key: 'Delete', repeat: true}, []],
    ] as [string, object, string[]][])('take %s', (_, key, does) => {
        draw({before: [{type: 'described', competency: 503}]});
        act(() => row(502).focus());
        expect(fireEvent.keyDown(row(502), key)).toBe(false);
        expect(asked.filter((one) => !one.startsWith('page'))).toEqual(does);
    });

    it('have the other arrow lead back on a page written right to left', () => {
        draw({rtl: true});
        fireEvent.keyDown(row(502), {key: 'ArrowLeft'});
        fireEvent.keyDown(row(502), {key: 'ArrowRight'});
        expect(asked).toEqual(['page ArrowLeft', 'out', 'page ArrowRight']);
    });

    it('keep Escape from whoever gives the page back by it, and leave the tab its own keys', () => {
        draw();
        fireEvent.keyDown(row(502), {key: 'Escape'});
        expect(asked).not.toContain('page Escape');
        expect(fireEvent.keyDown(row(502), {key: 'z', ctrlKey: true})).toBe(true);
        expect(fireEvent.keyDown(row(502), {key: '?'})).toBe(true);
        expect(asked.slice(-2)).toEqual(['page z', 'page ?']);
    });

    it('are walked without one being described', () => {
        draw();
        act(() => row(501).focus());
        fireEvent.keyDown(row(501), {key: 'ArrowDown'});
        expect(row(502)).toHaveFocus();
        fireEvent.keyDown(row(502), {key: 'End'});
        expect(row(503)).toHaveFocus();
        expect(asked.filter((one) => !one.startsWith('page'))).toEqual([]);
    });

    it('give a reader nothing by the keys and the double click that change something, and a manager all of it', () => {
        const changes = (): string[] => {
            fireEvent.keyDown(row(502), {key: 'Delete'});
            fireEvent.keyDown(row(502), {key: 'ArrowDown', altKey: true});
            fireEvent.keyDown(row(502), {key: 'Enter', altKey: true});
            fireEvent.doubleClick(row(502));
            return asked.filter((one) => !one.startsWith('page'));
        };
        const {unmount} = draw({detail: detailWith(READ)});
        expect(changes()).toEqual([]);
        unmount();
        draw();
        expect(changes()).toEqual(['remove 502', 'movedown 502', 'editcompetency 502', 'editcompetency 502']);
    });

    it('are none, said with the way to add some to whoever may', () => {
        const {unmount} = draw({detail: detailWith({competencies: []})});
        expect(screen.queryByRole('tree')).toBeNull();
        expect(screen.getByText('central_plans_nocompetencies {$a}')).toBeInTheDocument();
        // One way, and not the heading's too.
        fireEvent.click(screen.getByRole('button', {name: /^add/}));
        expect(asked).toEqual(['addcompetencies 7']);
        unmount();
        draw({detail: detailWith({...READ, competencies: []})});
        expect(screen.getByText('central_plans_nocompetencies {$a}')).toBeInTheDocument();
        expect(screen.queryByRole('button', {name: /^add/})).toBeNull();
    });
});

describe('another template on its way', () => {
    it('leaves the last one drawn, and nothing is done to it', () => {
        draw();
        change.store({type: 'opening', id: 8, serial: 2});
        fireEvent.click(title());
        fireEvent.click(row(502));
        fireEvent.doubleClick(row(502));
        fireEvent.contextMenu(row(502));
        fireEvent.mouseEnter(row(502));
        ['Enter', 'Delete'].forEach((key) => fireEvent.keyDown(row(502), {key}));
        fireEvent.keyDown(row(502), {key: 'F10', shiftKey: true});
        within(section()).getAllByRole('button').forEach((button) => fireEvent.click(button));
        expect(asked.filter((one) => !one.startsWith('page'))).toEqual([]);
        expect(screen.queryByRole('menu')).toBeNull();
        expect(tools(502)).toBeNull();
        // The control: the same one, come back to, takes them.
        change.store({type: 'opening', id: 7, serial: 3});
        fireEvent.click(row(502));
        expect(asked.at(-1)).toBe('describe 502');
    });

    it('can be gone back from all the same', () => {
        draw();
        change.store({type: 'opening', id: 8, serial: 2});
        fireEvent.keyDown(row(502), {key: 'ArrowLeft'});
        expect(asked).toContain('out');
    });

    it('is told once it has lasted, and never before', () => {
        jest.useFakeTimers();
        draw();
        change.store({type: 'opening', id: 8, serial: 2});
        act(() => jest.advanceTimersByTime(SLOW - 1));
        expect(section()).not.toHaveAttribute('aria-busy');
        act(() => jest.advanceTimersByTime(1));
        expect(section()).toHaveAttribute('aria-busy', 'true');
        expect(within(section()).getByRole('status')).toHaveTextContent('loading');
        jest.useRealTimers();
    });

    it('has grey blocks in its place on a narrow page, and not the last one', () => {
        draw({stacked: true});
        expect(row(501)).not.toBeNull();
        change.store({type: 'opening', id: 8, serial: 2});
        expect(row(501)).toBeNull();
        expect(section().querySelector('.local-dimensions-plans-worksk')).not.toBeNull();
        fireEvent.click(screen.getByRole('button', {name: 'back {$a}'}));
        expect(asked).toEqual(['out']);
    });

    it('says in its own place that it was lost, and keeps the button that was pressed while it asks again', () => {
        draw();
        change.store({type: 'opening', id: 8, serial: 2}, {type: 'missed', serial: 2});
        expect(row(501)).toBeNull();
        expect(screen.getByRole('alert')).toHaveTextContent('templatefailed');
        // The panel describes nobody then, and never the last one.
        expect(screen.getByRole('complementary', {name: 'about {$a}'})).toBeInTheDocument();
        const retry = screen.getByRole('button', {name: 'insights_retry {$a}'});
        act(() => retry.focus());
        fireEvent.click(retry);
        expect(asked).toEqual(['retry']);
        change.store({type: 'opening', id: 8, serial: 3});
        expect(retry).toBeInTheDocument();
        expect(screen.getByRole('complementary', {name: 'about {$a}'})).toBeInTheDocument();
        expect(retry).toHaveFocus();
        fireEvent.click(retry);
        expect(asked).toEqual(['retry']);
        // It comes: the focus is on its name, since the button is gone.
        const next = detailWith();
        change.store({type: 'opened', serial: 3, detail: {...next, template: {...next.template, id: 8}}});
        expect(title()).toHaveFocus();
    });
});

describe('a template that is read anew', () => {
    it('stays as it was when that fails, and says so', () => {
        draw();
        change.store({type: 'opening', id: 7, serial: 2}, {type: 'missed', serial: 2});
        expect(row(501)).not.toBeNull();
        expect(within(section()).getByText('templatefailed {$a}')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', {name: 'insights_retry {$a}'}));
        expect(asked).toEqual(['retry']);
        change.store({type: 'opening', id: 7, serial: 3}, {type: 'opened', serial: 3, detail: detailWith()});
        expect(within(section()).queryByText('templatefailed {$a}')).toBeNull();
    });
});

describe('a narrow page', () => {
    it('has the way back, and "Edit" in the menu alone', () => {
        draw({stacked: true});
        expect(names(section()).slice(0, 2)).toEqual(['back {$a}', 'actionsof Nursing']);
        fireEvent.click(screen.getByRole('button', {name: 'back {$a}'}));
        fireEvent.click(screen.getByRole('button', {name: 'actionsof Nursing'}));
        fireEvent.click(screen.getByRole('menuitem', {name: /^edit/}));
        expect(asked).toEqual(['out', 'template edit 7']);
    });
});
