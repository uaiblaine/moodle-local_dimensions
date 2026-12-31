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
 * The relations' lines drawn as one.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render} from '@testing-library/react';
import type {ReactNode} from 'react';
import LineCrowd from '../../src/hubv2/LineCrowd';
import {LAYERS} from '../../src/hubv2/maplayers';

jest.mock('../../vendor/xyflow/xyflow.js', () => ({EdgeLabelRenderer: ({children}: {children?: ReactNode}) => <>{children}</>}));

describe('the crowd', () => {
    it('is one path for the lines between cards and one for those that lead elsewhere, in its own layer and unsaid', () => {
        const {container} = render(<LineCrowd drawn="M0,0 C1,1 2,2 3,3" away="M9,9 C8,8 7,7 6,6" />);
        const crowd = container.querySelector<SVGElement>('[data-region="line-crowd"]');
        expect(crowd).toHaveAttribute('aria-hidden', 'true');
        expect(crowd?.style.zIndex).toBe(String(LAYERS.crowd));
        const paths = [...container.querySelectorAll('path')];
        expect(paths.map((path) => [path.getAttribute('d'), path.getAttribute('class')])).toEqual([
            ['M0,0 C1,1 2,2 3,3', null], ['M9,9 C8,8 7,7 6,6', 'local-dimensions-hubv2-linecrowd-away'],
        ]);
    });

    it('has no path for lines there are none of', () => {
        const {container} = render(<LineCrowd drawn="" away="M9,9 C8,8 7,7 6,6" />);
        expect(container.querySelectorAll('path')).toHaveLength(1);
    });
});
