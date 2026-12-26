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
 * Tests for the context in the bar: the button or the name alone, the rows of its list, and what Enter takes.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {createRef} from 'react';
import {ContextButton, ContextList, contextRows} from '../../src/hubv2/ContextPicker';
import {searchCategories} from '../../src/hubv2/repository';
import type {Labels} from '../../src/hubv2/strings';
import type {CategoryHit, HubContext} from '../../src/hubv2/types';

let showhiddencats = false;
const keepHiddenCategories = jest.fn();
jest.mock('../../src/hubv2/amd', () => ({
    notifyError: jest.fn(),
    load: (name: string) => Promise.resolve(name.endsWith('preferences')
        ? {getNav: () => ({showhiddencats})} : {keepHiddenCategories}),
}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({CATEGORY_PAGE: 3, searchCategories: jest.fn()}));

const asked = searchCategories as unknown as jest.Mock;
const labels = new Proxy({
    'managecompetencies_context_system': 'System', 'hubv2_context_button': 'Context: {$a}. Change',
    'hubv2_context_search': 'Search categories', 'hubv2_fw_count': '{$a} structures', 'hubv2_fw_hidden': 'Hidden',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});

const SITE: HubContext = {type: 'system', id: 0, name: '', path: '', hidden: false, locked: false, needscategory: false,
    cansystem: true, offershidden: true};
const INARTS: HubContext = {...SITE, type: 'coursecat', id: 4, name: 'Arts', path: 'Faculty / Arts'};
const hit = (id: number, name: string, extra: Partial<CategoryHit> = {}): CategoryHit =>
    ({id, name, ownname: name.split(' / ').pop() as string, frameworkcount: 2, templatecount: 1, hidden: false, ...extra});

/**
 * The rows of a list in short: name, what is under it, the note, and a star on the one shown.
 *
 * @param {object} context Where the hub is.
 * @param {string} query The text.
 * @param {Array} hits What was found.
 * @returns {Array} The rows.
 */
const rowsOf = (context: HubContext, query: string, hits: CategoryHit[]): string[] =>
    contextRows(labels, context, query, hits).map((row) =>
        [row.name, row.under, row.note].join('|') + (row.current ? '*' : '') + (row.hidden ? ' hidden' : ''));

describe('the context in the bar', () => {
    const draw = (context: HubContext): HTMLElement => render(<ContextButton labels={labels} context={context} open={false}
        listid="x" buttonRef={createRef()} onPress={jest.fn()} />).container;

    it('is a button that names where the hub is', () => {
        draw(SITE);
        expect(screen.getByRole('button', {name: 'Context: System. Change'})).toHaveAttribute('aria-haspopup', 'dialog');
        expect(draw(INARTS).querySelector('[data-dim-tip]')).toHaveAttribute('data-dim-tip', 'Faculty / Arts');
    });

    it('asks for a category where one is wanted', () => {
        draw({...SITE, type: 'coursecat', needscategory: true});
        expect(screen.getByRole('button', {name: 'hubv2_context_choose'})).toBeInTheDocument();
    });

    it('is no button where the hub stays in the category, whoever is there', () => {
        const locked = draw({...INARTS, locked: true});
        expect(locked).toHaveTextContent(/^Arts$/);
        expect(locked.querySelector('button')).toBeNull();
    });
});

describe('its rows', () => {
    const found = [hit(3, 'Faculty'), hit(4, 'Faculty / Arts', {frameworkcount: 5}), hit(9, 'Old', {hidden: true})];

    it('are the site, the category shown and what was found, each once, its own name first', () => {
        expect(rowsOf(INARTS, '', found)).toEqual(['System||', 'Arts|Faculty / Arts|5 structures*', 'Faculty||2 structures',
            'Old||2 structures hidden']);
        // The one shown was not among what was found, so nobody counted it.
        expect(rowsOf(INARTS, '', [found[0]])).toEqual(['System||', 'Arts|Faculty / Arts|*', 'Faculty||2 structures']);
        expect(rowsOf({...SITE, cansystem: false}, '', [found[0]])).toEqual(['Faculty||2 structures']);
    });

    it('answer a text with what matches it alone, the site included', () => {
        expect(rowsOf(INARTS, 'fac', [found[0]])).toEqual(['Faculty||2 structures']);
        expect(rowsOf(INARTS, 'SYS', [])).toEqual(['System||']);
    });
});

describe('its list', () => {
    const onChoose = jest.fn();
    const onClose = jest.fn();

    /**
     * Open the list.
     *
     * @param {object} context Where the hub is.
     * @returns {Promise} Resolves with the field, once the first rows are there.
     */
    const opened = async(context: HubContext = SITE): Promise<HTMLElement> => {
        document.body.innerHTML = '<button id="anchor"></button>';
        render(<ContextList labels={labels} context={context} id="list" anchor={document.getElementById('anchor') as HTMLElement}
            rtl={false} onClose={onClose} onChoose={onChoose} />);
        await settle();
        return screen.getByRole('searchbox', {name: 'Search categories'});
    };

    /**
     * Let the wait after the last key pass, and the answers already given arrive.
     *
     * @returns {Promise<void>}
     */
    const settle = async(): Promise<void> => {
        for (let round = 0; round < 3; round++) {
            await act(async() => {
                jest.advanceTimersByTime(400);
                await Promise.resolve();
            });
        }
    };

    beforeEach(() => {
        jest.useFakeTimers();
        window.matchMedia = jest.fn().mockReturnValue({matches: false});
        showhiddencats = false;
        [asked, onChoose, onClose, keepHiddenCategories].forEach((mock) => mock.mockReset());
        asked.mockResolvedValue([hit(3, 'Faculty')]);
    });

    afterEach(() => jest.useRealTimers());

    it('asks with the viewer\'s own choice of hidden ones, and keeps a new one', async() => {
        showhiddencats = true;
        await opened();
        expect(asked.mock.calls).toEqual([['', true]]);
        fireEvent.click(screen.getByRole('checkbox'));
        await settle();
        expect(asked).toHaveBeenLastCalledWith('', false);
        expect(keepHiddenCategories).toHaveBeenCalledWith(false);
    });

    it('takes on Enter a row that answers the text typed, never one of a text before it', async() => {
        const field = await opened();
        let answer: (hits: CategoryHit[]) => void = () => undefined;
        asked.mockReturnValue(new Promise((resolve) => {
            answer = resolve;
        }));
        fireEvent.change(field, {target: {value: 'arts'}});
        fireEvent.keyDown(field, {key: 'Enter'});
        await settle();
        expect(onChoose).not.toHaveBeenCalled();
        await act(async() => answer([hit(4, 'Faculty / Arts')]));
        expect(onChoose).toHaveBeenCalledTimes(1);
        expect(onChoose.mock.calls[0][0]).toMatchObject({type: 'coursecat', category: {id: 4}});
    });

    it('forgets an Enter once something else is typed', async() => {
        const field = await opened();
        fireEvent.change(field, {target: {value: 'ar'}});
        fireEvent.keyDown(field, {key: 'Enter'});
        fireEvent.change(field, {target: {value: 'art'}});
        await settle();
        expect(asked).toHaveBeenLastCalledWith('art', false);
        expect(onChoose).not.toHaveBeenCalled();
    });

    it('is walked with the arrows from the field and back, and only closes on the one shown', async() => {
        const field = await opened();
        fireEvent.keyDown(field, {key: 'ArrowDown'});
        expect(screen.getByRole('button', {name: 'System'})).toHaveFocus();
        fireEvent.keyDown(document.activeElement as Element, {key: 'ArrowDown'});
        expect(document.activeElement).toHaveTextContent('Faculty');
        fireEvent.keyDown(document.activeElement as Element, {key: 'Home'});
        fireEvent.keyDown(document.activeElement as Element, {key: 'ArrowUp'});
        expect(field).toHaveFocus();
        fireEvent.click(screen.getByRole('button', {name: 'System'}));
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(onChoose).not.toHaveBeenCalled();
        expect(document.getElementById('anchor')).toHaveFocus();
    });

    it('says that there may be others once a search is full, that there is none, and that it failed', async() => {
        asked.mockResolvedValue([hit(1, 'A'), hit(2, 'B')]);
        const field = await opened();
        expect(screen.queryByText('hubv2_context_more')).toBeNull();
        asked.mockResolvedValue([hit(1, 'A'), hit(2, 'B'), hit(3, 'C')]);
        fireEvent.change(field, {target: {value: 'a'}});
        await settle();
        expect(screen.getByText('hubv2_context_more')).toBeInTheDocument();
        asked.mockResolvedValue([]);
        fireEvent.change(field, {target: {value: 'zz'}});
        await settle();
        expect(screen.getByText('hubv2_context_none')).toBeInTheDocument();
        asked.mockRejectedValue(new Error('Failed to fetch'));
        fireEvent.change(field, {target: {value: 'zzz'}});
        await settle();
        expect(screen.getByRole('alert')).toHaveTextContent('hubv2_context_failed');
        asked.mockResolvedValue([hit(8, 'Zzz')]);
        fireEvent.click(screen.getByRole('button', {name: 'hubv2_insights_retry'}));
        await settle();
        expect(screen.queryByRole('alert')).toBeNull();
        expect(screen.getByRole('button', {name: /^Zzz/})).toBeInTheDocument();
    });
});
