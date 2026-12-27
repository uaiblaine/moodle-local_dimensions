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
 * Tests for the focus as the frame in the workspace's place goes: whoever moved on between the note and the drawing keeps it.
 * boundary.test.tsx has the frame's three changes in the hub itself.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, screen} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import {stageOf, useFrameFocus} from '../../src/hubv2/useframefocus';
import type {Stage} from '../../src/hubv2/useframefocus';

let note: () => void;
const Page = ({stage}: {stage: Stage}): ReactNode => {
    const place = useRef<HTMLDivElement>(null);
    note = useFrameFocus(place, stage);
    return (
        <>
            <button type="button">elsewhere</button>
            <div data-region="structure" data-testid="region">
                {stage === 'frame'
                    ? <div key="frame" ref={place}><a className="local-dimensions-hubv2-frameway" href="/core">Way out</a></div>
                    : <p key="workspace">drawn</p>}
            </div>
        </>
    );
};

describe('the focus on the way out', () => {
    it('is given on as the frame goes, and left alone with whoever moved on before it did', () => {
        const {rerender, unmount} = render(<Page stage="frame" />);
        screen.getByRole('link').focus();
        act(() => note());
        rerender(<Page stage="workspace" />);
        expect(screen.getByTestId('region')).toHaveFocus();
        unmount();
        const later = render(<Page stage="frame" />);
        screen.getByRole('link').focus();
        act(() => note());
        screen.getByRole('button').focus();
        later.rerender(<Page stage="workspace" />);
        expect(screen.getByRole('button')).toHaveFocus();
    });

    it('goes by what is drawn: the words that came are never lost', () => {
        expect([stageOf(false, false), stageOf(false, true), stageOf(true, false), stageOf(true, true)])
            .toEqual(['frame', 'lost', 'workspace', 'workspace']);
    });
});
