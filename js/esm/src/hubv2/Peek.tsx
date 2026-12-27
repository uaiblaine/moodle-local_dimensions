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
 * The peek at the foot of a narrow workspace: what is selected, in three lines, and the way to its details, which are a sheet there
 * (PanelSheet.tsx).
 *
 * It is in the page's flow and sticks to the window's foot, as the bulk dock does, whose place it is while nothing is picked. The
 * whole of it is one button's. It is not live: the focus is on the row or the card, which says itself.
 *
 * While there is something to go back to, the way back has the third line's place. And while the new parent of a competency is
 * picked it has another form: the sentence that says so with the move's buttons, as tall as they need, since the way out of a move
 * is never behind a press. Their words are short, and part of their whole names. In a low window the second one is in the view
 * options (viewmenu.ts).
 *
 * @module     local_dimensions/hubv2/Peek
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Fragment, useRef} from 'react';
import type {ReactNode, RefObject} from 'react';
import {iconClass} from './commands';
import type {ActionId, ActionView} from './commands';
import type {BackProps} from './Panel';
import type {PeekLine} from './peekline';
import {fill} from './strings';
import type {Labels} from './strings';
import {Floor} from './UsageWindow';
import {useRoom} from './useroom';
import {useSheetDrag} from './usesheetdrag';

/** The peek's props. */
export type PeekProps = {
    labels: Labels,
    // The kind, the ID number and the name of what is selected, or of the structure.
    kind: string,
    idnumber: string,
    name: string,
    // Where it is used, or what is said of the structure.
    line: PeekLine,
    // The way back to what filled the panel.
    back: BackProps | null,
    // The competency whose new parent is being picked, with the move's actions; null for none.
    move: {name: string, actions: ActionView[], run: (id: ActionId) => void} | null,
    onOpen: () => void,
    // The button that opens the details.
    buttonRef: RefObject<HTMLButtonElement | null>,
    // Told how tall it is, in pixels, and 0 once it is gone.
    onRoom: (height: number) => void,
};

/**
 * The numbers, or the sentence.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line.
 */
const Line = ({labels, line}: {labels: Labels, line: PeekLine}): ReactNode => ('words' in line ? line.words : (
    <>
        {line.counts.map(({kind, before, total, partial, after}, index) => (
            <Fragment key={kind}>
                {index > 0 ? ' · ' : ''}
                <span className="local-dimensions-hubv2-peek-count" aria-busy={total === null ? true : undefined}>
                    {before}
                    {total === null ? (
                        <span className="local-dimensions-sk" aria-hidden="true">
                            <span className="local-dimensions-sk-block local-dimensions-hubv2-sk-count" />
                        </span>
                    ) : <Floor labels={labels} total={total} partial={partial} />}
                    {after}
                </span>
            </Fragment>
        ))}
        {line.unread ? `${line.counts.length > 0 ? ' · ' : ''}${labels.hubv2_peek_unread}` : null}
    </>
));

/**
 * The move that is being picked: what to do next, and its actions, the way out of it first.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const Move = ({labels, move}: {labels: Labels, move: Exclude<PeekProps['move'], null>}): ReactNode => {
    const words: Partial<Record<ActionId, string>> = {movecancel: labels['core:cancel'], moveroot: labels.hubv2_peek_root};
    return (
        <>
            <p className="local-dimensions-hubv2-peek-ask">{fill(labels.hubv2_peek_move, move.name)}</p>
            <div className="local-dimensions-hubv2-peek-ways">
                {[...move.actions].reverse().map(({spec}) => (
                    <button key={spec.id} type="button" data-way={spec.id} aria-label={labels[spec.label]}
                        className="btn btn-outline-secondary" onClick={() => move.run(spec.id)}>
                        <i className={`${iconClass(spec)} me-1`} aria-hidden="true" />{words[spec.id] ?? labels[spec.label]}
                    </button>
                ))}
            </div>
        </>
    );
};

/**
 * The peek.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The peek.
 */
const Peek = (props: PeekProps): ReactNode => {
    const {labels, kind, idnumber, name, line, back, move, onOpen, buttonRef, onRoom} = props;
    const box = useRef<HTMLElement>(null);
    useRoom(box, onRoom);
    const drag = useSheetDrag({
        from: 'peek',
        /**
         * Nothing goes up with the finger.
         *
         * @returns {null} Nothing.
         */
        follows: () => null,
        onEnd: onOpen,
    });
    if (move) {
        return (
            <aside ref={box} data-region="peek" aria-label={name}
                className="local-dimensions-hubv2-peek local-dimensions-hubv2-peek--mode">
                <Move labels={labels} move={move} />
            </aside>
        );
    }
    return (
        <aside ref={box} data-region="peek" aria-label={name} className="local-dimensions-hubv2-peek" {...drag}>
            <span className="local-dimensions-hubv2-grip" aria-hidden="true" />
            <div className="local-dimensions-hubv2-peek-words">
                <p className="local-dimensions-hubv2-kicker local-dimensions-hubv2-peek-kind">
                    <span>{idnumber ? `${kind} · ` : kind}</span>
                    {idnumber ? (
                        <><span className="visually-hidden">{labels['core:idnumber']} </span><bdi>{idnumber}</bdi></>
                    ) : null}
                </p>
                <p className="local-dimensions-hubv2-peek-name">{name}</p>
                {back ? (
                    <button type="button" className="btn btn-link btn-sm local-dimensions-hubv2-peek-back"
                        data-action="back-to-list" onClick={back.onBack}>
                        <i className="fa fa-arrow-left local-dimensions-hubv2-chevron" aria-hidden="true" />
                        <span>{back.words}</span>
                        {back.count === undefined ? null
                            : <>{' '}<span className="local-dimensions-hubv2-count">{back.count}</span></>}
                    </button>
                ) : <p className="local-dimensions-hubv2-peek-line"><Line labels={labels} line={line} /></p>}
            </div>
            <button ref={buttonRef} type="button" data-action="see-details" aria-haspopup="dialog"
                className="local-dimensions-hubv2-iconbtn local-dimensions-hubv2-peek-open"
                aria-label={fill(labels.hubv2_sheet_open, name)} onClick={onOpen}>
                <i className="fa fa-chevron-up" aria-hidden="true" />
            </button>
        </aside>
    );
};

export default Peek;
