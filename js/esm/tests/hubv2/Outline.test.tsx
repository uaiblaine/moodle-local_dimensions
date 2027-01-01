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
 * Tests for a row of the outline: the order of its parts, the toolbar in the place of the count, a lens's and the checker's
 * marks out of the part that gives way, and the display options, on the screen and in what is said. And what a drag draws on
 * the rows.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import {createRef} from 'react';
import {MARK_CLASSES} from '../../src/hubv2/lenses';
import type {ItemMark} from '../../src/hubv2/lenses';
import type {LinkLook} from '../../src/hubv2/linkmode';
import {MANY} from '../../src/hubv2/mapsize';
import Outline from '../../src/hubv2/Outline';
import type {OutlineActions, OutlineProps} from '../../src/hubv2/Outline';
import {outlineRows} from '../../src/hubv2/outlinerows';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {ROOT, createTree, failBranch, insertChildren, setExpanded} from '../../src/hubv2/tree';
import type {Framework, StructureNode} from '../../src/hubv2/types';
import {REST} from '../../src/hubv2/visibleheight';

const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])),
    'hubv2_fw_level': 'Level {$a}',
    'hubv2_a11y_rule': 'rule: {$a}', 'hubv2_children': '{$a} children', 'hubv2_children_one': '1 child',
    'hubv2_outline_related': '{$a} related', 'core:idnumber': 'ID number',
    'managecompetencies_showids': 'Show identifiers', 'managecompetencies_showtaxonomy': 'Show taxonomy',
    'managecompetencies_showrule': 'Show competency rule',
} as unknown as Labels;

/**
 * A competency.
 *
 * @param {number} id The id.
 * @param {number} parentid Its parent.
 * @param {object} extra Fields to override.
 * @returns {object} The node.
 */
const node = (id: number, parentid: number, extra: Partial<StructureNode> = {}): StructureNode => ({
    id, parentid, shortname: `C${id}`, idnumber: `ID${id}`, haschildren: false, canmanage: true, ruletype: null, rulelabel: '',
    bgcolor: '', ...extra,
} as StructureNode);

const framework = {id: 9, shortname: 'Framework', canmanage: true, taxonomies: ['Domain', 'Skill'], taxonomyfallback: 'Other'} as
    unknown as Framework;

const RULED = {haschildren: true, ruletype: 'all', rulelabel: 'All children'};

/**
 * Draw the outline of a competency with a rule and two children.
 *
 * @param {object} props Props to override.
 * @returns {object} The actions, what draws it again with other props, and its container.
 */
const draw = (props: Partial<OutlineProps> = {}) => {
    const roots = createTree({items: [node(1, ROOT, RULED)], total: 1});
    let tree = insertChildren(roots, 1, {items: [node(11, 1), node(12, 1)], total: 2});
    tree = setExpanded(tree, 1, true);
    const actions = new Proxy({} as Record<string, jest.Mock>, {
        /**
         * An action, made when it is first asked for.
         *
         * @param {object} known The actions so far.
         * @param {string} name Its name.
         * @returns {Function} The action.
         */
        get: (known, name: string) => {
            known[name] = known[name] ?? jest.fn();
            return known[name];
        },
    }) as unknown as OutlineActions;
    const given: OutlineProps = {
        labels, framework, actions, count: 3, rows: outlineRows(tree, 'Framework'), selected: 1, relatedcount: 2,
        active: 'c1', loading: [], paging: [], expanding: false, notice: '', rtl: false, pagesize: 25, listRef: createRef(),
        display: {idnumber: true, taxonomy: true, rule: true}, narrow: false, toolsFor: () => null, menuOpen: null, editor: null,
        mac: false, marks: new Map(), findings: new Map(), findingwords: (count) => `${count} findings`,
        impact: new Set(), multiselect: true, picked: new Set(), inside: new Map(), out: null, dragged: null, cue: null,
        message: null, room: 0, dock: 0, asked: false, landed: null,
    };
    const {container, rerender} = render(<Outline {...given} {...props} />);
    return {actions, container, again: (next: Partial<OutlineProps>) => rerender(<Outline {...given} {...next} />)};
};

/**
 * A row's element.
 *
 * @param {string} key The row.
 * @returns {HTMLElement} The row.
 */
const row = (key: string): HTMLElement => document.querySelector(`[data-key="${key}"]`) as HTMLElement;

/**
 * An element's children, by the last word of their first plugin class.
 *
 * @param {Element} element The element.
 * @returns {Array} The words.
 */
