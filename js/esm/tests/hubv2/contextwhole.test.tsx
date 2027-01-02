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
 * Tests for what another workspace asks of the list of places: everything at once over them, another count, rows left out, a name.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {createRef} from 'react';
import {ContextButton, ContextList, contextRows} from '../../src/hubv2/ContextPicker';
import type {ContextListProps, ContextRowsOptions} from '../../src/hubv2/ContextPicker';
import type {Labels} from '../../src/hubv2/strings';
import type {CategoryHit, HubContext} from '../../src/hubv2/types';

let found: CategoryHit[] = [];
jest.mock('../../src/hubv2/amd', () => ({
    notifyError: jest.fn(),
    load: () => Promise.resolve({getNav: () => ({showhiddencats: false})}),
}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({CATEGORY_PAGE: 3, searchCategories: () => Promise.resolve(found)}));

const labels = new Proxy({
    'managecompetencies_context_system': 'System', 'hubv2_context_button': 'Context: {$a}. Change',
    'hubv2_fw_count': '{$a} structures', 'hubplans_count': '{$a} templates', 'hubplans_count_one': '{$a} template',
} as Labels, {get: (words, key) => words[key as string] ?? (String(key).endsWith('_one') ? undefined : String(key))});
const SITE: HubContext = {type: 'system', id: 0, name: '', path: '', hidden: false, locked: false, needscategory: false,
    cansystem: true, offershidden: false};
const INARTS: HubContext = {...SITE, type: 'coursecat', id: 4, name: 'Arts', path: 'Faculty / Arts'};
const hit = (id: number, name: string, managestemplates?: boolean): CategoryHit =>
    ({id, name, ownname: name, frameworkcount: 2, templatecount: id, hidden: false, managestemplates});
const WHOLE = {label: 'Whole site', current: true, onChoose: jest.fn()};

/**
 * The rows in short: the name, the note, and a star on the one shown.
 *
 * @param {object} context Where the hub is.
 * @param {string} query The text.
 * @param {Array} hits What was found.
 * @param {object} options What is asked of them; nothing at all when not given.
 * @returns {Array} The rows.
 */
const rowsOf = (context: HubContext, query: string, hits: CategoryHit[], options?: ContextRowsOptions): string[] =>
    contextRows(labels, context, query, hits, options).map((row) => `${row.name}|${row.note}${row.current ? '*' : ''}`);

describe('the rows', () => {
    it('have everything first, which is then what is shown, and no place is', () => {
        expect(rowsOf(SITE, '', [hit(3, 'Law')], {whole: WHOLE})).toEqual(['Whole site|*', 'System|', 'Law|2 structures']);
        expect(rowsOf(INARTS, '', [hit(3, 'Law'), hit(4, 'Arts')], {whole: WHOLE}))
            .toEqual(['Whole site|*', 'System|', 'Arts|2 structures', 'Law|2 structures']);
        expect(rowsOf(INARTS, '', [hit(4, 'Arts')], {whole: {...WHOLE, current: false}}))
            .toEqual(['Whole site|', 'System|', 'Arts|2 structures*']);
        // Control: without it the place is the one shown.
        expect(rowsOf(SITE, '', [hit(3, 'Law')])).toEqual(['System|*', 'Law|2 structures']);
    });

    it('have it for a text that it answers, and for no other', () => {
        expect(rowsOf(SITE, 'whole', [], {whole: WHOLE})).toEqual(['Whole site|*']);
        expect(rowsOf(SITE, 'law', [hit(3, 'Law')], {whole: WHOLE})).toEqual(['Law|2 structures']);
    });

    it('count templates when told to, and nothing of a place that nobody counted', () => {
        expect(rowsOf(INARTS, '', [hit(1, 'Law'), hit(3, 'Art')], {noun: 'templates'}))
            .toEqual(['System|', 'Arts|*', 'Law|1 template', 'Art|3 templates']);
    });

    it('leave out what is not offered, the place shown included when nobody knows that it is', () => {
        const offers = (one: CategoryHit): boolean => one.managestemplates === true;
        expect(rowsOf(INARTS, '', [hit(3, 'Law', true), hit(5, 'Old', false)], {offers})).toEqual(['System|', 'Law|2 structures']);
        expect(rowsOf(INARTS, '', [hit(3, 'Law', true), hit(4, 'Arts', true)], {offers}))
            .toEqual(['System|', 'Arts|2 structures*', 'Law|2 structures']);
    });
});

describe('the button', () => {
    /**
     * Draw it.
     *
     * @param {object} context Where the hub is.
     * @returns {HTMLElement} Where it is drawn.
     */
    const draw = (context: HubContext): HTMLElement => render(<ContextButton labels={labels} context={context} open={false}
        listid="x" buttonRef={createRef()} onPress={jest.fn()} whole={WHOLE} />).container;

    it('names everything, with a sign of its own, while that is shown', () => {
        const drawn = draw({...INARTS, needscategory: true});
        const button = screen.getByRole('button', {name: 'Context: Whole site. Change'});
        expect(button).toHaveAttribute('data-dim-tip', 'Whole site');
        expect(drawn.querySelector('.fa-layer-group')).not.toBeNull();
        expect(drawn.querySelector('.fa-folder, .fa-globe')).toBeNull();
    });

    it('names the category the hub stays in, whatever is said of everything', () => {
        const drawn = draw({...INARTS, locked: true});
        expect(drawn).toHaveTextContent(/^Arts$/);
        expect(drawn.querySelector('.fa-folder')).not.toBeNull();
    });
});

describe('the list', () => {
    /**
     * Open it, in the place of one that was open, and wait for its rows.
     *
     * @param {string} until What is there then.
     * @param {object} extra What is asked of it.
     * @returns {Promise<void>}
     */
    const open = async(until: string, extra: Partial<ContextListProps> = {}): Promise<void> => {
        cleanup();
        render(<ContextList labels={labels} context={SITE} id="list" anchor={document.body} rtl={false} onClose={jest.fn()}
            onChoose={jest.fn()} {...extra} />);
        // Each of them has a row, or a line under the list, once what was found is there.
        await screen.findByText(until);
    };
    beforeEach(() => {
        window.matchMedia = jest.fn().mockReturnValue({matches: false});
        WHOLE.onChoose.mockClear();
    });

    it('has the name it is given, else that of where the hub is', async() => {
        found = [hit(3, 'Law')];
        await open('Law', {title: 'Where does it live?'});
        expect(screen.getByRole('dialog', {name: 'Where does it live?'})).toBeInTheDocument();
        await open('Law');
        expect(screen.getByRole('dialog', {name: 'managecompetencies_context'})).toBeInTheDocument();
    });

    it('only closes on everything when that is what is shown', async() => {
        const onClose = jest.fn();
        found = [hit(3, 'Law')];
        await open('Law', {whole: WHOLE, onClose});
        fireEvent.click(screen.getByRole('button', {name: 'Whole site'}));
        expect([onClose.mock.calls.length, WHOLE.onChoose.mock.calls.length]).toEqual([1, 0]);
    });

    it('does not say that there is none while others may be found, and says so once there are no more', async() => {
        const nowhere = {context: {...SITE, cansystem: false}, offers: () => false};
        found = [hit(1, 'A'), hit(2, 'B'), hit(3, 'C')];
        await open('hubv2_context_more', nowhere);
        expect(screen.queryByText('hubv2_context_none')).toBeNull();
        found = [hit(1, 'A')];
        await open('hubv2_context_none', nowhere);
        expect(screen.queryByText('hubv2_context_more')).toBeNull();
    });
});
