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

import {act, fireEvent, render, screen, within} from '@testing-library/react';
import {memo} from 'react';
import type {ReactNode} from 'react';
import type {CompetencyData} from '../../src/hubv2/graph';
import type {Viewport} from '../../src/hubv2/keynav';
import type {ItemMark, SimSign} from '../../src/hubv2/lenses';
import type {LinkLook} from '../../src/hubv2/linkmode';
import type {MoreWords} from '../../src/hubv2/morewords';
import {CanvasContext, CompetencyNode, FrameworkNode, MoreNode, ToolsContext} from '../../src/hubv2/Nodes';
import type {CanvasActions} from '../../src/hubv2/Nodes';
import type {Labels} from '../../src/hubv2/strings';
import type {StructureNode} from '../../src/hubv2/types';

// The library's parts need its store, and draw nothing that these tests read.
jest.mock('../../vendor/xyflow/xyflow.js', () => ({
    Handle: () => null,
    // What stands by a card, and on which side.
    NodeToolbar: ({position, align, className, children}:
        Record<'position' | 'align' | 'className', string> & {children: ReactNode}) =>
        <div className={className} data-position={position} data-align={align}>{children}</div>,
    Position: {Left: 'left', Right: 'right', Top: 'top', Bottom: 'bottom'},
}));

const labels: Labels = new Proxy({
    'hubv2_expand': 'Expand {$a}', 'hubv2_collapse': 'Collapse {$a}', 'hubv2_children': '{$a} children',
    'hubv2_children_one': '1 child', 'hubv2_competencies': '{$a} competencies',
} as Labels, {get: (target, key) => target[key as string] ?? String(key)});

const toggle = jest.fn();
const actions: CanvasActions = {
    labels, pagesize: 25, rtl: false, step: 'whole', coarse: false, toggle, loadMore: jest.fn(),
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
    expanded: false, opening: false, childcount: null, depth: 1, mark: null, relations: 0, findings: 0,
    impact: false, picked: false, inside: 0, link: null,
    ...extra,
});

const P = '.local-dimensions-hubv2-';
const LINE = `${P}card-text > ${P}card-sub`;

describe('a card under the pointer', () => {
    it('tells that the pointer is off it as it leaves the page from under it, and says nothing of one that is not under it', () => {
        const hover = jest.fn();
        const {container, unmount} = render(<CanvasContext.Provider value={{...actions, hover}}>
            <CompetencyNode {...{data: competency(), selected: false} as never} /></CanvasContext.Provider>);
        const card = container.firstElementChild as HTMLElement;
        fireEvent.mouseEnter(card);
        expect(hover.mock.calls).toEqual([[7, true]]);
        unmount();
        expect(hover.mock.calls).toEqual([[7, true], [7, false]]);
        hover.mockClear();
        const other = render(<CanvasContext.Provider value={{...actions, hover}}>
            <CompetencyNode {...{data: competency(), selected: false} as never} /></CanvasContext.Provider>);
        other.unmount();
        expect(hover).not.toHaveBeenCalled();
    });
});

describe('a card\'s toolbar', () => {
    it('is asked for again with every press, and the card is not drawn again for it', () => {
        const drawn = jest.fn(() => false);
        const data = Object.defineProperty(competency(), 'impact', {get: drawn, enumerable: true});
        const Card = memo(CompetencyNode as unknown as (props: {data: unknown, selected: boolean}) => ReactNode);
        const over = (toolsFor: () => null): ReactNode => (
            <CanvasContext.Provider value={actions}>
                <ToolsContext.Provider value={{toolsFor, menuOpen: null, press: jest.fn()}}><Card data={data} selected={false} />
                </ToolsContext.Provider>
            </CanvasContext.Provider>
        );
        const {rerender} = render(over(() => null));
        const [times, asked] = [drawn.mock.calls.length, jest.fn(() => null)];
        rerender(over(asked));
        expect([asked.mock.calls, drawn.mock.calls.length - times]).toEqual([[[7, false]], 0]);
    });
});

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
            meta: null, icon: '', reach: 3};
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