const parts = (element: Element): string[] =>
    [...element.children].map((child) => (/^local-dimensions-hubv2-(\S+)(?: local-dimensions-hubv2-(\S+))?/).exec(child.className))
        .map((found) => found?.[2] && found[1] === 'ometa' ? found[2] : found?.[1] ?? 'said');

/**
 * What a row's description says.
 *
 * @param {string} key The row.
 * @returns {string} The words.
 */
const said = (key: string): string => document.getElementById(row(key).getAttribute('aria-describedby') ?? '')?.textContent ?? '';

const lensmark = (className: string): ItemMark => ({className, line: '', full: '', said: 'lens words', icon: '',
    meta: {text: '7', icon: '', dashed: false}});

describe('a long tree', () => {
    /**
     * The tree with some competencies in a row.
     *
     * @param {number} count How many.
     * @returns {boolean} Whether the browser may leave what is in the rows out of sight for later.
     */
    const leaves = (count: number): boolean => {
        const flat = createTree({items: Array.from({length: count}, (nothing, index) => node(index + 1, ROOT)), total: count});
        const {container} = draw({rows: outlineRows(flat, 'Framework')});
        const list = container.querySelector('[role="tree"]');
        // Every row is in the page whatever the browser does with what is in it.
        expect(list?.querySelectorAll('[role="treeitem"]')).toHaveLength(count + 1);
        return !!list?.classList.contains('local-dimensions-hubv2-tree--many');
    };

    it('of more than two hundred rows, the structure\'s among them, leaves those out of sight for later', () => {
        expect([leaves(MANY - 1), leaves(MANY)]).toEqual([false, true]);
    });

    it('is still the tree while a row is dragged', () => {
        const flat = createTree({items: Array.from({length: MANY}, (nothing, index) => node(index + 1, ROOT)), total: MANY});
        const {container} = draw({rows: outlineRows(flat, 'Framework'), dragged: {id: 1, key: 'c1', count: 0} as never});
        expect(container.querySelector('[role="tree"]')).toHaveClass('local-dimensions-hubv2-tree',
            'local-dimensions-hubv2-dragging', 'local-dimensions-hubv2-tree--many');
    });
});

describe('the rows while a press links two', () => {
    const looks = new Map<number, LinkLook>([[1, {look: 'first', words: '', said: 'chosen', part: 'CHILD'}],
        ...[11, 12].map((id): [number, LinkLook] => [id, {look: 'open', words: '', said: '', enter: 'ENTER MAKES'}]),
        [ROOT, {look: 'refused', words: 'NO', said: 'NO'}]]);

    it('show who is chosen and who cannot be, say it, and have no box', () => {
        const {again} = draw({link: (id) => looks.get(id) ?? null});
        expect(row('c1')).toHaveClass('local-dimensions-hubv2-orow-link-first');
        expect(said('c1')).toContain('chosen');
        // What it is to the other stands on it, once: the name's own words are the description's.
        expect(row('c1').querySelector('.local-dimensions-hubv2-opart')).toHaveTextContent('CHILD');
        expect(row('c1').querySelector('.local-dimensions-hubv2-opart')).toHaveAttribute('aria-hidden', 'true');
        expect(row('f').querySelector('.local-dimensions-hubv2-opart')).toBeNull();
        expect(row('f')).toHaveClass('local-dimensions-hubv2-orow-link-refused');
        expect(row('f')).toHaveAttribute('aria-disabled', 'true');
        expect(said('f')).toContain('NO');
        expect([row('c11').className.includes('-link-'), row('c11').hasAttribute('aria-disabled')]).toEqual([false, false]);
        expect(screen.queryAllByRole('checkbox', {hidden: true})).toHaveLength(0);
        // What Enter does is said of the one the keyboard is on alone.
        expect([said('c11'), said('c12')].map((words) => words.includes('ENTER'))).toEqual([false, false]);
        again({link: (id) => looks.get(id) ?? null, active: 'c11'});
        expect([said('c11'), said('c12')].map((words) => words.includes('ENTER'))).toEqual([true, false]);
        again({});
        expect(row('f')).not.toHaveAttribute('aria-disabled');
        expect(screen.queryAllByRole('checkbox', {hidden: true})).toHaveLength(3);
    });

    it('leave the row of a branch that was lost what it is: no end of a link, and pressed to try again', () => {
        const tree = setExpanded(createTree({items: [node(1, ROOT, RULED)], total: 1}), 1, true);
        const link = jest.fn((): LinkLook => ({look: 'open', words: 'Press', said: ''}));
        const {actions} = draw({link, rows: outlineRows(failBranch(tree, 1), 'Framework')});
        expect(link.mock.calls).toEqual([[ROOT], [1]]);
        expect([row('m1').className.includes('-link-'), row('m1').hasAttribute('aria-disabled')]).toEqual([false, false]);
        expect(row('m1')).toHaveAttribute('aria-label', 'hubv2_branch_failed hubv2_insights_retry');
        fireEvent.click(row('m1'));
        expect((actions.loadMore as jest.Mock).mock.calls).toEqual([[1]]);
        expect(actions.activate).not.toHaveBeenCalled();
    });

    it('have the toolbar of a relation under them, between the message and the legend', () => {
        draw({message: <p>message</p>, line: <p>line</p>, legend: <p>legend</p>});
        const stand = document.querySelector('.local-dimensions-hubv2-treestand');
        expect([...stand?.children ?? []].map((part) => part.textContent)).toEqual(['message', 'line', 'legend']);
    });
});

