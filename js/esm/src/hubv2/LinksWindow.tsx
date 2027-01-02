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
 * "Link courses and activities": what a competency is linked to and what completing it does, and what else can be linked. A tab
 * for each, which keeps its text, its rows and its scrolling while the window is open.
 *
 * It draws and gives the focus; what is read and written is uselinks.ts's. Every change is saved at once, so nothing waits for a
 * button. What is asked first is what nothing brings back, a removal, and a closing over something nobody knows the end of.
 *
 * The focus never falls on the page's body, where Escape is unheard (heldfocus.ts). What had it is noted by its row and not by the
 * element (linksfocus.ts). One line says what happened, with the name of the course or the activity in it.
 *
 * Whoever sets a course's completion does so in another tab of the browser: what is shown is read again when they are back.
 *
 * @module     local_dimensions/hubv2/LinksWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore} from 'react';
import type {FocusEvent, ReactNode} from 'react';
import {notifyError} from './amd';
import {preview} from './bulk';
import type {LinkActions} from './CourseActivities';
import {PAGE, countsOf, isLinked, shownCourses} from './courselinks';
import type {Linked} from './courselinks';
import Dialog from './Dialog';
import {useHeldDialogue} from './heldfocus';
import * as choices from './linkables';
import type {Linkables} from './linkables';
import LinkableCourses from './LinkableCourses';
import LinkedCourses from './LinkedCourses';
import {drawnIn, inCourse, landing, placeOf} from './linksfocus';
import type {Drawn, Place} from './linksfocus';
import {Nothing} from './ListParts';
import {scrollerOf} from './listscroll';
import type {Outcomes} from './OutcomeSelect';
import {fill, fillObject} from './strings';
import type {Labels} from './strings';
import Tabs from './Tabs';
import type {UsageAccess} from './types';
import {keyOf} from './uselinks';
import type {LinksSession, LinksTab, Target} from './uselinks';
import {useAnnouncer} from './useannouncer';
import {useQuestion} from './usequestion';
import {useRested} from './userested';

/** The window's props. */
export type LinksWindowProps = {
    labels: Labels,
    rtl: boolean,
    // The competency's name.
    name: string,
    session: LinksSession,
    // What the viewer may be told of any competency's use.
    access: UsageAccess,
    courseoutcomes: Outcomes,
    moduleoutcomes: Outcomes,
    // The list it opens on, the linked courses where nothing is said.
    first?: LinksTab,
    // One line over the foot, for whoever opens it from where a link's reach is not plain.
    note?: string,
    onClose: () => void,
    onLostFocus: () => void,
};

/** The button at a list's end. */
const MORE = '[data-control="more"]';

/** What is to have the focus once it is drawn. */
type Want = {kind: 'outcome', course: number} | {kind: 'row', tab: LinksTab, at: number} | {kind: 'field', tab: LinksTab};

/**
 * How many of the courses that can be linked are shown: none under a structure that was hidden meanwhile, whatever was read before.
 *
 * @param {object} linked The linked courses, which say whether more can be.
 * @param {object} linkable The others.
 * @returns {number} The number.
 */
const choicesShown = ({canlink}: Linked, {rows}: Linkables): number => (canlink === false ? 0 : rows.length);

/**
 * The line over the foot, which says how far a link reaches.
 *
 * @param {object} props The props.
 * @param {string} props.words What it says; nothing is drawn for none.
 * @returns {ReactNode} The line.
 */
const Reach = ({words}: {words?: string}): ReactNode => (words ? (
    <div className="local-dimensions-hubv2-dialog-note local-dimensions-hubv2-linknote">
        <i className="fa fa-circle-info" aria-hidden="true" />
        <p className="mb-0">{words}</p>
    </div>
) : null);

/**
 * The window.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window.
 */
