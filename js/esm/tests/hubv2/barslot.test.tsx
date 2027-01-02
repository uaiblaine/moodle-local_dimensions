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
 * Tests for what another workspace puts in the bar: a search of its own, a first row for everything at once, and another count.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {createRef, useState} from 'react';
import type {ReactNode} from 'react';
import Bar from '../../src/hubv2/Bar';
import type {BarLayer, BarProps} from '../../src/hubv2/Bar';
import {SEARCH_STEP} from '../../src/hubv2/barfit';
import type {BarButtons} from '../../src/hubv2/barfocus';
import type {Labels} from '../../src/hubv2/strings';
import type {HubContext} from '../../src/hubv2/types';

let step: (step: number) => void = () => undefined;
jest.mock('../../src/hubv2/usebarfit', () => ({
    useBarFit: (bar: unknown, {onStep}: {onStep: (step: number) => void}) => {
        step = onStep;
    },
}));
jest.mock('../../src/hubv2/amd', () => ({
    notifyError: jest.fn(),
    load: () => Promise.resolve({getNav: () => ({showhiddencats: false})}),
}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({
    CATEGORY_PAGE: 25,
    searchCategories: () => Promise.resolve(
        [{id: 3, name: 'Arts', ownname: 'Arts', frameworkcount: 2, templatecount: 7, hidden: false}]),
}));

const labels = new Proxy({
    'hubv2_context_button': 'Context: {$a}. Change', 'managecompetencies_context_system': 'System',
    'hubv2_fw_count': '{$a} structures', 'hubplans_count': '{$a} templates', 'hubv2_search': 'Search competencies',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});
const context = {type: 'system', id: 0, name: '', path: '', hidden: false, locked: false, needscategory: false, cansystem: true,
    offershidden: false} as HubContext;
const onContext = jest.fn();
const onChoose = jest.fn();
const chosen = jest.fn();

/** A search of its own: a field, and a hit that is chosen. */
const searchslot: BarProps['searchslot'] = {
    label: 'Search templates',
    draw: (fieldRef, done) => (
        <>
            <input ref={fieldRef} type="search" aria-label="Templates" />
            <button type="button" onClick={() => {
                done();
                chosen();
            }}>A hit</button>
        </>
    ),
};

/**
 * The bar, which opens one of its layers at a time.
 *
 * @param {object} props What is given to it.
 * @returns {ReactNode} The bar.
 */
const Holder = (props: Partial<BarProps>): ReactNode => {
    const [layer, setLayer] = useState<BarLayer | null>(null);
    const [buttons] = useState((): BarButtons =>
        ({structure: createRef(), menu: createRef(), context: createRef(), commands: createRef(), view: createRef()}));
    return <Bar labels={labels} context={context} rtl={false} stacked={false} buttons={buttons} layer={layer} onLayer={setLayer}
        onContext={onContext} {...props} />;
};

/**
 * Open the context's list and wait for its rows.
 *
 * @param {string} name The button's name.
 * @returns {Promise<void>}
 */
const openContext = async(name: string): Promise<void> => {
    fireEvent.click(screen.getByRole('button', {name}));
    await screen.findByText('Arts');
};

beforeEach(() => {
    [onContext, onChoose, chosen].forEach((mock) => mock.mockClear());
    window.matchMedia = jest.fn().mockReturnValue({matches: false});
});

describe('the search', () => {
    it('is the one given, in the bar as in its popover, which a choice closes and which hands the focus over', () => {
        render(<Holder searchslot={searchslot} search={{frameworkid: 1, onChoose}} />);
        expect(screen.getAllByRole('searchbox').map((field) => field.getAttribute('aria-label'))).toEqual(['Templates']);
        fireEvent.click(screen.getByRole('button', {name: 'A hit'}));
        expect(chosen).toHaveBeenCalledTimes(1);

        screen.getByRole('searchbox').focus();
        act(() => step(SEARCH_STEP));
        const find = screen.getByRole('button', {name: 'Search templates'});
        expect(find).toHaveFocus();
        fireEvent.click(find);
        const popover = screen.getByRole('dialog', {name: 'Search templates'});
        fireEvent.click(popover.querySelector('button') as HTMLElement);
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(chosen).toHaveBeenCalledTimes(2);
    });

    it('is the one for competencies where none is given, and none where there is nothing to search', () => {
        const {rerender} = render(<Holder search={{frameworkid: 1, onChoose}} />);
        expect(screen.getByRole('button', {name: 'Search competencies'})).toBeInTheDocument();
        rerender(<Holder />);
        expect(screen.queryByRole('button', {name: 'Search competencies'})).toBeNull();
        expect(screen.queryByRole('searchbox')).toBeNull();
    });
});

describe('the context', () => {
    it('goes to everything by its own row, closed and with the focus on the button, and counts what it is told to', async() => {
        const whole = {label: 'Whole site', current: false, onChoose: jest.fn()};
        render(<Holder noun="templates" whole={whole} />);
        await openContext('Context: System. Change');
        expect(screen.getByText('7 templates')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', {name: 'Whole site'}));
        expect(whole.onChoose).toHaveBeenCalledTimes(1);
        expect(onContext).not.toHaveBeenCalled();
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(screen.getByRole('button', {name: 'Context: System. Change'})).toHaveFocus();
    });

    it('has no such row and counts structures where nothing is said', async() => {
        render(<Holder />);
        await openContext('Context: System. Change');
        expect(screen.getByText('2 structures')).toBeInTheDocument();
        expect(screen.queryByText('7 templates')).toBeNull();
        expect(screen.queryByRole('button', {name: 'Whole site'})).toBeNull();
    });
});