describe('the head of the outline', () => {
    it('is left out where the view options have its tools, and still names the region', () => {
        const {again} = draw();
        expect(screen.getByRole('button', {name: 'managecompetencies_displayoptions'})).toBeInTheDocument();
        again({bare: true});
        expect(screen.queryByRole('button', {name: 'managecompetencies_expandall'})).toBeNull();
        expect(screen.getByRole('region', {name: 'hubv2_outline'})).toBeInTheDocument();
    });

    it('closes the menu of the display options as it goes', () => {
        const {again} = draw();
        fireEvent.click(screen.getByRole('button', {name: 'managecompetencies_displayoptions'}));
        expect(screen.getByRole('menu')).toBeInTheDocument();
        again({bare: true});
        // At once, or the focus would leave the page with it after it was given on (turn.ts).
        expect(screen.queryByRole('menu')).toBeNull();
        again({});
        expect(screen.queryByRole('menu')).toBeNull();
    });
});

describe('a row', () => {
    it('is its box, chevron, band and name, then its end, whose first part is the last to go', () => {
        draw();
        expect(parts(row('c1'))).toEqual(['pickwrap', 'otoggle', 'mark', 'oname', 'oend', 'said']);
        const end = row('c1').querySelector('.local-dimensions-hubv2-oend') as HTMLElement;
        expect(end.getAttribute('aria-hidden')).toBe('true');
        expect(parts(end)).toEqual(['ometa-count', 'ometa-rule', 'ometa-related', 'oextra']);
        expect([...(end.lastElementChild as Element).children].map((part) => part.textContent)).toEqual(['ID1', 'Domain']);
        expect(said('c1')).toBe('Level 1: Domain, ID number ID1, 2 children, rule: All children, 2 related');
    });

    it('says its level as its column of the map is headed, one less than its place in a tree whose root is the framework', () => {
        // The term is said though the row does not show it.
        draw({display: {idnumber: false, taxonomy: false, rule: false}});
        expect(['f', 'c1', 'c11'].map((key) => row(key).getAttribute('aria-level'))).toEqual(['1', '2', '3']);
        expect(['c1', 'c11'].map((key) => said(key).split(', ')[0])).toEqual(['Level 1: Domain', 'Level 2: Skill']);
        expect(said('f')).not.toContain('Level');
    });

    it('has the framework\'s icon in the chevron\'s place and no band', () => {
        draw();
        expect(parts(row('f')).slice(0, 4)).toEqual(['pickwrap', 'otoggle', 'oname', 'oend']);
        expect(row('f').querySelector('.local-dimensions-hubv2-otoggle .fa-layer-group')).not.toBeNull();
    });

    it('starts at the framework\'s edge on the first level, and is indented less in a narrow outline', () => {
        draw();
        expect(['f', 'c1', 'c11'].map((key) => row(key).style.paddingInlineStart)).toEqual(['0.25rem', '0.25rem', '1.25rem']);
        document.body.replaceChildren();
        draw({narrow: true});
        expect(row('c11').style.paddingInlineStart).toBe('0.875rem');
    });

    it('gives the place of its count and marks to its toolbar, and keeps the ID number', () => {
        draw({toolsFor: (asked) => (asked.id === 1 ? {actions: [], primary: null, replaces: true} : null),
            marks: new Map([[1, lensmark(MARK_CLASSES.counted)]]), findings: new Map([[1, 4]])});
        expect(parts(row('c1'))).toEqual(['pickwrap', 'otoggle', 'mark', 'oname', 'oend', 'tools', 'said']);
        expect(parts(row('c1').querySelector('.local-dimensions-hubv2-oend') as Element)).toEqual(['oextra']);
        expect(said('c1')).toContain('2 children');
    });

    it('keeps a lens\'s and the checker\'s marks out of what gives way', () => {
        draw({marks: new Map([[1, lensmark(MARK_CLASSES.counted)]]), findings: new Map([[1, 4]])});
        expect(parts(row('c1')).slice(3)).toEqual(['oname', 'oend', 'olens', 'findmark', 'said']);
        expect(row('c1').querySelector('.local-dimensions-hubv2-olens > bdi')).toHaveTextContent('7');
    });

    it('lets the words of a rule go before its icon does', () => {
        const mark: ItemMark = {...lensmark(MARK_CLASSES.ruled),
            meta: {text: '5 of 7 points', icon: 'fa-diagram-project', dashed: false}};
        draw({marks: new Map([[1, mark]])});
        const end = row('c1').querySelector('.local-dimensions-hubv2-oend') as HTMLElement;
        expect(end.firstElementChild?.textContent).toBe('5 of 7 points');
        // In its own direction, or a page written right to left puts its numbers in another order; the ID number too.
        const apart = [...row('c1').querySelectorAll('.local-dimensions-hubv2-ometa > bdi')].map((words) => words.textContent);
        expect(apart).toEqual(expect.arrayContaining(['5 of 7 points', 'ID1']));
        const kept = row('c1').querySelector('.local-dimensions-hubv2-olens') as HTMLElement;
        expect([kept.textContent, kept.querySelectorAll('.fa-diagram-project').length]).toEqual(['', 1]);
        // The icon is drawn once, by the lens.
        expect(row('c1').querySelectorAll('.fa-diagram-project')).toHaveLength(1);
    });
});

