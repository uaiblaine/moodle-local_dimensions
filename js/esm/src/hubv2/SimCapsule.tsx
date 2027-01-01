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
 * What says that a press marks a competency in a simulation, for whom the simulation holds, what the last mark led to, and the way
 * out.
 *
 * Its first line is never cut: a rule does not do the same to somebody who is rated already, so without it every answer would be
 * wrong for them, and it says that the marks are not saved. Under it stands what follows, the result first and each name cut by
 * itself; all of it is in the tooltip, and was heard. On a low map and in a low window, where a line is short, the first says both
 * in fewer words, and the second what came of it alone, whose that is last, where there is room to read it. Why a press marked
 * nobody takes that place until the next one, or until that is not so any more, and so does that the page has something new to
 * show, until something is marked again.
 *
 * Its buttons are the list of what follows (SimList.tsx), what takes every mark off, and the way out.
 *
 * The way out never says that anything is completed, which here would read as completing the competency.
 *
 * It says nothing to a screen reader by itself: the workspace's live region says each sentence, once.
 *
 * @module     local_dimensions/hubv2/SimCapsule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Fragment, useEffect, useState} from 'react';
import type {ReactNode} from 'react';
import Capsule, {LOW_CAPSULE} from './Capsule';
import type {CapsuleProps} from './Capsule';
import type {Mark, Simulating} from './simmode';
import {hintWords, plainAll} from './simwords';
import SimList from './SimList';
import type {SimListHost} from './SimList';
import type {Part, Words} from './simwords';
import type {Labels} from './strings';
import {useKeysLast} from './uselastinput';
import type {LastInput} from './uselastinput';

/** The capsule's props. */
export type SimCapsuleProps = Pick<CapsuleProps, 'place' | 'onRoom'> & {
    labels: Labels,
    mode: Simulating,
    // What the last mark led to, or that marks are back, a sentence each; null while there is only what to do. What is drawn of it
    // on a low map. And all of it, for the tooltip.
    says: Words[] | null,
    brief: Words | null,
    whole: string,
    // Why the last press marked nobody, null for one that did.
    refused: string | null,
    // What the current competency is called while it has a rule, whose children are what to mark; null for none.
    of: string | null,
    // Whether the page waits to be drawn again with something new.
    waits: boolean,
    // Whether what is seen of the map, or the window by the size of the page's text, is so low that each line is one.
    low: boolean,
    // Whether the page's text leaves its buttons too little width for a word.
    slim?: boolean,
    input: LastInput,
    onClear: () => void,
    onDone: () => void,
    // What the list of what follows needs.
    list: SimListHost,
};

/** The class of one whose buttons have no room for a word. */
const SLIM = 'local-dimensions-hubv2-capsule--slim';

/** The sentence's classes: as ever, on a refusal, and where the page waits. */
const SAYS = 'local-dimensions-hubv2-capsule-says local-dimensions-hubv2-capsule-follows';
const REFUSED = 'local-dimensions-hubv2-capsule-says local-dimensions-hubv2-capsule-says--refused';

/**
 * Whether to tell that the page waits: from when it does to the next press that marks.
 *
 * @param {boolean} waits Whether it does.
 * @param {object|null} last The last mark.
 * @returns {boolean} Whether to.
 */
const useWaitTold = (waits: boolean, last: Mark | null): boolean => {
    const [since, setSince] = useState<{last: Mark | null} | null>(null);
    useEffect(() => {
        setSince((known) => (waits ? known ?? {last} : null));
    }, [waits, last]);
    return waits && since !== null && since.last === last;
};

/** The class of a name. */
const NAME = 'local-dimensions-hubv2-capsule-name';

/**
 * A part of a sentence. A name that something stands before goes with that, where there is no room to read it in.
 *
 * @param {object} props The part.
 * @returns {ReactNode} It.
 */
const Piece = ({text, name, before}: Part): ReactNode => {
    if (!name) {
        return <span>{text}</span>;
    }
    const called = <bdi className={NAME}>{text}</bdi>;
    return before === undefined ? called
        : <span className="local-dimensions-hubv2-capsule-whose"><span>{before}</span>{called}</span>;
};

