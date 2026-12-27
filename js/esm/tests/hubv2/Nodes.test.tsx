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
 * Tests for the map's cards: the band of a chosen colour alone, the name whole in its title, the line under it, and the one
 * button that opens a card's children, with its number and its name.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import type {ReactNode} from 'react';
import type {CompetencyData} from '../../src/hubv2/graph';
import type {ItemMark} from '../../src/hubv2/lenses';
import type {MoreWords} from '../../src/hubv2/morewords';
import {CanvasContext, CompetencyNode, FrameworkNode, MoreNode} from '../../src/hubv2/Nodes';
import type {CanvasActions} from '../../src/hubv2/Nodes';
import type {Labels} from '../../src/hubv2/strings';
import type {StructureNode} from '../../src/hubv2/types';

// The library's parts need its store, and draw nothing that these tests read.
jest.mock('../../vendor/xyflow/xyflow.js', () => ({
    Handle: () => null,
    // What stands under a card; its own toolbar is Toolbar.test.tsx's.
    NodeToolbar: ({position, children}: {position: string, children: ReactNode}) =>
        (position === 'bottom' ? <>{children}</> : null),
    Position: {Left: 'left', Right: 'right', Top: 'top', Bottom: 'bottom'},
}));

const labels: Labels = new Proxy({
    'hubv2_expand': 'Expand {$a}', 'hubv2_collapse': 'Collapse {$a}', 'hubv2_children': '{$a} children',
    'hubv2_children_one': '1 child', 'hubv2_competencies': '{$a} competencies',
} as Labels, {get: (target, key) => target[key as string] ?? String(key)});

const toggle = jest.fn();
const actions: CanvasActions = {
    labels, pagesize: 25, rtl: false, toggle, loadMore: jest.fn(), toolsFor: () => null, menuOpen: null, press: jest.fn(),
    hover: jest.fn(), multiselect: false, pick: jest.fn(), empty: null,
};

/**
 * Draw a card.
 *
 * @param {Function} Card The card's component.
 * @param {object} data Its data.
 * @param {object} context What the canvas gives, to override.
 * @returns {HTMLElement} The card.
 */
const draw = (Card: (props: never) => ReactNode, data: unknown, context: Partial<CanvasActions> = {}): HTMLElement => {
    const Drawn = Card as unknown as (props: {data: unknown, selected: boolean}) => ReactNode;
    const {container} = render(
        <CanvasContext.Provider value={{...actions, ...context}}><Drawn data={data} selected={false} /></CanvasContext.Provider>
    );
    return container.firstElementChild as HTMLElement;
};

/**
 * A competency's data.
 *
 * @param {object} node Its fields to override.
 * @param {object} extra The rest to override.
 * @returns {object} The data.
 */
const competency = (node: Partial<StructureNode> = {}, extra: Partial<CompetencyData> = {}): CompetencyData => ({
    kind: 'competency', node: {id: 7, shortname: 'Domain A', idnumber: 'DA', taxonomy: 'Competency', haschildren: false,
        ruletype: null, rulelabel: '', bgcolor: '', ...node} as StructureNode,
    expanded: false, opening: false, childcount: null, depth: 1, moving: false, mark: null, relations: 0, findings: 0,
    impact: false, picked: false, inside: 0,
    ...extra,
});

const P = '.local-dimensions-hubv2-';
const LINE = `${P}card-text > ${P}card-sub`;