describe('a row in a simulation', () => {
    it('keeps its sign and the numbers of its rule, whose reason is in the tooltip, and lets the words go', () => {
        const mark: ItemMark = {...lensmark(MARK_CLASSES.done), full: 'Required one missing · 5 of 5 points', ruled: true,
            said: 'Required one missing',
            meta: {text: 'WORDS', icon: '', dashed: false, sign: 'lacks', kept: '5/5 pt'}};
        draw({marks: new Map([[1, mark]])});
        const kept = row('c1').querySelector('.local-dimensions-hubv2-olens') as HTMLElement;
        expect([kept.textContent, kept.title, kept.querySelector('[data-sign]')?.getAttribute('data-sign')])
            .toEqual(['5/5 pt', 'Required one missing · 5 of 5 points', 'lacks']);
        expect(row('c1').querySelector('.local-dimensions-hubv2-oend')?.firstElementChild?.textContent).toBe('WORDS');
        // The rule is said, and its own icon is not drawn beside the sign.
        expect([said('c1').includes('rule: All children'), row('c1').querySelector('.fa-diagram-project')]).toEqual([true, null]);
        expect(said('c1')).toContain('Required one missing');
    });
});

describe('the rule\'s display option', () => {
    const off = {idnumber: false, taxonomy: false, rule: false};

    it('leaves the rule out of the row and of what is said, and nothing else', () => {
        draw({display: off});
        expect(parts(row('c1').querySelector('.local-dimensions-hubv2-oend') as Element)).toEqual(['ometa-count', 'ometa-related']);
        expect(said('c1')).toBe('Level 1: Domain, 2 children, 2 related');
    });

    it('does not silence the rule while a lens marks it', () => {
        draw({display: off, marks: new Map([[1, lensmark(MARK_CLASSES.ruled)]])});
        expect(row('c1').querySelector('.local-dimensions-hubv2-ometa-rule')).toBeNull();
        expect(said('c1')).toBe('Level 1: Domain, 2 children, rule: All children, 2 related, lens words');
    });

    it('is the third check box of the menu, which stays open after a press', () => {
        const {actions} = draw();
        fireEvent.click(screen.getByRole('button', {name: 'managecompetencies_displayoptions'}));
        const items = screen.getAllByRole('menuitemcheckbox');
        expect(items.map((item) => [item.textContent, item.getAttribute('aria-checked')])).toEqual([
            ['Show identifiers', 'true'], ['Show taxonomy', 'true'], ['Show competency rule', 'true'],
        ]);
        fireEvent.click(items[2]);
        expect(actions.toggleDisplay).toHaveBeenCalledWith('rule');
        expect(screen.getAllByRole('menuitemcheckbox')).toHaveLength(3);
    });
});

