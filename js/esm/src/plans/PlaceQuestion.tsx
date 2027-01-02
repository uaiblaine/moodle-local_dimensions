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
 * Where a new template, or an import, is to live, which core never changes later: asked where the list has every context, and
 * answered by the list itself where it has one.
 *
 * The list of the places hangs from the button that was pressed, offers only those whose templates the viewer manages, and has none
 * chosen. With a single one there is nothing to ask, and with none that is said.
 *
 * @module     local_dimensions/plans/PlaceQuestion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useId, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {notifyError} from '../hubv2/amd';
import {ContextList} from '../hubv2/ContextPicker';
import type {ContextChoice} from '../hubv2/ContextPicker';
import {stayedPut} from '../hubv2/focusreturn';
import {track} from '../hubv2/pending';
import type {Labels} from '../hubv2/strings';
import type {CategoryHit, HubContext} from '../hubv2/types';
import {CATEGORY_PAGE, searchCategories} from './repository';
import {placeOf} from './store';
import type {Scope} from './types';

/** What is to be made there. */
export type PlaceFor = 'new' | 'import';

/** What the question works with. */
export type PlaceHost = {
    labels: Labels,
    scope: Scope,
    // The site's context, when the viewer manages its templates; null for who does not.
    sitecontextid: number | null,
    // Whether the viewer is offered the hidden categories.
    offershidden: boolean,
    rtl: boolean,
    // Where it is to live. The focus is on the button that was pressed.
    onPlace: (what: PlaceFor, contextid: number) => void,
    // There is none to choose: a right that is held in a course alone offers a button that leads nowhere.
    onNowhere: () => void,
    // The question opens: what else is open closes.
    onAsk: () => void,
};

/** The question. */
export type PlaceQuestion = {
    // Ask, if there is anything to ask; a second press on the button takes the question away.
    ask: (what: PlaceFor, button: HTMLElement) => void,
    // Whether it is open: one of the workspace's layers.
    open: boolean,
    close: () => void,
    // What the workspace draws.
    layer: ReactNode,
};

/**
 * Whether a category is offered. One whose context is not told cannot be made anything in.
 *
 * @param {object} hit The category.
 * @returns {boolean} Whether it is.
 */
const isOffered = ({managestemplates, contextid}: CategoryHit): boolean => managestemplates === true && contextid !== undefined;

/**
 * What there is to choose from.
 *
 * @param {object} host What the question works with.
 * @returns {Promise} Resolves with the context of the one place there is, 'none' without any, and 'ask' for several, or when
 *     that is not known.
 */
const choices = async({sitecontextid, offershidden}: PlaceHost): Promise<number | 'none' | 'ask'> => {
    if (sitecontextid !== null) {
        // Whoever manages the site's manages those of every category.
        return 'ask';
    }
    const hits = await track('categories', searchCategories('', offershidden)).catch((): null => null);
    const offered = (hits ?? []).filter(isOffered);
    // A full page may not be all of them.
    if (hits === null || hits.length >= CATEGORY_PAGE || offered.length > 1) {
        return 'ask';
    }
    return offered[0]?.contextid ?? 'none';
};

/**
 * Ask where a template is to live.
 *
 * @param {object} host What it works with.
 * @returns {object} The question.
 */
export const usePlaceQuestion = (host: PlaceHost): PlaceQuestion => {
    const {labels, sitecontextid, offershidden, rtl} = host;
    const [asked, setAsked] = useState<{what: PlaceFor, button: HTMLElement} | null>(null);
    const id = useId();
    const latest = useRef({host, asked});
    latest.current = {host, asked};
    // One press at a time, until it is known whether there is anything to ask.
    const looking = useRef(false);
    const close = useCallback((): void => setAsked(null), []);

    const ask = useCallback((what: PlaceFor, button: HTMLElement): void => {
        const {host: now, asked: before} = latest.current;
        if (looking.current) {
            return;
        }
        if (before !== null) {
            setAsked(null);
            return;
        }
        // Safari gives a pressed button no focus, and what opens gives it back to what had it.
        button.focus();
        if (now.scope.kind !== 'whole') {
            now.onPlace(what, placeOf(now.scope));
            return;
        }
        looking.current = true;
        choices(now).then((only) => {
            looking.current = false;
            if (!button.isConnected || !stayedPut(button, document.activeElement)) {
                // The person went on to something else.
                return null;
            }
            const {onAsk, onPlace, onNowhere} = latest.current.host;
            if (only === 'ask') {
                onAsk();
                setAsked({what, button});
            } else if (only === 'none') {
                onNowhere();
            } else {
                onPlace(what, only);
            }
            return null;
        }).catch(notifyError);
    }, []);

    /**
     * Take the place that was chosen.
     *
     * @param {object} choice The place.
     * @returns {void}
     */
    const choose = (choice: ContextChoice): void => {
        const contextid = choice.type === 'system' ? sitecontextid : choice.category.contextid;
        setAsked(null);
        asked?.button.focus();
        if (asked && contextid !== null && contextid !== undefined) {
            host.onPlace(asked.what, contextid);
        }
    };

    // No place: with the one the list is of none would be asked for.
    const nowhere: HubContext = {type: 'coursecat', id: 0, name: '', path: '', hidden: false, locked: false, needscategory: true,
        cansystem: sitecontextid !== null, offershidden};
    const layer = asked ? (
        <ContextList labels={labels} context={nowhere} id={id} anchor={asked.button} rtl={rtl} noun="templates" offers={isOffered}
            title={`${labels.hubplans_new_where} ${labels.hubplans_new_where_note}`}
            intro={(
                <div className="local-dimensions-plans-where" aria-hidden="true">
                    <p className="local-dimensions-plans-wheretitle">{labels.hubplans_new_where}</p>
                    <p className="local-dimensions-plans-wherenote">{labels.hubplans_new_where_note}</p>
                </div>
            )}
            onClose={close} onChoose={choose} />
    ) : null;
    return {ask, open: asked !== null, close, layer};
};