describe('a competency\'s card', () => {
    it('has a band only for a colour that somebody chose', () => {
        const band = draw(CompetencyNode, competency({bgcolor: '#7b1fa2'})).querySelector<HTMLElement>(`${P}cardband`);
        expect(band?.style.backgroundColor).toBe('rgb(123, 31, 162)');
        expect(band).toHaveAttribute('aria-hidden', 'true');
        ['', 'red', '#12', 'url(x)'].forEach((bgcolor) => {
            expect(draw(CompetencyNode, competency({bgcolor})).querySelector(`${P}cardband`)).toBeNull();
        });
    });

    it('has its name whole in a title, and its ID number under it, with no word of its level', () => {
        const card = draw(CompetencyNode, competency());
        expect(card.querySelector(`${P}card-title`)).toHaveAttribute('title', 'Domain A');
        expect(card.querySelector(`${LINE} > ${P}card-words`)).toHaveAttribute('title', 'DA');
        expect(card).toHaveTextContent(/^Domain ADA$/);
        expect(draw(CompetencyNode, competency({idnumber: ''})).querySelector(LINE)).toBeNull();
    });

    it('draws what it has as icons at rest, and gives their place to a lens\'s words', () => {
        const ruled = {ruletype: 'all', rulelabel: 'All children are complete'};
        const icons = (card: HTMLElement): string[] => [...card.querySelectorAll(`${LINE} > .fa`)].map((icon) => icon.className);
        expect(icons(draw(CompetencyNode, competency(ruled, {relations: 2}))))
            .toEqual(['fa fa-diagram-project', 'fa fa-share-nodes']);
        const mark: ItemMark = {className: 'local-dimensions-hubv2-lens-high', line: '6 courses', full: '6 courses', said: '',
            meta: null, icon: ''};
        const card = draw(CompetencyNode, competency(ruled, {relations: 2, mark}));
        expect(icons(card)).toEqual([]);
        expect(card).toHaveClass('local-dimensions-hubv2-lens-high');
        expect(card.querySelector(LINE)).toHaveTextContent('6 courses');
    });

    it('has its findings at the end of the line, which leaves the name its room', () => {
        const card = draw(CompetencyNode, competency({}, {findings: 3}));
        expect(card.querySelector(LINE)?.lastElementChild).toHaveClass('local-dimensions-hubv2-findmark');
        expect(card.querySelectorAll(`${P}findmark`)).toHaveLength(1);
        expect(draw(CompetencyNode, competency({idnumber: ''}, {findings: 3})).querySelector(LINE)).toHaveTextContent(/^3$/);
    });

    it('opens its children with one button, which says how many once they were read', () => {
        const name = (childcount: number | null, expanded: boolean): [string | null, string | null] => {
            const button = draw(CompetencyNode, competency({haschildren: true}, {childcount, expanded})).querySelector('button');
            return [button?.getAttribute('aria-label') ?? null, button?.textContent ?? null];
        };
        expect(name(null, false)).toEqual(['Expand Domain A', '']);
        expect(name(3, false)).toEqual(['Expand Domain A, 3 children', '3']);
        expect(name(1, true)).toEqual(['Collapse Domain A, 1 child', '1']);
        expect(draw(CompetencyNode, competency({coursecount: 4})).querySelector('button')).toBeNull();
    });

    it('keeps that button out of the Tab order and its press from the card', () => {
        const pressed = jest.fn();
        const Card = CompetencyNode as unknown as (props: {data: unknown}) => ReactNode;
        render(
            <div onClick={pressed} onKeyDown={pressed}>
                <CanvasContext.Provider value={actions}><Card data={competency({haschildren: true})} /></CanvasContext.Provider>
            </div>
        );
        const button = screen.getByRole('button', {name: 'Expand Domain A'});
        expect(button).toHaveAttribute('tabindex', '-1');
        expect(button).toHaveAttribute('aria-expanded', 'false');
        fireEvent.click(button);
        fireEvent.keyDown(button, {key: 'Enter'});
        expect(toggle).toHaveBeenCalledWith(7);
        expect(pressed).not.toHaveBeenCalled();
    });
});

/**
 * The words of a card in the place of children that are not read.
 *
 * @param {string} state What it says.
 * @returns {object} The words.
 */
const words = (state: MoreWords['state']): MoreWords =>
    ({state, line: 'LINE', action: state === 'busy' ? '' : 'ACTION', name: 'NAME'});

describe('the other cards', () => {
    it('are the structure\'s, with its band and no button, and "load more"', () => {
        const card = draw(FrameworkNode,
            {kind: 'framework', framework: {shortname: 'DigComp'}, count: 43, findings: 2, impact: false});
        expect(card.querySelector(`${P}cardband-framework`)).not.toBeNull();
        expect(card.querySelector(LINE)).toHaveTextContent(/^43 competencies2$/);
        expect(card.querySelector('button')).toBeNull();
        const more = draw(MoreNode, {kind: 'more', parent: 0, words: words('more')});
        expect(more).toHaveClass('local-dimensions-hubv2-card-more');
        expect(more.querySelector(`${P}cardband`)).toBeNull();
    });
});