describe('a row whose move is being written', () => {
    it('says so to assistive technology, waits in the place of its count, and tells what it is asked to', () => {
        draw({out: {id: 11, place: null, words: ''}});
        expect(row('c11').getAttribute('aria-busy')).toBe('true');
        expect(row('c11').classList).toContain('local-dimensions-hubv2-orow-out');
        expect(row('c11').querySelector('.spinner-border')).not.toBeNull();
        expect(row('c11').querySelector('.local-dimensions-hubv2-oend')).toBeNull();
        // The control: the others are as they were.
        expect(row('c12').hasAttribute('aria-busy')).toBe(false);
        expect(row('c12').querySelector('.local-dimensions-hubv2-oend')).not.toBeNull();
    });

    it('draws the words once there are some', () => {
        draw({out: {id: 11, place: null, words: 'Moving 51 of 301'}});
        expect(row('c11').querySelector('.local-dimensions-hubv2-owait')?.textContent).toBe('Moving 51 of 301');
    });
});

describe('a drag', () => {
    const classes = (name: string): (string | null)[] =>
        [...document.querySelectorAll(`.local-dimensions-hubv2-${name}`)].map((found) => found.getAttribute('data-key'));

    it('dims the row that goes and those under it, tints the one that receives, and draws the line of the place', () => {
        const target = {kind: 'refused' as const};
        const {container} = draw({dragged: {id: 1, target}, cue: {inside: 0, line: {row: 3, level: 2}}, multiselect: true});
        expect(classes('orow-dragged')).toEqual(['c1', 'c11', 'c12']);
        expect(classes('orow-into')).toEqual(['f']);
        const line = container.querySelector('.local-dimensions-hubv2-dropline') as HTMLElement;
        expect(line.previousElementSibling).toBe(row('c12'));
        expect(line.style.paddingInlineStart).toBe('0.25rem');
        // It is no item of the tree.
        expect([line.getAttribute('role'), line.getAttribute('aria-hidden')]).toEqual(['none', 'true']);
        expect(screen.getAllByRole('treeitem')).toHaveLength(4);
        expect(screen.getByRole('tree').classList).toContain('local-dimensions-hubv2-dragging');
    });

    it('draws nothing of it without one', () => {
        draw();
        expect(classes('orow-dragged')).toEqual([]);
        expect(classes('orow-into')).toEqual([]);
        expect(document.querySelector('.local-dimensions-hubv2-dropline')).toBeNull();
        expect(screen.getByRole('tree').classList).not.toContain('local-dimensions-hubv2-dragging');
    });

    it('keeps the place in sight while the move is out, though nothing is dragged', () => {
        draw({out: {id: 11, place: null, words: ''}, cue: {inside: 1, line: {row: 3, level: 3}}});
        expect(classes('orow-into')).toEqual(['c1']);
        expect(document.querySelector('.local-dimensions-hubv2-dropline')).not.toBeNull();
        expect(classes('orow-dragged')).toEqual([]);
    });

    it('may start on a competency\'s row and on no other', () => {
        const {actions} = draw();
        fireEvent.pointerDown(row('f'));
        expect(actions.grab).not.toHaveBeenCalled();
        fireEvent.pointerDown(row('c11'));
        expect((actions.grab as jest.Mock).mock.calls[0][0]).toBe(11);
    });

    it('takes back the buttons of a row the pointer was on when it began', () => {
        const toolsFor = jest.fn(() => null);
        const {again} = draw({toolsFor});
        fireEvent.mouseEnter(row('c11'));
        expect(toolsFor).toHaveBeenLastCalledWith(expect.objectContaining({key: 'c11'}), true);
        again({toolsFor, dragged: {id: 11, target: {kind: 'same'}}});
        toolsFor.mockClear();
        again({toolsFor});
        expect(toolsFor).toHaveBeenCalledWith(expect.objectContaining({key: 'c11'}), false);
        expect(toolsFor).not.toHaveBeenCalledWith(expect.anything(), true);
    });

});