const LinksWindow = (props: LinksWindowProps): ReactNode => {
    const {labels, rtl, name, session, access, courseoutcomes, moduleoutcomes, note, onClose, onLostFocus} = props;
    const {first = 'linked'} = props;
    const id = useId();
    const {linked, linkable, writes, said} = useSyncExternalStore(session.subscribe, session.state);
    const [tab, setTab] = useState<LinksTab>(first);
    const heading = useRef<HTMLHeadingElement>(null);
    const linkedlist = useRef<HTMLDivElement>(null);
    const addlist = useRef<HTMLDivElement>(null);
    const lists = {linked: linkedlist, add: addlist};
    const sentinel = useRef<HTMLDivElement>(null);
    const scrolled = useRef<Record<LinksTab, number>>({linked: 0, add: 0});
    // Where the focus was last, what was drawn then, and what is to have it next.
    const where = useRef<Place | null>(null);
    const drawn = useRef<Drawn>({courses: [], activities: {}, offers: {}});
    const want = useRef<Want | null>(null);
    // The person went to another tab of the browser to change what is shown here.
    const away = useRef(false);
    const question = useQuestion(labels, () => heading.current?.focus());
    const {words, announce} = useAnnouncer();
    const barred = access.courses === 'none';
    const seesall = access.activities === 'all';

    useEffect(() => {
        if (!barred) {
            session.start(first);
        }
        // Once, as the window opens.
    }, []);
    // A list that is known to be old by the time it is in sight, as when a removal ends after the person went to the other.
    const isold = (tab === 'linked' ? linked : linkable).stale;
    useEffect(() => {
        if (isold) {
            session.show(tab);
        }
    }, [isold, tab, session]);
    useEffect(() => {
        if (said.words !== '') {
            announce(said.words);
        }
    }, [said, announce]);
    useRested(linked.typed, () => session.find('linked'));
    useRested(linkable.typed, () => session.find('add'));

    useEffect(() => {
        /**
         * The person is back.
         *
         * @returns {void}
         */
        const back = (): void => {
            if (away.current && document.visibilityState === 'visible') {
                away.current = false;
                session.again('linked');
            }
        };
        window.addEventListener('focus', back);
        document.addEventListener('visibilitychange', back);
        return () => {
            window.removeEventListener('focus', back);
            document.removeEventListener('visibilitychange', back);
        };
    }, [session]);

    const rows = shownCourses(linked);
    const counts = countsOf(linked);
    const found = choices.countsOf(linkable, (course) => isLinked(linked, course));
    const next = Math.min(PAGE, counts.left);
    const nextchoices = Math.min(choices.PAGE, found.left);

    // The end of the linked courses coming into view brings the next ones.
    const canscroll = tab === 'linked' && next > 0 && !linked.reading && !linked.failed;
    useEffect(() => {
        const end = sentinel.current;
        if (!end || !canscroll || typeof IntersectionObserver === 'undefined') {
            return undefined;
        }
        const observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                session.more('linked');
            }
            // Of the page, and not of the list, which is not what scrolls in a low window: there its end is always in it.
        }, {root: null});
        observer.observe(end);
        return () => observer.disconnect();
    }, [canscroll, rows.length, session]);

    /**
     * The search of the list in sight.
     *
     * @returns {HTMLElement|null} It.
     */
    const searchField = (): HTMLElement | null => document.getElementById(`${id}-search-${tab}`);

    /**
     * Where the focus goes from the button at a list's end: the first of the rows it brought, and the list until they are here.
     *
     * @returns {HTMLElement|null} The element, null when that button was not pressed.
     */
    const wantedRow = (): HTMLElement | null => {
        const to = want.current;
        if (to?.kind !== 'row') {
            return null;
        }
        const box = lists[to.tab].current;
        if ((to.tab === 'linked' ? linked : linkable).reading) {
            return box;
        }
        want.current = null;
        return box?.querySelectorAll('[data-course], [data-choice]')[to.at]?.querySelector<HTMLElement>('button, select')
            ?? box?.querySelector<HTMLElement>(MORE) ?? box;
    };

    const held = useHeldDialogue((gone) => {
        if (gone.isConnected) {
            // The search, let go of: the list hears the keys, and opens no keyboard.
            return lists[tab].current;
        }
        const row = wantedRow();
        if (row) {
            return row;
        }
        return (where.current && landing(where.current, {
            list: lists[tab].current, linked: lists.linked.current, before: drawn.current,
            courses: rows.filter((course) => isLinked(linked, course)),
        })) ?? (barred ? heading.current : searchField()) ?? lists[tab].current;
    });

    // A list is shown where it was left. Before what follows, which may bring the course one was led to into sight.
    useLayoutEffect(() => {
        const box = scrollerOf(lists[tab].current);
        if (box) {
            box.scrollTop = scrolled.current[tab];
        }
    }, [tab]);

    useLayoutEffect(() => {
        const to = want.current;
        if (to?.kind === 'outcome') {
            const target = inCourse(lists.linked.current, to.course, 'select')
                ?? inCourse(lists.linked.current, to.course, '[data-control="course"]');
            if (target && tab === 'linked') {
                want.current = null;
                target.focus({preventScroll: true});
                target.closest('[data-course]')?.scrollIntoView?.({block: 'nearest'});
            }
        } else if (to?.kind === 'field' && tab === to.tab) {
            want.current = null;
            searchField()?.focus();
        } else if (to?.kind === 'row') {
            const box = lists[to.tab].current;
            const active = document.activeElement;
            const row = wantedRow();
            // Whoever went on meanwhile stays where they are.
            if (row && (active === box || active === box?.querySelector(MORE))) {
                row.focus();
            }
        }
        drawn.current = drawnIn(lists.linked.current);
    });

    /**
     * Go to the other list, which is shown where it was left.
     *
     * @param {string} to The list.
     * @returns {void}
     */
    const choose = (to: LinksTab): void => {
        scrolled.current[tab] = scrollerOf(lists[tab].current)?.scrollTop ?? 0;
        setTab(to);
        session.show(to);
    };
    // A new list starts at its beginning.
    const [restarted, researched] = [linked.reading === 'first', linkable.reading === 'first'];
    useLayoutEffect(() => {
        const box = scrollerOf(lists.linked.current);
        if (restarted && box) {
            box.scrollTop = 0;
        }
    }, [restarted]);
    useLayoutEffect(() => {
        const box = scrollerOf(lists.add.current);
        if (researched && box) {
            box.scrollTop = 0;
        }
    }, [researched]);

    /**
     * Read the next page from a press, which gives the focus to the first new row.
     *
     * @param {string} from Which list's.
     * @returns {void}
     */
    const more = (from: LinksTab): void => {
        const list = from === 'linked' ? linked : linkable;
        if (list.reading) {
            return;
        }
        want.current = {kind: 'row', tab: from, at: from === 'linked' ? rows.length : linkable.rows.length};
        if (list.failed) {
            session.retry(from);
        } else {
            session.more(from);
        }
    };

    /**
     * Ask whether to remove a link, and do.
     *
     * @param {object} target It.
     * @param {string} called Its name.
     * @returns {void}
     */
    const askRemove = useCallback((target: Target, called: string): void => {
        const kind = target.kind;
        const {out, next: waits} = session.state().writes[keyOf(target)] ?? {};
        if (out?.kind === 'remove' || waits?.kind === 'remove') {
            return;
        }
        question.ask({
            title: fill(labels[`hubv2_links_remove${kind}_title`], called),
            body: [labels[`hubv2_links_remove${kind}`],
                ...(kind === 'course' && !seesall ? [labels.hubv2_links_removeunseen] : [])].join(' '),
            yes: labels.hubv2_links_remove,
            danger: true,
        }).then((yes) => (yes ? session.remove(target, called) : undefined)).catch(notifyError);
    }, [labels, question.ask, seesall, session]);

    // The question before the window closes, while it is open. Once nothing is left that nobody knows the end of it goes, and a yes
    // to it counts no more: the row has the answer to show.
    const leaving = useRef(false);
    useEffect(() => {
        if (leaving.current && session.unsettled().length === 0) {
            leaving.current = false;
            question.drop();
        }
    }, [writes]);

    const removal = useRef(askRemove);
    removal.current = askRemove;
    const actions = useMemo((): LinkActions => ({
        onToggle: session.toggle,
        onReopen: session.reopen,
        onLink: session.link,
        onOutcome: session.outcome,
        /**
         * Ask whether to remove it.
         *
         * @param {object} target It.
         * @param {string} called Its name.
         * @returns {void}
         */
        onRemove: (target, called) => removal.current(target, called),
        onResend: session.resend,
        /**
         * Note that the person goes to change something elsewhere.
         *
         * @returns {void}
         */
        onFollow: () => {
            away.current = true;
        },
        onSay: announce,
    }), [session, announce]);

    const chooseRef = useRef(choose);
    chooseRef.current = choose;
    const see = useCallback((course: number): void => {
        want.current = {kind: 'outcome', course};
        session.lead(course);
        chooseRef.current('linked');
        scrolled.current.linked = 0;
    }, [session]);

    /**
     * Close the window; over something nobody knows the end of, ask first.
     *
     * @returns {void}
     */
    const dismiss = (): void => {
        const names = session.unsettled();
        if (names.length === 0) {
            onClose();
            return;
        }
        const {shown, more: rest} = preview(names);
        leaving.current = true;
        question.ask({
            title: labels.hubv2_links_leave_title,
            body: fill(labels.hubv2_links_leave,
                [...shown, ...(rest > 0 ? [fill(labels.hubv2_bulk_more, String(rest))] : [])].join('; ')),
            yes: labels.hubv2_form_leave_button,
        }).then((yes) => {
            const isasked = leaving.current;
            leaving.current = false;
            return yes && isasked ? onClose() : undefined;
        }).catch(notifyError);
    };

    /**
     * What an Escape ends before the window, wherever the focus is: the search of the activities it is in or nearest to, and the
     * text of the list in sight. One at a time: with the focus in that text's field, or with no other search open, the text goes
     * first.
     *
     * @returns {boolean} Whether there was anything.
     */
    const endOne = (): boolean => {
        const active = document.activeElement;
        const searches = '[data-control="addactivity"][aria-expanded="true"]';
        const open = tab === 'linked' ? [...lists.linked.current?.querySelectorAll<HTMLElement>(searches) ?? []] : [];
        const own = open.find((button) => button.closest('[data-course]')?.contains(active));
        const field = searchField();
        if (!own && (tab === 'linked' ? linked : linkable).typed !== '' && (open.length === 0 || active === field)) {
            session.type(tab, '');
            return true;
        }
        const search = own ?? open.at(-1);
        search?.click();
        // What had the focus may have gone with it. Whoever is elsewhere stays there.
        own?.focus();
        return search !== undefined;
    };

    /**
     * Go to the list of what can be linked, to look for a course.
     *
     * @returns {void}
     */
    const goAdd = (): void => {
        want.current = {kind: 'field', tab: 'add'};
        choose('add');
    };

    const listprops = {labels, id, outcomes: courseoutcomes, actions};
    const shown = tab === 'linked' ? {shown: counts.shown, total: counts.total} : found;
    const isreading = Boolean(linked.reading || (tab === 'add' && linkable.reading));
    const isbeginning = (tab === 'linked' ? linked : linkable).reading === 'first';
    const hascount = !isbeginning && (tab === 'linked' ? rows.length : choicesShown(linked, linkable)) > 0;
    const showing = hascount
        ? `${fillObject(labels.hubv2_usage_shown, {shown: String(shown.shown), total: String(shown.total)})}. ` : '';
    const frame = (
        <Dialog labelledby={`${id}-title`} initialFocus={heading} returnTo="opener" onClose={dismiss} onEscape={endOne}
            onLostFocus={onLostFocus}
            className="local-dimensions-hubv2-dialog local-dimensions-hubv2-usagewin local-dimensions-hubv2-linkswin" held={{
                ...held,
                /**
                 * Note where the focus is, by its row: the element may be gone with nothing around it.
                 *
                 * @param {object} event The focus event.
                 * @returns {void}
                 */
                onFocus: (event: FocusEvent) => {
                    where.current = placeOf(event.target as HTMLElement);
                    held.onFocus(event);
                },
            }}>
            <div className="local-dimensions-hubv2-dialog-head">
                <h2 id={`${id}-title`} ref={heading} tabIndex={-1} className="local-dimensions-hubv2-dialog-title"
                    data-region="title">{fill(labels.hubv2_links_title, name)}</h2>
                {barred ? null : (
                    <button type="button" className="local-dimensions-hubv2-iconbtn" aria-label={labels['core:refresh']}
                        title={labels['core:refresh']} aria-disabled={isreading ? true : undefined}
                        onClick={isreading ? undefined : () => session.again(tab)}>
                        <i className={`fa fa-rotate-right${linked.reading === 'again' ? ' fa-spin' : ''}`} aria-hidden="true" />
                    </button>
                )}
                <button type="button" className="local-dimensions-hubv2-iconbtn" aria-label={labels['core:closebuttontitle']}
                    onClick={dismiss}>
                    <i className="fa fa-xmark" aria-hidden="true" />
                </button>
            </div>
            {barred ? (
                <div className="local-dimensions-hubv2-uselist">
                    <Nothing icon="fa-lock" words={labels.hubv2_usage_noaccess_courses} />
                </div>
            ) : (
                <>
                    <Tabs id={id} label={fill(labels.hubv2_links_title, name)} chosen={tab} rtl={rtl} onChoose={choose}
                        panelOf={(key) => `${id}-list-${key}`} tabs={[
                            {key: 'linked', label: labels.hubv2_links_linked, count: linked.whole ?? undefined},
                            {key: 'add', label: labels.hubv2_links_add},
                        ]} />
                    <div className="local-dimensions-hubv2-linkpanel" hidden={tab !== 'linked'}>
                        <LinkedCourses {...listprops} linked={linked} writes={writes} moduleoutcomes={moduleoutcomes}
                            seesall={seesall} next={next} boxRef={lists.linked} endRef={sentinel}
                            onMore={() => more('linked')} onAdd={goAdd} onType={(text) => session.type('linked', text)} />
                    </div>
                    <div className="local-dimensions-hubv2-linkpanel" hidden={tab !== 'add'}>
                        <LinkableCourses {...listprops} list={linkable} linked={linked} writes={writes} next={nextchoices}
                            boxRef={lists.add} onMore={() => more('add')} onSee={see}
                            onType={(text) => session.type('add', text)} />
                    </div>
                    <Reach words={note} />
                </>
            )}
            <div className="local-dimensions-hubv2-usefoot">
                {barred ? null : (
                    <p className="mb-0">
                        {showing}{labels.hubv2_links_atonce}{access.courses === 'some' ? ` ${labels.hubv2_usage_scoped}` : ''}
                    </p>
                )}
                <span className="visually-hidden" role="status">{words}</span>
                <button type="button" className="btn btn-outline-secondary" onClick={dismiss}>
                    {labels['core:closebuttontitle']}
                </button>
            </div>
        </Dialog>
    );
    return <>{frame}{question.layer}</>;
};

export default LinksWindow;
