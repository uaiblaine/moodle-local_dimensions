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
 * Tests for what only the stylesheet decides: the room the panes' dividers give a pointer, over nothing that takes a press,
 * what an outline's row takes before its name, how its end gives way, and the ink of a button on a failure's red ground.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {BOARD} from '../../src/hubv2/boardlayout';
import {ROW_OPENS_FROM} from '../../src/hubv2/cardstep';
import {CARD} from '../../src/hubv2/graph';
import {GRID} from '../../src/hubv2/layout';
import {SIGN_STANDS} from '../../src/hubv2/linkview';
import {bandOf} from '../../src/hubv2/Outline';
import {BAND_FRAME, BOX_FRAME, ROW_FRAME, WHOLE_TOOLBAR, toolsWidth} from '../../src/hubv2/outlinewidth';
import {DIVIDER} from '../../src/hubv2/panelwidth';
import {CRAMPED, TOOLS_ZOOM, TOOLS_ZOOM_WIDE} from '../../src/hubv2/toolgroups';
import type {StructureNode} from '../../src/hubv2/types';
import {FLOATS_PROPERTY} from '../../src/hubv2/usefloats';
import {ZOOM_STEPS, zoomValue} from '../../src/hubv2/viewportfeed';
import {LEAST, LOW} from '../../src/hubv2/visibleheight';

const css = readFileSync(join(__dirname, '../../../../styles.css'), 'utf8');
const outline = readFileSync(join(__dirname, '../../src/hubv2/Outline.tsx'), 'utf8');
const hub = readFileSync(join(__dirname, '../../src/hubv2/Hub.tsx'), 'utf8');

/**
 * What the stylesheet declares for a selector that stands alone.
 *
 * @param {string} selector The selector.
 * @returns {object} The declarations.
 */
const rule = (selector: string): Record<string, string> => {
    const start = css.indexOf(`\n${selector} {`);
    const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).replace(/\/\*[^]*?\*\//g, '');
    return start < 0 ? {} : Object.fromEntries(body.split(';').filter((line) => line.includes(':'))
        .map((line) => line.split(/:(.*)/s).slice(0, 2).map((part) => part.trim())));
};

/** Every rule of the stylesheet, those under a condition too: its selectors, and what it declares. */
const rules = [...css.replace(/\/\*[^]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, names, body]) => ({names: names.split(',').map((name) => name.trim()), body}));

/**
 * What the stylesheet declares for a selector, alone or in a list.
 *
 * @param {string} selector The selector.
 * @returns {string} The declarations.
 */
const says = (selector: string): string => rules.filter(({names}) => names.includes(selector)).map(({body}) => body).join('\n');

const SPLITTER = '.local-dimensions-hubv2-splitter';

describe('the panes\' dividers', () => {
    it('take eight pixels of the layout and give the pointer twenty-four', () => {
        expect(rule(SPLITTER)).toMatchObject({width: `${DIVIDER / 16}rem`, position: 'relative'});
        expect(rule(`${SPLITTER}::after`)).toMatchObject({'position': 'absolute', 'width': '1.5rem', 'inset-inline-start': '0'});
        expect(rule(`${SPLITTER}-grip`)).toMatchObject({width: '5px', height: '2.25rem'});
    });

    it('leave the presses to the buttons that reach the panel\'s edge', () => {
        const over = Number(rule('.local-dimensions-hubv2-fold-row')['z-index']);
        expect(over).toBeGreaterThan(Number(rule(SPLITTER)['z-index']));
    });

    it('reach no further over the map than where its own controls begin', () => {
        const reach = parseFloat(rule(`${SPLITTER}::after`).width) - parseFloat(rule(SPLITTER).width);
        const foot = rule('.local-dimensions-hubv2-mapfoot');
        expect(parseFloat(foot['inset-inline'])).toBeGreaterThanOrEqual(reach);
        expect(parseFloat(foot.bottom)).toBeGreaterThanOrEqual(reach);
    });
});