describe('a card while a press links two', () => {
    const told = (card: HTMLElement) => card.querySelector(`${P}linkwords`)?.textContent ?? null;
    const looks = {open: {look: 'open', words: 'Press', said: ''}, related: {look: 'related', words: 'Its line', said: ''},
        refused: {look: 'refused', words: 'Never', said: 'Never'}, first: {look: 'first', words: '', said: 'chosen'}} as const;

    it.each(['first', 'open', 'related', 'refused'] as const)('looks as what it is to it: %s', (look) => {
        expect(draw(CompetencyNode, competency({}, {link: looks[look]}))).toHaveClass(`local-dimensions-hubv2-card-link-${look}`);
        const framework = {kind: 'framework', framework: {shortname: 'F'}, count: 1, findings: 0, impact: false, link: looks[look]};
        expect(draw(FrameworkNode, framework)).toHaveClass(`local-dimensions-hubv2-card-link-${look}`);
    });

    it('says under it what a press would do, once the pointer is on it', () => {
        const card = draw(CompetencyNode, competency({}, {link: looks.open}));
        expect(told(card)).toBeNull();
        fireEvent.mouseEnter(card);
        expect(told(card)).toBe('Press');
        // Drawing alone: its name says why it is refused.
        expect(card.querySelector(`${P}dragwords`)).toHaveAttribute('aria-hidden', 'true');
        fireEvent.mouseLeave(card);
        expect(told(card)).toBeNull();
    });

    it('says it over the card where there is no room under it, and asks again as the map moves', () => {
        let room = true;
        const listeners: ((view: Viewport) => void)[] = [];
        const side = {over: (id: number) => id === 4 && !room, back: () => false, read: () => ({x: 0, y: 0, zoom: 1}),
            subscribe: (listener: (view: Viewport) => void) => {
                listeners.push(listener);
                return () => undefined;
            }};
        const card = draw(CompetencyNode, competency({id: 4}, {link: looks.open}), {side});
        fireEvent.mouseEnter(card);
        const where = () => card.querySelector(`${P}linkwords`)?.getAttribute('data-position');
        expect(where()).toBe('bottom');
        room = false;
        act(() => listeners.forEach((listener) => listener({x: 0, y: 9, zoom: 1})));
        expect(where()).toBe('top');
    });

    it.each([
        ['begins at the card\'s near side', false, false, 'start'],
        ['and at the right one on a page from right to left', true, false, 'end'],
        ['ends at the far one where the map would cut it', false, true, 'end'],
        ['and at the left one there', true, true, 'start'],
    ])('%s', (name, rtl, ends, align) => {
        const side = {over: () => false, back: (id: number) => id === 4 && ends, read: () => ({x: 0, y: 0, zoom: 1}),
            subscribe: () => () => undefined};
        const card = draw(CompetencyNode, competency({id: 4}, {link: looks.open}), {side, rtl});
        fireEvent.mouseEnter(card);
        expect(card.querySelector(`${P}linkwords`)).toHaveAttribute('data-align', align);
    });

    it('says it to the keyboard too, but for what Enter does on every card', () => {
        const at = (look: keyof typeof looks) => told(draw(CompetencyNode, competency({}, {link: looks[look], standing: true})));
        expect([at('open'), at('related'), at('refused'), at('first')]).toEqual([null, 'Its line', 'Never', null]);
        expect(told(draw(CompetencyNode, competency({}, {standing: true})))).toBeNull();
    });

    it('says why it is refused to the pointer alone while it has the focus by nobody\'s doing', () => {
        const quiet = 'local-dimensions-hubv2-card-link-quiet';
        const framework = {kind: 'framework', framework: {shortname: 'F'}, count: 1, findings: 0, impact: false, standing: true};
        const card = draw(FrameworkNode, {...framework, link: {...looks.refused, quiet: true}});
        expect([told(card), card.classList.contains(quiet)]).toEqual([null, true]);
        fireEvent.mouseEnter(card);
        expect(told(card)).toBe('Never');
        const other = draw(FrameworkNode, {...framework, link: looks.refused});
        expect([told(other), other.classList.contains(quiet)]).toEqual(['Never', false]);
    });

    it('says to the keyboard what Enter makes of each, where that is another parent, and to the pointer where it goes', () => {
        const link = {look: 'open', words: 'Child of it', said: '', enter: 'Enter makes it the parent'} as const;
        const card = draw(CompetencyNode, competency({}, {link, standing: true}));
        expect(told(card)).toBe('Enter makes it the parent');
        const pointed = draw(CompetencyNode, competency({}, {link}));
        expect(told(pointed)).toBeNull();
        fireEvent.mouseEnter(pointed);
        expect(told(pointed)).toBe('Child of it');
    });

    it('has one that is marked in a simulation carry no dot, no word and no look of a link', () => {
        const card = draw(CompetencyNode, competency({}, {link: {look: 'told', words: 'TAKE OFF', said: ''}}));
        expect(['part', 'dot', 'round'].map((name) => card.querySelector(`${P}card-${name}`))).toEqual([null, null, null]);
        expect(card.innerHTML).not.toMatch(/card-link-|undefined/);
    });

    it('has the one chosen carry what it is to the other, as drawing', () => {
        const part = (link: LinkLook | null): Element | null =>
            draw(CompetencyNode, competency({}, {link}), {linking: 'parent'}).querySelector(`${P}card-part`);
        expect(part({...looks.first, part: 'CHILD'})).toHaveTextContent('CHILD');
        expect(part({...looks.first, part: 'CHILD'})).toHaveAttribute('aria-hidden', 'true');
        expect([part(looks.open), part(null)]).toEqual([null, null]);
    });
});