describe('the message about a move', () => {
    it('comes right after the tree, so it is the next Tab stop, and the tree is given its room', () => {
        draw({message: <button type="button">Undo</button>, room: 44});
        const tree = screen.getByRole('tree');
        const slot = tree.nextElementSibling as HTMLElement;
        expect(slot.contains(screen.getByRole('button', {name: 'Undo'}))).toBe(true);
        // Nothing of the tree's stands under it: the keys have a list of their own.
        expect(slot.nextElementSibling).toBeNull();
        const foot = (tree.parentElement as HTMLElement).style.getPropertyValue('--local-dimensions-hubv2-treefoot');
        // With what it stands off the foot.
        expect(foot).toBe('calc(0.5rem + 56px)');
    });

    it('leaves the tree\'s end free of the dock as well, which is no part of how near the foot a row is brought', () => {
        draw({message: <button type="button">Undo</button>, room: 44, dock: 80});
        const {style} = screen.getByRole('tree').parentElement as HTMLElement;
        expect(['treefoot', 'treecover'].map((name) => style.getPropertyValue(`--local-dimensions-hubv2-${name}`)))
            .toEqual(['calc(0.5rem + 136px)', 'calc(0.5rem + 56px)']);
    });

    it('stays between the tree and the legend of a lens', () => {
        draw({message: <button type="button">Undo</button>, legend: <div>Legend</div>});
        const stand = screen.getByRole('tree').nextElementSibling;
        expect([...stand?.children ?? []].map((part) => part.textContent)).toEqual(['Undo', 'Legend']);
    });

    /**
     * Give every element the same sizes, and place the list 100 px down the window with its rows in it.
     *
     * @param {object} sizes The sizes.
     * @returns {Function} Takes them away.
     */
    const sized = (sizes: Record<string, number>): (() => void) => {
        const spies = Object.entries(sizes).map(([name, size]) =>
            jest.spyOn(HTMLElement.prototype, name as 'offsetTop', 'get').mockReturnValue(size));
        const rects = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect');
        rects.mockImplementation(() => {
            const element = rects.mock.contexts.at(-1) as HTMLElement;
            const list = element.closest('[role="tree"]');
            if (!list) {
                // What stands at the tree's foot has no height while no legend is there.
                return {top: 0, bottom: 0, height: 0} as DOMRect;
            }
            const [top, height] = element === list ? [100, sizes.clientHeight]
                : [100 + sizes.offsetTop - list.scrollTop, sizes.offsetHeight];
            return {top, bottom: top + height} as DOMRect;
        });
        return () => [...spies, rects].forEach((spy) => spy.mockRestore());
    };

    it.each([
        ['the row the move ended at', {active: 'none', landed: {key: 'c11', serial: 1}}],
        ['the row the keys walk to', {active: 'c11', landed: null}],
    ])('leaves %s in sight above it', (which, given) => {
        const listRef = createRef<HTMLUListElement>();
        const restore = sized({clientHeight: 100, scrollHeight: 500, offsetTop: 80, offsetHeight: 20});
        // At 80 of 100 it is in sight, but for the 44 the message lies over and the 12 it stands off the foot.
        draw({listRef, room: 44, ...given});
        expect(listRef.current?.scrollTop).toBe(56);
        restore();
    });

    it('leaves in sight the row that has the focus as it comes, and moves nothing for one that has it not', () => {
        const listRef = createRef<HTMLUListElement>();
        const restore = sized({clientHeight: 100, scrollHeight: 500, offsetTop: 80, offsetHeight: 20});
        const {again} = draw({listRef, active: 'none'});
        again({listRef, active: 'none', room: 44});
        expect(listRef.current?.scrollTop).toBe(0);
        again({listRef, active: 'none', room: 0});
        row('c11').focus();
        again({listRef, active: 'none', room: 44});
        expect(listRef.current?.scrollTop).toBe(56);
        restore();
    });

    it('leaves it in sight too as what stands at the window\'s foot comes, as what says that a press marks', () => {
        const listRef = createRef<HTMLUListElement>();
        const restore = sized({clientHeight: 100, scrollHeight: 500, offsetTop: 90, offsetHeight: 20});
        const {again} = draw({listRef, active: 'none'});
        row('c11').focus();
        again({listRef, active: 'none'});
        expect(listRef.current?.scrollTop).toBe(0);
        again({listRef, active: 'none', dock: 44});
        expect(listRef.current?.scrollTop).toBe(10);
        restore();
    });

    it('does not bring a row further into sight under the pointer that presses it', () => {
        const restore = sized({clientHeight: 100, scrollHeight: 500, offsetTop: 90, offsetHeight: 20});
        const listRef = createRef<HTMLUListElement>();
        const {again} = draw({listRef, active: 'none'});
        fireEvent.pointerDown(row('c11'));
        again({listRef, active: 'c11'});
        expect(listRef.current?.scrollTop).toBe(0);
        // The control: the keys come to the next one, and back to it.
        again({listRef, active: 'c12'});
        expect(listRef.current?.scrollTop).toBe(10);
        restore();
    });

    it('scrolls the page for the row that has the focus where the panes stack, and for no other', () => {
        const shown = jest.fn();
        HTMLElement.prototype.scrollIntoView = shown;
        document.body.className = 'local-dimensions-hubv2-stacked';
        const {again} = draw({active: 'none'});
        // Selected on the map or by a search.
        again({active: 'c11'});
        expect(shown).not.toHaveBeenCalled();
        row('c12').focus();
        again({active: 'c12'});
        expect(shown).toHaveBeenCalledWith({block: 'nearest'});
        expect(shown.mock.instances[0]).toBe(row('c12'));
        document.body.className = '';
        Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
    });

    it('leaves the inline editor in sight above it', () => {
        const listRef = createRef<HTMLUListElement>();
        const restore = sized({clientHeight: 100, scrollHeight: 500, offsetTop: 80, offsetHeight: 20});
        const editor = {key: 'c11', replace: false, node: <li key="editor" className="local-dimensions-hubv2-oeditor" />};
        const {again} = draw({listRef, active: 'none', editor});
        expect(listRef.current?.scrollTop).toBe(0);
        again({listRef, active: 'none', editor, room: 44});
        expect(listRef.current?.scrollTop).toBe(56);
        restore();
    });

    it('has all of the inline editor in sight as it opens, by the page where the panes stack, and as it grows', () => {
        const shown = jest.fn();
        const told: (() => void)[] = [];
        HTMLElement.prototype.scrollIntoView = shown;
        window.ResizeObserver = class {
            /**
             * Keep what is told of a new size.
             *
             * @param {Function} tell What to call.
             */
            constructor(tell: () => void) {
                told.push(tell);
            }

            observe = jest.fn();
            unobserve = jest.fn();
            disconnect = jest.fn();
        } as unknown as typeof ResizeObserver;
        document.body.className = 'local-dimensions-hubv2-stacked';
        const {again} = draw({active: 'none', narrow: true});
        expect(shown).not.toHaveBeenCalled();
        const editor = {key: 'c12', replace: false, node: <li key="editor" className="local-dimensions-hubv2-oeditor" />};
        // With no message over the tree: the peek is there all the same.
        again({active: 'none', narrow: true, editor});
        expect(shown.mock.instances).toEqual([document.querySelector('.local-dimensions-hubv2-oeditor')]);
        expect(shown).toHaveBeenLastCalledWith({block: 'nearest'});
        // What the server says of the words comes under them.
        told.forEach((tell) => tell());
        expect(shown.mock.calls.length).toBeGreaterThan(1);
        document.body.className = '';
        Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
        Reflect.deleteProperty(window, 'ResizeObserver');
    });

    it('brings the inline editor out from under a phone\'s keyboard that comes for it, and for nothing else', () => {
        const view = Object.assign(new EventTarget(), {height: window.innerHeight, scale: 1, offsetTop: 0, pageTop: 0});
        Object.defineProperty(window, 'visualViewport', {configurable: true, value: view});
        jest.useFakeTimers({doNotFake: ['requestAnimationFrame', 'cancelAnimationFrame']});
        const frames: FrameRequestCallback[] = [];
        jest.spyOn(window, 'requestAnimationFrame').mockImplementation((run) => frames.push(run));
        const scrolled = jest.spyOn(window, 'scrollBy').mockImplementation(() => undefined);
        /**
         * Have the keyboard come, and draw what follows it.
         *
         * @returns {Array} How far the page was scrolled for it.
         */
        const comes = (): unknown[] => {
            scrolled.mockClear();
            view.height = window.innerHeight;
            for (const height of [window.innerHeight, 300]) {
                view.height = height;
                view.dispatchEvent(new Event('resize'));
                frames.splice(0).forEach((run) => run(0));
            }
            // The browser scrolls the page for the field as well while the keyboard comes.
            expect(frames).toEqual([]);
            expect(scrolled).not.toHaveBeenCalled();
            jest.advanceTimersByTime(REST);
            return scrolled.mock.calls.map(([how]) => (how as ScrollToOptions).top);
        };
        const editor = {key: 'c12', replace: false, node: (
            <li key="editor" className="local-dimensions-hubv2-oeditor"><input aria-label="Name" /></li>
        )};
        const {again} = draw({active: 'none', narrow: true});
        expect(comes()).toEqual([]);
        view.height = window.innerHeight;
        again({active: 'none', narrow: true, editor});
        const fields = document.querySelector('.local-dimensions-hubv2-oeditor') as HTMLElement;
        fields.getBoundingClientRect = () => ({top: 480, bottom: 524}) as DOMRect;
        expect(comes()).toEqual([]);
        screen.getByRole('textbox', {name: 'Name'}).focus();
        expect(comes()).toEqual([480 - (300 - 44) / 2]);
        jest.useRealTimers();
        jest.restoreAllMocks();
        Reflect.deleteProperty(window, 'visualViewport');
    });

    it('closes the display options\' menu when a move asks its question', () => {
        const {again} = draw();
        fireEvent.click(screen.getByRole('button', {name: 'managecompetencies_displayoptions'}));
        expect(screen.queryByRole('menu')).not.toBeNull();
        again({asked: true});
        expect(screen.queryByRole('menu')).toBeNull();
    });
});