describe('the map\'s foot', () => {
    const P = '.local-dimensions-hubv2-';

    it('has the overview map in its column, on either side, and takes no press between its parts', () => {
        expect(rule(`${P}mapend .react-flow__minimap`)).toMatchObject(
            {'position': 'static', 'margin': '0', 'pointer-events': 'auto'});
        // The library's own places, a corner each, would put it over the legend.
        expect(css).not.toContain('.react-flow__panel');
        expect(rule(`${P}mapfoot`)).toMatchObject({'pointer-events': 'none', 'flex-wrap': 'wrap-reverse'});
        expect(rule(`${P}mapend`)).toMatchObject({'flex-direction': 'column', 'margin-inline-start': 'auto'});
        [`${P}maptools`, `${P}legend`].forEach((part) => expect(rule(part)['pointer-events']).toBe('auto'));
    });

    it('sticks above the bulk dock, sixteen pixels off it, and the message stands over it', () => {
        // As tall as what it holds, which the map gives back: with no height that would rise over the tree above the map.
        expect(rule(`${P}mapslot`)).toMatchObject({'position': 'sticky', 'pointer-events': 'none',
            'height': 'calc(1rem + var(--local-dimensions-hubv2-mapfoot))',
            'bottom': 'calc(var(--local-dimensions-hubv2-messagefoot) - 0.5rem)'});
        expect(rule(`${P}canvas > .react-flow`)['margin-bottom']).toBe('calc(-1rem - var(--local-dimensions-hubv2-mapfoot))');
        expect(rule(`${P}mapslot > ${P}movetoast`)['pointer-events']).toBe('auto');
        expect(rule(`${P}layout`)['--local-dimensions-hubv2-messagefoot']).toBe('0.5rem');
        expect(rule(`${P}mapslot > ${P}movetoast`).bottom).toBe('calc(1.5rem + var(--local-dimensions-hubv2-mapfoot))');
        expect(rule(`${P}mapfoot`).bottom).toBe('1rem');
    });

    it('has a legend that wraps and is never cut, its swatches with the edge of the cards', () => {
        expect(rule(`${P}legend`)).toMatchObject({'min-width': '0', 'max-width': '100%'});
        expect(rule(`${P}legend`).overflow).toBeUndefined();
        // Between its title and its list's button, which wrapped with it would take a line each; under them where it folds.
        expect(rule(`${P}legend`)['flex-wrap']).toBeUndefined();
        expect(rule(`${P}legend-body`)).toMatchObject({'flex': '0 1 auto', 'flex-wrap': 'wrap', 'min-width': '0'});
        expect(rule(`${P}legend${P}legend-folds`)).toEqual({'flex-wrap': 'wrap'});
        expect(rule(`${P}legend-folds ${P}legend-body`)).toMatchObject({'flex-basis': '100%', 'order': '1'});
        expect(rule(`${P}legend-entries`)).toMatchObject({'flex-wrap': 'wrap'});
        expect(rule(`${P}swatchbox`)).toMatchObject({'border-width': 'var(--local-dimensions-hubv2-card-edge, 1px)',
            'border-style': 'var(--local-dimensions-hubv2-card-edge-style, solid)'});
        // At twelve pixels a dashed one is told by its shape only when its line is thin.
        expect(css).toContain(`\n${P}swatchbox${P}lens-unused,\n${P}swatchbox${P}lens-cannotfire {\n    border-width: 1px;\n}`);
    });

    it('has a toolbar whose buttons give way before it leaves the narrowest map beside the tree, a finger\'s too', () => {
        const button = `${P}maptools ${P}iconbtn`;
        const px = (value: string): number => parseFloat(value) * (value.endsWith('rem') ? 16 : 1);
        expect(rule(`${P}maptools`)).toMatchObject({'flex': '0 1 auto', 'max-width': '100%'});
        expect(rule(button)).toEqual({'flex': '0 1 auto', 'width': '2rem', 'min-width': '1.75rem'});
        expect(css).toContain(`\n    ${button} {\n        width: 2.75rem;\n        height: 2.75rem;`);
        // A manager's: six icons, the per cent, the menu with its chevron (16 and 12 pixels), two separators, and a gap between
        // each, on a map of 292 pixels, where the per cent goes, and on the narrowest that has it.
        const separator = px(rule(`${P}tool-sep`).width) + 2 * 2;
        const menu = rule(`${P}maptools ${P}arrange`);
        expect(menu.flex).toBe('none');
        const least = (gaps: number): number => 6 * px(rule(button)['min-width']) + 2 * separator
            + 16 + 12 + px(menu.gap) + 2 * px(menu['padding-inline']) + gaps * px(rule(`${P}maptools`).gap)
            + 2 * px(rule(`${P}maptools`).padding) + 2;
        const inset = 2 * px(rule(`${P}mapfoot`)['inset-inline']);
        expect(least(8)).toBeLessThanOrEqual(292 - inset);
        const percent = px(rule(`${P}maptools ${P}percent`)['min-width']);
        expect(least(9) + percent).toBeLessThanOrEqual(CRAMPED - inset);
    });

    it('has a note that folds to its few words, whose button a finger can press and takes no more of the map for it', () => {
        const fold = rule(`${P}mapnote${P}mapnote--folds`);
        // What it is taller for the finger it takes back from the lines beside it.
        expect(parseFloat(fold.padding)).toBe(-parseFloat(fold['margin-block']));
        expect(css).toContain(`@media (pointer: coarse) {\n    ${P}mapnote--folds {\n        min-height: 2.75rem;`);
        expect(rule(`:root ${P}mapnote--folds:focus-visible`).outline).toContain('--local-dimensions-focus-ring');
        // It stands beside the map's own tools on a phone, what gave way to nothing being over both.
        const [high] = css.split('@media (min-height: 30.01rem) {').slice(1).map((block) => block.split('\n}\n')[0])
            .filter((block) => block.includes('fartools'));
        ['fartools', 'mapend', 'linetools--foot'].forEach((part) => expect(high).toContain(`${P}stacked ${P}${part}`));
        expect(high.match(/order: 1;/g)).toHaveLength(2);
    });

    it('has the folded sheet on the line of the map\'s tools in a low window, and never over the bar', () => {
        const low = css.split('@media (max-height: 30rem) {').slice(1).map((block) => block.split('\n}\n')[0])
            .filter((block) => block.includes('--local-dimensions-hubv2-peekwide:')).join();
        const peek = low.split(`${P}stacked${P}layout-map ${P}main ${P}peek {`)[1].split('}')[0];
        // The map goes on under it: by all of its height and what it stands off the foot.
        const under = 'margin-bottom: calc(-0.5rem - var(--local-dimensions-hubv2-peekline));';
        expect(low).toContain(`${P}layout-map ${P}panes:has(~ ${P}peek) {\n        ${under}`);
        expect(peek).toMatch(/min-height: var\(--local-dimensions-hubv2-peekline\);\s*margin-block: 0 0\.5rem;/);
        // Its button is a finger's at the least, and the tools end before it.
        expect(low).toMatch(/peekwide: max\(3\.5rem,/);
        expect(low).toMatch(/mapfoot \{\s*inset-inline-end: calc\([^;]*var\(--local-dimensions-hubv2-peekwide\)/);
        expect(parseFloat(rule(`${P}peek ${P}peek-open`).width)).toBeGreaterThanOrEqual(2.75);
    });

    it('has the current card\'s first button as an icon where its toolbar shares a low window\'s line, its word still read', () => {
        expect(rule(`${P}fartools--tight ${P}tool-primary > span`)).toMatchObject(
            {'position': 'absolute', 'clip-path': 'inset(50%)'});
    });

    it('has no card under the column headings: the map is cut where their strip ends, and a card\'s toolbar is not', () => {
        const strip = rule(`${P}colheads`);
        expect(rule(`${P}colheads ~ .react-flow .react-flow__pane`)).toEqual({'clip-path': `inset(${strip.height} 0 0)`});
        expect(strip['background-color']).toBeUndefined();
    });
});

describe('the window of a rule', () => {
    const P = '.local-dimensions-hubv2-';
    /**
     * What the sheet holds for a condition, in all its blocks.
     *
     * @param {string} condition The condition.
     * @returns {string} The rules.
     */
    const under = (condition: string): string => css.split(`\n@media (${condition}) {\n`).slice(1)
        .map((block) => block.slice(0, block.indexOf('\n}'))).join('\n');

    it('has its two choices one under the other where a name in half the width would be cut', () => {
        expect(rule(`${P}rulefields`)['grid-template-columns']).toBe('repeat(2, minmax(0, 1fr))');
        expect(under('max-width: 767.98px')).toContain(
            `    ${P}rulefields {\n        grid-template-columns: minmax(0, 1fr);\n    }`);
    });

    it('gives a finger 44 pixels of every control, the way on from what could not be read among them', () => {
        const [selectors] = under('pointer: coarse').split('\n\n').filter((one) => one.includes(`${P}ruleneeded`));
        [`${P}ruleneeded`, `${P}ruletable .form-control`, `${P}rulefields .form-select`, `${P}rulefailed .btn`, `${P}rulecheck`]
            .forEach((one) => expect(selectors).toContain(one));
        expect(selectors).toContain('min-height: 2.75rem;');
    });
});

describe('an outline\'s row', () => {
    const P = '.local-dimensions-hubv2-';
    /**
     * A length of a rule, in pixels at the usual text size.
     *
     * @param {string} selector The rule.
     * @param {string} property The property.
     * @returns {number} The length.
     */
    const px = (selector: string, property: string): number => {
        const value = rule(selector)[property];
        return parseFloat(value) * (value.endsWith('rem') ? 16 : 1);
    };

    it('takes before its name and at its end what the room for the name is counted from', () => {
        const band = px(`${P}mark`, 'width') + px(`${P}mark`, 'margin-inline-end');
        // The room round the box is pressed too, and its margins give it back.
        const [before, after] = rule(`${P}orow > ${P}pickwrap`)['margin-inline'].split(' ').map((value) => parseFloat(value) * 16);
        const box = px(`${P}pickwrap`, 'width') + 2 * px(`${P}pickwrap`, 'padding-inline');
        expect([box, px(`${P}pickwrap`, 'min-height'), rule(`${P}pickwrap`)['box-sizing']]).toEqual([24, 24, 'content-box']);
        // The box is drawn where the row begins.
        expect(before + px(`${P}pickwrap`, 'padding-inline')).toBe(0);
        const chevron = px(`${P}otoggle`, 'width') + px(`${P}orow > ${P}otoggle`, 'margin-inline-end');
        const start = 4 + before + box + after + chevron + band;
        expect(band).toBe(BAND_FRAME);
        expect(2 * px(`${P}tree`, 'padding') + start + px(`${P}orow`, 'padding-inline-end')).toBe(ROW_FRAME);
        expect(rule(`${P}orow`).gap).toBeUndefined();
    });

    it('has a toolbar as wide as the room is counted from', () => {
        const button = px(`${P}tools ${P}iconbtn`, 'min-width');
        const margin = px(`${P}orow > ${P}findmark`, 'margin-inline-start');
        expect(3 * button + 2 * px(`${P}tools`, 'gap') + margin).toBe(toolsWidth('three', false));
        expect(WHOLE_TOOLBAR - ROW_FRAME - toolsWidth('three', false)).toBe(64);
        // A finger's, two of them on a narrow workspace.
        expect(css).toContain(`    ${P}tools ${P}tool-primary {\n        min-width: 2.75rem;\n        height: 2.75rem;`);
        expect(2 * 44 + px(`${P}tools`, 'gap') + margin).toBe(toolsWidth('two', true));
        // The box's part, which goes where nothing hovers.
        expect(px(`${P}pickwrap`, 'width') + 2).toBe(BOX_FRAME);
    });

    it('draws each part of its end whole or not at all, the first to go being the last one written', () => {
        expect(rule(`${P}oname`)).toMatchObject({'flex': '0 1 auto', 'min-width': '0', 'text-overflow': 'ellipsis',
            // Cut at its own end on a page written the other way, as a card's words are.
            'unicode-bidi': 'plaintext'});
        expect(rule(`${P}oend`)).toMatchObject({'flex': '1 1 0', 'flex-flow': 'row-reverse wrap', 'min-width': '0',
            'height': '1.25rem', 'overflow': 'hidden'});
        expect(rule(`${P}oextra`)).toMatchObject({'flex': '1 1 0', 'flex-flow': 'row wrap', 'height': '1.25rem',
            'overflow': 'hidden'});
        expect(rule(`${P}ometa`)).toMatchObject({flex: 'none', height: '1.25rem'});
        expect(rule(`${P}findmark`)).toMatchObject({flex: 'none'});
        expect(css).toContain(`\n${P}oend::before,\n${P}oextra::before {\n    flex: none;\n    width: 0;`);
    });
});

describe('a row under the pointer, or with the focus', () => {
    const P = '.local-dimensions-hubv2-';
    // Core takes the ring of a closed item away with a rule of three, in a sheet that comes later.
    const ROW = `:root ${P}tree ${P}orow`;

    it('changes its ground to the family\'s hover, which is never the pane\'s own colour', () => {
        expect(says(`${P}orow:hover`).trim()).toBe('background-color: var(--local-dimensions-hover);');
    });

    it('has one ring, its own and for the keyboard, a leaf and an open parent alike', () => {
        expect(css).toContain(`\n${ROW}:focus,\n${ROW}[aria-expanded="true"]:focus > :first-child {\n    box-shadow: none;\n}`);
        expect(rule(`${ROW}:focus-visible`)).toEqual(
            {'outline': 'var(--local-dimensions-focus-width) solid var(--local-dimensions-focus-ring)',
                'outline-offset': 'calc(-1 * var(--local-dimensions-focus-width))'});
        // The current row keeps its ground and its edge.
        expect(css).toContain(`,\n${P}tree ${P}orow${P}orow-selected:focus {\n`
            + '    background-color: var(--local-dimensions-brand-tint);');
    });
});

describe('the current item and a picked one', () => {
    const P = '.local-dimensions-hubv2-';
    const CURRENT = `${P}tree ${P}orow${P}orow-selected:focus`;
    // One that is both looks current, whatever comes last.
    const PICKED = `:root ${P}tree ${P}orow-picked:not(${P}orow-selected)`;

    it('share no sign in the tree: a ground and a strong edge are the current one\'s', () => {
        expect(rule(CURRENT)).toEqual({'background-color': 'var(--local-dimensions-brand-tint)',
            'box-shadow': 'inset 0 0 0 1px var(--local-dimensions-brand-ink)'});
        expect(rule(PICKED)).toEqual({'box-shadow': 'inset 0 0 0 1px var(--local-dimensions-brand-edge)'});
    });

    it('share none on the map, where a ground is a lens\'s', () => {
        const edge = '--local-dimensions-hubv2-card-edge-colour';
        expect(rule(`${P}card${P}selected`)[edge]).toBe('var(--local-dimensions-brand-ink)');
        expect(rule(`${P}card${P}card-picked`)[edge]).toBe('var(--local-dimensions-picked-line)');
        expect(rule(`${P}card${P}card-picked`)['background-color']).toBeUndefined();
    });
});

describe('a card of the map', () => {
    const P = '.local-dimensions-hubv2-';
    const ZOOM = 'var(--local-dimensions-hubv2-zoom)';

    it('is as large as the layout counts on', () => {
        expect(rule(`${P}card`)).toMatchObject({'width': `${CARD.width}px`, 'height': `${CARD.height}px`,
            'box-sizing': 'border-box'});
        expect([GRID.columnWidth - CARD.width, GRID.rowHeight - CARD.height]).toEqual([68, 28]);
    });

    it('takes the pointer back where React Flow leaves a node none, for the button that loads its children', () => {
        // The card in the place of children that are not read can be neither selected nor dragged.
        expect(rule(`${P}card${P}card-more`)['pointer-events']).toBe('all');
    });

    it('has the whole of a search that found nothing in the room its popover asks for: its last line is the button', () => {
        const within = `${P}search-results ${P}oempty`;
        const px = (value: string): number => parseFloat(value) * 16;
        const [loose, tight] = [rule(within), rule(`${P}popover ${within}`)];
        const box = {...rule(`${P}oempty`), ...loose, ...tight};
        // The picture, a line of a title, two of text and a small button, with three gaps, as measured with the theme at 390 px.
        const [picture, words] = [px(rule(`${P}oempty-icon`).height), 97];
        // ROOM of LinkSearch.tsx, less a field for a finger and what stands round the list.
        expect(picture + words + 3 * px(box.gap) + 2 * px(box['padding-block'])).toBeLessThanOrEqual(240 - 44 - 12);
    });

    it('has the words of an empty structure end over the map\'s tools in a low window: two lines and no more', () => {
        const low = css.slice(css.indexOf('@media (max-height: 30rem) {\n    .local-dimensions-hubv2-mapempty'));
        const within = low.slice(0, low.indexOf('\n}\n'));
        expect(within).toMatch(/-mapempty \S+-oempty \{\s+flex-flow: row wrap;/);
        expect(within).toMatch(/-mapempty \S+-oempty-title \{\s+flex: 1 0 100%;/);
        expect(within).toMatch(/-mapempty \S+-oempty-text \{\s+display: none;/);
    });

    it('has an edge that takes no room, so no state of it moves the text', () => {
        expect(rule(`${P}card`).border).toBeUndefined();
        expect(rule(`${P}card::before`)).toMatchObject({'position': 'absolute', 'inset': '0', 'pointer-events': 'none',
            'border-width': 'var(--local-dimensions-hubv2-card-edge)',
            'border-style': 'var(--local-dimensions-hubv2-card-edge-style)',
            'border-color': 'var(--local-dimensions-hubv2-card-edge-colour)'});
    });

    it('keeps the width of the current one\'s edge and of the ring on the screen, however far the map is', () => {
        [`${P}card${P}selected`, `${P}card${P}card-picked`].forEach((card) =>
            expect(rule(card)['--local-dimensions-hubv2-card-edge']).toBe(`round(up, calc(2px / ${ZOOM}), 1px)`));
        expect(rule(`${P}cardpick`).transform).toBe(`scale(calc(1 / ${ZOOM}))`);
        expect(rule('.local-dimensions-hubv2 .react-flow__node:focus-visible')).toEqual({
            'outline-width': `round(up, calc(var(--local-dimensions-focus-width) / ${ZOOM}), 1px)`,
            'outline-style': 'solid',
            'outline-color': 'var(--local-dimensions-focus-ring)',
            'outline-offset': `calc(2px / ${ZOOM})`,
        });
        expect(rule(`${P}layout`)['--local-dimensions-hubv2-zoom']).toBe('1');
        // After what a lens and a pick paint, which weigh the same.
        expect(css.indexOf(`\n${P}card${P}selected {`)).toBeGreaterThan(css.indexOf(`\n${P}card${P}card-picked {`));
        expect(css.indexOf(`\n${P}card${P}selected {`)).toBeGreaterThan(css.indexOf(`${P}swatchbox${P}lens-quiet {`));
    });
});

describe('what came of a card in a simulation', () => {
    const P = '.local-dimensions-hubv2-';
    const EDGE = '--local-dimensions-hubv2-card-edge-colour';

    it('is told by its edge and its ground, the current one keeping its own edge over that', () => {
        const [done, stops] = [says(`${P}card${P}lens-done`), says(`${P}card${P}lens-stops`)];
        expect(done).toContain(`${EDGE}: var(--local-dimensions-success-ink);`);
        expect(done).toContain('background-color: var(--local-dimensions-success-tint);');
        // Where the chain stops is no card with a rule that waits, whose ground is the lens's.
        expect(stops).toContain('background-color: var(--local-dimensions-surface);');
        [done, stops].forEach((look) =>
            expect(look).toContain('card-edge: round(up, calc(2px / var(--local-dimensions-hubv2-zoom)), 1px)'));
        [`${P}card${P}lens-done {`, `${P}card${P}lens-stops {`].forEach((look) =>
            expect(css.lastIndexOf(`\n${look}`)).toBeLessThan(css.indexOf(`\n${P}card${P}selected {`)));
        expect(css).not.toMatch(/swatchbox\.local-dimensions-hubv2-lens-(done|stops)/);
    });

    it('has a sign that takes no press and no room, and a way that is told from the rest by its width', () => {
        expect(rule(`${P}card-disc`)).toMatchObject({'position': 'absolute', 'top': '-9px', 'inset-inline-end': '-9px',
            'width': '1.25rem', 'pointer-events': 'none'});
        expect(Number(/(\d+)px/.exec(rule(`${P}card-disc`).top)?.[1])).toBe(
            SIGN_STANDS);
        const width = (line: string): number =>
            Number(/[\d.]+/.exec(rule(`.local-dimensions-hubv2 ${line}.react-flow__edge-path`)['stroke-width'])?.[0]);
        expect(width(`${P}edge-done `) / width('')).toBeGreaterThanOrEqual(2);
        // An edge, which forced colours keep.
        expect(rule(`${P}card-ends`)).toMatchObject({'border-inline-start': '3px solid var(--local-dimensions-info-ink)'});
    });

    it('keeps the name of a board\'s row from under its sign, as large as that is at each zoom', () => {
        const name = rule(`${P}card-signed${P}card-names ${P}card-title`);
        expect(name['--local-dimensions-hubv2-disc']).toBe(rule(`${P}card-disc--keeps`)['--local-dimensions-hubv2-disc']);
        // Half of the sign.
        const reach = parseFloat(rule(`${P}card-disc`).width) / 2;
        expect(name['margin-inline-end']).toBe(`calc(${reach}rem * var(--local-dimensions-hubv2-disc) - 2px)`);
    });

    it('drops a second sentence that has not the room for all of it beside the first, before a name of that is cut', () => {
        [`${P}capsule--strip `, `${P}capsule--sim${P}capsule--low `].forEach((place) => {
            expect(says(`${place}${P}capsule-follows`)).toMatch(/flex-wrap: wrap;[^]*height: 1\.25rem;/);
            expect(says(`${place}${P}capsule-sentence`)).toContain('max-width: 100%;');
        });
    });

    it('has a name by its weight, and in few words drops it whole where no letters of it have room', () => {
        expect(rule(`${P}capsule-name`)['font-weight']).toBe('600');
        const low = `${P}capsule--sim${P}capsule--low`;
        // To a second line of the sentence, which is as tall as one and shows no other.
        expect(says(`${low} ${P}capsule-sentence`)).toContain('flex-wrap: wrap;');
        expect(rule(`${low}\n${P}capsule-sentence > ${P}capsule-whose`)).toMatchObject(
            {flex: '1 0 5.5rem', 'max-width': 'max-content'});
    });

    it('shows a refusal to the keyboard but where the mode put that, and to the pointer always', () => {
        const names = rules.flatMap((one) => one.names).filter((one) => one.includes('card-link-refused'));
        const [keys, pointer] = [':focus-visible', ':hover'].map((state) => names.filter((one) => one.includes(state)));
        expect([keys.length, pointer.length].every((many) => many > 0)).toBe(true);
        expect(keys.filter((one) => !one.includes(`:not(${P}card-link-quiet)`))).toEqual([]);
        expect(pointer.filter((one) => one.includes('quiet'))).toEqual([]);
    });

    it('takes no ground in the tree, where a ground is the current row\'s', () => {
        expect(rules.filter(({names, body}) => names.some((name) => /orow/.test(name) && /simsign|lens-done|lens-stops/.test(name))
            && /background/.test(body))).toEqual([]);
        expect(outline).not.toContain('mark.className');
    });
});

describe('a card from far away', () => {
    const P = '.local-dimensions-hubv2-';
    const ZOOM = 'var(--local-dimensions-hubv2-zoom)';
    const NAMES = `${P}card-names > ${P}open`;

    /**
     * How wide what is pressed is on the screen at a zoom, by the least the stylesheet gives it.
     *
     * @param {string} least The declaration.
     * @param {number} zoom The zoom.
     * @returns {number} The width, in pixels.
     */
    const wide = (least: string, zoom: number): number => {
        const [, fixed, by] = (/^max\(([\d.]+)px, calc\(([\d.]+)px \/ var\(--local-dimensions-hubv2-zoom\)\)\)$/).exec(least) ?? [];
        return Math.max(Number(fixed), Number(by) / Number(zoomValue(zoom))) * zoom;
    };

    it('has a button of 24 pixels of the screen for as long as it has one, and of 44 for a finger', () => {
        const least = '--local-dimensions-hubv2-open-least';
        const [mouse, finger] = rules.filter(({names}) => names.includes(`${P}open`)).map(({body}) =>
            (new RegExp(`${least}: ([^;]+);`)).exec(body)?.[1] ?? '').filter((value) => value !== '');
        expect(rule(`${P}open`)['min-width']).toBe(`var(${least})`);
        for (let percent = 34; percent <= 150; percent++) {
            expect([percent, wide(mouse, percent / 100) >= 24]).toEqual([percent, true]);
        }
        for (let percent = 62; percent <= 150; percent++) {
            expect([percent, wide(finger, percent / 100) >= 44]).toEqual([percent, true]);
        }
        // And as tall as the card: it is let out of the card's own padding, at both steps.
        expect(rule(`${P}open`)).toMatchObject({'align-self': 'stretch', 'margin': 'calc(-0.5rem - 1px)'});
        expect(rule(`${P}card`).padding).toBe('calc(0.5rem + 1px)');
        expect([rule(`${P}card${P}card-names`).padding, rule(NAMES).margin]).toEqual(['2px 6px', '-2px -6px -2px 0']);
        // A strip takes the foot of the card from the name, and not from what is pressed.
        const reached = `${P}card-names${P}card-reached`;
        expect([rule(reached)['padding-block'], rule(`${reached} > ${P}open`)['margin-block']])
            .toEqual(['0 calc(8px + 3px)', '0 calc(-8px - 3px)']);
        expect(rule(`${P}cardpick`)).toMatchObject({padding: '0.25rem', transform: `scale(calc(1 / ${ZOOM}))`});
    });

    it('has a name of 9 or 10 pixels of the screen, and two lines of it in the card at every zoom that shows it', () => {
        const title = `${P}card-names ${P}card-title`;
        expect(rule(title)).toMatchObject({'font-size': `calc(10px / ${ZOOM})`, 'line-height': '1.1'});
        const low = `${P}canvas[data-zoomstep="0.34"] ${title}`;
        expect(rule(low)).toMatchObject({'font-size': `calc(9px / ${ZOOM})`, 'line-height': '1.05'});
        // Under it the strip and what is left under that.
        const room = CARD.height - parseFloat(rule(`${P}card-reach`).height) - parseFloat(rule(`${P}card-reach`).bottom);
        ZOOM_STEPS.filter((step) => step >= 0.34 && step <= 0.5).forEach((step) => {
            const {'font-size': size, 'line-height': line} = rule(step === 0.34 ? low : title);
            expect(2 * parseFloat(size.slice(5)) / step * Number(line)).toBeLessThanOrEqual(room);
        });
    });

    it('has its name over what is free round it from furthest off, and touches no other card', () => {
        const px = (value: string): number => [...value.matchAll(/(\d+)px/g)].reduce((sum, [, number]) => sum + Number(number), 0);
        const far = rule(`${P}card${P}card-far`);
        const [over, before] = [parseFloat(far.margin), parseFloat(far['margin-inline-start'])];
        expect([px(far.height), px(far.width)]).toEqual([CARD.height - 2 * over, 264]);
        // Two of them, one over the other; and one beside the next column.
        expect(px(far.height) + over).toBeLessThan(GRID.rowHeight);
        expect(px(far.width) + before).toBeLessThan(GRID.columnWidth);
        // The focus's ring is round it, and not round the box under it.
        expect(rule(`.local-dimensions-hubv2 .react-flow__node:focus-visible > ${P}card-far`)).toMatchObject({
            'outline-width': `round(up, calc(var(--local-dimensions-focus-width) / ${ZOOM}), 1px)`,
            'outline-offset': `calc(2px / ${ZOOM})`});
        expect(rule(`.local-dimensions-hubv2 .react-flow__node${P}nodefar:focus-visible`)['outline-offset'])
            .toBe(`calc(-1 * var(--local-dimensions-focus-width) / ${ZOOM})`);
    });

    it('has a strip of a third, two thirds or all of what it has, on the card and on its swatch', () => {
        const width = (selector: string): string => rule(selector).width;
        const strip = `${P}card-reach`;
        expect([1, 2].map((reach) => width(`${strip}${strip}-${reach}`)).concat(width(strip)))
            .toEqual(['calc((100% - 16px) / 3)', 'calc((100% - 16px) * 2 / 3)', 'calc(100% - 16px)']);
        const swatch = `${P}swatchbox-far > ${strip}`;
        expect([1, 2].map((reach) => width(`${swatch}${strip}-${reach}`)).concat(width(swatch)))
            .toEqual(['calc((100% - 2px) / 3)', 'calc((100% - 2px) * 2 / 3)', 'calc(100% - 2px)']);
        // Inside each, and hearing no press.
        expect(parseFloat(rule(strip)['inset-inline-start'])).toBe(16 / 2);
        expect(rule(strip)['pointer-events']).toBe('none');
    });

    it('is known in the legend by the edge it has there, where it has no strip', () => {
        const [EDGE, box] = ['--local-dimensions-hubv2-card-edge', `${P}swatchbox`];
        const [counted, quiet] = [`${P}lens-counted`, `${P}lens-quiet`];
        // In whole pixels of the screen: twice as wide on what a rule counts, from where a card is its name alone.
        ['names', 'block'].forEach((step) =>
            expect(says(`${P}card-${step}${counted}`)).toContain(`${EDGE}: round(up, calc(2px / `));
        expect(rule(`${box}-far${counted}`)[EDGE]).toBe('2px');
        expect(says(`${P}card${P}card-block`)).toContain(`${EDGE}-colour: var(--local-dimensions-ink-muted);`);
        expect(rule(`${box}-block${quiet}`)[`${EDGE}-colour`]).toBe('var(--local-dimensions-ink-muted)');
        // The lens leaves both to the card it is on.
        expect(says(`${P}card${quiet}`)).toMatch(/background-color/);
        expect(says(`${P}card${quiet}`)).not.toContain(EDGE);
    });

    it('gives way to a lens, to what is picked and to what is current, whose rules come later and weigh the same', () => {
        const at = (selector: string): number => css.indexOf(`\n${selector}`);
        const block = at(`${P}card${P}card-block {`);
        expect(block).toBeGreaterThan(0);
        [`${P}card${P}lens-mid,`, `${P}card${P}card-picked {`, `${P}card${P}selected {`].forEach((later) =>
            expect([later, at(later) > block]).toEqual([later, true]));
        expect(at(`${P}card${P}card-far {`)).toBeGreaterThan(block);
        // The current one's edge is parted from whatever colour the block is of.
        expect(rule(`${P}card${P}selected${P}card-block::before`)['box-shadow'])
            .toBe(`inset 0 0 0 calc(1px / ${ZOOM}) var(--local-dimensions-surface)`);
    });
});

describe('a menu where there are no keys', () => {
    it('shows none, nor do the commands and their foot, and the list of the keys goes on showing them', () => {
        const block = css.slice(css.indexOf('@media (hover: none) and (pointer: coarse) {\n    .local-dimensions-hubv2-menu'));
        const [names, body] = block.slice(block.indexOf('{') + 1, block.indexOf('}')).split('{');
        // The foot of the commands is nothing but keys: it goes whole, by more weight than the rule further on that lays it out.
        expect(names.split(',').map((name) => name.trim())).toEqual(['menu .local-dimensions-hubv2-keys',
            'palette-list .local-dimensions-hubv2-keys', 'palette .local-dimensions-hubv2-palette-foot']
            .map((rest) => `.local-dimensions-hubv2-${rest}`));
        expect(body.trim()).toBe('display: none;');
        // What scrolls is the end of that window then: its shade is as round as the window.
        expect(block.slice(0, block.indexOf('\n}\n'))).toMatch(
            /-palette \.local-dimensions-hubv2-palette-list \{\s+border-radius: 0 0 calc\(var\(--local-dimensions-radius-lg\)/);
    });
});

describe('a competency\'s band in the tree', () => {
    it('is there for its own colour alone, and its room always', () => {
        const node = (bgcolor: string): StructureNode => ({bgcolor} as StructureNode);
        expect(bandOf(node('#123456'))).toEqual({className: 'local-dimensions-hubv2-mark local-dimensions-hubv2-band',
            style: {backgroundColor: '#123456'}});
        [null, node(''), node('blue')].forEach((given) => {
            expect(bandOf(given)).toEqual({className: 'local-dimensions-hubv2-mark', style: undefined});
        });
        expect(rule('.local-dimensions-hubv2-mark')['background-color']).toBeUndefined();
        expect(rule('.local-dimensions-hubv2-band')).toEqual({outline: '1px solid var(--local-dimensions-line)'});
    });
});

describe('a narrow workspace', () => {
    const P = '.local-dimensions-hubv2-';
    const flat = css.replace(/\/\*[^]*?\*\//g, '');
    /**
     * The rules of the sheet for a condition, in all its blocks.
     *
     * @param {string} condition The condition.
     * @returns {Array} Each selector with its declarations.
     */
    const under = (condition: string): [string, string][] => flat.split(`@media (${condition}) {`).slice(1)
        .map((block) => block.split('\n}\n')[0]).flatMap((block) => [...block.matchAll(/([^{}]+)\{([^{}]*)\}/g)])
        .flatMap(([, names, body]) => names.split(/,(?![^(]*\))/).map((name): [string, string] => [name.trim(), body]));
    const finger = under('pointer: coarse');
    /**
     * What a finger gets of a selector.
     *
     * @param {string} selector The selector.
     * @returns {string} The declarations.
     */
    const pressed = (selector: string): string => finger.filter(([name]) => name === selector).map(([, body]) => body).join('');

    it('has its map as tall as what stands round it leaves, and never under a card and its tools', () => {
        expect(rule(`${P}stacked ${P}canvas`)).toEqual(
            {'flex': 'none', 'height': 'var(--local-dimensions-hubv2-mapheight)', 'min-height': '0'});
        // Nor does the workspace stretch it.
        expect(rule(`${P}layout${P}stacked`)).toEqual({'min-height': '0'});
        expect(rule(`${P}stacked`)).toMatchObject({
            '--local-dimensions-hubv2-mapheight': 'max(16rem, calc(100svh - var(--local-dimensions-hubv2-stands)))',
            '--local-dimensions-hubv2-stands':
                'calc(var(--local-dimensions-hubv2-heads) + var(--local-dimensions-hubv2-coverroom))',
        });
    });

    it('keeps everything at its foot clear of what the page floats there, by one number', () => {
        const end = 'var(--local-dimensions-hubv2-footend)';
        expect(rule(`${P}main ${P}peek`)['padding-inline']).toContain(end);
        expect(rule(`${P}main ${P}dock${P}dock--line`)['padding-inline']).toContain(end);
        expect(rule(`${P}stacked ${P}main ${P}capsule--foot`)['padding-inline']).toContain(end);
        expect(rule(`${P}stacked ${P}legend${P}legend-tree`)['padding-inline-end']).toBe(end);
        expect(rule(`${P}stacked ${P}mapfoot`)['inset-inline']).toContain(end);
        expect(rule(`${P}stacked ${P}messageslot > ${P}movetoast`)['inset-inline-end']).toBe(end);
        expect(rule(`${P}stacked ${P}mapslot > ${P}movetoast`)['inset-inline']).toContain(end);
        // What usefloats.ts measured, and Moodle's own button from the width it is there on, measured or not.
        const measured = `var(${FLOATS_PROPERTY})`;
        expect(rule(`${P}stacked`)['--local-dimensions-hubv2-footend']).toBe(`max(0.5rem, ${measured})`);
        expect(under('min-width: 576px').filter(([name]) => name === `${P}stacked`)[0][1])
            .toContain(`footend: max(5rem, ${measured})`);
        expect(hub).toContain('[FLOATS_PROPERTY]: `${floats}px`');
    });

    it('keeps the buttons of the inline editor clear of it too, which a keyboard brings down there', () => {
        expect(rule(`${P}stacked ${P}oeditor-ways`)['padding-inline-end'])
            .toBe('calc(var(--local-dimensions-hubv2-footend) - 1rem)');
        // The row and its editor end about 1rem inside the workspace, which is what is taken off.
        expect(rule(`${P}oeditor`)['padding-inline-end']).toBe('0.375rem');
    });

    it('lies whole under what the page floats over it: nothing in it is ranked against the page', () => {
        // Core gives the button that opens the blocks a z-index of 2, and the peek and the dock have more here.
        expect(rule(`${P}stacked`).isolation).toBe('isolate');
        expect(rule(`${P}stacked`)['z-index']).toBeUndefined();
    });

    it('sticks nothing over a row whose name is typed by touch: Safari brings its foot along over a keyboard', () => {
        const editing = under('pointer: coarse').filter(([name]) => name.startsWith(`${P}stacked${P}editing `));
        expect(editing.map(([name]) => name.split(' ')[1]))
            .toEqual([`${P}peek`, `${P}dock--line`, `${P}capsule--foot`, `${P}treestand`]);
        // Each of what sticks there, and with nothing that would shift it.
        [`${P}main ${P}peek`, `${P}main ${P}dock`, `${P}main ${P}capsule--foot`, `${P}treestand`].forEach((name) =>
            expect(rule(name).position).toBe('sticky'));
        editing.forEach(([, body]) => expect(body).toMatch(/position: relative;\s+bottom: auto;/));
        expect(hub).toContain("[editor !== null, 'local-dimensions-hubv2-editing'],");
    });

    it('has no box where nothing hovers, until several are picked, and all of them then', () => {
        const boxes = under('hover: none').filter(([name]) => (/-(pickwrap|cardpick)$/).test(name))
            .map(([name, body]) => [name.split(' ')[0], (/display: ([\w-]+)/).exec(body)?.[1]]);
        // What shows them comes after what hides them, and weighs the same.
        expect(boxes).toEqual([...['stacked', 'stacked'].map((state) => [P + state, 'none']),
            ...['severalon', 'severalon', 'haspicks', 'haspicks'].map((state) => [P + state, 'inline-flex'])]);
        ['pickwrap', 'cardpick'].forEach((box) => expect(flat).toMatch(
            new RegExp(`\\${P}severalon \\${P}${box},\\s+\\${P}haspicks \\${P}${box} \\{\\s+opacity: 1;`)));
    });

    it('has a card\'s toolbar over the words of the headings, which have no button there, and under them nowhere else', () => {
        expect([rule(`${P}stacked ${P}colheads`)['z-index'], rule(`${P}colheads`)['z-index']]).toEqual(['0', '5']);
    });

    it('leaves a map most of itself under a legend that is open', () => {
        expect(rule(`${P}stacked ${P}legend-folds ${P}legend-body`)).toMatchObject({'overflow-y': 'auto',
            'max-height': 'calc(var(--local-dimensions-hubv2-mapheight) * 0.4 - 3.25rem)'});
    });

    it('takes a toolbar off the cards at the zoom under which it would cover the middle of the one above', () => {
        const px = (value: string): number => parseFloat(value) * (value.endsWith('rem') ? 16 : 1);
        const button = px((/height: ([\d.]+rem)/).exec(pressed(`${P}tools ${P}iconbtn`))?.[1] ?? '');
        const box = button + 2 * px(rule(`${P}tools`).padding) + 2;
        const overlap = Number((/const TOOLBAR_OVERLAP = (\d+);/)
            .exec(readFileSync(join(__dirname, '../../src/hubv2/Nodes.tsx'), 'utf8'))?.[1]);
        expect([box, overlap]).toEqual([52, 4]);
        /**
         * How much of the card above is left under its middle, in pixels; less than nothing when that is covered.
         *
         * @param {number} zoom The zoom.
         * @returns {number} It.
         */
        const left = (zoom: number): number => (GRID.rowHeight - CARD.height + CARD.height / 2) * zoom - (box - overlap);
        expect(left(TOOLS_ZOOM)).toBeGreaterThanOrEqual(0);
        expect(left(TOOLS_ZOOM - 0.01)).toBeLessThan(0);
        // A mouse's, on a wide page: 28 px of button in the same box.
        const fine = px(rule(`${P}tools ${P}iconbtn`).height) + 2 * px(rule(`${P}tools`).padding) + 2;
        const wide = (zoom: number): number => (GRID.rowHeight - CARD.height + CARD.height / 2) * zoom - (fine - overlap);
        expect(fine).toBe(36);
        expect(wide(TOOLS_ZOOM_WIDE)).toBeGreaterThanOrEqual(0);
        expect(wide(TOOLS_ZOOM_WIDE - 0.01)).toBeLessThan(0);
    });

    it('decides nothing of an item\'s toolbar by the window\'s width', () => {
        const byWidth = [...flat.matchAll(/@media [^{]*max-width[^{]*\{([^]*?)\n\}/g)].map(([, body]) => body).join('\n');
        expect(byWidth.length).toBeGreaterThan(0);
        expect(byWidth).not.toMatch(/hubv2-(tools|tool-)/);
    });

    it.each([
        ['a button that stands alone', `${P}iconbtn`], ['an item\'s', `${P}tools ${P}iconbtn`],
        ['the map\'s', `${P}maptools ${P}iconbtn`], ['the message\'s', `${P}movetoast-button`],
        ['a menu\'s item', `${P}menu-item`], ['the legend\'s', `${P}legend-fold`], ['the dock\'s', `${P}dockactions .btn`],
        ['a field of "Move to…"', `${P}movedialog .form-select`], ['a field of the appearance', `${P}lookfield .form-select`],
        ['what clears one', `${P}lookcolour .local-dimensions-colour-clear`], ['the inline editor\'s', `${P}oeditor .btn`],
    ])('gives a finger 44 pixels: %s', (_, selector) => {
        expect(pressed(selector)).toMatch(/(^|\s)(min-)?height: 2\.75rem;/);
    });

    describe('is not moved into a field by a phone\'s browser, which does it under 16 pixels of text', () => {
        // Each field that a file draws to be written in or chosen from, in its order: as the sheet names it in each of its places.
        const list = [`${P}usagewin .form-control`];
        const outcome = [`${P}linkswin .form-select`];
        const look = (kind: 'control' | 'select'): string[] => [`${P}lookfield .form-${kind}`];
        const FIELDS: Record<string, string[][]> = {
            'AppearanceWindow.tsx': [look('control'), look('select'), look('select')],
            'ContextPicker.tsx': [[`:root ${P}popsearch input`]],
            'CourseActivities.tsx': [list],
            'Editor.tsx': [[`${P}oeditor .form-control`], [`${P}oeditor .form-control`]],
            'ListParts.tsx': [list],
            'MoveDialog.tsx': [[`${P}movedialog .form-control`]],
            'OutcomeSelect.tsx': [outcome],
            'Palette.tsx': [[`${P}palette-input`]],
            'PositionField.tsx': [[`${P}movedialog .form-control`], [`${P}movedialog .form-select`]],
            'RuleWindow.tsx': [[`${P}ruletable .form-control`], look('control'), look('select'), look('select')],
            'Search.tsx': [[`${P}search-field`]],
            'StructurePicker.tsx': [[`:root ${P}popsearch input`]],
            'UsageWindow.tsx': [list],
        };
        const folder = join(__dirname, '../../src/hubv2');
        // What is pressed and not written in. Any other kind counts, one that is not said as well.
        const PRESSED = /\btype="(?:checkbox|radio|color|range|file|hidden|button|submit)"/;
        const drawn = Object.fromEntries(readdirSync(folder, {recursive: true}).map(String).filter((name) => name.endsWith('.tsx'))
            .map((name): [string, string[]] => [name, readFileSync(join(folder, name), 'utf8').replace(/\/\*[^]*?\*\//g, '')
                .split(/(?=<\/?[A-Za-z])/).filter((tag) => /^<(?:input|select|textarea)\b/.test(tag) && !PRESSED.test(tag))])
            .filter(([, tags]) => tags.length > 0));

        it('in any file that draws one', () => {
            expect(Object.fromEntries(Object.entries(drawn).map(([name, tags]) => [name, tags.length])))
                .toEqual(Object.fromEntries(Object.entries(FIELDS).map(([name, fields]) => [name, fields.length])));
        });

        it.each(Object.entries(FIELDS))('%s', (name, fields) => {
            fields.forEach((selectors, index) => selectors.forEach((selector) => {
                const last = selector.split(' ').at(-1) as string;
                expect([selector, drawn[name][index]]).toEqual([selector, expect.stringContaining(last.replace('.', ''))]);
                expect([selector, pressed(selector).includes('font-size: 1rem;')]).toEqual([selector, true]);
            }));
        });
    });

    it('has the inline editor\'s two buttons go to another line together, half of it each', () => {
        expect(rule(`${P}oeditor-ways`)).toEqual({display: 'flex', flex: '0 0 auto', gap: '0.375rem'});
        expect(pressed(`${P}oeditor-group > ${P}oeditor-ways`).trim()).toBe('flex-grow: 1;');
        expect(pressed(`${P}oeditor-ways > .btn`).trim()).toBe('flex: 1 1 0;');
        const editor = readFileSync(join(__dirname, '../../src/hubv2/Editor.tsx'), 'utf8');
        expect(editor.split('hubv2-oeditor-ways')[1].split('</div>')[0].match(/<button /g)).toHaveLength(2);
    });

    it('has both lines of its bar in sight while the keyboard is on the first, or a list hangs from it', () => {
        // The browser scrolls nothing for what is in a sticky bar, which it takes to be in the window.
        const shown = under('min-height: 30.01rem').filter(([name]) => name.includes(`${P}bar-stacked`))
            .map(([name, body]) => [name.replace(/\s+/g, ' '), (/(?:^|\s)top: ([^;]+);/).exec(body)?.[1]]);
        const bar = `${P}bar${P}bar-stacked`;
        expect(shown).toEqual([
            [bar, 'calc(var(--local-dimensions-hubv2-sitebar) - var(--local-dimensions-hubv2-barline) - 0.5rem)'],
            [`${P}bar-stacked:has(${P}bar-structure > :is(:focus-visible, [aria-expanded="true"]))`,
                'var(--local-dimensions-hubv2-sitebar)'],
        ]);
    });

    it('has the sheet\'s cross in sight however far what it holds is scrolled, in a low window too', () => {
        const low = `.${LOW} ${P}sheet`;
        const line = `${low} ${P}head > ${P}head-top`;
        const heads = [`${P}sheet ${P}head`, `${P}sheet [data-region="checker"] > ${P}sec:first-child`,
            `${P}sheet [data-region="picks"] > ${P}head-top`, `${P}sheet ${P}checker-head`, line];
        const stays = rules.filter(({names, body}) => body.includes('position: sticky') && names[0].startsWith(`${P}sheet`));
        expect(stays.map(({names}) => names)).toEqual([heads]);
        // Under no condition of the window's height: what is not in a block of its own begins at the line's start.
        expect(css).toContain(`\n${heads.join(',\n')} {`);
        // The line stays by itself where the head's box is none, and what the keyboard comes to stops under it.
        expect(rule(`${low} ${P}head`)).toEqual({display: 'contents'});
        expect(parseFloat(rule(`${low} ${P}panel`)['scroll-padding-top'])).toBeGreaterThanOrEqual(2.75);
    });

    it('has room past the lines of a name cut at two of them for the dots of the other direction', () => {
        // Where a line stands at the end it is cut at, they hang past it, and the box would cut them.
        const clamped = rules.filter(({names, body}) => (/[^-]line-clamp: /).test(body) && names[0].includes('-hubv2-'))
            .flatMap(({names}) => names).filter((name) => says(name).includes('text-align: left;'));
        expect(clamped).toEqual([`${P}peek-name`, `${P}card-lines`, `${P}card-title`]);
        clamped.forEach((name) => {
            const [out, room] = [rule(name)['margin-inline'], rule(name)['padding-inline']].map(parseFloat);
            expect([name, out + room, room >= 0.75]).toEqual([name, 0, true]);
        });
    });

    it('has the chevron and the box of a row pressed over the row\'s height, each on its own side', () => {
        const chevron = pressed(`${P}otoggle-on::after`);
        const [up, side] = ['inset-block', 'inset-inline'].map((name) => parseFloat(new RegExp(`${name}: ([-\\d.]+)rem`)
            .exec(chevron)?.[1] ?? '') * 16);
        expect([24 - 2 * up, 24 - 2 * side]).toEqual([44, 28]);
        expect(pressed(`${P}orow > ${P}pickwrap::after`)).toContain('inset-inline: -0.25rem -0.125rem;');
        expect(pressed(`${P}pickwrap`)).toContain('min-height: 2.75rem;');
    });

    it('leaves no tooltip after a tap, and the keyboard its own, nor a ground on the row that was pressed', () => {
        // It has none to take away again, which would take the current row's too.
        expect(under('hover: hover')).toContainEqual([`${P}orow:hover`, expect.stringContaining('background-color: var(')]);
        expect(rule(`${P}orow:hover`)).toEqual({});
        expect(under('hover: none').filter(([name]) => name.endsWith(':hover'))).toEqual([]);
        const tips = under('hover: none').filter(([name]) => name.includes('-tip'));
        expect(tips.length).toBeGreaterThan(0);
        tips.forEach(([name, body]) =>
            expect([name.includes(':not(:focus-visible)'), body.trim()]).toEqual([true, 'display: none;']));
    });
});

describe('the frame in a narrow workspace\'s place', () => {
    const P = '.local-dimensions-hubv2-';

    it('has two lines in its bar whatever the way out is called, which is cut where the second one ends', () => {
        // Neither is wider than its part of the line, so the way out never asks for a third one.
        const way = says(`${P}frame:not(${P}frame-none) ${P}frameway`);
        const view = Number(/max-width: ([\d.]+)rem;/.exec(says(`${P}frame ${P}framename-view`))?.[1]);
        const rest = Number(/max-width: calc\(100% - ([\d.]+)rem\);/.exec(way)?.[1]);
        expect(rest - view).toBe(Number(/([\d.]+)rem/.exec(rule(`${P}framebar`).gap)?.[1]));
        ['overflow: hidden;', 'text-overflow: ellipsis;', 'white-space: nowrap;'].forEach((part) => expect(way).toContain(part));
    });

    it('has room for the three lines a long wait takes on the narrowest page', () => {
        const least = Number(/--local-dimensions-hubv2-frame-head: ([\d.]+)rem/.exec(says(`${P}frame ${P}frameblocks`))?.[1]);
        const slow = Number(/--local-dimensions-hubv2-frame-head: ([\d.]+)rem/
            .exec(says(`.local-dimensions-central-structure[data-slow] ${P}frameblocks`))?.[1]);
        // A line of its words is 21 px: 0.875rem at 1.5.
        expect(slow - least).toBeGreaterThanOrEqual(1.25);
    });
});

describe('what is said of a wait, of nothing found and of a failure', () => {
    it.each(['frameslow', 'search-wait', 'palette-none', 'framesaid', 'oempty-title', 'oempty-text', 'failed > p',
        'insights-failed > p', 'legend-failed > span', 'mapnote', 'mapnote-words'].map((name) => [name]))(
        'ends at its own end on a page written right to left: %s', (name) => {
            const said = rules.filter(({names}) => names.some((selector) => selector.endsWith(`-hubv2-${name}`)));
            expect(said.map(({body}) => body).join()).toContain('unicode-bidi: plaintext;');
        }
    );
});

describe('the message about a move', () => {
    const P = '.local-dimensions-hubv2-';

    it('cuts the name and never the position after it', () => {
        expect(rule(`${P}movetoast ${P}movetoast-split`)).toMatchObject({'display': 'flex', 'flex-wrap': 'wrap'});
        expect(rule(`${P}movetoast-where`)).toMatchObject(
            {'max-width': '100%', 'text-overflow': 'ellipsis', 'white-space': 'nowrap'});
        expect(rule(`${P}movetoast-tail`)).toMatchObject({flex: 'none'});
    });

    it('has its cross beside "Undo" on a page of 320 px too, where a finger has both larger', () => {
        const [large = ''] = css.match(/@media \(pointer: coarse\) \{\n {4}\S+-movetoast-button,[^]*?\n\}\n/) ?? [];
        const [, words] = (/movetoast-split \{\s+flex-basis: ([\d.]+)rem;/).exec(large) ?? [];
        // The words, "Desfazer" as wide as it is drawn, the cross and two gaps, in what the page and the message's own edges leave.
        expect(Number(words) * 16 + 74 + 44 + 2 * 8).toBeLessThanOrEqual(320 - 2 * 32 - 2 * 12);
    });

    it('has its words and its buttons on one line where that is all it tells and it fits, and never two things on one', () => {
        expect(rule(`${P}movetoast`)['flex-wrap']).toBe('wrap');
        expect(rule(`${P}movetoast--whole ${P}movetoast-text`)['flex-basis']).toBe('100%');
        // As wide as the words are, so that the buttons go under them as soon as they do not fit.
        expect(rule(`${P}movetoast--whole ${P}movetoast-text:only-of-type`)['flex-basis']).toBe('auto');
    });

    it('stands no further off the foot of the tree than the room it is given counts', () => {
        const stands = parseFloat(rule(`${P}messageslot > ${P}movetoast`).bottom) * 16;
        const counted = Number((/const MESSAGE_STANDS = (\d+);/).exec(outline)?.[1]);
        expect(counted).toBeGreaterThan(stands);
        expect(rule(`${P}tree`)).toMatchObject({'padding-block-end': 'var(--local-dimensions-hubv2-treefoot)',
            'scroll-padding-block-end': 'var(--local-dimensions-hubv2-treecover)'});
        // Where the page scrolls for a row, it is told the same.
        expect(rule(`${P}stacked ${P}orow`)['scroll-margin-block'])
            .toMatch(/^var\(\S+-head\)\s+calc\(var\(\S+-foot\) \+ var\(--local-dimensions-hubv2-standroom\)\)$/);
        expect(rule(`${P}stacked ${P}orow`)['--local-dimensions-hubv2-foot'])
            .toBe('calc(var(--local-dimensions-hubv2-treecover) + var(--local-dimensions-hubv2-messagefoot))');
        // So is it for the inline editor and what has the focus in it.
        [`${P}oeditor`, `${P}oeditor .form-control`, `${P}oeditor .btn`].forEach((name) =>
            expect(says(`${P}stacked ${name}`)).toBe(says(`${P}stacked ${P}orow`)));
        // The dock is over everything at the window's foot, and the message above it.
        expect(rule(`${P}treestand`)).toMatchObject({position: 'sticky', bottom: 'var(--local-dimensions-hubv2-messagefoot)'});
        expect(parseFloat(rule(`${P}main ${P}dock`).bottom) * 16).toBe(Number((/const DOCK_STANDS = (\d+);/).exec(hub)?.[1]));
    });
});

describe('the button in a failure\'s red box', () => {
    it('takes the ink of its text, and not the theme\'s grey', () => {
        const box = '.local-dimensions-hubv2-insights-failed';
        expect(rule(`${box} .btn`)['--bs-btn-color']).toBe(rule(box).color);
        expect(rule(box).color).toContain('danger-ink');
    });
});

describe('what is a colour and nothing else', () => {
    it('keeps it in forced colours', () => {
        const block = (/@media \(forced-colors: active\) \{\s+\.local-dimensions-hubv2-cardband,([^}]*)\}/).exec(css)?.[1] ?? '';
        expect(block).toContain('forced-color-adjust: none');
        ['.local-dimensions-hubv2-band', '.local-dimensions-hubv2-swatch', '.local-dimensions-colour-fill']
            .forEach((part) => expect(block).toContain(part));
    });
});

describe('the window of a move in a low window of the browser', () => {
    it('begins half a rem from the top, and ends a rem from the foot', () => {
        const P = '.local-dimensions-hubv2-';
        const foot = parseFloat(rule(`${P}scrim`).padding.split(' ')[2]);
        const low = css.split('@media (max-height: 43.75rem) {')[1]?.split('\n}\n')[0] ?? '';
        const head = parseFloat((/scrim--rises \{\s+padding-top: ([\d.]+)rem/).exec(low)?.[1] ?? '');
        const least = /movedialog \{\s+max-height: calc\(var\(--local-dimensions-hubv2-window, 100vh\) - ([\d.]+)rem\)/;
        const less = parseFloat(least.exec(low)?.[1] ?? '');
        expect([head, less]).toEqual([0.5, 0.5 + foot]);
    });
});

describe('a dialogue in a window as low as a page at 200 per cent', () => {
    const P = '.local-dimensions-hubv2-';
    const [low, least] = [LOW, LEAST].map((name) => `.${name}`);
    const whole = 'max-height: calc(var(--local-dimensions-hubv2-window, 100vh) - 1rem);';

    it('has the whole height but half a rem of the veil at each end', () => {
        expect(says(`${P}scrim${low}:not(.moodle-has-zindex)`)).toContain('padding-block: 0.5rem;');
        expect(says(`${low}:not(.moodle-has-zindex) > ${P}dialog`)).toContain(whole);
        // One with a form keeps the room over it until there is the least in sight.
        expect(says(`${P}scrim${least}`)).toContain('padding-block: 0.5rem;');
        expect(says(`${least} > ${P}dialog`)).toContain(whole);
        // Over a window too, where it stands lower otherwise.
        const over = says(`${P}scrim[inert] ~ ${low} > ${P}question`);
        expect([over.includes('top: 0;'), over.includes(whole)]).toEqual([true, true]);
        // What is in sight says how low it is, and a media query never does: a keyboard leaves the browser's window as it was. The
        // workspace's own foot goes by the page's window, and has no field.
        const asked = [...css.matchAll(/@media \(max-height: 30rem\) \{\n([\s\S]*?)\n\}/g)].map((block) => block[1]);
        expect(asked.length).toBeGreaterThan(0);
        expect(asked.filter((block) => /scrim|dialog|window|sheet|popover|question|palette|menu/.test(block))).toEqual([]);
    });

    it('gives the sheet of the details all of it, with no room at its foot', () => {
        expect(says(`${P}scrim${P}scrim--sheet:not(.moodle-has-zindex)`)).toContain('padding: 0;');
        const sheet = says(`${low}:not(.moodle-has-zindex) > ${P}sheet`);
        expect([sheet.includes('height: calc(100% - 0.5rem);'), sheet.includes('max-height: none;')]).toEqual([true, true]);
        // They weigh as much as the dialogue's own for a low window, and come after them.
        const before = css.indexOf(`${low}:not(.moodle-has-zindex) > ${P}dialog`);
        expect(before).toBeGreaterThan(0);
        expect(css.indexOf(`${P}scrim--sheet:not(.moodle-has-zindex)`)).toBeGreaterThan(before);
        expect(css.indexOf(`${low}:not(.moodle-has-zindex) > ${P}sheet`)).toBeGreaterThan(before);
    });

    it('scrolls as a whole when it warns of something, so that no word of it is cut nor its buttons out of reach', () => {
        const boxes = ['question', 'window--fits', 'bulkdialog'].map((box) => `${low} > ${P}${box}`);
        const bodies = ['dialog-body', 'window-body', 'dialog-body'].map((body, index) => `${boxes[index]} > ${P}${body}`);
        boxes.forEach((box) => expect(says(box)).toContain('overflow-y: auto;'));
        bodies.forEach((body) => expect(says(body)).toMatch(/flex: none;\s+overflow-y: visible;/));
    });

    it('scrolls as a whole when it holds a list, at the height the script takes for low, with nothing that stays', () => {
        expect(says(`${low} > ${P}usagewin`)).toContain('overflow-y: auto;');
        ['uselist', 'linkpanel'].forEach((list) =>
            expect(says(`${low} ${P}usagewin ${P}${list}`)).toMatch(/flex: 1 0 auto;\s+overflow-y: visible;/));
        expect(says(`${low} ${P}usagewin ${P}usetable th`)).toContain('position: static;');
        // Everything of the two windows that stays as their list scrolls is let go of there.
        const stays = rules.filter(({body}) => body.includes('position: sticky')).flatMap(({names}) => names)
            .map((name) => name.split(' ').slice(-2).join(' ').replace(`${P}uselist `, ''))
            .filter((name) => (/-(link|use)/).test(name));
        expect(stays.length).toBeGreaterThan(2);
        stays.forEach((name) => expect(says(`${low} ${P}usagewin ${name}`)).toContain('position: static;'));
    });

    // What scrolls with the least in sight, a phone lying down with its keyboard: the whole of it, or a list that has the room.
    const LEAST_SCROLLS: Record<string, {whole: string[]} | {list: string}> = {
        window: {whole: [`${least} > ${P}window > ${P}window-body`]},
        movedialog: {whole: [`${least} > ${P}movedialog > ${P}dialog-body`]},
        question: {whole: [`${low} > ${P}question > ${P}dialog-body`]},
        bulkdialog: {whole: [`${low} > ${P}bulkdialog > ${P}dialog-body`]},
        usagewin: {whole: [`${low} ${P}usagewin ${P}uselist`, `${low} ${P}usagewin ${P}linkpanel`]},
        // Over it there is one field, and one title.
        palette: {list: `${P}palette-list`},
        keyswin: {list: `${P}keysbody`},
    };

    it('leaves no field between a title and buttons that take all of the least there is in sight, whichever window it is', () => {
        const source = join(__dirname, '../../src/hubv2');
        const boxes = readdirSync(source).filter((name) => name.endsWith('.tsx')).flatMap((name) =>
            [...readFileSync(join(source, name), 'utf8').matchAll(/hubv2-dialog local-dimensions-hubv2-([\w-]+)/g)])
            .map(([, box]) => box);
        expect([...new Set(boxes)].sort()).toEqual(Object.keys(LEAST_SCROLLS).sort());
        Object.entries(LEAST_SCROLLS).forEach(([box, scrolls]) => {
            if ('list' in scrolls) {
                expect(says(scrolls.list)).toMatch(/min-height: 0;[^]*overflow-y: auto;/);
                return;
            }
            // The least is low as well (visibleheight.ts).
            expect(says(`${least} > ${P}${box}`) + says(`${low} > ${P}${box}`)).toContain('overflow-y: auto;');
            scrolls.whole.forEach((body) => expect(says(body)).toMatch(/flex: (none|1 0 auto);\s+overflow-y: visible;/));
        });
    });
});

describe('what the theme\'s sheet, which comes after this one, sets with a class or a state', () => {
    // As the theme writes them: `.fa {line-height: 1}`, `input:focus-visible` and `[tabindex]:focus-visible {outline: …}`.
    // A :not() weighs what is in it.
    const weight = (selector: string): number => (selector.match(/[.[]|:(?!:|not\()/g) ?? []).length;

    it('leaves the search\'s icon in the middle of its field', () => {
        const icon = '.local-dimensions-hubv2-search .local-dimensions-hubv2-search-icon';
        expect(rule(icon)['line-height']).toBe(rule('.local-dimensions-hubv2-search-field').height);
        expect(rule('.local-dimensions-hubv2-search-icon')).toEqual({});
    });

    it('draws one ring round the search of a list, the box\'s', () => {
        expect(rule(':root .local-dimensions-hubv2-popsearch input').outline).toBe('none');
        expect(rule('.local-dimensions-hubv2-popsearch:focus-within').outline).toContain('focus-ring');
    });

    it('leaves no ring on a pick box after a press of the mouse, and says nothing of the keyboard\'s', () => {
        expect(rule(':root .local-dimensions-hubv2-pickbox:focus:not(:focus-visible)')).toEqual({'box-shadow': 'none'});
    });

    it('moves no ring that is drawn inside its box out of it, where a list would cut it', () => {
        const inside = [...css.replace(/\/\*[^]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*outline-offset: calc\(-1[^{}]*)\}/g)]
            .flatMap(([, selectors]) => selectors.split(',').map((selector) => selector.trim()))
            .filter((selector) => selector.includes('hubv2') && selector.endsWith(':focus-visible'));
        expect(inside.length).toBeGreaterThan(10);
        expect(inside.filter((selector) => weight(selector) < 3)).toEqual([]);
        // What is an item of a tree has a rule of core's of three on it: [role="treeitem"]:not([aria-expanded="true"]):focus.
        const items = inside.filter((selector) => (/-(orow|pick):focus-visible$/).test(selector));
        expect(items).toHaveLength(2);
        expect(items.filter((selector) => weight(selector) < 4)).toEqual([]);
    });

    it('takes no edge from an item of a tree that has the focus', () => {
        const P = '.local-dimensions-hubv2-';
        const flat = css.replace(/\/\*[^]*?\*\//g, '');
        // Each with the focus, after the rule that takes core's shadow away, and as heavy.
        [[`${P}orow:focus`, `${P}orow-picked:not(${P}orow-selected)`], [`${P}orow:focus`, `${P}orow${P}orow-selected:focus`],
            [`${P}orow:focus`, `${P}orow${P}orow-into`], [`${P}pick:focus`, `${P}pick${P}pick--chosen:focus`]]
            .forEach(([none, edge]) => {
                const [first, then] = [none, edge].map((end) => [...flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
                    .filter(([, , body]) => body.includes('box-shadow'))
                    .flatMap((found) => found[1].split(',').map((one) => ({at: found.index, one: one.trim()})))
                    .find(({one}) => one.endsWith(end) && weight(one) >= 4));
                expect([none, first === undefined, edge, then === undefined]).toEqual([none, false, edge, false]);
                expect(then?.at ?? 0).toBeGreaterThan(first?.at ?? Infinity);
            });
    });

    it('gives none of its padding or edge to a button of its own that has a rule here', () => {
        // Every class that stands beside `btn` in the workspace's sources, and the rules it has here.
        const sources = readdirSync(join(__dirname, '../../src/hubv2')).filter((name) => name.endsWith('.tsx'))
            .map((name) => readFileSync(join(__dirname, '../../src/hubv2', name), 'utf8')).join('\n');
        const beside = new Set([...sources.matchAll(/["'`]btn [^"'`]*/g)]
            .flatMap(([classes]) => classes.match(/local-dimensions-[\w-]+/g) ?? []));
        expect([...beside]).toEqual(expect.arrayContaining(
            ['local-dimensions-hubv2-pickscurrent', 'local-dimensions-hubv2-bulkmore']));
        const weak = [...css.replace(/\/\*[^]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
            .filter(([, , body]) => (/(^|[\s;])(padding|border|text-align|font-size)[\w-]*:/).test(body))
            .flatMap(([, selectors]) => selectors.split(',').map((selector) => selector.trim()))
            .filter((selector) => [...beside].some((name) => selector.endsWith(`.${name}`)) && weight(selector) < 2);
        expect(weak).toEqual([]);
    });
});

describe('the height of the window', () => {
    const P = '.local-dimensions-hubv2-';

    it('is what is in sight for everything that lies over the page, and the layout\'s for the panes alone', () => {
        // The workspace's own height, that of the frame before it and the place it leaves are the page's, which a keyboard
        // does not move.
        const bare = css.replace(/\/\*[^]*?\*\//g, '').slice(css.replace(/\/\*[^]*?\*\//g, '').indexOf(`${P}layout {`))
            .split('}').filter((part) => (/(?<!--local-dimensions-hubv2-window, )\b100(vh|dvh|svh)\b/).test(part))
            .map((part) => part.split('{').slice(-2)[0].trim());
        expect(bare).toEqual([`${P}layout`, `${P}gap`, `${P}frame:not(${P}frame-none) ${P}framebody`, `${P}layout`,
            `${P}stacked ${P}outline`, `${P}stacked`]);
        expect(rule(`${P}scrim`)).toMatchObject({position: 'fixed', height: 'var(--local-dimensions-hubv2-window, 100%)'});
        // Nor does a dialogue leave its veil for the layout's window: on a phone the lists of the uses are placed in it.
        const placed = rules.filter(({names}) => names.includes(`${P}usagewin`)).map(({body}) => body)
            .filter((body) => body.includes('inset:'));
        expect(placed.map((body) => (/position: (\w+);/).exec(body)?.[1])).toEqual(['absolute']);
    });

    it('bounds a menu, which scrolls and lets no page scroll at its end', () => {
        expect(rule(`${P}menu`)).toMatchObject({'max-height': 'calc(var(--local-dimensions-hubv2-window, 100dvh) - 1rem)',
            'overflow-y': 'auto', 'overscroll-behavior': 'contain'});
    });

    it.each([['a menu', `${P}menu`], ['the list of the keys', `${P}keysbody`],
        ['a list of the bar', `${P}popover-list`], ['the search', `${P}search-results`], ['the commands', `${P}palette-list`],
        ['the parents a move offers', `${P}picklist`], ['the list of the uses', `${P}uselist`],
        ['a dialogue that scrolls as a whole', `.${LOW} > ${P}dialog`],
    ])('has %s shade its foot while more is below, and no more at its end or where the system paints the grounds', (_, name) => {
        const body = says(name);
        // The first layer goes with what it holds and hides the second one, which stays, as the end of it comes.
        const [, layers] = (/background-image:([^;]*linear[^;]*);/).exec(body) ?? [];
        expect(layers?.split(/,\s+(?=linear)/).map((layer) => (/var\(--local-dimensions-([\w-]+)\)/).exec(layer)?.[1]))
            .toEqual(['surface', 'control-line']);
        expect(body).toContain('background-attachment: local, scroll;');
        expect(css.replace(/\/\*[^]*?\*\//g, '').split('@media (forced-colors: active) {').some((block) => {
            const [, names] = (/([^{}]+)\{\s+background-image: none;/).exec(block.split('\n}\n')[0]) ?? [];
            return names?.split(',').some((one) => one.trim() === name);
        })).toBe(true);
    });
});

describe('a tooltip on a page written right to left', () => {
    it('is moved back by half of itself the other way, in the balloon and in its arrow', () => {
        // Core turns the left into a right and leaves the move alone.
        const base = css.indexOf('\n.local-dimensions-tip::before {\n    content');
        const turned = css.indexOf('.dir-rtl .local-dimensions-tip::after,\n.dir-rtl .local-dimensions-tip::before {\n'
            + '    transform: translateX(50%);\n}');
        expect(rule('.local-dimensions-tip::after')).toMatchObject({left: '50%', transform: 'translateX(-50%)'});
        expect(turned).toBeGreaterThan(base);
        // What begins or ends with its control is moved by nothing, and comes later at the same weight.
        const none = [...css.matchAll(/([^{}]*\.local-dimensions-tip::after[^{}]*)\{[^{}]*transform: none;/g)];
        expect(none.length).toBeGreaterThan(2);
        none.forEach((match) => expect(match.index).toBeGreaterThan(turned));
    });
});

describe('a name that is cut', () => {
    it('is cut at its own end and begins at the row\'s, whatever language the page is in', () => {
        // The words of a page written right to left may be English, and what the plugin has no words for in its language is.
        const cut = rules.filter(({names, body}) => body.includes('text-overflow: ellipsis') && names[0].includes('-hubv2-'));
        expect(cut.length).toBeGreaterThan(10);
        const turned = cut.filter(({body}) => !body.includes('text-align: left;') || !body.includes('unicode-bidi: plaintext;'));
        expect(turned.flatMap(({names}) => names)).toEqual([]);
        // What a field says before anybody types in it has a box of its own.
        const field = says('.local-dimensions-hubv2-search-field::placeholder');
        expect([field.includes('text-align: left;'), field.includes('unicode-bidi: plaintext;')]).toEqual([true, true]);
    });
});

it('leaves what is in the rows of a long tree for later, each as tall as it is by its own rule', () => {
    const [ROW, MANYROWS] = ['.local-dimensions-hubv2-orow', '.local-dimensions-hubv2-tree--many > .local-dimensions-hubv2-orow'];
    expect(rule(MANYROWS)).toEqual({'content-visibility': 'auto', 'contain-intrinsic-size': `auto ${rule(ROW)['min-height']}`});
    // That cuts what hangs out of a row: none lets anything out but one with a toolbar, whose tooltips do, and it is left whole.
    expect(rule(ROW).overflow).toBe('hidden');
    const TOOLED = `${ROW}-tooled`;
    expect([rule(`${ROW}${TOOLED}`).overflow, rule(MANYROWS.replace(ROW, TOOLED))['content-visibility']])
        .toEqual(['visible', 'visible']);
    expect(rules.filter(({body}) => body.includes('overflow: visible')).flatMap(({names}) => names)
        .filter((name) => name.includes(ROW))).toEqual([`${ROW}${TOOLED}`]);
});

describe('the lines of the relations', () => {
    const P = '.local-dimensions-hubv2-';
    const PATH = '.react-flow__edge-path';
    const CROWD = `${P}canvas--crowded ${P}edge-relation`;

    it('hear no pointer, nor does any line, so that the map pans from anywhere on them', () => {
        expect(says('.local-dimensions-hubv2 .react-flow__edge')).toMatch(/pointer-events: none/);
        expect(css).not.toMatch(/react-flow__edge[^{]*\{[^}]*pointer-events: (?!none)/);
    });

    it('are dashes, and dots where they lead elsewhere, as wide as they are at any zoom', () => {
        const [plain, away] = ['', '--away'].map((kind) => says(`.local-dimensions-hubv2 ${P}edge-relation${kind} ${PATH}`));
        expect(plain).toMatch(/--local-dimensions-hubv2-px: calc\(1px \/ var\(--local-dimensions-hubv2-zoom\)\)/);
        expect(plain).toMatch(/stroke-dasharray: calc\(7 \* var\(--local-dimensions-hubv2-px\)\)/);
        expect(away).toMatch(/stroke-dasharray: 0 calc\(6 \* var\(--local-dimensions-hubv2-px\)\)/);
        expect(away).toMatch(/stroke-linecap: round/);
    });

    it('have no dashes in a crowd, which is what it costs, but for the current card\'s', () => {
        expect(says(`${CROWD} ${PATH}`)).toMatch(/stroke-dasharray: none/);
        expect(says(`${CROWD}--own ${PATH}`)).toMatch(/stroke-dasharray: calc\(7 /);
        // The two weigh the same.
        expect(css.indexOf(`\n${CROWD}--own ${PATH} {`)).toBeGreaterThan(css.indexOf(`\n${CROWD} ${PATH} {`));
    });

    it('are thin and whole where they are drawn as one, those that lead elsewhere fainter, as in a crowd of elements', () => {
        const one = says(`${P}linecrowd path`);
        expect(one).toMatch(/stroke-width: calc\(1px \/ var\(--local-dimensions-hubv2-zoom\)\)/);
        expect(one).toMatch(/fill: none/);
        expect(one).not.toMatch(/dasharray/);
        expect(says(`${P}linecrowd ${P}linecrowd-away`)).toMatch(/stroke-opacity: 0\.55/);
        expect(says(`${P}linecrowd`)).toMatch(/overflow: visible/);
    });

    it('lie by the numbers of maplayers.ts: nothing between them and the cards makes a ground of its own', () => {
        ['.react-flow__edges', '.react-flow__edgelabel-renderer', '.react-flow__nodes', `${P}linemarks`, `${P}linecrowd`]
            .forEach((layer) => {
                const said = says(layer) + says(`.local-dimensions-hubv2 ${layer}`);
                expect(said).not.toBe('');
                expect(said).not.toMatch(/z-index|isolation|filter|will-change/);
            });
    });

    it('go faint together while one is marked, and a card\'s toolbar leaves its place to an open one\'s', () => {
        expect(says(`${P}canvas[data-line] .react-flow__edges`)).toMatch(/opacity: 0\.35/);
        expect(says(`${P}canvas[data-line] ${P}linecrowd`)).toMatch(/opacity: 0\.35/);
        expect(says(`${P}canvas[data-line-open] ${P}cardtools`)).toMatch(/visibility: hidden/);
    });

    it('have a toolbar whose icon alone is in the middle of the button a finger gets', () => {
        // The button is a flex box of one icon, made wider than it.
        expect(rule(`${P}linetools .btn`)).toMatchObject({'display': 'inline-flex', 'justify-content': 'center'});
    });

    it('have what the toolbar does at its end at the map\'s foot: the way to the next one stays whatever the names are', () => {
        expect(rule(`${P}linetools--foot ${P}linetools-acts`)).toEqual({'margin-inline-start': 'auto'});
        expect(rule(`${P}linetools--stacked ${P}linetools-acts`)['justify-content']).toBe('flex-end');
    });

    it('have the toolbar over what stands at the map\'s foot, in a map too low for both, since it has the focus', () => {
        expect(Number(rule(`${P}linetools`)['z-index'])).toBeGreaterThan(Number(rule(`${P}mapslot`)['z-index']));
    });

    it('have it over the map\'s tools and the legend in a low window, where those two share a line', () => {
        const low = css.split('@media (max-height: 30rem) {').slice(1).map((block) => block.split('\n}\n')[0]);
        expect(low.filter((block) => block.includes(`${P}linetools--foot {\n        order: 1;`))).toHaveLength(1);
    });
});

describe('what says that a press links two', () => {
    const P = '.local-dimensions-hubv2-';

    it('gives up its sentence for the last one, over the map, over both panes and on a narrow page, and has one line then', () => {
        ['stacked ', 'capsule--strip', 'capsule--foot', 'capsule--map'].forEach((place) =>
            expect(says(`${P}${place}${P}capsule--known > ${P}capsule-words`).trim()).toBe('display: none;'));
        expect(rule(`${P}capsule--map${P}capsule--known`)).toEqual({'flex-wrap': 'nowrap'});
        // What is cut for it is the last one's name.
        expect(rule(`${P}capsule ${P}capsule-again`)).toMatchObject({'flex': '0 1 auto', 'min-width': '0'});
    });

    it('has the pairs and the search beside what is said on a narrow page, over the kinds and the way out: two lines', () => {
        const S = `${P}stacked `;
        // All of the first line but for the two, which come with it whatever is said.
        const beside = (name: string): number => parseFloat(rule(`${S}${P}${name}`)['--local-dimensions-hubv2-linkbeside']);
        expect([beside('capsule'), beside('capsule--hasmade')]).toEqual([3.5, 9]);
        [`${S}${P}capsule--kinds > ${P}capsule-words`, `${S}${P}capsule ${P}capsule-again`].forEach((part) =>
            expect(rule(part)['--local-dimensions-hubv2-linkwords']).toContain('var(--local-dimensions-hubv2-linkbeside)'));
        expect(css).toMatch(/capsule--kinds > \S+capsule-made,\n[^{]*\{\s*order: -1;/);
    });

    it('leaves the top level to the view options in a low window, where the way out and "Move to" stay', () => {
        const low = css.split('@media (max-height: 30rem) {').slice(1).map((block) => block.split('\n}\n')[0]).join('\n');
        expect(low).toMatch(/\.local-dimensions-hubv2-stacked \S+capsule \S+capsule-root \{\s*display: none;/);
        expect(low).not.toMatch(/capsule-find[^{]*\{\s*display: none;/);
    });

    it('keeps the room of what is not there yet, which nobody sees nor hears of', () => {
        expect(rule(`${P}capsule-room`)).toEqual({visibility: 'hidden'});
        // The sentence has less of the line for it: alone it has two, which are no taller than the choice of the kind (2.5rem).
        expect(rule(`${P}capsule--strip ${P}capsule-says:only-child`)).toEqual({'display': '-webkit-box', 'white-space': 'normal'});
        const says = rule(`${P}capsule-says`);
        expect(Number(says['-webkit-line-clamp']) * parseFloat(says['line-height'])).toBe(2.5);
    });

    it('has what linking does read whole in a low window, where the sentence gives way', () => {
        const low = css.split('@media (max-height: 30rem) {').slice(1).map((block) => block.split('\n}\n')[0]).join('\n');
        const cells = `${P}stacked ${P}linkkinds .local-dimensions-central-viewswitch-cell`;
        expect(low).toMatch(new RegExp(`${cells.replace(/[.\\]/g, '\\$&')} \\{\\s*flex: none;\\s*white-space: nowrap;`));
        expect(low).toMatch(/\.local-dimensions-hubv2-stacked \S+linkkinds,/);
        // Where they may break they are as tall as the two lines.
        const two = 2 * parseFloat(rule(cells)['line-height']);
        expect(parseFloat(rule(cells)['min-height'])).toBeGreaterThanOrEqual(two);
        // It follows what lets them break elsewhere, with the same weight.
        expect(css.lastIndexOf(cells)).toBeGreaterThan(css.indexOf('white-space: normal;', css.indexOf(cells)));
    });

    it('leaves what is said of a move that is out as it is, on a row that is quiet for it', () => {
        expect(says(`${P}orow-link-refused > :not(${P}oname):not(${P}owait)`).trim()).toBe('opacity: 0.45;');
    });

    it('has what the one chosen is to the other read at any zoom of the map', () => {
        expect(rule(`${P}card-part`).transform).toBe('scale(calc(1 / var(--local-dimensions-hubv2-zoom)))');
    });

    it('leaves a low window one line of what became of the two, whose names are cut and the rest is not', () => {
        const named = `${P}linking ${P}movetoast--named`;
        const low = css.split('@media (max-height: 30rem) {').slice(1).map((block) => block.split('\n}\n')[0])
            .filter((block) => block.includes(`${named} {`));
        expect(low).toHaveLength(1);
        expect(says(named)).toContain('flex-wrap: nowrap;');
        expect(says(`${named} ${P}movetoast-text > *`).trim()).toBe('flex: none;');
        expect(says(`${named}\n    ${P}movetoast-text > ${P}movetoast-name`))
            .toMatch(/flex: 0 1 auto;[^]*text-overflow: ellipsis;/);
    });
});

it('has no ring of a wait in the brand\'s fill, which is dark on a dark ground', () => {
    const rings = rules.filter(({names}) => names.some((name) => /spinner-border|search-spin/.test(name)));
    expect(rings.length).toBeGreaterThan(3);
    expect(rings.filter(({body}) => /(^|\s)color: var\(--local-dimensions-brand-fill\)/.test(body))).toEqual([]);
});

describe('the line drawn from one card to another', () => {
    const P = '.local-dimensions-hubv2-';

    it('is told by its dash and its end beside its colour: whole and filled where letting go does something', () => {
        ['line', 'path'].forEach((way) => {
            expect(says(`${P}connector ${way}`)).toContain('stroke-dasharray: 7 5;');
            expect(says(`${P}connector--ok ${way}`).trim()).toBe('stroke-dasharray: none;');
        });
        expect(['related', 'refused'].map((look) => says(`${P}connector--${look} line`).trim()))
            .toEqual(['stroke-dasharray: none;', '']);
        const ground = 'background-color: var(--local-dimensions-hubv2-aimcolour);';
        expect(['ok', 'related', 'refused'].map((look) => says(`${P}connector--${look} > ${P}connector-end`).includes(ground)))
            .toEqual([true, true, false]);
    });

    it('is one of two, the one with corners where it joins a child to its parent and the straight one elsewhere', () => {
        expect(says(`${P}connector path`)).toContain('display: none;');
        expect([says(`${P}connector[data-joined] path`), says(`${P}connector[data-joined] line`)].map((body) => body.trim()))
            .toEqual(['display: inline;', 'display: none;']);
    });

    it('has its dots where there is a mouse or a pen, since a finger moves the map', () => {
        expect(rule(`${P}card-dot`)).toEqual({display: 'none'});
        const fine = css.split('@media (any-pointer: fine) {').slice(1).map((block) => block.split('\n}\n')[0])
            .filter((block) => block.includes(`${P}card-dot {`));
        expect(fine).toHaveLength(1);
        expect(fine[0]).toContain('display: block;');
    });

    it('says by its end alone what letting go does, and not under the card too, which has no word once its line is open', () => {
        ['connecting', 'lineopen'].forEach((state) => expect(says(`${P}${state} ${P}linkwords`).trim()).toBe('display: none;'));
    });
});

describe('forced colours', () => {
    const P = '.local-dimensions-hubv2-';
    const forced = css.replace(/\/\*[^]*?\*\//g, '').split('@media (forced-colors: active) {').slice(1)
        .map((block) => block.split('\n}\n')[0]).join('\n');
    const there = [...forced.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, names, body]) =>
        names.split(',').map((name): [string, string] => [name.trim(), body]));

    it.each([
        ['what is drawn while it is read', '.local-dimensions-sk-block', /border: 1px/],
        ['the message about a move', `${P}movetoast`, /border: 1px/],
        ['the line between a menu\'s groups', `${P}menu-sep`, /border-top: 1px solid;/],
        ['the line between a toolbar\'s', `${P}tool-sep`, /border-inline-start: 1px solid;/],
        ['a divider\'s grip', `${P}splitter-grip`, /border: 1px solid;/],
        ['the row that would receive the one dragged', `${P}orow-into`, /outline: 2px solid highlight/],
        ['the parent chosen for a move', `${P}pick--chosen`, /outline: 2px solid highlight/],
        ['what a press links two for', `${P}linkkinds .local-dimensions-central-viewswitch-cell[aria-checked="true"]`,
            /border: 1px solid highlight/],
        ['the row chosen to be linked', `${P}orow-link-first`, /outline: 2px solid highlight/],
        ['what a press on a card would do', `${P}dragwords`, /border: 1px solid;/],
        ['the button whose menu is open', `${P}iconbtn[aria-expanded="true"]`, /border: 1px solid highlight/],
        ['a tooltip', '.local-dimensions-tip::after', /border: 1px solid;/],
        ['the relation\'s line that is open', `${P}linemark--on path`, /stroke: highlight/],
        ['the button that opens a card', `${P}open::before`, /border: 1px solid;/],
        ['a lens\'s strip on a card', `${P}card ${P}card-reach`, /background-color: buttontext;[^]*forced-color-adjust: none/],
    ])('show %s, which a ground alone says otherwise', (_, selector, edge) => {
        expect(there.some(([name, body]) => name.endsWith(selector) && edge.test(body))).toBe(true);
    });

    it('draw no arrow of a tooltip, which is made of an edge and would be a square', () => {
        const arrow = there.filter(([name]) => name === '.local-dimensions-tip::before').map(([, body]) => body.trim());
        expect(arrow).toEqual(['display: none;']);
    });

    it('outweigh what core takes off an item of a tree, and leave the focus its own ring', () => {
        // Core's are [role="treeitem"][aria-expanded="true"] and [role="treeitem"]:not([aria-expanded="true"]):focus, in a sheet
        // that comes later.
        expect(css).toContain(`:root ${P}tree ${P}orow:focus-visible {`);
        expect(css).toContain(`:root ${P}picklist ${P}pick:focus-visible {`);
        const edges = there.filter(([name, body]) => /orow-|pick--/.test(name) && /outline: \d/.test(body)).map(([name]) => name);
        expect(edges).toHaveLength(4);
        // Three classes and an element: more than core's three, less than the ring's four.
        edges.forEach((name) => expect([name.split('.').length - 1, /^\S+ li\./.test(name)]).toEqual([3, true]));
    });
});

describe('a board', () => {
    const P = '.local-dimensions-hubv2-';
    const ZOOM = 'var(--local-dimensions-hubv2-zoom)';
    const [ROW, TITLE] = [`${P}card-row`, `${P}card-title`];
    const rem = (value: string): number => parseFloat(value) * 16;
    const sum = (value: string): number => [...value.matchAll(/(\d+)px/g)].reduce((all, [, number]) => all + Number(number), 0);
    const lines = (count: number, size: number, tall: number, step: number): number => count * size * tall / step;

    it('has a row as tall as its layout counts on: two lines of its name and the room over and under them', () => {
        const row = rule(`${P}card${ROW}`);
        expect([row.height, row.width]).toEqual(['100%', '100%']);
        const {'font-size': size} = rule(`${ROW} ${TITLE}`);
        expect(2 * rem(size) * Number(rule(TITLE)['line-height']) + 2 * rem(row.padding.split(' ')[0])).toBe(BOARD.row);
    });

    it('has in a row as many lines of a name as are whole there, at every zoom that shows it', () => {
        const title = rule(`${ROW}${P}card-names ${TITLE}`);
        expect(title).toMatchObject({'font-size': `calc(9px / ${ZOOM})`, 'line-height': '1.05'});
        // Two from 40 per cent, but for one that has a lens's strip there, and one under that.
        expect([0.5, 0.4].every((step) => lines(2, 9, 1.05, step) <= BOARD.row)).toBe(true);
        expect(lines(2, 9, 1.05, 0.34)).toBeGreaterThan(BOARD.row);
        const one = rules.filter(({names, body}) => names[0].includes(ROW)
            && body.includes('white-space: nowrap')).flatMap(({names}) => names);
        expect(one.map((name) => name.replace(/\s+/g, ' '))).toEqual([
            `${P}canvas[data-zoomstep="0.34"] ${ROW}${P}card-names ${TITLE}`,
                `${P}canvas[data-zoomstep="0.4"] ${ROW}${P}card-lensed ${TITLE}`]);
        // With the strip at its foot from 50 per cent: closer, and over it.
        const reached = `${ROW}${P}card-reached`;
        const strip = rule(`${ROW} > ${P}card-reach`);
        const foot = sum(rule(`${ROW}${P}card-names${P}card-reached`)['padding-block']);
        expect(foot).toBeGreaterThanOrEqual(parseFloat(strip.height) + parseFloat(strip.bottom));
        expect(lines(2, 9, Number(rule(`${reached} ${TITLE}`)['line-height']), 0.5) + foot).toBeLessThanOrEqual(BOARD.row);
    });

    it('has a row\'s button as tall as the row, which is 24 pixels of the screen from where it has one', () => {
        expect(rem(rule(`${P}card${ROW}`).padding.split(' ')[0]) + rem(rule(`${ROW} > ${P}open`).margin.split(' ')[0])).toBe(0);
        expect(rule(`${ROW}${P}card-names > ${P}open`).margin).toBe('0 -6px 0 0');
        expect([rule(`${ROW}${P}card-reached > ${P}open`)['margin-block'],
            BOARD.row * ROW_OPENS_FROM.fine]).toEqual(['0 calc(-6px - 3px)',
            24]);
    });

    it('has the name of a domain from furthest off over the head of its frame, and over no row', () => {
        const head = rule(`${P}card${P}card-far-head`);
        const [out, wide, tall] = [parseFloat(head.margin), sum(head.width), sum(head.height)];
        expect([out > -BOARD.pad, wide + out < CARD.width + BOARD.pad, tall + out < CARD.height + BOARD.headgap]).toEqual([true,
            true, true]);
        // Both lines of it over the strip, at the least zoom too.
        const strip = rule(`${P}canvas[data-zoomstep="0.2"] ${P}card-far-head > ${P}card-reach`);
        expect(4 + lines(2, 9, 1, 0.2) + parseFloat(strip.height) + parseFloat(strip.bottom)).toBeLessThanOrEqual(tall);
        const both = `${P}canvas[data-zoomstep="0.2"]\n${P}card-far-head${P}card-reached ${TITLE}`;
        expect(says(both)).toContain('-webkit-line-clamp: 2');
    });

    it('has a row\'s box in the middle of its start edge, and off the name of the row over it', () => {
        const box = rule(`${ROW} > ${P}cardpick`);
        // Half of what is pressed: the box and the room round it.
        const half = (16 + 2 * rem(rule(`${P}cardpick`).padding)) / 2;
        expect([box.top, box['inset-inline-start']]).toEqual([`calc(50% - ${half / 16}rem)`, `-${half / 16}rem`]);
        expect(css.indexOf(`\n${ROW} > ${P}cardpick {`)).toBeGreaterThan(css.indexOf(`\n${P}cardpick {`));
    });

    it('has a frame as thin at any zoom, in its domain\'s colour or in none, and the line round it that a band has', () => {
        const frame = rule(`${P}boardframe`);
        expect([frame.border, frame.outline]).toEqual([`calc(1px / ${ZOOM}) solid var(--local-dimensions-hubv2-frame)`,
            `calc(1px / ${ZOOM}) solid var(--local-dimensions-line)`]);
        expect(says('.local-dimensions-hubv2-layout')).toContain('--local-dimensions-hubv2-frame: var(--local-dimensions-line);');
        expect(rule(`${P}band`).outline).toBe('1px solid var(--local-dimensions-line)');
        expect(frame['z-index']).toBeUndefined();
    });
});

it('has what is drawn where the cards will be wait for them, and the lines that are on them not', () => {
    const P = '.local-dimensions-hubv2-';
    const glides = `${P}canvas ${P}map--glides`;
    ['boardframe', 'linecrowd', 'linemarks', 'edge-relation'].forEach((part) =>
        expect(says(`${glides} ${P}${part}`)).toContain('opacity: 0;'));
    expect(css).not.toContain(`${P}map--glides .react-flow__edge`);
});

describe('what tells of one branch alone', () => {
    const P = '.local-dimensions-hubv2-';
    const capsule = `${P}branchcapsule`;
    const narrow = `${P}stacked ${capsule}`;

    it('has the words alone on their line on a narrow page, and what can be done on one with the way out', () => {
        expect(rule(`${narrow}--acts`)).toMatchObject({'flex-wrap': 'wrap', 'justify-content': 'flex-end'});
        expect(rule(`${narrow}--acts > ${capsule}-words`)).toMatchObject({'flex': '1 1 calc(100% - 2rem)', 'max-width': 'none'});
        // The name in the button is cut before the cross goes to a third line.
        expect(rule(`${narrow} ${capsule}-back`)).toMatchObject({'flex': '1 1 8rem', 'min-width': '0'});
    });

    it('has each line read in its own direction', () => {
        ['name', 'note', 'of'].forEach((part) => expect(rule(`${capsule}-${part}`)['unicode-bidi']).toBe('plaintext'));
    });

    it('is its icon and its cross where it stands beside the tools', () => {
        expect(rule(`${capsule}[data-place="corner"]`)).toEqual({'inset-inline': 'auto 1rem'});
        expect(rule(`${capsule}[data-place="corner"] > ${capsule}-words`)).toEqual({display: 'none'});
    });
});

it('has a button\'s word give way before what a press links two by is cut, on a low map', () => {
    const P = '.local-dimensions-hubv2-';
    const low = `${P}capsule--low:not(${P}capsule--foot)`;
    expect(rule(`${low} > ${P}capsule-acts`)).toEqual({display: 'contents'});
    const [words, find] = [rule(`${low} > ${P}capsule-words`), rule(`${low} .btn${P}capsule-find`)];
    const grows = ({flex}: Record<string, string>): number => Number(flex.split(' ')[0]);
    expect(grows(words) / grows(find)).toBeGreaterThan(999);
    // Its word goes to a line that is not seen: the button is as tall as one, and the next is further down than that.
    expect(find).toMatchObject({'flex-wrap': 'wrap', 'overflow': 'hidden', 'height': '2.25rem', 'min-width': '2.75rem',
        'gap': '1rem 0.375rem'});
});

it('has no tooltip over the map while the focus is back from the menu of its arrangements', () => {
    const tip = '.local-dimensions-hubv2-mapfoot .local-dimensions-tip[data-back]:not(:hover)';
    expect([`${tip}::after`, `${tip}::before`].map((part) => says(part).includes('opacity: 0'))).toEqual([true, true]);
});