describe('a card in a simulation', () => {
    const marked = (sign: SimSign): ItemMark => ({className: '', line: 'LINE', full: 'LINE', said: '', icon: '', reach: 0,
        meta: {text: 'WORDS', icon: '', dashed: false, sign, kept: '3/3'}});
    const signs = (card: HTMLElement, where: string): (string | null)[] =>
        [...card.querySelectorAll(`${P}${where} [data-sign]`)].map((sign) => sign.getAttribute('data-sign'));

    it('has its sign on the corner, as drawing, the empty one alone going small with the map', () => {
        (['marked', 'byrule', 'stops', 'lacks', 'open'] as const).forEach((sign) => {
            const card = draw(CompetencyNode, competency({}, {mark: marked(sign)}));
            expect(signs(card, 'card-disc')).toEqual([sign]);
            expect(card.querySelector(`${P}card-disc`)).toHaveAttribute('aria-hidden', 'true');
            expect([sign, card.querySelector(`${P}card-disc--keeps`) !== null]).toEqual([sign, sign !== 'open']);
        });
        expect(signs(draw(CompetencyNode, competency({}, {mark: null})), 'card-disc')).toEqual([]);
    });

    it('has on a row of a board its sign at the end with the numbers, and from farther off on the corner', () => {
        const row = (sign: SimSign, step: CanvasActions['step']): (string | null)[][] => {
            const card = draw(CompetencyNode, competency({}, {mark: marked(sign), place: 'row'}), {step});
            return [signs(card, 'card-sign'), signs(card, 'card-disc')];
        };
        expect([row('stops', 'whole'), row('stops', 'names'), row('open', 'names')]).toEqual(
            [[['stops'], []], [[], ['stops']], [[], []]]);
        expect(draw(CompetencyNode, competency({}, {mark: marked('stops'), place: 'row'})).querySelector(`${P}card-sign`))
            .toHaveTextContent('3/3');
    });

    it('has the name of such a row end before the sign on its corner, and of no other', () => {
        const ends = (sign: SimSign, step: CanvasActions['step'], place: CompetencyData['place'] = 'row'): boolean => draw(
            CompetencyNode, competency({}, {mark: marked(sign), place}), {step}).matches(`${P}card-signed`);
        expect([ends('marked', 'names'), ends('stops', 'names')]).toEqual([true, true]);
        expect([ends('marked', 'whole'), ends('marked', 'blocks'), ends('open', 'names'), ends('marked', 'names', 'card')])
            .toEqual([false, false, false, false]);
    });

    it('has a bar across the line to its parent where the chain stops, and nowhere that no such line is', () => {
        const bar = (data: Partial<CompetencyData>, sign: SimSign = 'stops'): boolean => draw(CompetencyNode, competency({},
            {depth: 2, mark: marked(sign), ...data})).querySelector(`${P}card-ends`) !== null;
        expect(bar({})).toBe(true);
        expect([bar({}, 'byrule'), bar({depth: 1}), bar({top: true}), bar({place: 'card'}), bar({place: 'network'})])
            .toEqual([false, false, false, false, false]);
    });
});

