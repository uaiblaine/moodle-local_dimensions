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
 * Tests for the region of the tab a workspace is drawn in: each of the four that ask for it finds either tab's, and no other.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, screen} from '@testing-library/react';
import {createRef, useRef} from 'react';
import type {ReactNode} from 'react';
import Bar from '../../src/hubv2/Bar';
import type {BarButtons} from '../../src/hubv2/barfocus';
import {WordsLost} from '../../src/hubv2/Boundary';
import {keepView, keptView} from '../../src/hubv2/panelstate';
import type {Labels} from '../../src/hubv2/strings';
import type {HubContext} from '../../src/hubv2/types';
import {useExpandedVisit} from '../../src/hubv2/useexpanded';
import {useFrameFocus} from '../../src/hubv2/useframefocus';
import type {Stage} from '../../src/hubv2/useframefocus';
import {FRAME, WAY} from './frames';

const follow = jest.fn();
jest.mock('../../src/hubv2/amd', () => ({load: () => Promise.resolve({follow}), notifyError: jest.fn()}));

const labels = new Proxy({} as Labels, {get: (words, key) => String(key)});
const settle = (): Promise<void> => act(async() => {
    for (let round = 0; round < 4; round++) {
        await Promise.resolve();
    }
});

/**
 * A tab.
 *
 * @param {object} props Its region's name, and whether it is marked as one whose workspace did not come.
 * @returns {ReactNode} The tab.
 */
const Tab = ({region, stalled, children}: {region: string, stalled?: string, children?: ReactNode}): ReactNode => (
    <div data-tab-content={region}>
        <div data-region={region} data-stalled={stalled} data-testid="region">{children}</div>
    </div>
);

/** The way out of a frame, which has the focus until the workspace comes. */
const Framed = ({stage}: {stage: Stage}): ReactNode => {
    const place = useRef<HTMLDivElement>(null);
    const note = useFrameFocus(place, stage);
    return (
        <div ref={place}>
            {stage === 'frame' ? <a className="local-dimensions-hubv2-frameway" href="#x" onFocus={() => note()}>Out</a> : null}
        </div>
    );
};

/** What is drawn in a tab, which forgets that it covers the page as it goes. */
const Visit = (): ReactNode => {
    const root = useRef<HTMLDivElement>(null);
    useExpandedVisit(root);
    return <div ref={root} />;
};

beforeEach(() => follow.mockClear());

describe.each([['structure', true], ['plans', true], ['other', false]] as const)('the region "%s"', (region, known) => {
    it('is marked when its workspace does not come, and the page is told', async() => {
        render(<Tab region={region}><WordsLost wayout={WAY} frame={FRAME} /></Tab>);
        await settle();
        expect([screen.getByTestId('region').dataset.stalled, follow.mock.calls.length]).toEqual(known ? ['1', 1] : [undefined, 0]);
    });

    it('loses the mark to a bar that comes late', async() => {
        const context = {type: 'system', id: 0, name: '', path: ''} as unknown as HubContext;
        const buttons: BarButtons =
            {structure: createRef(), menu: createRef(), context: createRef(), commands: createRef(), view: createRef()};
        render(<Tab region={region} stalled="1"><Bar labels={labels} context={context} rtl={false} stacked={false} buttons={buttons}
            layer={null} onLayer={jest.fn()} onContext={jest.fn()} /></Tab>);
        await settle();
        expect([screen.getByTestId('region').dataset.stalled, follow.mock.calls.length]).toEqual(known ? [undefined, 1] : ['1', 0]);
    });

    it('takes the focus of whoever waited on the way out', () => {
        const {rerender} = render(<Tab region={region}><Framed stage="frame" /></Tab>);
        screen.getByText('Out').focus();
        rerender(<Tab region={region}><Framed stage="workspace" /></Tab>);
        expect(document.activeElement === screen.getByTestId('region')).toBe(known);
    });

    it('keeps the workspace over the page while another is drawn in it, and not past the other tab', () => {
        keepView({...keptView(), expanded: true});
        const {rerender} = render(<Tab region={region}><Visit /></Tab>);
        rerender(<Tab region={region} />);
        expect(keptView().expanded).toBe(known);

        keepView({...keptView(), expanded: true});
        rerender(<Tab region={region}><Visit /></Tab>);
        rerender(<Tab region={region === 'plans' ? 'structure' : 'plans'} />);
        expect(keptView().expanded).toBe(false);
    });
});