/**
 * The sentences, each a part that is dropped whole, its names apart.
 *
 * @param {object} props The props.
 * @returns {ReactNode} Them.
 */
const Sentences = ({all}: {all: Words[]}): ReactNode => all.map((words, which) => (
    <Fragment key={which}>
        {which === 0 ? null : ' '}
        <span className="local-dimensions-hubv2-capsule-sentence">
            {words.map((part, at) => <Piece key={at} {...part} />)}
        </span>
    </Fragment>
));

/**
 * What to do, or what follows.
 *
 * @param {object} props The capsule's.
 * @param {boolean} keys Whether the person uses the keys.
 * @returns {Array} The sentences.
 */
const sentencesOf = ({labels, says, brief, of, low}: SimCapsuleProps, keys: boolean): Words[] => {
    const few = low ? brief && [brief] : says;
    // A press is all there is to say in so short a line.
    return few ?? [low && !keys ? [{text: labels.hubv2_sim_press, name: false}] : hintWords(labels, low ? null : of, keys)];
};

/**
 * The capsule.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The capsule.
 */
const SimCapsule = (props: SimCapsuleProps): ReactNode => {
    const {labels, place, mode, whole, refused, waits, low, slim = false, input, onClear, onDone, onRoom, list} = props;
    const keys = useKeysLast(input);
    const told = useWaitTold(waits, mode.last);
    const news = refused ?? (told ? labels.hubv2_sim_waiting : null);
    const sentences = sentencesOf(props, keys);
    const none = mode.marks.length === 0;
    return (
        <Capsule label={labels.hubv2_sim} region="sim-capsule" place={place} next={['[data-action="link-done"]']} onRoom={onRoom}
            classes={['local-dimensions-hubv2-capsule--sim', ...low ? [LOW_CAPSULE] : [], ...slim ? [SLIM] : []].join(' ')}>
            <div className="local-dimensions-hubv2-capsule-words">
                {/* In one line their parts are boxes, which would stand in the page's order and not in that of the words. */}
                <p data-region="sim-about" dir="auto" className="local-dimensions-hubv2-capsule-about">
                    {low ? <span>{labels.hubv2_sim_brief_about}</span>
                        : <><span>{labels.hubv2_sim_whom}</span>{' · '}<span>{labels.hubv2_sim_notsaved}</span></>}
                </p>
                {news === null ? (
                    <p data-region="sim-says" dir="auto" className={SAYS} title={whole || plainAll(sentences)}>
                        <Sentences all={sentences} />
                    </p>
                ) : (
                    <p data-region="sim-says" className={refused === null ? 'local-dimensions-hubv2-capsule-says' : REFUSED}
                        title={news}>
                        <i className="fa fa-circle-info" aria-hidden="true" />{' '}<span>{news}</span>
                    </p>
                )}
            </div>
            <div className="local-dimensions-hubv2-capsule-acts">
                <SimList labels={labels} {...list} />
                {/* It stays with nothing to take off: it would take the focus along. */}
                <button type="button" data-action="sim-clear" aria-disabled={none || undefined} title={labels.hubv2_sim_clear}
                    className="btn btn-outline-secondary local-dimensions-hubv2-capsule-find" aria-label={labels.hubv2_sim_clear}
                    onClick={onClear}>
                    <i className="fa fa-rotate-left" aria-hidden="true" />
                    <span>{labels.hubv2_sim_clear}</span>
                </button>
                {/* The way out of either capsule is known by one name to whoever gives it the focus (turn.ts). */}
                <button type="button" data-action="link-done" className="btn btn-outline-secondary" title={labels.hubv2_sim_leave}
                    aria-label={labels.hubv2_sim_leave} onClick={onDone}>
                    <span className="local-dimensions-hubv2-capsule-leave">{labels.hubv2_sim_leave}</span>
                    <span className="local-dimensions-hubv2-capsule-leaveshort">{labels.hubv2_sim_leaveshort}</span>
                </button>
            </div>
        </Capsule>
    );
};

export default SimCapsule;