describe('the dots a line is drawn from', () => {
    const count = (card: HTMLElement): number[] =>
        [`${P}card-round`, `${P}card-dot`].map((part) => card.querySelectorAll(part).length);

    it('stand on both sides of a competency\'s card while a press links two, and say nothing', () => {
        const card = draw(CompetencyNode, competency(), {linking: 'relate'});
        expect(count(card)).toEqual([1, 2]);
        card.querySelectorAll(`${P}card-dot`).forEach((dot) => expect(dot).toHaveAttribute('aria-hidden', 'true'));
        expect(count(draw(CompetencyNode, competency()))).toEqual([0, 0]);
    });

    it('are not there where no line begins: a card that is refused, and the structure\'s', () => {
        const link = {look: 'refused', words: 'NO', said: 'NO'} as const;
        expect(count(draw(CompetencyNode, competency({}, {link}), {linking: 'relate'}))).toEqual([1, 0]);
        const framework = {kind: 'framework', framework: {shortname: 'F'}, count: 1, findings: 0, impact: false, link};
        expect(count(draw(FrameworkNode, framework, {linking: 'relate'}))).toEqual([1, 0]);
    });

    it('are, for another parent, the one a card\'s parent joins and the one its children do, which the structure has too', () => {
        const dots = (card: HTMLElement): string[] => [...card.querySelectorAll(`${P}card-dot`)].map((dot) =>
            ['up', 'start', 'end'].filter((side) => dot.classList.contains(`local-dimensions-hubv2-card-dot--${side}`)).join());
        const at = {linking: 'parent'} as const;
        expect(dots(draw(CompetencyNode, competency(), at))).toEqual(['up,start', 'end']);
        const framework = {kind: 'framework', framework: {shortname: 'F'}, count: 1, findings: 0, impact: false, link: null};
        expect(dots(draw(FrameworkNode, framework, at))).toEqual(['end']);
        // With nobody chosen it is refused, and with a child at the top level.
        const refused = {look: 'refused', words: 'NO', said: 'NO'} as const;
        expect(dots(draw(FrameworkNode, {...framework, link: refused}, at))).toEqual([]);
        expect(dots(draw(CompetencyNode, competency(), {linking: 'relate'}))).toEqual(['start', 'end']);
    });

    it('are not on the card of children that were lost, which is pressed to try again', () => {
        const loadMore = jest.fn();
        const card = draw(MoreNode, {kind: 'more', parent: 4, words: words('failed')}, {linking: 'relate', loadMore});
        expect(count(card)).toEqual([0, 0]);
        fireEvent.click(card);
        expect(loadMore.mock.calls).toEqual([[4]]);
    });
});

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