describe('the card in the place of children that are not read', () => {
    const more = (state: MoreWords['state'], loadMore = jest.fn()): HTMLElement => {
        const {container} = render(
            <div className="react-flow__node" tabIndex={-1} data-testid="item">
                <CanvasContext.Provider value={{...actions, loadMore}}>
                    <Lone data={{kind: 'more', parent: 4, words: words(state)}} />
                </CanvasContext.Provider>
            </div>
        );
        return container.querySelector(`${P}card-more`) as HTMLElement;
    };
    const Lone = MoreNode as unknown as (props: {data: unknown}) => ReactNode;

    it('loads them, says that they are on their way with nothing to press, or that they were lost', () => {
        expect(more('more')).toHaveTextContent(/^ACTION$/);
        const busy = more('busy');
        expect([busy.textContent, busy.getAttribute('aria-busy'), busy.querySelectorAll('button, .spinner-border').length])
            .toEqual(['LINE', 'true', 1]);
        const failed = more('failed');
        expect(failed).toHaveTextContent(/^LINEACTION$/);
        expect(failed.querySelector('.fa-triangle-exclamation')).toHaveAttribute('aria-hidden', 'true');
    });

    it('gives the focus to the item as it is pressed: its button goes while they are on their way', () => {
        const loadMore = jest.fn();
        fireEvent.click(more('failed', loadMore).querySelector('button') as HTMLElement);
        expect(loadMore.mock.calls).toEqual([[4]]);
        expect(screen.getByTestId('item')).toHaveFocus();
    });

    it('is pressed all over, as the tree\'s row is, and not while they are on their way', () => {
        const loadMore = jest.fn();
        const failed = more('failed', loadMore);
        fireEvent.click(failed);
        fireEvent.click(failed.querySelector('.fa-triangle-exclamation') as HTMLElement);
        expect(loadMore.mock.calls).toEqual([[4], [4]]);
        fireEvent.click(more('busy', loadMore));
        expect(loadMore).toHaveBeenCalledTimes(2);
    });
});

describe('a competency whose children are on their way', () => {
    it('has the spinner where its chevron was, and its number still', () => {
        const button = (opening: boolean): HTMLElement => draw(CompetencyNode, competency({haschildren: true},
            {childcount: 3, opening})).querySelector('button') as HTMLElement;
        expect(button(true)).toHaveAttribute('aria-busy', 'true');
        expect(button(true).querySelectorAll('.spinner-border')).toHaveLength(1);
        expect(button(true).querySelector('.fa')).toBeNull();
        expect(button(true)).toHaveTextContent('3');
        expect(button(false)).not.toHaveAttribute('aria-busy');
        expect(button(false).querySelector('.spinner-border')).toBeNull();
    });
});

describe('what stands under the structure\'s card', () => {
    it('is what the workspace says of a structure with nothing in it, whose press is not the card\'s', () => {
        const [pressed, added] = [jest.fn(), jest.fn()];
        const Card = FrameworkNode as unknown as (props: {data: unknown}) => ReactNode;
        const data = {kind: 'framework', framework: {shortname: 'DigComp'}, count: 0, findings: 0, impact: false};
        render(
            <div onClick={pressed}>
                <CanvasContext.Provider value={{...actions, empty: <button type="button" onClick={added}>Add</button>}}>
                    <Card data={data} />
                </CanvasContext.Provider>
            </div>
        );
        fireEvent.click(screen.getByRole('button', {name: 'Add'}));
        expect([added.mock.calls.length, pressed.mock.calls.length]).toEqual([1, 0]);
    });
});

describe('the box of a card', () => {
    it('is half filled over picks in its closed branch, and filled once it is picked itself', () => {
        const box = (extra: Partial<CompetencyData>): boolean[] => {
            const card = draw(CompetencyNode, competency({}, extra), {multiselect: true});
            const input = card.querySelector('input') as HTMLInputElement;
            return [input.indeterminate, input.checked];
        };
        expect([box({}), box({inside: 2}), box({inside: 2, picked: true})]).toEqual([[false, false], [true, false], [false, true]]);
    });
});
