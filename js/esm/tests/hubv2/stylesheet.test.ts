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
import {CARD} from '../../src/hubv2/graph';
import {GRID} from '../../src/hubv2/layout';
import {bandOf} from '../../src/hubv2/Outline';
import {BAND_FRAME, ROW_FRAME, WHOLE_TOOLBAR, toolsWidth} from '../../src/hubv2/outlinewidth';
import {DIVIDER} from '../../src/hubv2/panelwidth';
import type {StructureNode} from '../../src/hubv2/types';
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

    it('has a toolbar whose buttons give way before it leaves the narrowest map, the coarse pointer\'s too', () => {
        const button = `${P}maptools ${P}iconbtn`;
        const px = (value: string): number => parseFloat(value) * (value.endsWith('rem') ? 16 : 1);
        expect(rule(`${P}maptools`)).toMatchObject({'flex': '0 1 auto', 'max-width': '100%'});
        expect(rule(button)).toEqual({'flex': '0 1 auto', 'width': '2rem', 'min-width': '1.75rem'});
        expect(css).toContain(`@media (pointer: coarse) {\n    ${button} {\n        width: 2.25rem;\n    }\n}`);
        // The map alone: six icons and the per cent, two separators, eight gaps, on the 292 pixels of a 320 px phone.
        const separator = px(rule(`${P}tool-sep`).width) + 2 * 2;
        const least = 6 * px(rule(button)['min-width']) + px(rule(`${P}maptools ${P}percent`)['min-width']) + 2 * separator
            + 8 * px(rule(`${P}maptools`).gap) + 2 * px(rule(`${P}maptools`).padding) + 2;
        expect(least).toBeLessThanOrEqual(292 - 2 * px(rule(`${P}mapfoot`)['inset-inline']));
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
        const [selectors] = under('pointer: coarse').split('\n\n').filter((one) => one.includes(`${P}ruletable`));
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
        expect(rule(`${P}orow:hover`)).toEqual({'background-color': 'var(--local-dimensions-hover)'});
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
        expect(rule(`${P}card-picked ${P}cardpick`).transform).toBe(`scale(calc(1 / ${ZOOM}))`);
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

describe('the message about a move', () => {
    const P = '.local-dimensions-hubv2-';

    it('cuts the name and never the position after it', () => {
        expect(rule(`${P}movetoast ${P}movetoast-split`)).toMatchObject({'display': 'flex', 'flex-wrap': 'wrap'});
        expect(rule(`${P}movetoast-where`)).toMatchObject(
            {'max-width': '100%', 'text-overflow': 'ellipsis', 'white-space': 'nowrap'});
        expect(rule(`${P}movetoast-tail`)).toMatchObject({flex: 'none'});
    });

    it('stands no further off the foot of the tree than the room it is given counts', () => {
        const stands = parseFloat(rule(`${P}messageslot > ${P}movetoast`).bottom) * 16;
        const counted = Number((/const MESSAGE_STANDS = (\d+);/).exec(outline)?.[1]);
        expect(counted).toBeGreaterThan(stands);
        expect(rule(`${P}tree`)).toMatchObject({'padding-block-end': 'var(--local-dimensions-hubv2-treefoot)',
            'scroll-padding-block-end': 'var(--local-dimensions-hubv2-treecover)'});
        // Where the page scrolls for a row, it is told the same.
        expect(rule(`${P}stacked ${P}orow`)['scroll-margin-block'])
            .toBe('4.5rem calc(var(--local-dimensions-hubv2-treecover) + var(--local-dimensions-hubv2-messagefoot))');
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
        // What is in sight says how low it is, and a media query never does: a keyboard leaves the browser's window as it was.
        expect(css).not.toContain('@media (max-height: 30rem)');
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
        // The workspace's own height and the place it leaves are the page's, which a keyboard does not move.
        const bare = css.replace(/\/\*[^]*?\*\//g, '').slice(css.replace(/\/\*[^]*?\*\//g, '').indexOf(`${P}layout {`))
            .split('}').filter((part) => (/(?<!--local-dimensions-hubv2-window, )\b100(vh|dvh|svh)\b/).test(part))
            .map((part) => part.split('{').slice(-2)[0].trim());
        expect(bare).toEqual([`${P}layout`, `${P}gap`]);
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

    it('go faint together while one is marked, and a card\'s toolbar leaves its place to an open one\'s', () => {
        expect(says(`${P}canvas[data-line] .react-flow__edges`)).toMatch(/opacity: 0\.35/);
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
        ['the row being moved', `${P}orow-moving`, /outline: 2px dashed/],
        ['the button whose menu is open', `${P}iconbtn[aria-expanded="true"]`, /border: 1px solid highlight/],
        ['a tooltip', '.local-dimensions-tip::after', /border: 1px solid;/],
        ['the relation\'s line that is open', `${P}linemark--on path`, /stroke: highlight/],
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
