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
 * Tests for the frame that stands in the workspace's place: it is the tree that tests/fixtures/hub_frames.json has for each page,
 * as the page's own template is (hub_workspace_contract_test.php), so nothing moves as the one takes the other's place.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'fs';
import {join} from 'path';
import {render} from '@testing-library/react';
import Skeleton from '../../src/hubv2/Skeleton';
import type {FrameFacts, WayOut} from '../../src/hubv2/types';
import {PLUGIN} from './amdpage';
import {FRAME, WAY} from './frames';

type Page = {name: string, frame: FrameFacts, tree: string[]};
const {wayout, pages} = JSON.parse(readFileSync(join(PLUGIN, 'tests/fixtures/hub_frames.json'), 'utf8')) as
    {wayout: WayOut, pages: Page[]};

/**
 * A tree as the fixture writes it: a line for each element, with its depth, its name, its classes in order, its other attributes
 * and its own words.
 *
 * @param {Element} element The element.
 * @param {number} depth How deep it is.
 * @returns {string[]} The lines.
 */
const linesOf = (element: Element, depth = 0): string[] => {
    const attributes = [...element.attributes].filter(({name, value}) => name !== 'class' && value !== '')
        .map(({name, value}) => `[${name}=${value}]`).sort().join('');
    const own = [...element.childNodes].filter((child) => child.nodeType === Node.TEXT_NODE)
        .map((child) => (child.textContent ?? '').trim()).join('');
    const classes = [...element.classList].map((name) => `.${name}`).sort().join('');
    return [`${depth} ${element.localName}${classes}${attributes}${own ? ` ${own}` : ''}`,
        ...[...element.children].flatMap((child) => linesOf(child, depth + 1))];
};

describe('the frame', () => {
    it.each(pages.map((page) => [page.name, page] as const))('is the one the page draws: %s', (name, {frame, tree}) => {
        const {container} = render(<Skeleton wayout={wayout} frame={frame} />);
        expect(linesOf(container.firstElementChild as Element)).toEqual(tree);
    });

    it('is busy in its blocks alone, which nobody is read, with the words beside them', () => {
        const {container} = render(<Skeleton wayout={WAY} frame={FRAME} />);
        const busy = [...container.querySelectorAll('[aria-busy]')];
        expect(busy.map((element) => element.className)).toEqual([expect.stringContaining('frameblocks')]);
        expect(busy[0]).toHaveAttribute('aria-hidden', 'true');
        const said = container.querySelector('[role="status"]') as HTMLElement;
        expect(said.closest('[aria-busy], [aria-hidden]')).toBeNull();
        expect(said).toHaveTextContent('Loading…It takes longIt could not be opened');
    });

    it('has what is put in it in the place of the wait', () => {
        const {container} = render(<Skeleton wayout={WAY} frame={FRAME}><p>Over</p></Skeleton>);
        expect(container).toHaveTextContent('Over');
        expect(container.querySelector('[role="status"], [aria-busy]')).toBeNull();
        expect(container.querySelector('a')).toHaveAttribute('href', WAY.url);
    });
});