describe('a card from far away', () => {
    const colour = '#7b1fa2';
    const node = {haschildren: true, bgcolor: colour};
    const lens: ItemMark = {className: 'local-dimensions-hubv2-lens-mid', line: '3 courses', full: '3 courses', said: '',
        meta: null, icon: '', reach: 2};
    /**
     * What is drawn of a card, by the last part of each class, and the words.
     *
     * @param {HTMLElement} card The card.
     * @returns {Array} The parts, sorted, and the words.
     */
    const parts = (card: HTMLElement): [string[], string] => [[...card.querySelectorAll('*')].flatMap((part) =>
        [...part.classList].filter((name) => name.startsWith('local-dimensions-hubv2-'))
            .map((name) => name.replace('local-dimensions-hubv2-', ''))).sort(), card.textContent ?? ''];
    const second = {depth: 2, childcount: 3};

    it('is its name, its band and what opens it, with nothing of the rest in the page', () => {
        const card = draw(CompetencyNode, competency(node, second), {step: 'names'});
        expect(parts(card)).toEqual([['band', 'card-text', 'card-title', 'cardband', 'open'], 'Domain A3']);
        expect(card).toHaveClass('local-dimensions-hubv2-card-names');
        expect(card.querySelector(`${P}card-title`)).toHaveAttribute('title', 'Domain A');
        // A finger has no button there that it can press: the current one's is at the map's foot.
        expect(draw(CompetencyNode, competency(node, second), {step: 'names', coarse: true}).querySelector('button')).toBeNull();
        expect(draw(CompetencyNode, competency(node, second), {coarse: true}).querySelector('button')).not.toBeNull();
    });

    it('is its colour from further off, its name in a title, and only the first level goes on being read', () => {
        const card = draw(CompetencyNode, competency(node, second), {step: 'blocks', multiselect: true});
        expect(parts(card)).toEqual([['band', 'cardband'], '']);
        expect(card).toHaveAttribute('title', 'Domain A');
        expect(card).toHaveClass('local-dimensions-hubv2-card-block', 'local-dimensions-hubv2-card-coloured');
        expect(draw(CompetencyNode, competency({}, second), {step: 'blocks'}))
            .not.toHaveClass('local-dimensions-hubv2-card-coloured');
        const first = draw(CompetencyNode, competency(node), {step: 'blocks'});
        expect(parts(first)).toEqual([['band', 'card-text', 'card-title', 'cardband'], 'Domain A']);
        expect(first).toHaveClass('local-dimensions-hubv2-card-block', 'local-dimensions-hubv2-card-far');
        expect(first).not.toHaveAttribute('title');
    });

    it('has no box to pick it by there but when it is picked, which is what is seen of that', () => {
        const box = (picked: boolean): Element | null =>
            draw(CompetencyNode, competency(node, {...second, picked}), {step: 'blocks', multiselect: true})
                .querySelector(`${P}cardpick`);
        expect(box(false)).toBeNull();
        expect(box(true)).not.toBeNull();
        expect(draw(CompetencyNode, competency(node, second), {step: 'names', multiselect: true}).querySelector(`${P}cardpick`))
            .not.toBeNull();
    });

    it('leaves the ground to a lens, whose strip says what its words said, and has none while those are read', () => {
        const at = (step: CanvasActions['step'], extra = {}): string[] =>
            parts(draw(CompetencyNode, competency({bgcolor: colour}, {...second, mark: lens, ...extra}), {step}))[0];
        expect(at('whole')).not.toContain('card-reach');
        expect(at('names')).toEqual(['band', 'card-reach', 'card-reach-2', 'card-text', 'card-title', 'cardband']);
        expect(at('blocks')).toEqual(['card-reach', 'card-reach-2']);
        // The first level's has both, since its colour is a band there.
        expect(at('blocks', {depth: 1})).toEqual(
            ['band', 'card-reach', 'card-reach-2', 'card-text', 'card-title', 'cardband']);
        const none = draw(CompetencyNode, competency({}, {...second, mark: {...lens, reach: 0}}), {step: 'names'});
        expect(none.querySelector(`${P}card-reach`)).toBeNull();
        expect(none).not.toHaveClass('local-dimensions-hubv2-card-reached');
    });

    it('has its findings as the sign alone, which is one of three sizes the zoom does not change', () => {
        const mark = (step: CanvasActions['step']): Element | null =>
            draw(CompetencyNode, competency({}, {...second, findings: 3}), {step}).querySelector(`${P}findmark`);
        expect([mark('whole')?.textContent, mark('names')?.textContent, mark('blocks')?.textContent]).toEqual(['3', '', '']);
        expect(mark('names')).toHaveClass('local-dimensions-hubv2-findmark-far');
    });

    it('is, for the structure, its name and then its colour, since the bar says which one it is', () => {
        const data = {kind: 'framework', framework: {shortname: 'DigComp'}, count: 43, findings: 0, impact: false};
        expect(parts(draw(FrameworkNode, data, {step: 'names'}))[1]).toBe('DigComp');
        const block = draw(FrameworkNode, data, {step: 'blocks'});
        expect(parts(block)).toEqual([['cardband', 'cardband-framework'], '']);
        expect(block).toHaveAttribute('title', 'DigComp');
    });

    it('is a sign alone in the place of children that are not read, which is pressed all over as ever', () => {
        const loadMore = jest.fn();
        const card = draw(MoreNode, {kind: 'more', parent: 4, words: words('more')}, {step: 'blocks', loadMore});
        expect(card).toHaveTextContent('');
        expect(card.querySelector('.fa-ellipsis')).not.toBeNull();
        expect(card).toHaveAttribute('title', 'ACTION');
        fireEvent.click(card);
        expect(loadMore.mock.calls).toEqual([[4]]);
        expect(draw(MoreNode, {kind: 'more', parent: 4, words: words('more')}, {step: 'names'})).toHaveTextContent('ACTION');
    });
});

