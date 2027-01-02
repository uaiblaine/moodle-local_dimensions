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
 * The workspace of the Learning plans tab: the bar, and under it the list of templates, the open one with its competencies, and the
 * panel that describes what is chosen. Nothing of it draws the tab again.
 *
 * It draws and wires, and decides nothing: the store with its requests is useplans.ts's; what each action does useacts.ts's, with
 * the windows of the page's script (usewindows.ts), whose changes usechanges.ts hears; what a narrow page shows usenarrow.ts's;
 * what is open over the page uselayers.ts's; where the focus goes usefocushome.ts's. Each part says in its own words what it wants
 * of whoever draws it.
 *
 * With no template anywhere, or with nothing that could be read, one thing stands in the place of the three.
 *
 * @module     local_dimensions/plans/Workspace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {notifyError} from '../hubv2/amd';
import Bar from '../hubv2/Bar';
import type {SearchSlot} from '../hubv2/Bar';
import type {BarButtons} from '../hubv2/barfocus';
import {isMac} from '../hubv2/commands';
import MoveToast from '../hubv2/MoveToast';
import {takeStoredWidth} from '../hubv2/outlinewidth';
import {coreDialogueOpen, oldDialogueOpen} from '../hubv2/overlay';
import {PLAIN, toggleFold} from '../hubv2/panelstate';
import {boxesAsRows, isStacked, listAsTable} from '../hubv2/panelwidth';
import ShortcutsWindow from '../hubv2/ShortcutsWindow';
import Splitter from '../hubv2/Splitter';
import type {Labels} from '../hubv2/strings';
import type {UsageKind} from '../hubv2/types';
import {isScoped, offeredKinds, withheldLines} from '../hubv2/usage';
import UsageWindow from '../hubv2/UsageWindow';
import {useAnnouncer} from '../hubv2/useannouncer';
import {usePanes} from '../hubv2/usepanes';
import {useSecondClick} from '../hubv2/usesecondclick';
import {useKeptView, useStackedRoom} from '../hubv2/useview';
import BarTools from './BarTools';
import type {TemplateAction} from './commands';
import EmptyPlans, {standsAlone, useLost} from './EmptyPlans';
import Foot, {PlanSheet} from './Foot';
import {WHERE, keyGroups} from './keys';
import type {PlanViewer} from './keys';
import List, {LIST_ID, rowIds} from './List';
import Panel, {PANEL_ID, Rail} from './Panel';
import type {PanelActions} from './Panel';
import {usePlaceQuestion} from './PlaceQuestion';
import PlanSearch from './PlanSearch';
import type {PlansProps} from './props';
import {orderOf} from './RowDrag';
import {drawnDetail} from './store';
import type {TemplateDetail} from './types';
import {useActs} from './useacts';
import {useChanges} from './usechanges';
import {useExport} from './useexport';
import {useFirstSight} from './usefirstsight';
import {useFocusHome} from './usefocushome';
import {useLayers} from './uselayers';
import {useLook} from './uselook';
import {useNarrow} from './usenarrow';
import {useNotice} from './usenotice';
import {useOpened} from './useopened';
import {usePlace} from './useplace';
import {usePlans} from './useplans';
import {useStop} from './usestop';
import {useTabKeys} from './usetabkeys';
import {useUnderPage} from './useunderpage';
import {useUses} from './useuses';
import {useVisibility} from './usevisibility';
import {useWindows} from './usewindows';
import {useWorking} from './useworking';
import {useWrites} from './usewrites';
import Work from './Work';
import type {MenuAsk} from './Work';
import WorkMenu from './WorkMenu';

/** The workspace's props: the page's, with the words and the width it has as it is first drawn. */
export type WorkspaceProps = PlansProps & {labels: Labels, room: number};

/** Under this width of the workspace a panel nobody chose anything of starts hidden, in pixels. */
const PANEL_FROM = 1180;

/**
 * The width this browser kept the list at before the tab had its workspace.
 *
 * @returns {number} It, once, 0 for none.
 */
const takeListWidth = (): number => takeStoredWidth('local_dimensions_plans_master_width');

/** No competency. */
const NOTHING: TemplateDetail['competencies'] = [];

/**
 * Do nothing.
 *
 * @returns {void}
 */
const nothing = (): void => undefined;

/**
 * What the rows of a list are called, by their ids.
 *
 * @param {Array} rows The rows.
 * @returns {Function} Answers with a name, empty for a row that is none.
 */
