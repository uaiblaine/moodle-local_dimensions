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
 * What says that a press links two (uselinkmode.ts), what to press now, and the way out of it.
 *
 * It stands where the panes that are drawn leave it a place (linkview.ts): over the map, under the column headings; in a strip over
 * the tree and the map, where both have ends of a link and neither has room to lose; and at the workspace's foot, over the tree
 * alone or on a narrow page, where the bulk dock and the peek stand at other times. Where the sentence does not fit beside the
 * buttons it has a line of its own over them, but on a low map or in a low window, where it is cut and whole in its tooltip.
 *
 * The sentence tells the keys to who uses them, and the line that can be drawn to who has a map and a mouse. Under it, as tall
 * together as the button, stands what the person has to know of the lines meanwhile: that not every relation was read, that the
 * page has something new to show, that the map does not draw them all.
 *
 * Its buttons, each pressed once by a key that is held, in the order of the keys: what reads the relations again; another for the
 * one that was chosen last, by its name; the pairs made in this visit, each with what undoes it (madepairs.ts); the search, which
 * is there all through, for the first of a pair and for the second; and the way out, which is never cut.
 *
 * It says nothing to a screen reader by itself: the workspace's live region says each sentence, once.
 *
 * @module     local_dimensions/hubv2/LinkCapsule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {heldKey} from './gestures';
import {useHeldFocus} from './heldfocus';
import {linkSays} from './linkmode';
import type {CapsulePlace, LinkNote} from './linkview';
import {PairList} from './LineTools';
import type {PairListProps} from './LineTools';
import type {MadePair} from './madepairs';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import {useKeysLast} from './uselastinput';
import type {LastInput} from './uselastinput';
import {useRoom} from './useroom';

/** The capsule's props. */
export type LinkCapsuleProps = {
    labels: Labels,
    place: CapsulePlace,
    // What the first chosen is called, null for none; and why the last press was refused, null for one that was not.
    name: string | null,
    refused: string | null,
    note: LinkNote,
    // Whether what is seen of the map is so low that the sentence has one line.
    low: boolean,
    input: LastInput,
    // Whether there is a map and a mouse, to draw a line from one card to another with.
    draws: boolean,
    // What the first of the last pair is called, null while there is none to choose again.
    again: string | null,
    // The pairs made in this visit, the newest first, and what their list needs.
    made: MadePair[],
    list: Pick<PairListProps, 'rtl' | 'names' | 'canmanage' | 'out' | 'onGo' | 'onUndo' | 'onPressed'>,
    // Whether the search is open, from its button or from the end of a line.
    searching: boolean,
    // The search, given its button; null while it is closed.
    search: ((button: HTMLElement) => ReactNode) | null,
    onSearch: () => void,
    onAgain: () => void,
    // Read again what could not be read.
    onRetry: () => void,
    onDone: () => void,
    // Told how tall it is, in pixels, and 0 once it is gone.
    onRoom: (height: number) => void,
};

/** The classes of each place, written whole for the stylesheet's test. */
const PLACES: Record<CapsulePlace, string> = {
    map: 'local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--map',
    strip: 'local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--strip',
    foot: 'local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--foot',
};

/**
 * The pairs made in this visit, behind a button that counts them.
 *
 * @param {object} props The capsule's props.
 * @returns {ReactNode} The button and its list, or nothing.
 */
const Made = ({labels, made, list}: Pick<LinkCapsuleProps, 'labels' | 'made' | 'list'>): ReactNode => {
    const id = useId();
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const none = made.length === 0;
    const open = anchor !== null;
    // The button goes with the last of them, and the list hangs from none by the time there is one again.
    useEffect(() => {
        if (none) {
            setAnchor(null);
        }
    }, [none]);
    if (none) {
        return null;
    }
    const words = fillCount(labels, 'hubv2_link_made', made.length);
    return (
        <>
            <button type="button" className="btn btn-outline-secondary" data-action="link-made" aria-haspopup="dialog"
                aria-expanded={open} aria-controls={open ? id : undefined} title={labels.hubv2_link_madetitle}
                onClick={(event) => setAnchor(open ? null : event.currentTarget)}>
                {words}
            </button>
            {anchor ? (
                <PairList {...list} labels={labels} pairs={made.map(({pair}) => pair)} region="made-list" id={id} anchor={anchor}
                    tied title={labels.hubv2_link_madetitle} onList={() => undefined} onClose={() => setAnchor(null)}
                    onGo={(competency) => {
                        setAnchor(null);
                        list.onGo(competency);
                    }} />
            ) : null}
        </>
    );
};

