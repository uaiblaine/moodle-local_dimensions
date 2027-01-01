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
 * What a simulation makes of the competency the panel describes, right under how it is completed: whether it is proficient in it
 * and by whom, how far its rule is, and, where the chain stops there, what shows what would come after.
 *
 * It is no live region: what a press led to was said as it was pressed.
 *
 * @module     local_dimensions/hubv2/SimPanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode} from 'react';
import {signOf} from './simmarks';
import type {SimSign as Sign} from './lenses';
import SimSign from './SimSign';
import {itsWords, plain} from './simwords';
import type {Simulation} from './simulation';
import type {Labels} from './strings';

/** What it needs: what follows from the marks, and what a competency is called, '' while nobody told. */
export type Simulated = {sim: Simulation, nameOf: (id: number) => string};

/** The main fact of each sign. */
const FACTS: Record<Sign, string> = {marked: 'hubv2_sim_factmarked', byrule: 'hubv2_sim_isdone', stops: 'hubv2_sim_factnot',
    lacks: 'hubv2_sim_factnot', open: 'hubv2_sim_factnot'};

/**
 * The section.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The section.
 */
const SimPanel = ({labels, id, simulated: {sim, nameOf}}: {labels: Labels, id: number, simulated: Simulated}): ReactNode => {
    const [sign, standing] = [signOf(sim, id), sim.standingOf(id)];
    return (
        <section className="local-dimensions-hubv2-sec" data-region="simulation">
            <h4 className="local-dimensions-hubv2-sectitle">{labels.hubv2_sim_here}</h4>
            <p className="local-dimensions-hubv2-mainfact local-dimensions-hubv2-simfact">
                <SimSign sign={sign} /><span>{labels[FACTS[sign]]}</span>
            </p>
            {standing ? (
                <p className="local-dimensions-hubv2-subfact" dir="auto">{plain(itsWords(labels, standing, nameOf))}</p>
            ) : null}
            {sign === 'stops' ? <p className="local-dimensions-hubv2-subfact">{labels.hubv2_sim_hint}</p> : null}
        </section>
    );
};

export default SimPanel;