const named = (rows: {id: number, shortname: string}[]) => (id: number): string =>
    rows.find((row) => row.id === id)?.shortname ?? '';

/**
 * The workspace.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The workspace.
 */
const Workspace = (props: WorkspaceProps): ReactNode => {
    const {labels, context, sitecontextid, managessite, start, linkgone, rtl} = props;
    const root = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const panesRef = useRef<HTMLDivElement>(null);
    const workRef = useRef<HTMLDivElement>(null);
    const name = useRef<HTMLHeadingElement>(null);
    const empty = useRef<HTMLParagraphElement>(null);
    const contextbutton = useRef<HTMLButtonElement>(null);
    const toolsbutton = useRef<HTMLButtonElement>(null);
    const footbutton = useRef<HTMLButtonElement>(null);
    const none = useRef<HTMLButtonElement>(null);
    const buttons: BarButtons = {context: contextbutton, structure: none, menu: none, commands: none, view: toolsbutton};
    const width = useStackedRoom(root, props.room);
    const stacked = isStacked(width);
    const [mac, coarse] = useMemo(() => [isMac(), window.matchMedia?.('(pointer: coarse)').matches ?? false], []);
    const {view: kept, keep} = useKeptView();
    const {expanded, folds, list: kind} = kept;

    // What there is, and what is said of it.
    const {words, announce: say} = useAnnouncer();
    const notice = useNotice(say);
    const place = usePlace({context, sitecontextid, start});
    const plans = usePlans({labels, start, linkgone, notice, onKept: place.keep});
    const {state} = plans;
    const {list: {asked, cancreate, rows}, detail: {id: open}} = state;
    const {scope} = asked;
    const drawn = drawnDetail(state);
    const competencies = drawn?.detail.competencies ?? NOTHING;
    const competency = competencies.find(({id}) => id === state.competency);
    const {lost, again} = useLost(state.list.status);
    const alone = standsAlone(state, lost);

    // Where the focus is in each of the two lists, and which of them a narrow page shows.
    const ids = useMemo(() => rowIds(state), [state]);
    const list = useStop({ids, selected: open, pane: listRef, nameOf: named(rows)});
    const work = useStop({ids: useMemo(() => competencies.map(({id}) => id), [competencies]), selected: state.competency,
        pane: workRef, nameOf: named(competencies)});
    useFirstSight({list: listRef, open, rows: rows.length});
    const narrow = useNarrow({stacked, open, list, root, name});
    const panes = usePanes({
        saved: props.panes, section: 'plans', takeStored: takeListWidth, hidesbelow: PANEL_FROM, layout: 'both', workspace: width,
        sheet: narrow.sheet, content: PLAIN, panes: panesRef, fallback: name, onHide: nothing,
    });
    const uses = useUses(props.usageaccess, state, panes.describes);

    /**
     * Give the focus to what the person would go on from: the open template's name on its own page, else the list's stop.
     *
     * @returns {void}
     */
    const toHome = (): void => {
        if (narrow.turned) {
            name.current?.focus();
        } else if (list.active === null || !list.focus(list.active)) {
            (name.current ?? empty.current ?? contextbutton.current)?.focus();
        }
    };
    /**
     * Give the focus to a template's row, where that is drawn.
     *
     * @param {number} id The template.
     * @returns {void}
     */
    const toRow = (id: number): void => {
        if (!list.focus(id)) {
            toHome();
        }
    };
    const held = useFocusHome({
        alone, words: empty,
        /**
         * Give the focus on from what is gone.
         *
         * @param {string} region Where that was.
         * @returns {void}
         */
        place: (region) => {
            if (region === 'panel') {
                (panes.refs.name.current ?? panes.refs.rail.current ?? footbutton.current ?? name.current)?.focus();
            } else if (region === 'template' && name.current) {
                name.current.focus();
            } else if (region !== 'plans-list' || alone) {
                // The list gives it on itself, for as long as it is there.
                toHome();
            }
        },
        /**
         * Note which of the two a page made narrow is to show.
         *
         * @param {string} region Where the focus is.
         * @returns {void}
         */
        onRegion: (region) => {
            if (region === 'plans-list') {
                narrow.actIn('list');
            } else if (region === 'template' || region === 'panel') {
                narrow.actIn('template');
            }
        },
    });

    // What is open over the page: one thing at a time.
    const question = useRef(nothing);
    const layers = useLayers(stacked, question);
    const {layer} = layers;
    /**
     * Whether anything lies over the page.
     *
     * @returns {boolean} Whether it does.
     */
    const covered = (): boolean => layers.isOpen() || where.open || narrow.sheet || coreDialogueOpen() || oldDialogueOpen();

    // What is done.
    const {working, busy, hold} = useWorking();
    const setVisible = useVisibility({labels, plans, notice, back: toRow, hold});
    const writes = useWrites({labels, plans, notice, list, say, hold});
    const windows = useWindows({labels, plans, notice});
    const exports = useExport({labels, plans, notice, windows, say});
    const acts = useActs({plans, windows, exports, writes, setVisible, onFilter: narrow.toList});
    useChanges({labels, plans, notice, list, competencies: work});
    const opened = useOpened({labels, plans, list, competencies: work, name, say, onChosen: narrow.toTemplate});
    const where = usePlaceQuestion({
        labels, scope, sitecontextid: managessite ? sitecontextid : null, offershidden: context.offershidden, rtl,
        /**
         * Make a template there, or import some.
         *
         * @param {string} what Which.
         * @param {number} contextid Where.
         * @returns {void}
         */
        onPlace: (what, contextid) => {
            const token = plans.token();
            windows.open(what, (page) => (what === 'new' ? page.openTemplate({contextid, token})
                : page.importTemplates({contextid}))).catch(notifyError);
        },
        /**
         * Say that there is no place.
         *
         * @returns {void}
         */
        onNowhere: () => notice.tell({text: labels.hubplans_new_nowhere, failed: true}),
        onAsk: layers.close,
    });
    question.current = where.close;
    /**
     * Do something to the open template.
     *
     * @param {string} action What.
     * @returns {void}
     */
    const actOnOpen = (action: TemplateAction): void => {
        if (drawn && !drawn.waiting) {
            acts.template(action, drawn.detail.template);
        }
    };

    // The keys that are the whole tab's, and the page under it.
    /**
     * Open the list of the keys.
     *
     * @returns {void}
     */
    const showKeys = (): void => layers.open({kind: 'keys'});
    const onKeyDown = useTabKeys({root, covered, undo: notice.undo, keys: showKeys});
    useUnderPage({
        root, expanded, covered, toast: notice.toast,
        /**
         * Give the page back.
         *
         * @returns {void}
         */
        leave: () => keep({expanded: false}),
        /**
         * Whether anything would be lost.
         *
         * @returns {boolean} Whether it would.
         */
        busy: () => layers.isOpen() || where.open || narrow.sheet || busy(),
    }, [layer, where.open, narrow.sheet, working]);

    /**
     * Cover the page, or give it back.
     *
     * @returns {void}
     */
    const expand = (): void => keep({expanded: !expanded});
    /**
     * Go to the whole site.
     *
     * @returns {void}
     */
    const toWhole = (): void => plans.goTo({kind: 'whole'});

    const pressed = useSecondClick();
    const [messageroom, setMessageroom] = useState(0);
    const [footroom, setFootroom] = useState(0);
    const look = useLook({root, width, rtl, stacked, expanded, turned: narrow.turned, whole: scope.kind === 'whole', panes,
        footroom});

    // Over the foot of the list, or of what stands in its place.
    const message = notice.toast ? (
        // The same box for as long as something that went wrong stands in it.
        <MoveToast key={(notice.toast.standing[0] ?? notice.toast).serial} labels={labels} toast={notice.toast}
            onUndo={notice.press} onAgain={nothing} onClose={notice.close} onTold={notice.told} onRoom={setMessageroom}
            onPressed={pressed} />
    ) : null;
    const standing = (
        <div className="local-dimensions-hubv2-treestand">
            <div className="local-dimensions-hubv2-messageslot">{message}</div>
        </div>
    );
    /**
     * Ask where a template is to be made.
     *
     * @param {HTMLElement} button What was pressed.
     * @returns {void}
     */
    const onNew = (button: HTMLElement): void => where.ask('new', button);
    /**
     * Ask where some are to be imported.
     *
     * @param {HTMLElement} button What was pressed.
     * @returns {void}
     */
    const onImport = (button: HTMLElement): void => where.ask('import', button);
    const viewer: PlanViewer = {
        canmanage: cancreate || rows.some(({canmanage}) => canmanage), canedit: competencies.some(({canedit}) => canedit),
        mac, rtl, pointer: !coarse,
    };

    const panelActions: PanelActions = {
        template: actOnOpen, retryUsage: uses.retry,
        /**
         * Hide the panel.
         *
         * @returns {void}
         */
        hide: () => panes.hide('button'),
        /**
         * Open a section, or fold it.
         *
         * @param {string} key The section.
         * @returns {void}
         */
        fold: (key) => keep({folds: toggleFold(folds, key)}),
        /**
         * Open a list of uses, or close it.
         *
         * @param {string|null} next Of which kind, null to close it.
         * @returns {void}
         */
        list: (next) => keep({list: next}),
        /**
         * Open the window of the uses.
         *
         * @param {string} of On which kind.
         * @returns {void}
         */
        window: (of) => layers.open({kind: 'usage', of}),
        /**
         * Describe the template again.
         *
         * @returns {void}
         */
        about: () => plans.describe(null),
    };
    /**
     * Choose a template in the list.
     *
     * @param {number} id The template.
     * @returns {void}
     */
    const select = (id: number): void => {
        plans.select(id);
        narrow.toTemplate(id);
    };

    /**
     * The panel, at the workspace's side or in a narrow page's sheet.
     *
     * @returns {ReactNode} It.
     */
    const panel = (): ReactNode => (
        <Panel labels={labels} state={state} usage={uses.state} list={kind} folds={folds} canhide={!stacked}
            onClose={stacked ? () => narrow.setSheet(false) : undefined} asrows={boxesAsRows(panes.panel.shown)}
            astable={listAsTable(panes.panel.shown)} nameRef={panes.refs.name} hideRef={panes.refs.button}
            actions={panelActions} />
    );

    /**
     * The page's end side: the panel with the divider that sizes it, or the rail that shows it again.
     *
     * @returns {ReactNode} It.
     */
    const side = (): ReactNode => (panes.drawn ? (
        <>
            <Splitter label={labels.hubv2_resizepanel} controls={PANEL_ID} side="end" region="panel-divider" rtl={rtl}
                width={panes.panel.width} bounds={panes.panel.bounds} onWidth={panes.panel.resize}
                onReset={() => panes.panel.resize(0, true)} onToggle={() => panes.hide('divider')}
                dividerRef={panes.refs.divider} />
            {panel()}
        </>
    ) : <Rail labels={labels} buttonRef={panes.refs.rail} onShow={() => panes.show(true)} />);

    /**
     * The list, with the message about the last thing done over its foot.
     *
     * @returns {ReactNode} It.
     */
    const listPane = (): ReactNode => (
        <List labels={labels} state={state} stop={list} listRef={listRef} rtl={rtl} mac={mac} message={message} room={messageroom}
            doing={exports.reading ? labels.hubplans_reading : ''} onNew={onNew} onImport={onImport}
            onExport={exports.all}
            plans={{...plans, select}}
            menu={layer?.kind === 'list' ? layer.menu : null}
            onMenu={(menu) => (menu ? layers.open({kind: 'list', menu}) : layers.close('list'))}
            onAct={acts.template}
            onKey={(key, id) => {
                if (key === 'into') {
                    opened.enter(id);
                } else if (key === 'undo') {
                    notice.undo();
                } else {
                    showKeys();
                }
            }} />
    );

    /**
     * Open the menu of the open template, or of one of its competencies.
     *
     * @param {object} menu Which.
     * @returns {void}
     */
    const openMenu = (menu: MenuAsk): void => layers.open({kind: 'work', menu});
    /**
     * Go back to the template's row, or to the list where that has none of it.
     *
     * @returns {void}
     */
    const out = (): void => {
        narrow.toList();
        if (!stacked) {
            toRow(open);
        }
    };

    /**
     * The open template.
     *
     * @returns {ReactNode} It.
     */
    const workPane = (): ReactNode => (
        <Work labels={labels} state={state} plans={plans} stop={work} pane={workRef} name={name}
            menu={layer?.kind === 'work' ? layer.menu : null} stacked={stacked} coarse={coarse} rtl={rtl}
            actions={{template: actOnOpen, competency: acts.competency, menu: openMenu, out}}
            order={orderOf({plans, writes, working, covered, say})} />
    );

    /**
     * The search, in the bar or in its popover.
     *
     * @param {object} fieldRef Takes its field.
     * @param {Function} done Told of a choice.
     * @returns {ReactNode} It.
     */
    const search: SearchSlot['draw'] = (fieldRef, done) => (
        <PlanSearch labels={labels} asked={asked} fieldRef={fieldRef} done={done} onTemplate={opened.show}
            onCompetency={plans.filterBy} onShowHidden={() => plans.showHidden(true)} />
    );

    /**
     * What lies over the page.
     *
     * @returns {ReactNode} It.
     */
    const overlays = (): ReactNode => (
        <>
            <WorkMenu labels={labels} state={state} menu={layer?.kind === 'work' ? layer.menu : null} stop={work} rtl={rtl}
                mac={mac} actions={{template: actOnOpen, competency: acts.competency}} onClose={() => layers.close('work')} />
            {where.layer}
            {narrow.sheet ? (
                <PlanSheet labels={labels} state={state} nameRef={panes.refs.name} onClose={() => narrow.setSheet(false)}
                    onReturn={() => (footbutton.current ?? panes.refs.name.current ?? name.current)?.focus()}>{panel()}</PlanSheet>
            ) : null}
            {layer?.kind === 'keys' ? (
                <ShortcutsWindow labels={labels} viewer={viewer} groups={keyGroups(viewer)} where={WHERE}
                    onClose={() => layers.close('keys')} onLostFocus={toHome} />
            ) : null}
            {layer?.kind === 'usage' && competency ? (
                <UsageWindow key={competency.id} labels={labels} rtl={rtl} competency={competency} kind={layer.of}
                    kinds={offeredKinds(uses.state.access)} withheld={withheldLines(uses.state.access)}
                    scoped={isScoped(uses.state.access)}
                    counts={Object.fromEntries(offeredKinds(uses.state.access)
                        .map((one: UsageKind) => [one, uses.state.cells[one]?.list ?? null]))}
                    onCount={uses.confirm} onAccess={uses.tell} onClose={() => layers.close('usage')}
                    onLostFocus={() => panes.refs.name.current?.focus()} />
            ) : null}
        </>
    );

    return (
        <div ref={root} {...look} {...held} onKeyDown={onKeyDown}>
            <Bar labels={labels} context={scope.kind === 'whole' ? context : scope.context} rtl={rtl} stacked={false}
                buttons={buttons} weight={`${stacked} ${scope.kind}`} layer={layer?.kind === 'bar' ? layer.bar : null}
                onLayer={(bar) => (bar ? layers.open({kind: 'bar', bar}) : layers.close('bar'))}
                onContext={(choice) => {
                    const next = place.scopeOf(choice);
                    if (next) {
                        plans.goTo(next);
                    }
                }}
                noun="templates" whole={scope.kind === 'locked' ? undefined
                    : {label: labels.hubplans_wholesite, current: scope.kind === 'whole', onChoose: toWhole}}
                searchslot={{label: labels.hubplans_search, draw: search}}>
                <BarTools labels={labels} stacked={stacked} expanded={expanded} buttonRef={toolsbutton} rtl={rtl} mac={mac}
                    open={layer?.kind === 'bar' && layer.bar === 'view'}
                    onOpen={(on) => (on ? layers.open({kind: 'bar', bar: 'view'}) : layers.close('bar'))}
                    run={{refresh: plans.refresh, keys: showKeys, expand}} />
            </Bar>
            {alone ? (
                <>
                    <EmptyPlans labels={labels} kind={lost ? 'failed' : 'site'} place="" cancreate={cancreate} busy={again}
                        corepage={props.wayout.url} titleRef={empty} onAgain={plans.again} onNew={onNew}
                        onImport={onImport} />
                    {standing}
                </>
            ) : (
                <div className="local-dimensions-hubv2-body">
                    <div className="local-dimensions-hubv2-main">
                        <div ref={panesRef} className="local-dimensions-hubv2-panes">
                            {narrow.turned ? null : listPane()}
                            {stacked ? null : (
                                <Splitter label={labels.hubplans_resizelist} controls={LIST_ID} side="start" rtl={rtl}
                                    width={panes.outline.width} bounds={panes.outline.bounds} onWidth={panes.outline.resize}
                                    onReset={() => panes.outline.resize(0, true)} />
                            )}
                            {stacked && !narrow.turned ? null : workPane()}
                        </div>
                        {narrow.turned ? (
                            <>
                                {standing}
                                <Foot labels={labels} state={state} openRef={footbutton} onRoom={setFootroom}
                                    menuopen={layer?.kind === 'work' && layer.menu.kind === 'competency'}
                                    onOpen={() => narrow.setSheet(true)} onMenu={openMenu} />
                            </>
                        ) : null}
                    </div>
                    {stacked ? null : side()}
                </div>
            )}
            <div className="visually-hidden" aria-live="polite">{words}</div>
            {overlays()}
        </div>
    );
};

export default Workspace;