describe('a branch that holds picks', () => {
    const box = (key: string): HTMLInputElement | null => row(key).querySelector('input');

    it('has its box half filled and says how many, and is no pick itself', () => {
        const {again, actions} = draw({inside: new Map([[1, 2]])});
        expect([box('c1')?.indeterminate, box('c1')?.checked]).toEqual([true, false]);
        expect(row('c1')).toHaveAttribute('aria-selected', 'false');
        expect(document.getElementById(row('c1').getAttribute('aria-describedby') ?? '')).toHaveTextContent(/hubv2_bulk_inside$/);
        expect(box('c11')?.indeterminate).toBe(false);
        // Pressing it picks the branch, which fills it whole.
        fireEvent.click(box('c1') as HTMLInputElement);
        expect(actions.pick).toHaveBeenCalledWith(1);
        again({inside: new Map([[1, 2]]), picked: new Set([1])});
        expect([box('c1')?.indeterminate, box('c1')?.checked]).toEqual([false, true]);
        again({inside: new Map([[1, 2]])});
        expect(box('c1')?.indeterminate).toBe(true);
    });

    it('has no box while a press links two, and keeps its room', () => {
        draw({link: () => null, picked: new Set([12])});
        expect(document.querySelectorAll('.local-dimensions-hubv2-tree input')).toHaveLength(0);
        expect(parts(row('c12'))[0]).toBe('pickwrap');
    });
});

