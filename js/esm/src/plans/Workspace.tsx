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
 * The workspace of the Learning plans tab, which has only its bar yet, with nothing in it.
 *
 * The bar is what the page waits for: once it is there the page's own context line stays covered (amd/src/central/context.js).
 *
 * @module     local_dimensions/plans/Workspace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef, useState} from 'react';
import type {ReactNode} from 'react';
import Bar from '../hubv2/Bar';
import type {BarLayer} from '../hubv2/Bar';
import type {BarButtons} from '../hubv2/barfocus';
import type {Labels} from '../hubv2/strings';
import type {PlansProps} from './props';

/** The workspace's props: the page's, with the words and the width it has as it is first drawn. */
export type WorkspaceProps = PlansProps & {labels: Labels, room: number};

/**
 * The workspace.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The workspace.
 */
const Workspace = ({labels, context, rtl}: WorkspaceProps): ReactNode => {
    const none = useRef<HTMLButtonElement>(null);
    const buttons: BarButtons = {context: none, structure: none, menu: none, commands: none, view: none};
    const [layer, setLayer] = useState<BarLayer | null>(null);
    return (
        <div className="local-dimensions-hubv2-layout local-dimensions-hubv2-layout-both local-dimensions-plans">
            {/* `options` stand in the place of the context's button: none of either yet. */}
            <Bar labels={labels} context={context} rtl={rtl} stacked={false} buttons={buttons} layer={layer} onLayer={setLayer}
                onContext={() => undefined} options={<></>} />
        </div>
    );
};

export default Workspace;