describe('a card under a finger', () => {
    it('goes on showing what it did as that came down, whatever the zoom is since', () => {
        const [held, far] = [{held: 'whole' as const}, {step: 'blocks' as const, coarse: true, multiselect: true}];
        const deep = competency({haschildren: true}, {depth: 2, ...held});
        const parts = (card: HTMLElement): number => card.querySelectorAll(`${P}card-title, ${P}card-sub, button, input`).length;
        expect([parts(draw(CompetencyNode, deep, far)), parts(draw(CompetencyNode, {...deep, held: undefined}, far))])
            .toEqual([4, 0]);
        const structure = {kind: 'framework', framework: {shortname: 'F'}, count: 2, findings: 0, impact: false, link: null};
        expect([parts(draw(FrameworkNode, {...structure, ...held}, far)), parts(draw(FrameworkNode, structure, far))])
            .toEqual([2, 0]);
        const more = {kind: 'more', parent: 7, words: {state: 'more', line: '', action: 'Load', name: ''}};
        expect([parts(draw(MoreNode, {...more, ...held}, far)), parts(draw(MoreNode, more, far))]).toEqual([1, 0]);
    });
});

describe('a control of a card that goes with the focus on it', () => {
    /**
     * A card in the element that has the focus on the map.
     *
     * @param {string} step What the zoom leaves of it.
     * @returns {ReactNode} It, beside a button.
     */
    const placed = (step: CanvasActions['step']): ReactNode => {
        const Card = CompetencyNode as unknown as (props: {data: unknown}) => ReactNode;
        return (
            <CanvasContext.Provider value={{...actions, step, multiselect: true}}>
                <div className="react-flow__node" tabIndex={-1} data-testid="card">
                    <Card data={competency({haschildren: true})} />
                </div>
                <button type="button">Elsewhere</button>
            </CanvasContext.Provider>
        );
    };

    it.each(['button', 'checkbox'])('leaves it to the card, where the map stands: the %s', (role) => {
        const {rerender} = render(placed('whole'));
        const card = screen.getByTestId('card');
        const focus = jest.spyOn(card, 'focus');
        act(() => within(card).getByRole(role).focus());
        rerender(placed('names'));
        expect(focus).not.toHaveBeenCalled();
        rerender(placed('blocks'));
        expect(within(card).queryByRole(role)).toBeNull();
        expect(card).toHaveFocus();
        // The browser would scroll the map's box to a card that is out of sight.
        expect(focus.mock.calls).toEqual([[{preventScroll: true}]]);
    });

    it('takes none that has gone elsewhere', () => {
        const {rerender} = render(placed('whole'));
        act(() => within(screen.getByTestId('card')).getByRole('button').focus());
        act(() => screen.getByRole('button', {name: 'Elsewhere'}).focus());
        rerender(placed('blocks'));
        expect(screen.getByRole('button', {name: 'Elsewhere'})).toHaveFocus();
        act(() => (document.activeElement as HTMLElement).blur());
        rerender(placed('names'));
        expect(document.body).toHaveFocus();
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

describe('a row of a board', () => {
    const LENS: ItemMark = {className: 'local-dimensions-hubv2-lens-high', line: '6 courses', full: '6 courses', said: '6 courses',
        meta: {text: '6', icon: '', dashed: false}, icon: '', reach: 3};
    const row = (extra: Partial<CompetencyData> = {}, node: Partial<StructureNode> = {},
        context: Partial<CanvasActions> = {}): HTMLElement =>
        draw(CompetencyNode, competency(node, {place: 'row', depth: 2, unread: true, ...extra}), {onrow: true, ...context});
    const button = (card: HTMLElement): Element | null => card.querySelector(`${P}open`);

    it('is its name alone at rest, with no line under it', () => {
        const card = row({relations: 3}, {ruletype: 'all', rulelabel: 'All'});
        expect(card).toHaveClass('local-dimensions-hubv2-card-row');
        expect([card.textContent, card.querySelector(LINE)]).toEqual(['Domain A', null]);
        // The control: what heads a frame has both, in larger letters.
        const head = draw(CompetencyNode, competency({}, {place: 'head'}));
        expect([head.textContent, head.classList.contains('local-dimensions-hubv2-card-lead')]).toEqual(['Domain ADA', true]);
        expect(draw(CompetencyNode, competency()).className).not.toMatch(/card-(row|lead)/);
    });

    it('has at its end what a lens and the checker say of it, for the eye alone', () => {
        const card = row({mark: LENS, findings: 2});
        const sign = card.querySelector(`${P}card-sign`);
        expect([sign?.textContent, sign?.getAttribute('aria-hidden'), sign?.nextElementSibling?.textContent]).toEqual(['6',
            'true', '2']);
        expect(row({mark: {...LENS, meta: {text: '', icon: 'fa-diagram-project',
            dashed: false}}}).querySelector(`${P}card-sign > .fa`))
            .toHaveClass('fa-diagram-project');
        expect(row({mark: {...LENS, meta: {text: '', icon: '', dashed: true}}}).querySelector(`${P}ometa-unused`)).not.toBeNull();
        // From far the strip and the triangle have their place; and its name has one line sooner under a lens.
        const far = row({mark: LENS, findings: 2}, {}, {step: 'names'});
        expect([far.querySelector(`${P}card-sign`), far.querySelectorAll(`${P}card-reach`).length,
            far.textContent]).toEqual([null, 1, 'Domain A']);
        expect([far, row({}, {}, {step: 'names'})].map((one) =>
            one.classList.contains('local-dimensions-hubv2-card-lensed'))).toEqual([true, false]);
    });

    it('has a button only for children nobody read, which points down, and none that closes', () => {
        const parent = {haschildren: true};
        const card = row({childcount: 20}, parent);
        expect([button(card)?.textContent, button(card)?.querySelector('.fa')?.className]).toEqual(['20', 'fa fa-chevron-down']);
        expect([row({unread: false, expanded: true}, parent), row({expanded: true}, parent), row({unread: false}, parent),
            row()].map(button))
            .toEqual([null, null, null, null]);
        expect(button(draw(CompetencyNode, competency(parent, {expanded: true, childcount: 2})))).not.toBeNull();
    });

    it('has it by the zoom its height asks for, and keeps it under a finger that was on it', () => {
        const parent = {haschildren: true};
        expect([button(row({}, parent, {onrow: false})), button(row({}, parent, {step: 'names'})) !== null]).toEqual([null, true]);
        const Drawn = CompetencyNode as unknown as (props: {data: unknown, selected: boolean}) => ReactNode;
        const at = (onrow: boolean, held?: 'whole') => (
            <CanvasContext.Provider value={{...actions, onrow, coarse: true}}>
                <Drawn data={competency(parent, {place: 'row', depth: 2, unread: true, held})} selected={false} />
            </CanvasContext.Provider>
        );
        const {container, rerender} = render(at(true));
        const first = button(container as HTMLElement);
        rerender(at(true, 'whole'));
        rerender(at(false, 'whole'));
        expect([first !== null, button(container as HTMLElement)]).toEqual([true, first]);
        rerender(at(false));
        expect(button(container as HTMLElement)).toBeNull();
    });
});

describe('what heads a frame of a board from furthest off', () => {
    it('has its name over the frame\'s head, whatever its level, and the only domain over its own card', () => {
        const far = (extra: Partial<CompetencyData>): string[] => [...draw(CompetencyNode, competency({}, extra),
            {step: 'blocks'}).classList]
            .filter((name) => (/card-far/).test(name)).map((name) => name.replace('local-dimensions-hubv2-', ''));
        expect([far({place: 'head', depth: 1}), far({place: 'head', depth: 2}), far({place: 'card', depth: 1}), far({place: 'row',
            depth: 2}), far({depth: 1})])
            .toEqual([['card-far', 'card-far-head'], ['card-far', 'card-far-head'], ['card-far'], [], ['card-far']]);
    });
});

it('draws what is not read of a frame as a row, and of the first level as a card', () => {
    const more = (place?: 'row' | 'card'): string => draw(MoreNode, {kind: 'more', parent: 7, place,
        words: {state: 'more', line: '', action: 'Load 5 more', name: ''}}).className;
    expect([more('row').includes('card-row'), more('card').includes('card-row'), more().includes('card-row')]).toEqual([true,
        false, false]);
});

describe('a card of the network', () => {
    const of = (extra: Partial<CompetencyData> = {}, node: Partial<StructureNode> = {}) =>
        competency({haschildren: true, ...node}, {place: 'network', domain: 'Assessment', relations: 3, childcount: 4, ...extra});
    const words = (card: HTMLElement): (string | null)[] =>
        [...card.querySelectorAll(`${P}card-title, ${P}card-domain, ${P}card-words`)].map(({textContent}) => textContent);

    it('has its ID number and its domain under its name, no mark of what they all have, and opens nothing', () => {
        const card = draw(CompetencyNode, of());
        expect(words(card)).toEqual(['Domain A', 'DA · Assessment']);
        expect([card.querySelector('button'), card.querySelector('.fa-share-nodes')]).toEqual([null, null]);
        expect(card).toHaveClass('local-dimensions-hubv2-card-net');
    });

    it('keeps both lines under a lens, whose words have a third', () => {
        const mark = {className: '', line: '4 courses', full: '4 courses', said: '', meta: null, icon: '', reach: 1} as ItemMark;
        expect(words(draw(CompetencyNode, of({mark})))).toEqual(['Domain A', 'DA · Assessment', '4 courses']);
    });

    it('has its domain at each step that has words, and from furthest off only with those the current one is related to', () => {
        expect(words(draw(CompetencyNode, of(), {step: 'names'}))).toEqual(['Domain A', 'Assessment']);
        expect(words(draw(CompetencyNode, of({depth: 1}), {step: 'blocks'}))).toEqual([]);
        expect(words(draw(CompetencyNode, of({far: true}), {step: 'blocks'}))).toEqual(['Domain A', 'Assessment']);
    });

    it('is told from the branch\'s own where it is outside of it', () => {
        const is = (outside: boolean): boolean => draw(CompetencyNode, of({outside}))
            .classList.contains('local-dimensions-hubv2-card-outside');
        expect([is(true), is(false)]).toEqual([true, false]);
    });
});