describe('the row in the place of children that are not read', () => {
    const parent = createTree({items: [node(1, ROOT, RULED), node(2, ROOT)], total: 2});
    const part = setExpanded(insertChildren(parent, 1, {items: [node(11, 1)], total: 40}), 1, true);
    const lost = outlineRows(failBranch(parent, 1), 'Framework');

    it('says that the branch was lost, and asks for it again by a press anywhere on it', () => {
        const {actions} = draw({rows: lost});
        expect(row('m1')).toHaveAttribute('aria-label', 'hubv2_branch_failed hubv2_insights_retry');
        expect(row('m1')).toHaveAttribute('aria-level', '3');
        expect(row('m1').querySelector('.fa-triangle-exclamation')).not.toBeNull();
        expect(row('m1').querySelector('button')).toHaveTextContent('hubv2_insights_retry');
        fireEvent.click(row('m1').querySelector('button') as HTMLElement);
        fireEvent.click(row('m1'));
        expect((actions.loadMore as jest.Mock).mock.calls).toEqual([[1], [1]]);
        // The row has the focus and not its button, which goes while the answer is waited for.
        expect(row('m1')).toHaveFocus();
    });

    it('says that they are on their way, with nothing to press, the same row in all of them', () => {
        const {again} = draw({rows: lost});
        const before = row('m1');
        again({rows: lost, paging: [1]});
        expect(row('m1')).toBe(before);
        expect(row('m1')).toHaveAttribute('aria-busy', 'true');
        expect(row('m1')).toHaveAttribute('aria-label', 'hubv2_branch_opening');
        expect(row('m1').querySelector('button')).toBeNull();
        expect(row('m1').querySelectorAll('.spinner-border')).toHaveLength(1);
        // The spinner stands outside what is left out when there is no room.
        expect(row('m1').querySelector('.local-dimensions-hubv2-oend')).toBeNull();
        expect(row('c1')).not.toHaveAttribute('aria-busy');
    });

    it('tells a page that was lost from a branch that was, and from one still to be loaded', () => {
        const {again} = draw({rows: outlineRows(part, 'Framework')});
        expect(row('m1')).toHaveAttribute('aria-label', 'hubv2_loadmore, hubv2_outline_remaining');
        again({rows: outlineRows(failBranch(part, 1), 'Framework')});
        expect(row('m1')).toHaveAttribute('aria-label', 'hubv2_more_failed hubv2_insights_retry');
    });

    it('leaves what is said of a wait to the workspace, which has the map as well', () => {
        draw({rows: outlineRows(parent, 'Framework'), loading: [1]});
        expect(document.querySelectorAll('.local-dimensions-hubv2-orow-sk')).toHaveLength(3);
        expect(screen.queryByRole('status')).toBeNull();
    });
});

describe('a structure with nothing in it', () => {
    it('has what is said of it right under its one row', () => {
        draw({rows: outlineRows(createTree({items: [], total: 0}), 'Framework'), count: 0, empty: <p>Nothing yet</p>});
        expect(screen.getByRole('tree').nextElementSibling).toHaveTextContent(/^Nothing yet$/);
        expect(screen.getAllByRole('treeitem')).toHaveLength(1);
    });
});
