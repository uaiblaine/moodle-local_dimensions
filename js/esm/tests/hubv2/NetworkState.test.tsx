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
 * Tests for what stands on the map in the place of a network that has no card.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import {createRef} from 'react';
import NetworkState from '../../src/hubv2/NetworkState';
import type {NetworkStateProps} from '../../src/hubv2/NetworkState';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';

const labels = Object.fromEntries(KEYS.map((key) => [key, key])) as unknown as Labels;
const [onRelate, onRetry] = [jest.fn(), jest.fn()];
const draw = (props: Partial<NetworkStateProps>) => {
    const place = createRef<HTMLElement>();
    render(<NetworkState labels={labels} stage="none" words="Nobody." onRelate={onRelate} onRetry={onRetry} place={place}
        {...props} />);
    return place;
};

it('says that nobody is related, with the way to relate two, which has the focus once it is owed', () => {
    const place = draw({});
    const button = screen.getByRole('button', {name: 'hubv2_network_relate'});
    fireEvent.click(button);
    expect([screen.getByText('Nobody.').tagName, place.current, onRelate.mock.calls.length, onRetry.mock.calls.length])
        .toEqual(['P', button, 1, 0]);
});

it('has no button for who may relate nobody, and its words have the focus then', () => {
    const place = draw({onRelate: null});
    expect(screen.queryByRole('button')).toBeNull();
    place.current?.focus();
    expect(screen.getByText('Nobody.')).toHaveFocus();
});

it('asks again for what was lost, and offers nobody to relate there', () => {
    draw({stage: 'lost', words: 'Lost.'});
    fireEvent.click(screen.getByRole('button', {name: 'hubv2_insights_retry'}));
    expect([onRetry.mock.calls.length, screen.queryByText('hubv2_network_relate')]).toEqual([1, null]);
});

it('draws a wait once there are words for it, which the workspace says and this does not', () => {
    draw({stage: 'reading', words: ''});
    expect(document.querySelector('[data-region="network-state"]')).toBeNull();
    draw({stage: 'reading', words: 'Reading…'});
    expect(document.querySelector('[data-region="network-state"]')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('button')).toBeNull();
});