/**
 * The search's button, with its word but where there is no room for it.
 *
 * @param {object} props The capsule's props.
 * @returns {ReactNode} The button and, while it is open, the search.
 */
const Find = ({labels, search, onSearch}: Pick<LinkCapsuleProps, 'labels' | 'search' | 'onSearch'>): ReactNode => {
    const [button, setButton] = useState<HTMLElement | null>(null);
    return (
        <>
            <button ref={setButton} type="button" className="btn btn-outline-secondary local-dimensions-hubv2-capsule-find"
                data-action="link-search" aria-haspopup="dialog" aria-expanded={search !== null}
                title={labels.hubv2_link_search} aria-label={labels.hubv2_link_search} onClick={onSearch}>
                <i className="fa fa-magnifying-glass" aria-hidden="true" />
                <span>{labels.hubv2_link_search}</span>
            </button>
            {button && search ? search(button) : null}
        </>
    );
};

/**
 * The capsule.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The capsule.
 */
const LinkCapsule = (props: LinkCapsuleProps): ReactNode => {
    const {labels, place, name, refused, note, low, input, draws, again, made, list, searching, search, onSearch, onAgain, onRetry,
        onDone, onRoom} = props;
    const box = useRef<HTMLDivElement>(null);
    const keys = useKeysLast(input);
    /**
     * The search's button, which is always there.
     *
     * @returns {HTMLElement|null} It.
     */
    const find = (): HTMLElement | null => box.current?.querySelector<HTMLElement>('[data-action="link-search"]') ?? null;
    // "Try again" goes once it is pressed, "Relate another" too, after which comes finding that other, and the pairs with the last
    // of them.
    const held = useHeldFocus(find);
    useRoom(box, onRoom);
    const pointed = draws ? 'draw' : 'press';
    const says = refused ?? linkSays(labels, name, keys ? 'keys' : pointed, searching);
    const notes: Record<Exclude<LinkNote, null>, string> = {
        unread: labels.hubv2_link_unread, waits: labels.hubv2_link_waits, reading: labels.hubv2_link_reading,
        many: labels.hubv2_link_many,
    };
    const classes = [PLACES[place], ...(low ? ['local-dimensions-hubv2-capsule--low'] : []),
        // What can be done with the last one says enough: there is nothing else to know.
        ...(again === null || refused !== null || note !== null ? [] : ['local-dimensions-hubv2-capsule--known'])];
    return (
        <div ref={box} role="group" aria-label={labels.hubv2_relate} data-region="link-capsule" className={classes.join(' ')}
            onKeyDown={heldKey} {...held}>
            <div className="local-dimensions-hubv2-capsule-words">
                <p data-region="link-says" title={says} className={refused === null ? 'local-dimensions-hubv2-capsule-says'
                    : 'local-dimensions-hubv2-capsule-says local-dimensions-hubv2-capsule-says--refused'}>
                    {/* The space stands on whichever side the words are, which are read in their own direction. */}
                    {refused === null ? null : <><i className="fa fa-circle-info" aria-hidden="true" />{' '}</>}
                    <span>{says}</span>
                </p>
                {note === null ? null : (
                    <p className="local-dimensions-hubv2-capsule-note" data-note={note} title={notes[note]}>{notes[note]}</p>
                )}
            </div>
            {again === null ? null : (
                <button type="button" className="btn btn-outline-secondary local-dimensions-hubv2-capsule-again"
                    data-action="link-again" title={fill(labels.hubv2_link_again, again)} onClick={onAgain}>
                    <span>{fill(labels.hubv2_link_again, again)}</span>
                </button>
            )}
            <div className="local-dimensions-hubv2-capsule-acts">
                {note === 'unread' ? (
                    <button type="button" className="btn btn-outline-secondary" onClick={onRetry}>
                        {labels.hubv2_insights_retry}
                    </button>
                ) : null}
                <Made labels={labels} made={made} list={list} />
                <Find labels={labels} search={search} onSearch={onSearch} />
                <button type="button" data-action="link-done" className="btn btn-outline-secondary" onClick={onDone}>
                    {labels.hubv2_several_done}
                </button>
            </div>
        </div>
    );
};

export default LinkCapsule;
