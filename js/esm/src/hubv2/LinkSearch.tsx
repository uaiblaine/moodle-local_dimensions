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
 * The search for one of two to relate, in a popover: the way to one in a closed branch, and the way of a key, a finger and the tree
 * alone.
 *
 * With nobody chosen a hit is the first, and the search stays for the second; with one chosen a hit relates, and the list stays, so
 * that several are related in a row. A hit related already says so. It hangs from its button, or from the end of a line that was
 * let go of on nothing, and keeps its place while what is chosen in it makes the capsule another width. Closing it, by Escape or by
 * a press elsewhere, is all it does by itself (uselinkmode.ts has the rest).
 *
 * @module     local_dimensions/hubv2/LinkSearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useRef} from 'react';
import type {ReactNode} from 'react';
import {isUndoKey} from './LineTools';
import Popover from './Popover';
import Search from './Search';
import {fill} from './strings';
import type {Labels} from './strings';
import type {PathItem} from './types';

/** How wide it is, and how much of its hits has to be in sight, in pixels. */
const WIDTH = 320;
const ROOM = 240;

/** The search's props. */
export type LinkSearchProps = {
    labels: Labels,
    rtl: boolean,
    frameworkid: number,
    // What it hangs from.
    anchor: HTMLElement,
    // The one chosen and what it is called, null for nobody; and whether another is related to it.
    chosen: number | null,
    name: string | null,
    related: (id: number) => boolean,
    // What was typed in it before it was drawn here, and what keeps it.
    text?: string,
    onText?: (text: string) => void,
    onHit: (item: PathItem) => void,
    onClose: () => void,
};

/**
 * The search.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The popover.
 */
const LinkSearch = (props: LinkSearchProps): ReactNode => {
    const {labels, rtl, frameworkid, anchor, chosen, name, related, text, onText, onHit, onClose} = props;
    const id = useId();
    const field = useRef<HTMLInputElement>(null);
    const title = name === null ? labels.hubv2_link_searchfirst : fill(labels.hubv2_link_searchname, name);
    // The hit that was chosen as the first is one no more: whoever pressed it goes on in the field, and types over what is there.
    const was = useRef(chosen);
    useEffect(() => {
        if (was.current === null && chosen !== null) {
            field.current?.focus();
            field.current?.select();
        }
        was.current = chosen;
    }, [chosen]);
    return (
        <Popover label={title} region="link-search" id={id} anchor={anchor} width={WIDTH} listroom={ROOM} initialFocus={field}
            rtl={rtl} tied passes={isUndoKey} onClose={onClose} head={(
                <p className="local-dimensions-hubv2-linelist-title local-dimensions-hubv2-linksearch-title" title={title}>
                    {title}
                </p>
            )}>
            <Search labels={labels} frameworkid={frameworkid} fieldRef={field} onChoose={onHit} stays leaves={chosen}
                text={text} onText={onText}
                note={(hit) => (chosen !== null && related(hit) ? labels.hubv2_link_note : '')} />
        </Popover>
    );
};

export default LinkSearch;
