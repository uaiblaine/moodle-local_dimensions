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
 * The workspace of the hub's Competencies tab: a framework's tree as an outline (Outline.tsx, an ARIA
 * tree) and as a map of nodes (React Flow), side by side or one at a time, with a detail panel.
 *
 * The entry of the tab's bundle (js/esm/bundle.json), mounted by templates/central/structure.mustache in the
 * Outline, Map and Both views with the props classes/output/hub_map.php builds. One bar (Bar.tsx) has the context, the
 * structure, the search, the views and the tools; with no structure to show, EmptyHub.tsx has the context alone. Another
 * structure or another context draws the tab again (useplace.ts). A move between the three layouts does not: the bar asks the
 * tab's script, which writes the view down and tells the workspace (useview.ts), so the store survives it.
 *
 * One store, two projections: the Workspace below holds the tree (nodes, loaded pages, opened
 * branches), the selection and what a press means; the outline and the map draw it and send every pick,
 * key and command back here, so a selection, a move, a search or an "Expand all" made in one shows in
 * the other. Each pane keeps only its own Tab stop (roving.ts), and both walk the tree with the same
 * keys (keynav.ts).
 *
 * The tree is lazy: the first page of roots arrives as props, each branch is loaded when it is first
 * opened (local_dimensions_browse_structure), and a node is refreshed from the server after every
 * change. Nothing is persisted: the map's layout is recomputed from the tree on every change
 * (layout.ts), and nodes cannot be dragged. Every action reuses the hub's own dialogues and core's
 * competency services. The selected competency is kept in the address (deeplink.ts), and a competency the link
 * named is revealed at mount when the server found it in this framework (props.reveal).
 *
 * Commands, not gestures: every action is in the action registry (commands.ts) and runs through one
 * function here (runAction), whether an item's toolbar (Toolbar.tsx, on hover and on the selected item), its
 * menu (Menu.tsx, the toolbar's "More", a right click or Shift+F10), the command palette (Palette.tsx, Ctrl+K
 * while the focus is in the workspace), a double click or a key on an item (Alt+Enter edits, as the double click
 * does; Alt+Up and Alt+Down reorder; F2, Ctrl+Enter and Ctrl+Shift+Enter open the outline's inline
 * editor, Editor.tsx) asked for it. A competency moves by pressing it and then its new parent (uselinkmode.ts), by dragging its
 * row in the outline (usetreedrag.ts, DragLayer.tsx) or through "Move to" (MoveDialog.tsx), which reaches every place the drag
 * does and is its way by keyboard; every way ends in moves.move() (usemoves.ts), which reads everything again, writes in one
 * line with whatever else changes an order, draws the tree once from what it read afterwards and offers to undo it
 * (MoveToast.tsx, Ctrl+Z, the palette). What opens something or writes waits for a move that is out.
 *
 * The framework is the tree's root: selected (nothing else is), the panel shows it. Its own actions (usestructures.tsx) are
 * reached from the root's toolbar, its menu, the menu in the bar, its row in the structures' list and the palette. An edit
 * reloads the tab's pane, so everything the server says of it is fresh; the opened branches and the selection survive the reload
 * (carry.ts), and what was pressed in the bar has the focus again (barfocus.ts). Hiding and showing it change it where it
 * stands. Above the map's columns, the taxonomy term of each level (ColumnHeads.tsx).
 *
 * Beside the one competency the panel shows, a manager picks several for the bulk dock (usebulk.ts over multiselect.ts): Space on
 * an item, Shift+Up and Shift+Down from the anchor, Ctrl+A (Cmd+A) for the item's level, a box on each row and card, Ctrl+click
 * (Cmd+click) for one and Shift+click from the anchor to it, and a rectangle drawn on the map (usearea.ts); Escape releases them.
 * None of it selects, moves the focus elsewhere or pans the map. The picks survive opening and closing branches and a reload of
 * the tab, and lose the competencies that leave the tree. The panel lists them (PicksList.tsx) in place of the one selected,
 * unless something opened by a press is there. The dock (Dock.tsx) sits after the panes and acts on them through the registry's
 * `bulk` scope (usebulkruns.ts): "Set appearance…" (AppearanceWindow.tsx, one all-or-nothing call of
 * local_dimensions_set_competencies_appearance, the same for one competency from its menu), "Move under…" ("Move to" with every
 * topmost pick, moved one after another to land as a block, stopping at the first refusal) and "Delete…" (BulkDialogs.tsx: core's
 * refusal reasons first, then core's delete for the competencies it allows). Each then reads the touched branches and
 * the insights again and says the outcome in the message. A move and a deletion let go of what they acted on; an appearance
 * keeps its picks for the next field.
 *
 * The panel at the side reads (Panel.tsx). A divider of its own sizes it (panelwidth.ts) and Enter on it, or the panel's
 * button, hides it behind a rail; both the widths and that are the viewer's, kept with the hub's other display choices
 * (amd/src/central/preferences.js). The widths drawn are always derived from the ones chosen and the room there is, so a
 * small window never changes a choice. Where the workspace itself is too narrow it shows one pane at a time (useview.ts), the
 * panel is a sheet that rises when it is asked for (usesheet.ts, PanelSheet.tsx), the peek at the foot says what is selected
 * (Peek.tsx), and the bar's tools are in one menu (BarMenu.tsx); turn.ts says what becomes of the focus and of what is open as the
 * page is turned. "Expand the workspace" lays it over the whole page for the visit, and
 * Escape gives the page back once nothing else has a use for the key (useexpanded.ts). Where a competency is used opens
 * from the panel's numbers in a window of its own (UsageWindow.tsx) when there are more than a few, and is changed in another
 * (LinksWindow.tsx), a command of the item's.
 *
 * @module     local_dimensions/hubv2/Hub
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useId, useMemo, useRef, useState} from 'react';
import type {CSSProperties, KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, ReactNode, RefObject} from 'react';
import {
    LENS_ACTIONS, PALETTE_SHORTCUT, VIEW_ACTIONS, actionState, actionsFor, ariaShortcut, arrangementOf, contextOf, iconClass, isMac,
    menuActionsFor, opensSomething, shortcutAction, shortcutCaps, specOf, waitsForMoves,
} from './commands';
import type {ActionContext, ActionId, ActionState, ActionView, KeyCommand} from './commands';
import AreaLayer from './AreaLayer';
import Bar from './Bar';
import type {BarLayer} from './Bar';
import BarMenu from './BarMenu';
import {BAR_TIP} from './barfit';
import {placeInBar, useBarFocus} from './barfocus';
import type {BarButtons, BarPlace} from './barfocus';
import {Boundary, WordsLost} from './Boundary';
import {FORM_SECTION} from './appearance';
import {addUnder, askUnder} from './addunder';
import AppearanceWindow from './AppearanceWindow';
import {DeleteDialog} from './BulkDialogs';
import {topmost, treeOrder} from './bulk';
import Dock from './Dock';
import Editor from './Editor';
import EmptyHub from './EmptyHub';
import {useEmptiness} from './EmptyStructure';
import FormWindow from './FormWindow';
import {codeTitle, findingCounts, resume, standOn} from './findings';
import {NO_IMPACT, deleteImpact, moveImpact, sameImpact} from './impact';
import {IDLE, indexInsights, insightFacts, latest, lensOf, offeredLenses, relatedCount, withRelations} from './insights';
import type {InsightsIndex, InsightsState, Lens, Measure} from './insights';
import {lensLegend, listsNothing} from './legendview';
import {TreeLegend} from './Legend';
import type {LegendProps} from './Legend';
import LinkCapsule from './LinkCapsule';
import type {LinkCapsuleProps} from './LinkCapsule';
import LinkSearch from './LinkSearch';
import {looksIn, pointedWay, quietAt} from './linkmode';
import {SIGN_STANDS, liesOn, linkNote, linkView, meansIn, pairsRead, placesIn, standsAt, withOver} from './linkview';
import type {CapsulePlace} from './linkview';
import LinksWindow from './LinksWindow';
import LensButton from './LensButton';
import {countsChild, leadsAway, lensMarks, relatedElsewhere} from './lenses';
import type {ItemMark} from './lenses';
import MapCanvas from './MapCanvas';
import LensList from './LensList';
import Checker from './Checker';
import ClassicGone from './ClassicGone';
import {CheckButton} from './LensPanel';
import MapFoot from './MapFoot';
import type {MapFootProps} from './MapFoot';
import {LOW_PAGE, hasFarTools, toolbarRoom, toolsAway} from './toolgroups';
import type {ToolFacts, ToolId} from './toolgroups';
import {CAPSULE, drawnPane, focusPlace, focusReturn, mayLand, mayTakeFocus} from './focusreturn';
import type {LayerOrigin, Pane, WalkFrom} from './focusreturn';
import {comingRoom, isPastMap, peekRoom} from './footroom';
import {useHeldFocus} from './heldfocus';
import {suggestIdnumber} from './idnumber';
import DragLayer, {dropWords} from './DragLayer';
import {cueOf} from './droptarget';
import type {Cue} from './droptarget';
import {isSecondPress, isTextField, ownsPress, pressAfter, readLinkPress} from './gestures';
import type {Press} from './gestures';
import {goTo} from './goto';
import {itemTools, toolbarHome} from './itemtools';
import type {ItemTools} from './itemtools';
import Menu from './Menu';
import type {MenuItem} from './Menu';
import {shapeOf, topLevel} from './mapview';
import type {Drawn} from './mapview';
import MoveDialog from './MoveDialog';
import NetworkState from './NetworkState';
import Palette from './Palette';
import type {PaletteEntry} from './paletteitems';
import {boardNote, waitNote, walkWords} from './boardnote';
import type {MapNote} from './boardnote';
import {farOpens} from './cardopens';
import {opensOnRow, stepAt} from './cardstep';
import BranchCapsule from './BranchCapsule';
import {isInBranch, stepInBranch} from './branchfindings';
import {aloneNote, findingsHere, leftWords} from './branchwords';
import {carriedBranch, carryOf, focusIsFree, useCarried} from './carry';
import ColumnHeads from './ColumnHeads';
import ConnectorLayer from './ConnectorLayer';
import {contextName} from './ContextPicker';
import {columnHeads, deepestLevel} from './columns';
import {wordsBack, wordsOver} from './connector';
import {ReactFlowProvider, useReactFlow} from '../../vendor/xyflow/xyflow.js';
import type {AriaLabelConfig, NodeChangeset} from '../../vendor/xyflow/xyflow.js';
import {load, notifyError} from './amd';
import {CARD, FRAMEWORK_ID, buildGraph, competencyKey, competencyOf, itemOf, moreKey, parentKey} from './graph';
import {EXPAND_ALL_BOUND, collapseAll, expandStep, rootOpened} from './expandall';
import {OVER_DOMAIN, apartFraming, isAnswered, lateView} from './firstview';
import {
    blockTarget, branchTarget, entryKey, isTypeAheadKey, keyAction, lostTarget, navOrder, nodeName, typeAhead,
    underTarget,
} from './keynav';
import type {NameInfo, NavItem, Rect, Viewport} from './keynav';
import Outline, {OUTLINE_ID, bandOf} from './Outline';
import type {OutlineActions, OutlineEditor} from './Outline';
import {DISPLAY_MEMBERS, displayFrom, editorSlot, outlineRows} from './outlinerows';
import type {DisplayOption, OutlineDisplay, OutlineRow} from './outlinerows';
import {bringIntoSight, showPane} from './scroller';
import {useRoving} from './roving';
import type {Roving} from './roving';
import RuleWindow from './RuleWindow';
import {madeAfter, madeSince, partnersOf, undoOf} from './madepairs';
import type {MadePair} from './madepairs';
import {clickGesture, heldInside, mayPick, pickGesture} from './multiselect';
import {panesOf} from './selection';
import type {Layout} from './selection';
import Splitter from './Splitter';
import {UNMEASURED, WHOLE_TOOLBAR, rowTools} from './outlinewidth';
import type {RowRoom, RowTools} from './outlinewidth';
import type {CanvasNode, Graph} from './graph';
import {rememberLens, rememberSelection} from './deeplink';
import {doneWords, helpsToHide, involvedOf, seeUseOf} from './deletion';
import type {SeeUse} from './deletion';
import DeletionQuestion from './DeletionQuestion';
import {escapeHtml} from './html';
import {createdWords} from './move';
import {landing} from './landing';
import {meetLink} from './linkgone';
import {moreWords} from './morewords';
import type {MoreWords, Unread} from './morewords';
import {isRefusal, moveAsk} from './moves';
import type {MoveAsk, ReadAsk} from './moves';
import {PAGE_MAX, atTheEnd} from './movesteps';
import type {Place} from './movesteps';
import MoveToast from './MoveToast';
import {CanvasContext, ToolsContext} from './Nodes';
import type {CanvasActions, CardToolsActions} from './Nodes';
import Panel, {PANEL_ID} from './Panel';
import type {BackProps, PanelActions} from './Panel';
import PanelSheet from './PanelSheet';
import {keepMapStood, leftLast, peekDrawn, toggleFold} from './panelstate';
import type {Cause} from './panelstate';
import Peek from './Peek';
import {peekLine} from './peekline';
import PicksList from './PicksList';
import {coreDialogueOpen, oldDialogueOpen} from './overlay';
import {boxesAsRows, isStacked, listAsTable} from './panelwidth';
import {track} from './pending';
import {
    browse, browseMany, countCompetencies, createCompetency, deleteCheck, deleteCompetency, getNode, getNodes,
    insights as readInsights, listStructures, readForMove, renameCompetency, sendMoves,
} from './repository';
import {recounter} from './recount';
import {besideCards, drawsAll, endOf, pairOf} from './relationlines';
import type {Pair} from './relationlines';
import type {NodeAnswer} from './repository';
import {sectionsFor} from './sections';
import {asksForKeys} from './shortcuts';
import SimCapsule from './SimCapsule';
import type {SimCapsuleProps} from './SimCapsule';
import ShortcutsWindow from './ShortcutsWindow';
import Skeleton from './Skeleton';
import StructureButton from './StructureButton';
import {shownIn} from './structurelist';
import StructurePicker from './StructurePicker';
import type {StructurePickerHandle} from './StructurePicker';
import {fill, fillCount, fillObject, loadLabels} from './strings';
import type {Labels} from './strings';
import {
    ROOT, ancestors, branchHas, childrenOf, countOn, createTree, expandPath, followMove, forgetBranch, hasBranch,
    insertChildren, isBranchOld, isExpanded, isWithin, knownCount, missingBranches, neighbourOf, putFresh, removeNode,
    setExpanded, settleMove, unreadOf,
} from './tree';
import type {Placed, Tree} from './tree';
import type {
    EmptyProps, Framework, HubProps, InsightCheck, NodePage, PathItem, StructureItem, StructureNode, UsageKind,
} from './types';
import {isScoped, offeredKinds, toldTotal, withheldLines} from './usage';
import UsageWindow from './UsageWindow';
import type {TabCount} from './UsageWindow';
import {readOf, useBranches} from './usebranches';
import {openingColumn, opensOnColumn} from './openingview';
import {openAgain} from './openagain';
import {useAskedList} from './openlist';
import {useAnnouncer} from './useannouncer';
import {useArea} from './usearea';
import {useArrange} from './usearrange';
import {useArrangeSaid} from './usearrangesaid';
import {readingWords, useBoardReads} from './useboardreads';
import {useBulk} from './usebulk';
import type {BulkHost} from './usebulk';
import {useBulkRuns} from './usebulkruns';
import type {RunsHost} from './usebulkruns';
import type {EscapeFacts} from './escape';
import {useConnector} from './useconnector';
import {useEscape} from './useescape';
import {useExpanded, useExpandedVisit} from './useexpanded';
import {useEmptied, useFilling} from './usefilling';
import {FLOATS_PROPERTY, useFloats} from './usefloats';
import {stageOf, useFrameFocus} from './useframefocus';
import {useSimulation} from './usesimulation';
import {useAwayMarks} from './useawaymarks';
import {useGivenFocus} from './usegivenfocus';
import {useTextRoom} from './usetextroom';
import {useUncovered} from './useuncovered';
import {flowsUp, simEntries, simMarks} from './simmarks';
import type {Simulation} from './simulation';
import {OVER_MAP, ZOOM_STEP, cardAim, clearAim, leadAim, measureMap, stillAim, useFraming, useLowMap} from './useframing';
import type {MapMeasure} from './useframing';
import {glideClock} from './useglide';
import {useLastInput} from './uselastinput';
import {useLastPane} from './uselastpane';
import {useLensSaid} from './uselenssaid';
import {useLinkMode} from './uselinkmode';
import type {LinkHost} from './uselinkmode';
import {useLinkPress} from './uselinkpress';
import {useMapLines} from './usemaplines';
import {useMapView} from './usemapview';
import {useFramedShape, useNetworkMap} from './usenetworkmap';
import {useNetworkTold} from './usenetworktold';
import {useLedOnceRead, useNewcomer, useOnceThere, useSides, useStateFocus} from './usenetworkways';
import type {ThereHost} from './usenetworkways';
import {STOP, useBranchAlone, useNoParents, useOwedFocus} from './usebranchalone';
import type {AloneHost} from './usebranchalone';
import {showForKey, showForPress, useShownMap} from './useshownmap';
import {useSlowly} from './useslowly';
import type {MapLines, MapLinesHost} from './usemaplines';
import {dialogueKey, offersUndo, useMoves} from './usemoves';
import type {MovesHost, Out, Question, QuestionEnd} from './usemoves';
import {usePanes} from './usepanes';
import {usePlaces} from './useplace';
import {useDeletion} from './usedeletion';
import type {DeletionSubject} from './usedeletion';
import {useQuestion} from './usequestion';
import {useRedraw} from './useredraw';
import {useRelated} from './userelated';
import {useRelations} from './userelations';
import {useSecondClick} from './usesecondclick';
import type {RelationsHost} from './userelations';
import {tellGone, useLinkGone} from './uselinkgone';
import {useLinks} from './uselinks';
import type {LinksHost} from './uselinks';
import {useRule} from './userule';
import type {RuleHost} from './userule';
import {useSections} from './usesections';
import {tellsWay, useSheet} from './usesheet';
import type {SheetHost} from './usesheet';
import {useStill} from './usestill';
import {useStructures, useWrites} from './usestructures';
import type {StructureForm} from './usestructures';
import {useTurn} from './useturn';
import {FOOT_BUTTON, LINE_TOOL, LINK_DONE, LINK_FIELD, LINK_SEARCH, MAP_TOOL, focusFirst} from './turn';
import type {Target} from './turn';
import {useTreeDrag} from './usetreedrag';
import type {DragHost, Dragged} from './usetreedrag';
import {useUsage} from './useusage';
import {shapeLeft, useKeptView, useMapLeft, useSiteBar, useStackedRoom, useView} from './useview';
import {useZoom} from './usezoom';
import ViewSwitch from './ViewSwitch';
import {SEE_DETAILS, arrangeMenu, withDetails} from './viewmenu';
import type {ViewFacts} from './viewmenu';
import {useViewValue} from './useviewvalue';
import {useClosedOver, useWhenGone} from './whengone';
import {viewportFeed} from './viewportfeed';
import {measureInUse, openUses} from './whereused';

/**
 * What the outline shows of a place: the drag's while there is one, and then what its drop showed, while the move is out.
 *
 * @param {Array} rows The outline's rows.
 * @param {object|null} dragged The drag.
 * @param {object|null} out The move that is out.
 * @returns {object|null} The line and the row that receives, or null.
 */
const cueFor = (rows: OutlineRow[], dragged: Dragged | null, out: Out | null): Cue | null => {
    if (dragged) {
        return dragged.target.kind === 'place' ? dragged.target : null;
    }
    return out && out.place ? cueOf(rows, out.place) : null;
};

/** The competency's form. */
const FORM_CLASS = 'local_dimensions\\form\\competency_dynamic_form';

/** The id of the canvas's description: the levels its columns are, in words. */
const COLUMNS_ID = 'local-dimensions-hubv2-columns';

/** A map node's wrapper, as React Flow draws it; its data-id is the node's key. */
const NODE_SELECTOR = '.react-flow__node';

/** An outline row; its data-key is the item's key. */
const ROW_SELECTOR = '[role="treeitem"]';

/** A walk to a competency known by its name: where it began, and whether it is still wanted once it has been read. */
type Walk = WalkFrom & {still: () => boolean};

/** How long a pause ends a type-ahead query, in milliseconds (the APG examples' 500). */
const TYPE_AHEAD_PAUSE = 500;

/** The keys that are the workspace root's or the page's, whatever item has the focus. */
const PAGE_KEYS: KeyCommand[] = ['palette', 'shortcuts', 'nextfinding', 'prevfinding', 'undomove'];

/** How many first pages "Expand all" asks for at once. */
const EXPAND_ALL_PARALLEL = 4;

/** The inline editor of the outline: a rename in place, or a new competency after a sibling (null: first child). */
type EditorState = {mode: 'rename', id: number} | {mode: 'create', parent: number, after: number | null, serial: number};

/**
 * An item's menu while it is open: the competency (ROOT for the framework), its pane, the element it hangs from (the
 * item, or its toolbar's "More") and, for a right click, where on the item the pointer was.
 */
type MenuState = {id: number, pane: Pane, anchor: HTMLElement, at?: {x: number, y: number}};

/**
 * The form in the window while it is open: its class, title and arguments, the place it is opened at when it is not its
 * beginning, what its footer offers, the item it was opened from, and what the workspace does with the server's answer
 * once it is saved.
 */
type FormState = StructureForm & {item: string};

/**
 * The item whose menu is open in a pane.
 *
 * @param {object|null} menu The open menu.
 * @param {string} pane The pane.
 * @returns {number|null} The competency, ROOT for the framework, or null for none.
 */
const menuIn = (menu: MenuState | null, pane: Pane): number | null => (menu && menu.pane === pane ? menu.id : null);

/**
 * The key of an item's row and card.
 *
 * @param {number} id The competency, or ROOT.
 * @returns {string} The key.
 */
const itemKey = (id: number): string => (id === ROOT ? FRAMEWORK_ID : competencyKey(id));

/**
 * The competency "Move to" is open for.
 *
 * @param {object|null} question The question of a move asked for elsewhere, which has the person's attention first.
 * @param {number|null} chosen The competency whose menu opened it.
 * @returns {number|null} The competency, null when it is closed.
 */
const movedIdOf = (question: Question | null, chosen: number | null): number | null => (question ? question.ask.id : chosen);

/**
 * The words of a refusal from the server, as core/ajax rejects with it.
 *
 * @param {*} error The rejection value.
 * @returns {string} Its message.
 */
const messageOf = (error: unknown): string => {
    if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
        return error.message;
    }
    return String(error);
};

/**
 * The card a press on the map is on: a competency's or the framework's, never a "load more" node.
 *
 * @param {object} event The mouse event.
 * @returns {object|null} Its competency (ROOT for the framework) and its element, or null.
 */
const cardAt = (event: ReactMouseEvent): {id: number, element: HTMLElement} | null => {
    const element = (event.target as HTMLElement).closest<HTMLElement>(NODE_SELECTOR);
    const id = itemOf(element?.dataset.id ?? '');
    return element && id !== null ? {id, element} : null;
};

/**
 * The map's classes.
 *
 * @param {boolean} crowded Whether so many relations are drawn that their lines are thin.
 * @param {boolean} quiet Whether the lines that are not the current card's are quieter than those, as on a network.
 * @returns {string} The classes.
 */
const canvasClass = (crowded: boolean, quiet: boolean): string => ['local-dimensions-hubv2-canvas',
    ...crowded ? ['local-dimensions-hubv2-canvas--crowded'] : [],
    ...quiet ? ['local-dimensions-hubv2-canvas--quiet'] : []].join(' ');


/** How wide a card's toolbar is at the least, in pixels: a card far away is narrower. */
const TOOLBAR_LEAST = 232;

/** What is told over the map of a branch that ended (BranchCapsule.tsx). */
const BRANCH_LEFT = '[data-region="branch-left"]';

/** How far a card's ring goes round it, in pixels: what is told over the map stands clear of that as well. */
const RING = 4;

/** The class of each layout's root, written whole so the stylesheet test finds it. */
const LAYOUT_CLASSES: Record<Layout, string> = {
    outline: 'local-dimensions-hubv2-layout-outline',
    map: 'local-dimensions-hubv2-layout-map',
    both: 'local-dimensions-hubv2-layout-both',
};

/** The custom property through which the outline's width reaches the stylesheet in the Both layout. */
const WIDTH_PROPERTY = '--local-dimensions-hubv2-outline-width';

/** The one through which the panel's does, beside the panes. */
const PANEL_WIDTH_PROPERTY = '--local-dimensions-hubv2-panel-width';

/** The property with how far off the window's foot the message about a move sticks; how far the dock stands off it, in pixels. */
const MESSAGE_PROPERTY = '--local-dimensions-hubv2-messagefoot';
const DOCK_STANDS = 12;

/** The property with how tall what stands at the map's foot is, over which the map alone has that message. */
const FOOT_PROPERTY = '--local-dimensions-hubv2-mapfoot';

/** The properties with how tall the dock or the peek is at the window's foot, and the site's bar at its head. */
const COVER_PROPERTY = '--local-dimensions-hubv2-coverroom';
const SITE_PROPERTY = '--local-dimensions-hubv2-sitebar';

/** The one with how tall what says that a press links two is over both panes, which are as much lower for it. */
const LINK_PROPERTY = '--local-dimensions-hubv2-linkroom';

/** How long after the workspace mounts the insights are read, so the checker's count can show, in milliseconds. */
const INSIGHTS_DELAY = 800;

/** How many competencies' names one request asks for. */
const NAME_BATCH = 50;

/** The actions on a structure that open a window or a question, which gives the focus back to the structure's name in the bar. */
const OPENS: ActionId[] = ['fwedit', 'fwlevels', 'fwscale', 'addtop', 'fwdelete'];

/** No lens marks. */
const NO_MARKS: Map<number, ItemMark> = new Map();

/** The item of a menu that leads to the dock; it is no action of the registry, since it changes nothing. */
const TO_THE_DOCK = 'todock';

/** The dock's first action. */
const DOCK_ACTION = '.local-dimensions-hubv2-dockactions button';

/** The panel's list of the picks. */
const PICKS_REGION = '[data-region="picks"]';

/** What says that one branch stands alone on the map. */
const BRANCH_CAPSULE = '[data-region="branch-capsule"]';

/** The first field of the inline editor. */
const EDITOR_FIELD = '.local-dimensions-hubv2-oeditor input';

/** The view that is shown, in the bar's switch. */
const VIEW_PRESSED = '.local-dimensions-hubv2-bar-views [aria-pressed="true"]';

/** No findings marked. */
const NO_FINDINGS: Map<number, number> = new Map();

/**
 * The workspace: the store, the search, the outline, the map and the panel, inside the provider
 * useReactFlow() needs.
 *
 * @param {object} props The page's props, the loaded labels and the width of the frame that stood in its place.
 * @returns {ReactNode} The workspace.
 */
const Workspace = (props: HubProps & {labels: Labels, room: number}): ReactNode => {
    const {labels, pagesize, rtl} = props;
    const flow = useReactFlow();
    // What was learnt of the structure shown since the page was drawn: it is hidden and shown without drawing the tab again, and
    // the structures' list may bring what somebody else changed.
    const [learnt, setLearnt] = useState<Partial<Pick<Framework, 'shortname' | 'idnumber' | 'visible'>>>({});
    const framework = useMemo(() => ({...props.framework, ...learnt}), [props.framework, learnt]);
    const rootRef = useRef<HTMLDivElement>(null);
    const workspacewidth = useStackedRoom(rootRef, props.room);
    const stacked = isStacked(workspacewidth);
    // What stays for the visit; the inline editor, which a width that changes takes from nobody; and the view that is drawn.
    const {view: kept, keep} = useKeptView();
    const [editor, setEditor] = useState<EditorState | null>(null);
    const views = useView({
        opened: props.layout, stacked, holds: editor !== null, narrow: kept.narrow, keep,
        /**
         * Close the editor: the view without it was asked for.
         *
         * @returns {void}
         */
        letGo: () => setEditor(null),
        /**
         * Have the tab, the address and the saved preference follow (amd/src/central/structure.js showView()).
         *
         * @param {string} next The view.
         * @returns {Promise} Rejects without the page's script.
         */
        show: (next) => track('view', load('local_dimensions/central/structure')).then((tab) => tab.showView(next)),
    });
    const {layout} = views;
    const panes = panesOf(layout);
    const panesRef = useRef(panes);
    panesRef.current = panes;

    const [tree, setTree] = useState<Tree>(() => createTree(props.roots));
    const treeRef = useRef<Tree>(tree);
    const [selected, setSelected] = useState<number | null>(null);
    const selectedRef = useRef<number | null>(null);
    // The pairs related in this visit (madepairs.ts), as of now beside what is drawn; what is read since wins over them.
    const [made, setMade] = useState<MadePair[]>([]);
    const madeRef = useRef(made);
    madeRef.current = made;
    const keepMade = useCallback((next: MadePair[]): void => {
        madeRef.current = next;
        setMade(next);
    }, []);
    const {state: related, read: loadRelated, put: putRelated, clear: clearRelated} = useRelated((id, items) =>
        keepMade(madeSince(madeRef.current, items.map((item) => pairOf(id, item.id)), id)));
    // How many competencies there are: the server's number, of when the page was drawn and of each change made here since, and
    // never fewer than the tree tells of, which others add to meanwhile.
    const [told, setCount] = useState(framework.competencycount);
    const known = useMemo(() => knownCount(tree), [tree]);
    const count = Math.max(told, known);
    // What was carried over from the workspace before this one (carry.ts), and how the map is arranged.
    const carried = useCarried(framework.id);
    const [carriedonly] = useState(() => carriedBranch(carried.current));
    // The clock by which the cards go to other places, and the view with them (useglide.ts).
    const [glide] = useState(() => glideClock(flow));
    const arranged = useArrange(props.arrangement, carried.current, {some: count > 0, drawn: panes.map});
    const {view: mapview, board, onboard, drawnNow, way: mapway, footed} = arranged;
    // Whether what the map draws is not what the tree has open.
    const apart = useCallback((): boolean => !['columns', null].includes(drawnNow()), [drawnNow]);
    const {arrangement} = mapview;
    const aloneRef = useRef(mapview.only);
    aloneRef.current = mapview.only;
    const aloneHost = useRef<AloneHost | null>(null);
    // The mode in which a press links two (uselinkmode.ts), lent what it needs further down; and what was pressed last, a key or
    // not.
    const linkHost = useRef<LinkHost | null>(null);
    const link = useLinkMode(labels, linkHost, count === 0);
    // Whether a press links two; and whether it means anything else than selecting, which a simulation's does too (simmode.ts).
    const pairing = link.mode !== null;
    const simulating = link.simulating !== null;
    const linking = [pairing, simulating].includes(true);
    /**
     * What only a press that links two has.
     *
     * @param {any} what It.
     * @returns {any} It, undefined while none does.
     */
    const ofPairs = <T extends unknown>(what: T): T | undefined => (pairing ? what : undefined);
    const {forget: forgetMarks} = link;
    const input = useLastInput();
    const {words: announcement, announce} = useAnnouncer();
    const centreOn = useRef<string | null>(null);
    // Whether the focus stays where it is, and the map too unless the card is out of its view.
    const centreQuietly = useRef(false);
    const centreStill = useRef(false);
    // Whether a map that has to move for it goes no further than it takes: the next one to press is beside it.
    const centreLeast = useRef(false);
    // The walk that led to it, which gives the focus its own way; null for none.
    const centreFor = useRef<Walk | null>(null);
    // The row a move ended at, and the room the message about it takes over the tree's foot.
    const [landed, setLanded] = useState<{key: string, serial: number} | null>(null);
    const [messageroom, setMessageroom] = useState(0);
    // How tall the dock or the peek is at the window's foot.
    const [coverroom, setCoverroom] = useState(0);
    const [footroom, setFootroom] = useState(0);
    // How tall what says that a press links two is over the map, or over both panes.
    const [linkroom, setLinkroom] = useState(0);
    // How much of the map's head that takes together with what says that one branch stands alone, or stood so.
    const [headroom, setHeadroom] = useState(0);
    // Whether what was open before the tab was drawn again has been read again.
    const [restored, setRestored] = useState(false);
    // Whether something is on its way to its dialogue or in it (askOnce).
    const asking = useRef<object | null>(null);
    // "Expand all": whether it runs, which run is current (Collapse all ends one), and its notice.
    const [expanding, setExpanding] = useState(false);
    const expandRun = useRef(0);
    const [notice, setNotice] = useState('');
    // The kind the usage window is open on.
    const [usageWindow, setUsageWindow] = useState<UsageKind | null>(null);
    const [rowroom, setRowroom] = useState<RowRoom>(() =>
        ({...UNMEASURED, coarse: window.matchMedia('(pointer: coarse)').matches}));
    const panesBox = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLUListElement>(null);
    const typed = useRef({text: '', at: 0});
    const layoutRef = useRef<Layout>(layout);
    layoutRef.current = layout;
    const countRef = useRef(count);
    countRef.current = count;
    const expandingRef = useRef(expanding);
    expandingRef.current = expanding;
    // The commands' layers: a node's menu, the palette, "Move to", and the outline's inline editor.
    const [menu, setMenu] = useState<MenuState | null>(null);
    const [palette, setPalette] = useState(false);
    // The list of the keys; null while it is closed, as every window is.
    const [keylist, setKeylist] = useState<true | null>(null);
    // What of the bar is open, and its buttons, which have the focus again after what they opened.
    const [barlayer, setBarlayer] = useState<BarLayer | null>(null);
    const namebutton = useRef<HTMLButtonElement>(null);
    const menubutton = useRef<HTMLButtonElement>(null);
    const contextbutton = useRef<HTMLButtonElement>(null);
    const commandsbutton = useRef<HTMLButtonElement>(null);
    const viewbutton = useRef<HTMLButtonElement>(null);
    const [barbuttons] = useState((): BarButtons =>
        ({structure: namebutton, menu: menubutton, context: contextbutton, commands: commandsbutton, view: viewbutton}));
    /**
     * A tool of the bar, or the view options, which have it on a narrow workspace.
     *
     * @param {object} tool The tool's ref.
     * @returns {HTMLElement|null} The button that is drawn.
     */
    const toolOf = (tool: RefObject<HTMLElement | null>): HTMLElement | null => tool.current ?? viewbutton.current;
    const pickerid = useId();
    const picker = useRef<StructurePickerHandle | null>(null);
    const [moveDialog, setMoveDialog] = useState<number | null>(null);
    // The form's window: the ref is what a second press reads before React has drawn it.
    const [form, setForm] = useState<FormState | null>(null);
    const formRef = useRef<FormState | null>(null);
    const editorRef = useRef<EditorState | null>(null);
    editorRef.current = editor;
    const editorSerial = useRef(0);
    const [display, setDisplay] = useState<OutlineDisplay>(() => displayFrom({}));
    const summaryRef = useRef<HTMLHeadingElement>(null);
    const mac = useMemo(isMac, []);
    // The pane last acted in, where a layer opened from another layer gives the focus back, and the one that has the selected
    // item's toolbar (itemtools.toolbarHome), which goes with the item's drawing the pointer is on. The last press on an item tells
    // a double click (gestures.ts).
    const {last: lastPane, acted, act: actInPane, arrive: arriveIn, press: pressIn} = useLastPane();
    const [hover, setHover] = useState<{id: number, pane: Pane} | null>(null);
    const pressed = useRef<Press | null>(null);
    // A branch just opened on the map, whose children the viewport is to bring into view once drawn, and
    // the end of the pending token that spans the gap from the click or key to that move (pending.ts).
    const revealing = useRef<number | null>(null);
    const revealed = useRef<(() => void) | null>(null);

    /**
     * End the wait for a branch's children to be brought into view.
     *
     * @returns {void}
     */
    const settleReveal = (): void => {
        revealing.current = null;
        revealed.current?.();
        revealed.current = null;
    };
    // The lens, the framework's insights (insights.ts) and the names the tree has not loaded.
    const [lens, setLens] = useState<Lens>(() => lensOf(props.lens));
    const lensRef = useRef<Lens>(lens);
    lensRef.current = lens;
    // Whether a simulation ended as another lens was chosen: both are told in one go.
    const leftSimulation = useRef(false);
    const [insightsState, setInsights] = useState<InsightsState>(IDLE);
    const insightsStatus = useRef<InsightsState['status']>('idle');
    const indexRef = useRef<InsightsIndex | null>(null);
    const insightsAsk = useMemo(latest, []);
    const recount = useMemo(recounter, []);
    // What reads them, for what is written above it (loadInsights).
    const readInsightsAgain = useRef<() => Promise<void>>(() => Promise.resolve());
    const [names, setNames] = useState<Record<number, string>>({});
    const naming = useRef(new Set<number>());
    const namedPaths = useRef<Record<number, number[]>>({});
    // The competencies picked for the bulk dock, for a manager only (usebulk.ts; the selection variant, Design System D129).
    const multiselect = framework.canmanage;
    const bulkHost = useRef<BulkHost | null>(null);
    const several = useBulk(framework.id, tree, bulkHost, {stacked, linking});
    const {picked, pickedRef} = several;
    // The Tab stop of each pane as the pointer goes down, from which a range starts when nothing was picked before it.
    const stops = useRef<Record<Pane, string>>({outline: FRAMEWORK_ID, map: FRAMEWORK_ID});
    // The last press that picked: what follows it on the same item makes no double click.
    const pickpress = useRef<Press | null>(null);
    // What fills the panel, the checker, the lens's list or the picks, and where each was left (usefilling.ts).
    const checkButton = useRef<HTMLButtonElement>(null);
    const lensButton = useRef<HTMLButtonElement>(null);
    const dockmore = useRef<HTMLButtonElement>(null);
    const listButton = useRef<HTMLButtonElement>(null);
    const fillingHeading = useRef<HTMLHeadingElement>(null);
    // The panel's sheet, on a narrow workspace (usesheet.ts), lent what it needs further down; and the peek's button.
    const sheetHost = useRef<SheetHost | null>(null);
    const sheet = useSheet(stacked, sheetHost);
    const filling = useFilling({heading: fillingHeading, summary: summaryRef, listbutton: listButton, lensbutton: lensButton},
        several, {
            stacked, open: sheet.open,
            /**
             * Bring the sheet up for what fills it.
             *
             * @returns {void}
             */
            raise: () => sheet.raise('filled'),
            /**
             * Put it down once what filled it is over.
             *
             * @param {string} what What filled it.
             * @param {boolean} itself Whether nobody ended it.
             * @returns {void}
             */
            over: (what, itself) => sheet.lower('ended', what, itself),
        });
    const {selected: endFilling, checkRef, turnCheck} = filling;
    const {lower: lowerSheet} = sheet;
    const checker = filling.content.filling === 'checker';
    const checkerRef = useRef(checker);
    checkerRef.current = checker;
    // Whether the person is at the findings: the checker is open, or can be gone back to.
    const checking = checker || filling.content.ways.includes('checker');
    // How many times something was selected, and a competency asked for by its name: what is read for one says nothing to who
    // went on.
    const choices = useRef(0);
    const walks = useRef(0);
    // The panes' widths, the panel's rail and what of the panel stays from one competency to the next.
    const side = usePanes({
        saved: props.panes,
        layout: views.chosen,
        workspace: workspacewidth,
        sheet: sheet.open,
        content: filling.content,
        panes: panesBox,
        fallback: fillingHeading,
        onHide: filling.clear,
    });
    // What had the focus in the panel goes with what the panel stops showing, or with the panel. The last pick's cross is let go
    // of: the focus is the panes' again (usebulk.ts).
    const heldpanel = useHeldFocus((gone) => (gone.closest(PICKS_REGION) && pickedRef.current.ids.length === 0 ? null
        : side.refs.rail.current ?? side.refs.name.current ?? fillingHeading.current));
    const {measure, minimap, expanded} = kept;
    const peeks = peekDrawn(stacked, picked.ids.length, several.mode, linking);
    const stackedRef = useRef(stacked);
    stackedRef.current = stacked;
    // Asked for only while the panel shows it, or the peek.
    const usage = useUsage(props.usageaccess, side.describes || peeks);
    const {read: readUses, clear: clearUses} = usage;
    // The sections other plugins add, asked for only when the page says that one does.
    const {state: sectionsState, read: loadSections, clear: clearSections} =
        useSections(props.sections === true, side.describes);
    const usageRef = useRef(usage.state);
    usageRef.current = usage.state;
    // The items a change being confirmed touches (impact.ts).
    const [impact, setImpactState] = useState<Set<number>>(NO_IMPACT);
    // Every move, and whatever else changes an order (usemoves.ts); what it needs of the workspace is lent further down.
    const movesHost = useRef<MovesHost | null>(null);
    const moves = useMoves(labels, framework.id, mac, movesHost);
    const {question, wrote, busy} = moves;
    // What the dock does, with the window or the dialogue of it that is open (usebulkruns.ts); lent what it needs further down.
    const runsHost = useRef<RunsHost | null>(null);
    const runs = useBulkRuns(labels, framework.id, several, moves, runsHost);
    const {layer: bulk} = runs;
    // The deletion of one competency or of a structure (usedeletion.ts), and the question before a new competency erases a rule.
    const deletion = useDeletion(labels);
    const addquestion = useQuestion(labels, () => restoreFocus());
    // The rule of one competency (userule.ts), lent what it needs further down.
    const ruleHost = useRef<RuleHost | null>(null);
    const rules = useRule(labels, framework.id, moves, ruleHost);
    // What one competency is linked to (uselinks.ts), the same way.
    const linksHost = useRef<LinksHost | null>(null);
    const links = useLinks(labels, moves, linksHost);
    // What relates two competencies and undoes it (userelations.ts), and the lines that show it (usemaplines.tsx), each lent what
    // it needs further down.
    const relationsHost = useRef<RelationsHost | null>(null);
    const relations = useRelations(labels, framework.id, moves, relationsHost);
    const messagePressed = useSecondClick();
    const linesRef = useRef<MapLines | null>(null);
    const maplinesHost = useRef<MapLinesHost | null>(null);
    // Whether the person did anything since the last press that linked.
    const hand = useStill();
    // Where the last press on the panes began.
    const pressedAt = useRef({x: 0, y: 0});
    const movedid = movedIdOf(question, moveDialog);
    const whenMoveGone = useWhenGone(movedid);
    const movedRef = useRef<number | null>(null);
    movedRef.current = movedid;
    // The outline's rows, and the one a mouse drags (usetreedrag.ts), which is lent what it needs further down.
    const rows = useMemo(() => outlineRows(tree, framework.shortname), [tree, framework.shortname]);
    const rowsRef = useRef<OutlineRow[]>(rows);
    rowsRef.current = rows;
    const dragLayer = useRef<HTMLDivElement>(null);
    const dragHost = useRef<DragHost | null>(null);
    const {dragged, barred, ...drag} = useTreeDrag(listRef, dragLayer, dragHost, rows, moves.working);
    // What draws the tab again waits for the form, the name, the dialogue or the list that is open, or it would throw it away,
    // for a row being dragged, and for a move, one of the dock's runs or a structure's visibility being written, whose end nobody
    // would be told. And for whoever is linking, unless it is a place they asked for, which ends that (usePlaces()): the first they
    // chose would go without a word.
    const writes = useWrites();
    const layersRef = useRef(false);
    const windows = [moveDialog, question, bulk, keylist, usageWindow, deletion.layer, addquestion.layer, rules.layer, links.layer,
        sheet.layer];
    const layers = [editor, ...windows, barlayer];
    layersRef.current = [...layers, dragged].some((layer) => layer !== null);
    const {failure} = moves;
    const drawingwaits = useRedraw({
        /**
         * Whether something is open, or a write out.
         *
         * @returns {boolean} Whether it is.
         */
        busy: () => formRef.current !== null || layersRef.current || busy() || runs.busy() || deletion.busy() || rules.busy()
            || links.busy() || writes.busy() || link.on(),
        /**
         * Hand what went wrong with a move to the page's own messages, which outlive this workspace. What was asked to be drawn
         * is not held back for it: the person would find another structure's name dead until they closed a message.
         *
         * @returns {void}
         */
        before: () => {
            const words = failure();
            if (words !== null) {
                // Core draws it as markup.
                load('local_dimensions/central/toast')
                    .then((toast) => toast.add(escapeHtml(words), {type: 'danger', autohide: false})).catch(notifyError);
            }
        },
    }, [form, ...layers, dragged, moves.working, runs.working, deletion.working, rules.working, links.working, writes.working,
        linking]);
    const places = usePlaces(rootRef, barbuttons, labels, () => link.end(true));
    const frombar = useBarFocus(rootRef, (place) => barbuttons[place].current
        ?? (place === 'menu' ? namebutton : viewbutton).current ?? namebutton.current);

    /**
     * Change the tree; the ref is what asynchronous work reads between renders.
     *
     * @param {Function} update From the current tree to the next.
     * @returns {void}
     */
    const commit = useCallback((update: (current: Tree) => Tree): void => {
        treeRef.current = update(treeRef.current);
        setTree(treeRef.current);
    }, []);

    /**
     * Read a parent's first page, or the page after the loaded ones.
     *
     * @param {number} parent The parent.
     * @param {boolean} append Whether to read the next page.
     * @returns {Promise} Resolves with the page.
     */
    const readPage = useCallback((parent: number, append: boolean): Promise<NodePage> =>
        browse(framework.id, parent, append ? (treeRef.current.branches[parent]?.ids.length ?? 0) : 0, pagesize),
    [framework.id, pagesize]);

    /**
     * Read a parent's children again, as many as were loaded (one page at least, and at least `atleast`, so a
     * competency moved or added past the loaded ones stays drawn), after a change among them.
     *
     * @param {number} parent The parent.
     * @param {number} atleast How many children must be loaded at least.
     * @returns {Promise} Resolves with them.
     */
    const readBranch = useCallback(async(parent: number, atleast: number = 1): Promise<NodePage> => {
        const wanted = Math.max(treeRef.current.branches[parent]?.ids.length ?? 0, atleast, 1);
        const items: StructureNode[] = [];
        let total = 0;
        do {
            const page = await browse(framework.id, parent, items.length, PAGE_MAX);
            items.push(...page.items);
            total = page.total;
            if (page.items.length === 0) {
                break;
            }
        } while (items.length < Math.min(wanted, total));
        return {items: items.slice(0, Math.max(wanted, pagesize)), total};
    }, [framework.id, pagesize]);

    const branches = useBranches({
        labels, rootname: framework.shortname, tree, treeRef, commit, read: readPage, again: readBranch,
        /**
         * Whether the map draws a parent's children though the tree has it closed.
         *
         * @param {number} parent The parent.
         * @returns {boolean} Whether it does.
         */
        onboard: (parent) => onboard() || parent === aloneRef.current,
    });
    const {asked, open: openRead, read: readUnder, load: loadPage, next: readOn, miss} = branches;

    /**
     * Read a parent's children again, and put them.
     *
     * @param {number} parent The parent.
     * @param {number} atleast How many children must be loaded at least.
     * @returns {Promise} Resolves once in the tree.
     */
    const reloadBranch = useCallback(async(parent: number, atleast: number = 1): Promise<void> => {
        const page = await readBranch(parent, atleast);
        commit((current) => insertChildren(current, parent, page));
    }, [commit, readBranch]);

    /**
     * Refresh a parent's own fields (whether it still has children), unless it is the framework.
     *
     * @param {number} parent The parent.
     * @returns {Promise} Resolves once in the tree.
     */
    const refreshParent = useCallback(async(parent: number): Promise<void> => {
        if (parent === ROOT) {
            return;
        }
        const answer = await getNode(parent);
        if (answer.found && answer.node) {
            const fresh = answer.node;
            commit((current) => putFresh(current, fresh));
        }
    }, [commit]);

    const reads = useBoardReads({
        active: board, only: mapview.only, tree, treeRef, commit, pagesize, ledger: branches.ledger, lost: branches.adrift,
        lostNow: branches.adriftNow, strand: branches.strand,
        /**
         * Ask for several pages in one request.
         *
         * @param {Array} pages The pages.
         * @returns {Promise} Resolves with what became of each.
         */
        browse: (pages) => browseMany(framework.id, pages, pagesize),
        reload: reloadBranch,
    });

    /**
     * Load further pages of a branch that is loaded until a child is among them, or there are no more. One whose next page brings
     * nothing that was not there, as when somebody moves its competencies meanwhile, is read once more from its start.
     *
     * @param {number} parent The parent.
     * @param {number} child The child.
     * @returns {Promise} Resolves once it is, or the branch is exhausted.
     */
    const reachChild = useCallback(async(parent: number, child: number): Promise<void> => {
        let again = true;
        while (!branchHas(treeRef.current, parent, child)) {
            const branch = treeRef.current.branches[parent];
            if (!branch || branch.ids.length >= branch.total) {
                break;
            }
            await loadPage(parent, true);
            if ((readOf(treeRef.current, parent) ?? 0) <= branch.ids.length) {
                if (!again) {
                    break;
                }
                again = false;
                await reloadBranch(parent, branch.total);
            }
        }
    }, [loadPage, reloadBranch]);

    /**
     * Load every branch along a competency's path, further pages too, until it is among them, and open none.
     *
     * @param {number} id The competency.
     * @param {Array} pathids Its ancestors, root first.
     * @returns {Promise} Resolves once it is in the tree (or its branch is exhausted).
     */
    const loadPath = useCallback(async(id: number, pathids: number[]): Promise<void> => {
        const chain = [ROOT, ...pathids];
        for (let index = 0; index < chain.length; index++) {
            const parent = chain[index];
            const child = index + 1 < chain.length ? chain[index + 1] : id;
            if (!hasBranch(treeRef.current, parent)) {
                await loadPage(parent, false);
            }
            await reachChild(parent, child);
        }
    }, [loadPage, reachChild]);

    /**
     * Make a competency drawable: load every branch along its path and open its ancestors.
     *
     * @param {number} id The competency.
     * @param {Array} pathids Its ancestors, root first.
     * @returns {Promise} Resolves once it is on the canvas (or its branch is exhausted).
     */
    const ensureVisible = useCallback(async(id: number, pathids: number[]): Promise<void> => {
        await loadPath(id, pathids);
        commit((current) => expandPath(current, pathids));
    }, [commit, loadPath]);

    /**
     * Load what the panel shows beyond the node: where it is used, which waits until it is shown, and what it is related
     * to, which the map draws too; each by itself.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    const loadSelection = useCallback((id: number): void => {
        readUses(id);
        loadRelated(id);
    }, [readUses, loadRelated]);

    /**
     * Select a competency, or the framework with null, and keep it in the address. A selection ends what fills the panel,
     * or leaves the way back to it, unless that is what led to it (panelstate.ts).
     *
     * @param {number|null} id The competency.
     * @param {string} cause How it came to be selected: by the person, by what fills the panel, or by what became of the one
     *     selected until now.
     * @returns {void}
     */
    const choose = useCallback((id: number | null, cause: Exclude<Cause, 'displaced'> = 'chosen'): void => {
        choices.current++;
        if (id !== selectedRef.current) {
            // It is of the competency selected until now, which may be gone.
            setUsageWindow(null);
        }
        selectedRef.current = id;
        setSelected(id);
        if (id !== null && (apart() || aloneRef.current !== null)) {
            // The tree beside has the current one in sight, whatever it had closed; the map alone opens nothing there. One branch
            // alone may be of one that the tree has closed, as another arrangement may have what it has.
            commit((current) => expandPath(current, ancestors(current, id)));
        }
        endFilling(cause);
        rememberSelection(id);
        clearRelated();
        if (id === null) {
            clearUses();
            clearSections();
            return;
        }
        loadSelection(id);
        loadSections(id, false);
    }, [clearRelated, clearUses, clearSections, commit, endFilling, loadSelection, loadSections, apart]);

    // One branch alone on the map (usebranchalone.ts), lent what it needs further down.
    const alone = useBranchAlone({
        labels, view: mapview, show: arranged.show, tree, treeRef, selected, adrift: branches.adrift, carried: carriedonly,
        restored, drawn: panes.map,
    }, aloneHost);
    const {gone: branchEnds, leaveNetwork} = alone;
    // What stands on the network where it has no card.
    const statePlace = useRef<HTMLElement | null>(null);
    // The network of relations (usenetworkmap.ts).
    const network = useNetworkMap({
        labels, frameworkid: framework.id, on: arranged.drawn === 'network', view: mapview, show: arranged.show, tree,
        insights: insightsState, current: selected, related,
        /**
         * Read the structure's relations again.
         *
         * @returns {void}
         */
        reread: () => {
            readInsightsAgain.current().catch(notifyError);
        },
    });
    const {drawing, gone: networkLoses} = network;
    /**
     * Tell the branch that stands alone, the network and the marks of a simulation that some competencies are not there any more,
     * before they leave the tree.
     *
     * @param {Array} ids The competencies.
     * @returns {void}
     */
    const branchGone = useCallback((ids: number[]): void => {
        branchEnds(ids);
        networkLoses(ids);
        forgetMarks(ids, treeRef.current);
    }, [branchEnds, networkLoses, forgetMarks]);
    /**
     * Say that nobody knows who is related, to somebody who was led to a competency. One who has the focus nowhere has it where the
     * relations are asked for again.
     *
     * @returns {void}
     */
    const tellUnread = useCallback((): void => {
        announce(labels.hubv2_network_failed);
        if (document.activeElement === null || document.activeElement === document.body) {
            statePlace.current?.focus();
        }
    }, [announce, labels]);
    // What each pane draws: a board has what the tree beside it has closed, and a branch alone what the map was left with.
    const {items: mapitems, only, tree: maptree, plan, drawn: mapdrawn, intree: drawn, order: maporder, stops: stopsOf, lead,
        has: onmap} = useMapView({tree, treeRef, view: mapview, show: alone.led, adrift: branches.adrift, rtl, network,
        kept: arranged.kept, untold: tellUnread});
    const mapshape = useFramedShape(shapeOf({arrangement, only: mapview.only}), network.framed);

    /**
     * Reveal a competency, select it and centre the canvas on it. One that is gone is said to be, the panel left as it is, and
     * the insights, whose lists may still name it, are read again.
     *
     * @param {number} id The competency.
     * @param {Array|null} pathids Its ancestors, root first, null when the server does not know it.
     * @param {string} cause How it comes to be selected.
     * @param {object|null} walk What walks to a finding.
     * @returns {Promise} Resolves with whether it was gone to.
     */
    const reveal = useCallback((id: number, pathids: number[] | null, cause: Exclude<Cause, 'displaced'> = 'chosen',
        walk: Walk | null = null): Promise<boolean> =>
        goTo(id, pathids, {
            open: ensureVisible,
            /**
             * Where it is now.
             *
             * @param {number} asked The competency.
             * @returns {Promise} Resolves with those above it, null for one that is gone.
             */
            find: (asked) => getNode(asked).then((answer) => (answer.found ? answer.pathids ?? [] : null)),
            /**
             * Whether the tree has it now.
             *
             * @param {number} asked The competency.
             * @returns {boolean} Whether it does.
             */
            has: (asked) => !!treeRef.current.nodes[asked],
            /**
             * Select it and centre the map on it.
             *
             * @param {number} found The competency.
             * @returns {void}
             */
            select: (found) => {
                // Nobody waits for a card that none of what the map can show has.
                centreOn.current = lead(found) ? competencyKey(found) : null;
                centreFor.current = walk;
                choose(found, cause);
                lowerSheet('led');
            },
            /**
             * Say that it is gone, where everybody sees and hears it, and read again what named it.
             *
             * @returns {void}
             */
            gone: () => {
                tellGone(labels);
                if (insightsStatus.current !== 'idle') {
                    readInsightsAgain.current().catch(notifyError);
                }
            },
            still: walk?.still,
        }), [choose, ensureVisible, labels, lead, lowerSheet]);

    /**
     * Place a competency again after it changed parent: reload both branches, refresh both parents
     * and reveal it where it now is. Its own children are forgotten: their depth, and so their
     * taxonomy, changed.
     *
     * @param {number} id The competency.
     * @param {number} oldparent Its parent before.
     * @param {object} answer Its fresh node and path.
     * @returns {Promise} Resolves once placed.
     */
    const relocate = useCallback(async(id: number, oldparent: number, answer: NodeAnswer): Promise<void> => {
        const fresh = answer.node as StructureNode;
        commit((current) => forgetBranch(current, id));
        await reloadBranch(oldparent);
        await refreshParent(oldparent);
        if (hasBranch(treeRef.current, fresh.parentid)) {
            await reloadBranch(fresh.parentid);
        }
        await refreshParent(fresh.parentid);
        // One the form moved while its finding is being mended is the finding's still.
        await reveal(id, answer.pathids ?? [], selectedRef.current === id ? 'followed' : 'chosen');
    }, [commit, refreshParent, reloadBranch, reveal]);

    /**
     * Put a competency as it was just read: whoever reads one again puts it here. One with more children than its branch has, or
     * fewer, is put with them once they are read (recount.ts); one of those that was selected and is gone is described no more.
     *
     * @param {object} fresh The competency, where the tree has it.
     * @returns {void}
     */
    const putAgain = useCallback((fresh: StructureNode): void => {
        /**
         * Describe nobody, when who was described is gone with its branch.
         *
         * @returns {null} Nothing.
         */
        const describe = (): null => {
            if (selectedRef.current !== null && !treeRef.current.nodes[selectedRef.current]) {
                choose(null, 'followed');
            }
            return null;
        };
        const isold = isBranchOld(treeRef.current, fresh);
        const reading = recount.put(fresh, {treeRef, commit, read: readBranch});
        if (reading) {
            track('refresh', reading).then(describe).catch(notifyError);
        } else if (isold) {
            describe();
        }
    }, [choose, commit, readBranch, recount]);

    /**
     * Refresh one competency after a dialogue changed it; one the form moved is placed again, one
     * that is gone is removed.
     *
     * @param {number} id The competency.
     * @returns {Promise} Resolves once refreshed.
     */
    const refreshNode = useCallback(async(id: number): Promise<void> => {
        const answer = await getNode(id);
        const known = treeRef.current.nodes[id];
        if (!answer.found || !answer.node) {
            branchGone([id]);
            commit((current) => removeNode(current, id));
            if (selectedRef.current === id) {
                choose(null, 'followed');
            }
            return;
        }
        if (known && known.parentid !== answer.node.parentid) {
            await relocate(id, known.parentid, answer);
            return;
        }
        putAgain(answer.node);
        if (selectedRef.current === id) {
            loadSelection(id);
        }
    }, [branchGone, choose, commit, loadSelection, putAgain, relocate]);

    /**
     * Read one competency's own numbers again: the panel was told another number of courses than the tree has, and the
     * card on the map says the tree's. What the panel shows is not read again for it.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    const refreshNumbers = useCallback((id: number): void => {
        track('refresh', getNode(id)).then((answer) => {
            const fresh = answer.found ? answer.node : undefined;
            if (fresh && treeRef.current.nodes[id]?.parentid === fresh.parentid) {
                putAgain(fresh);
            }
            return null;
        }).catch(notifyError);
    }, [putAgain]);

    /**
     * Open a competency's children, loading them the first time. Opening one already open, or one
     * whose first page is on its way, does nothing, so a key repeated while the page loads asks once.
     * On a board what is read is what is open, and the tree beside is left as it is.
     *
     * @param {number} id The competency.
     * @param {boolean} onmap Whether it was opened on the map, which then brings the children into view.
     * @returns {void}
     */
    const openBranch = useCallback((id: number, onmap: boolean = false): void => {
        const under = onmap && onboard();
        /**
         * Whether its children are there.
         *
         * @returns {boolean} Whether they are.
         */
        const isOpen = (): boolean => (under ? hasBranch : isExpanded)(treeRef.current, id);
        // One that is on its way keeps the wait of the press that asked for it: the map still brings its children into view.
        if (isOpen() || asked(id)) {
            return;
        }
        if (onmap && panesRef.current.map) {
            glide.press({key: competencyKey(id), done: isOpen});
            settleReveal();
            revealing.current = id;
            track('reveal', new Promise<void>((resolve) => {
                revealed.current = resolve;
            })).catch(notifyError);
        }
        (under ? readUnder : openRead)(id).catch(notifyError).finally(() => {
            // One that was refused opens nothing, so nothing is drawn to bring into view.
            if (!isOpen()) {
                glide.forget(competencyKey(id));
                if (revealing.current === id) {
                    settleReveal();
                }
            }
        });
    }, [asked, openRead, readUnder, onboard, glide]);

    /**
     * Close a competency's children; they stay loaded.
     *
     * @param {number} id The competency.
     * @param {boolean} onmap Whether it was closed on the map.
     * @returns {void}
     */
    const closeBranch = useCallback((id: number, onmap: boolean = false): void => {
        if (onmap) {
            glide.press({
                key: competencyKey(id),
                /**
                 * Whether it is closed.
                 *
                 * @returns {boolean} Whether it is.
                 */
                done: () => !isExpanded(treeRef.current, id),
            });
        }
        commit((current) => setExpanded(current, id, false));
    }, [commit, glide]);

    /**
     * Open or close a competency's children, as the outline's chevron or a card's button asks.
     *
     * @param {number} id The competency.
     * @param {boolean} onmap Whether it was asked on the map.
     * @returns {void}
     */
    const toggle = useCallback((id: number, onmap: boolean = false): void => {
        if (isExpanded(treeRef.current, id) && !(onmap && onboard())) {
            closeBranch(id, onmap);
        } else {
            openBranch(id, onmap);
        }
    }, [closeBranch, openBranch, onboard]);

    /**
     * Open or close a competency's children from its card on the map.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    const toggleOnMap = useCallback((id: number): void => toggle(id, true), [toggle]);

    /**
     * Load a parent's next page of children, or what was lost of them.
     *
     * @param {number} parent The parent.
     * @returns {void}
     */
    const loadMore = useCallback((parent: number): void => {
        readOn(parent).catch(notifyError);
    }, [readOn]);

    /**
     * Have the first of what a "load more" card brings stand where that card was as it was pressed, until it has come or was lost.
     *
     * @param {number} parent The parent.
     * @param {Promise} reading What reads it.
     * @returns {Promise} The same.
     */
    const holdMore = useCallback(<T, >(parent: number, reading: Promise<T>): Promise<T> => {
        /**
         * Those that are there now.
         *
         * @returns {Array} The competencies.
         */
        const read = (): number[] => treeRef.current.branches[parent]?.ids ?? [];
        const [before, key] = [read().length, moreKey(parent)];
        /**
         * Whether more of them are.
         *
         * @returns {boolean} Whether they are.
         */
        const done = (): boolean => read().length > before;
        glide.press({
            key, done,
            /**
             * The first of those it brought.
             *
             * @returns {string} Its key.
             */
            lands: () => competencyKey(read()[before]),
        });
        return reading.finally(() => (done() ? undefined : glide.forget(key)));
    }, [glide]);

    // Load a parent's next page of children from its card on the map, as its key does: the first of them has the focus of the card
    // it stands in the place of, and the map does not go to where the focus would fall back to.
    const moreRef = useRef<(parent: number) => void>(() => undefined);
    const loadMoreOnMap = useCallback((parent: number): void => moreRef.current(parent), []);

    /**
     * Close what may be opened while a move is written or a branch is read, before something else takes the person's attention: the
     * palette, a menu, the usage window, the list of the keys, the toolbar of a relation's line, the search of one to relate, the
     * sheet.
     *
     * @returns {void}
     */
    const closeLayers = (): void => {
        setPalette(false);
        setMenu(null);
        setUsageWindow(null);
        setBarlayer(null);
        setKeylist(null);
        linesRef.current?.close();
        link.closed();
        sheet.lower('asked');
    };

    /**
     * Read the framework's insights; only the newest request's answer is kept (insights.latest). The last answer
     * stays shown while a newer one loads, and a failure keeps it too, beside the message and its retry.
     *
     * @returns {Promise} Resolves once answered or failed, never rejects.
     */
    const loadInsights = useCallback((): Promise<void> => {
        const ticket = insightsAsk.begin();
        insightsStatus.current = 'loading';
        setInsights((current) => ({status: 'loading', index: current.index}));
        // A rule that is changed is judged with the children there are: an answer that comes while those are read waits for them.
        const read = track('insights', recount.after(readInsights(framework.id))).then((answer) => {
            if (!insightsAsk.current(ticket)) {
                return undefined;
            }
            const before = indexRef.current;
            const index = indexInsights(answer);
            indexRef.current = index;
            insightsStatus.current = 'ready';
            setInsights({status: 'ready', index});
            keepMade(madeSince(madeRef.current, index.pairs));
            // The walk goes on from where it stood, among the findings as they are now.
            turnCheck((view) => ({...view, place: resume(before?.findings ?? [], index.findings, view.place)}));
            const total = index.findings.length;
            if (checkerRef.current && before && before.findings.length !== total) {
                announce(total === 0 ? labels.hubv2_checker_none : fillCount(labels, 'hubv2_findings', total));
            }
            return undefined;
        }, () => {
            if (insightsAsk.current(ticket)) {
                insightsStatus.current = 'failed';
                setInsights((current) => ({status: 'failed', index: current.index}));
            }
            return undefined;
        });
        insightsAsk.keep(read);
        return read;
    }, [framework.id, insightsAsk, labels, turnCheck, keepMade, recount]);
    readInsightsAgain.current = loadInsights;

    /**
     * Read the insights unless they are read or on their way: a lens or the checker asked for them.
     *
     * @returns {Promise} Resolves once there is an answer (or a failure), to a reading that was on its way as well.
     */
    const ensureInsights = useCallback((): Promise<void> => {
        if (insightsStatus.current === 'idle' || insightsStatus.current === 'failed') {
            loadInsights().catch(notifyError);
        }
        return insightsAsk.idle();
    }, [insightsAsk, loadInsights]);

    /**
     * What an action of the registry can change of what is said of the framework is read again: the insights when the
     * registry says it can change them (commands.ts `changes`) and they have been read at all, and the selection's
     * companion sections.
     *
     * @param {string} id The action.
     * @returns {void}
     */
    const rereadAfter = useCallback((id: ActionId): void => {
        if (specOf(id).changes && insightsStatus.current !== 'idle') {
            loadInsights().catch(notifyError);
        }
        // The companion sections may describe what the action changed: read the selection's again, keeping them meanwhile.
        if (specOf(id).changes && selectedRef.current !== null) {
            loadSections(selectedRef.current, true);
        }
    }, [loadInsights, loadSections]);

    /**
     * An action other than a move is done: what it can change is read again, and the last move is no longer the last thing
     * done, so it is not offered to be undone.
     *
     * @param {string} id The action.
     * @returns {void}
     */
    const settled = useCallback((id: ActionId): void => {
        wrote();
        rereadAfter(id);
    }, [rereadAfter, wrote]);

    /**
     * Ask for the names of competencies the panel's lists show and the tree has not loaded, a batch per request.
     *
     * @param {Array} ids The competencies shown.
     * @returns {void}
     */
    const need = useCallback((ids: number[]): void => {
        const missing = ids.filter((id) => id > 0 && !treeRef.current.nodes[id] && !naming.current.has(id)
            && namedPaths.current[id] === undefined);
        for (let start = 0; start < missing.length; start += NAME_BATCH) {
            const batch = missing.slice(start, start + NAME_BATCH);
            batch.forEach((id) => naming.current.add(id));
            track('names', getNodes(framework.id, batch)).then((answers) => {
                const found: Record<number, string> = {};
                answers.forEach((answer, position) => {
                    const id = batch[position];
                    // A competency gone meanwhile is named by a dash until the insights are read again.
                    found[id] = answer.found && answer.node ? answer.node.shortname : '-';
                    namedPaths.current[id] = answer.pathids ?? [];
                });
                setNames((current) => ({...current, ...found}));
                return null;
            }).finally(() => batch.forEach((id) => naming.current.delete(id))).catch(notifyError);
        }
    }, [framework.id]);

    /**
     * Mark the items a change being confirmed touches, unless the same are marked already.
     *
     * @param {Set} next The items, NO_IMPACT for none.
     * @returns {void}
     */
    const setImpact = useCallback((next: Set<number>): void => {
        setImpactState((current) => (sameImpact(current, next) ? current : next));
    }, []);

    /**
     * Mark the parents "Move to" would change while one is chosen in it; stable, as the dialogue's effect needs.
     *
     * @param {number|null} target The parent chosen, ROOT for the top level, null for none yet.
     * @returns {void}
     */
    const onMoveTarget = useCallback((target: number | null): void => {
        const source = movedRef.current !== null ? treeRef.current.nodes[movedRef.current] : undefined;
        setImpact(source && target !== null ? moveImpact(source.parentid, target) : NO_IMPACT);
    }, [setImpact]);

    /**
     * How much a card's sign stands over it in a simulation, in the map's coordinates.
     *
     * @returns {number} It, 0 while none is on.
     */
    const signRoom = (): number => (link.marking() ? SIGN_STANDS : 0);

    /**
     * The box of a card on the map, its toolbar's room above it included.
     *
     * @param {string} key The node's key.
     * @param {number} zoom The zoom it is to be seen at.
     * @returns {object|null} The box, in the map's coordinates, or null while it is not placed.
     */
    const boxOf = (key: string, zoom: number = flow.getZoom()): Rect | null => {
        const box = graphRef.current.boxes[key];
        if (!box) {
            return null;
        }
        // No card has a toolbar while a press means something else, and in a simulation each has a sign.
        const room = framework.canmanage && !link.on() ? toolbarRoom(zoom, stackedRef.current, rowroom.coarse, footed) : signRoom();
        return withOver(box, room);
    };

    /**
     * The box of a card alone, for a map too low for its toolbar as well. What it is in a simulation is part of it.
     *
     * @param {string} key The node's key.
     * @returns {object|null} The box, null while it is not placed.
     */
    const bareBox = (key: string): Rect | null => {
        const box = graphRef.current.boxes[key];
        return box ? withOver(box, signRoom()) : null;
    };

    /**
     * Pan the map, unless a node is already wholly visible and clear of what stands on the map (useframing.cardAim).
     *
     * @param {string} key The node's key.
     * @param {string} by Where one goes that is hidden: to the middle, or no further than it takes; and `still` for no nearer to
     *     what stands on the map than it is, as long as nothing of it is under that.
     * @returns {boolean} Whether the node has a place to go to.
     */
    const panTo = (key: string, by: 'middle' | 'least' | 'still' = 'middle'): boolean => {
        const bare = bareBox(key);
        if (bare) {
            showForKey(canvasRef.current, low, input.keys());
            /**
             * Its box at a zoom.
             *
             * @param {number} zoom The zoom.
             * @returns {object|null} The box.
             */
            const card = (zoom: number): Rect | null => boxOf(key, zoom);
            framing.go(by === 'still' ? stillAim(card, bare) : cardAim(card, bare, by)).catch(() => null);
        }
        return bare !== null;
    };

    /**
     * Go to a block of the board by its key: its head at the top of the map, with as much of it as there is room for.
     *
     * @param {string} key The key of the card that heads it.
     * @returns {boolean} Whether it is one, in a frame of its own.
     */
    const headOf = (key: string): boolean => {
        const frame = plan?.frames.find((one) => one.key === key);
        if (frame) {
            showForKey(canvasRef.current, low, input.keys());
            framing.go((from, {view, obstacles}) => blockTarget(frame, from, view, obstacles, rtl)).catch(() => null);
            mapStop.focusKey(key, false);
        }
        return frame !== undefined;
    };

    /**
     * Where something stands over the map.
     *
     * @param {string} selector What finds it.
     * @param {number} more How much further down it counts, in pixels.
     * @returns {object|null} The box, in pixels from the map's top left corner; null where it is not there.
     */
    const overMap = (selector: string, more: number = 0): Rect | null => {
        const [box, over] = ['.react-flow', selector].map((one) => canvasRef.current?.querySelector(one)?.getBoundingClientRect());
        return box && over
            ? {x: over.left - box.left, y: over.top - box.top, width: over.width, height: over.height + more} : null;
    };

    const order = useMemo(() => navOrder(tree), [tree]);

    // Whether a card gets the focus that it is owed since the map showed something else: that went back to where it was left.
    const owing = useRef(false);
    const mapStop = useRoving({
        order: maporder,
        tree,
        selected,
        container: canvasRef,
        item: NODE_SELECTOR,
        /**
         * The node an element draws.
         *
         * @param {HTMLElement} element The node wrapper.
         * @returns {string|undefined} Its key.
         */
        keyOf: (element) => element.dataset.id,
        /**
         * A node's element on the map.
         *
         * @param {string} key The node.
         * @returns {HTMLElement|null} Its wrapper, when it is drawn.
         */
        find: (key) => canvasRef.current?.querySelector<HTMLElement>(`${NODE_SELECTOR}[data-id="${key}"]`) ?? null,
        /**
         * Bring a node into view before it takes the focus.
         *
         * @param {string} key The node.
         * @param {boolean} pan Whether the viewport may move.
         * @returns {boolean} Whether there is nothing left to bring.
         */
        beforeFocus: (key, pan) => !pan || panTo(key, owing.current ? 'still' : 'middle'),
        onEnter: panTo,
    });

    const outlineStop = useRoving({
        order,
        tree,
        selected,
        container: listRef,
        item: ROW_SELECTOR,
        /**
         * The item a row draws.
         *
         * @param {HTMLElement} element The row.
         * @returns {string|undefined} Its key.
         */
        keyOf: (element) => element.dataset.key,
        /**
         * An item's row in the outline.
         *
         * @param {string} key The item.
         * @returns {HTMLElement|null} Its row, when it is drawn.
         */
        find: (key) => listRef.current?.querySelector<HTMLElement>(`[data-key="${key}"]`) ?? null,
    });

    /**
     * Focus an item in the pane that takes the focus after a command: the outline when it is drawn,
     * the real tree, else the map.
     *
     * @param {string} key The item's key.
     * @param {boolean} pan Whether the map pans to it (not when the caller has just centred on it).
     * @returns {void}
     */
    const focusItem = (key: string, pan: boolean = true): void => {
        if (panesRef.current.outline) {
            outlineStop.focusKey(key);
        } else {
            mapStop.focusKey(key, pan);
        }
    };

    /**
     * Read competencies and pages of children for "Move to".
     *
     * @param {object} ask What to read.
     * @returns {Promise} Resolves with the answers.
     */
    const readPlaces = useCallback((ask: ReadAsk) => readForMove(framework.id, ask), [framework.id]);

    /**
     * Run what asks the server before its dialogue, one at a time: a second press meanwhile, when the control is still
     * within reach, does nothing. The same rule as oneAtATime() of amd/src/central/question.js.
     *
     * @param {Function} ask What asks; its promise settles once it is over, whichever way.
     * @returns {Promise} Resolves with its answer, or with false at once while another is not over.
     */
    const askOnce = async<T, >(ask: () => Promise<T>): Promise<T | false> => {
        if (asking.current) {
            return false;
        }
        const run = {};
        asking.current = run;
        try {
            return await ask();
        } finally {
            if (asking.current === run) {
                asking.current = null;
            }
        }
    };

    /**
     * Move a competency to a place: the one door of every way of moving one, by the mouse or by the keyboard. Nothing may be
     * open but what this answers. What is refused, asked about or told is moves.ts's to decide, from a fresh reading.
     *
     * @param {number} id The competency.
     * @param {object} place Where to.
     * @param {Array} agreed The parents whose rule the person was told will be erased.
     * @returns {void}
     */
    const moveTo = (id: number, place: Place, agreed: number[] = []): void => {
        const ask = moveAsk(treeRef.current, id, place, agreed);
        if (ask) {
            moves.move(ask).catch(notifyError);
        }
    };

    /**
     * Answer the question of a move, or take what "Move to" was given.
     *
     * The same place answered is the same move, an Undo's included; another one is a move of its own.
     *
     * @param {number} id The competency.
     * @param {object} place The place.
     * @param {Array} agreed The parents whose rule the dialogue named.
     * @returns {void}
     */
    const commitMove = (id: number, place: Place, agreed: number[]): void => {
        const asked = question?.ask;
        closeMoveDialog('answered');
        link.placed(id);
        if (asked && asked.place === place) {
            moves.move({...asked, agreed}).catch(notifyError);
        } else {
            moveTo(id, place, agreed);
        }
    };

    /**
     * Close "Move to", opened from a menu or as a question.
     *
     * @param {string} end How the question ended, when it was one.
     * @returns {void}
     */
    const closeMoveDialog = (end: QuestionEnd): void => {
        setMoveDialog(null);
        moves.closeQuestion(end);
        setImpact(NO_IMPACT);
    };

    const thereHost = useRef<ThereHost | null>(null);
    const onceThere = useOnceThere(thereHost);
    /**
     * Whether an item is one of the network's that the tree has not read: whatever is done to it waits for that.
     *
     * @param {number} id The competency, or ROOT.
     * @param {string} from The pane it was pressed in.
     * @returns {boolean} Whether it is.
     */
    const isUnread = (id: number, from: Pane): boolean => from === 'map' && network.on && id !== ROOT
        && !treeRef.current.nodes[id];

    /**
     * Act on an item picked by click, Enter or Space in either pane: select it, or have it be one of two while a press links them.
     * A selection made in the outline brings its node into the map's view.
     *
     * @param {number} id The competency, ROOT for the framework.
     * @param {string} from The pane it was picked in.
     * @param {boolean} echo Whether it is the press before it once more: a key held, or the second of a double click.
     * @returns {void}
     */
    const activate = (id: number, from: 'outline' | 'map', echo: boolean = false): void => {
        actIn(from);
        if (isUnread(id, from)) {
            onceThere(id, () => activate(id, from, echo));
            return;
        }
        if (link.press(id, from, echo)) {
            return;
        }
        choose(id === ROOT ? null : id);
        if (id !== ROOT && stacked && tellsWay()) {
            announce(labels.hubv2_sheet_hint);
        }
        if (from === 'outline' && panesRef.current.map) {
            panTo(itemKey(id));
        }
    };

    /**
     * React to a selection by click, as React Flow reports it.
     *
     * @param {object} changes The changes, a NodeChangeset.
     * @returns {void}
     */
    const onNodesChange = (changes: NodeChangeset<CanvasNode>): void => {
        if (link.on()) {
            // A press on the empty map lets go of nobody, and one on a card was taken before (takeLink()).
            return;
        }
        const selections = changes.getByType('select');
        const picked = selections.find((change) => change.selected);
        if (picked) {
            const id = picked.id === FRAMEWORK_ID ? ROOT : competencyOf(picked.id);
            if (id === null) {
                return;
            }
            activate(id, 'map');
            return;
        }
        const unselected = selections.some((change) => !change.selected);
        if (unselected) {
            choose(null);
        }
    };

    /**
     * A competency's name as the tree has it, or as it was read for the panel's lists or for a relation's line, or as a hit of the
     * search for one to relate had it.
     *
     * @param {number} id The competency.
     * @returns {string} The name, empty when it is not known.
     */
    const nameNow = (id: number): string => treeRef.current.nodes[id]?.shortname ?? network.nodeOf(id)?.shortname ?? names[id]
        ?? linesRef.current?.nameOf(id) ?? link.known(id)?.shortname ?? '';

    /**
     * Show a competency where a move left it: the tree changed once, its branch opened, the competency current and in view.
     *
     * The focus goes to it from the panes, the message or nothing; a person who went on to the search or the panel while the
     * move was out keeps it. One who goes on giving others their parent is taken nowhere, and the message tells them of this one:
     * the next Enter is for whom they are on. What is asked of a competency newly selected is not asked again of the one selected
     * already. Whoever is chosen below it, or waits there for a move, goes along (landing.ts).
     *
     * @param {object} placed What was read of it.
     * @param {boolean} joined Whether it has another parent than before, which the map moves to.
     * @returns {Promise} Resolves once it is in the tree.
     */
    const land = async(placed: Placed, joined: boolean): Promise<void> => {
        const {id} = placed.node;
        const {tree: next, lost} = await landing(() => treeRef.current, placed,
            (other) => link.holds().includes(other) || moves.holds(other),
            (parent, from) => browse(framework.id, parent, from, pagesize));
        link.lost(lost);
        if (link.wentOn(id)) {
            commit(() => next);
            return;
        }
        centreOn.current = competencyKey(id);
        centreQuietly.current = !mayTakeFocus(document.activeElement, rootRef.current);
        centreLeast.current = link.on();
        centreStill.current = !joined || centreLeast.current;
        commit(() => next);
        if (missingBranches(treeRef.current, placed.pathids).length > 0 || !treeRef.current.nodes[id]
            || placed.pathids.some((above) => !treeRef.current.nodes[above])) {
            await ensureVisible(id, placed.pathids);
        }
        // One that left the branch that stands alone takes the map along.
        if (!lead(id)) {
            centreOn.current = null;
        }
        if (selectedRef.current !== id) {
            choose(id);
        }
        setLanded((current) => ({key: competencyKey(id), serial: (current?.serial ?? 0) + 1}));
    };

    /**
     * Describe the framework when the competency selected is in the tree no more.
     *
     * @returns {void}
     */
    const deselectGone = (): void => {
        if (selectedRef.current !== null && !treeRef.current.nodes[selectedRef.current]) {
            choose(null, 'followed');
        }
    };

    /**
     * Read a competency again and, for as long as they are gone, those above it, then the branch of the first that is there.
     *
     * @param {number} id The competency, ROOT for the top level.
     * @returns {Promise} Resolves once in the tree.
     */
    const rereadFrom = async(id: number): Promise<void> => {
        let at = id;
        while (at !== ROOT) {
            const above = treeRef.current.nodes[at]?.parentid ?? ROOT;
            await refreshNode(at);
            if (treeRef.current.nodes[at]) {
                break;
            }
            at = above;
        }
        if (hasBranch(treeRef.current, at)) {
            await reloadBranch(at);
        }
    };

    /**
     * Take a competency the server no longer has out of the tree, with those above it that are gone too, and read again
     * the branch they were in.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    const dropGone = (id: number): void => {
        const chosen = link.holds().filter((held) => isWithin(treeRef.current, held, id));
        track('refresh', (async() => {
            await rereadFrom(id);
            if (!treeRef.current.nodes[id]) {
                link.gone(chosen);
            }
            deselectGone();
            setCount(await countCompetencies(framework.id));
            settled('delete');
        })()).catch(notifyError);
    };

    /**
     * Take several competencies the server no longer has out of the tree at once, and read again the branches they were in. Those
     * that somebody moved are put where they are now in the same change, and the branches they joined are read again too.
     *
     * @param {Array} ids The competencies.
     * @param {Array} moved The others, as they are now.
     * @returns {Promise} Resolves once read, or once told that it could not be.
     */
    const dropMissing = (ids: number[], moved: StructureNode[] = []): Promise<void> => {
        const parents = [...new Set(ids.map((id) => treeRef.current.nodes[id]?.parentid ?? ROOT))];
        branchGone(ids);
        commit((current) => moved.reduce(followMove, ids.reduce(removeNode, current)));
        deselectGone();
        return track('refresh', (async() => {
            for (const parent of parents) {
                await rereadFrom(parent);
            }
            for (const parent of new Set(moved.map((node) => node.parentid))) {
                if (hasBranch(treeRef.current, parent)) {
                    await reloadBranch(parent);
                }
            }
            deselectGone();
            setCount(await countCompetencies(framework.id));
            settled('delete');
        })()).catch(notifyError);
    };

    /**
     * Show a competency as it was just read. One that somebody moved goes where it is now, and nobody is taken there.
     *
     * @param {object} fresh The competency.
     * @returns {void}
     */
    const putRead = (fresh: StructureNode): void => {
        const known = treeRef.current.nodes[fresh.id];
        if (known && known.parentid === fresh.parentid) {
            putAgain(fresh);
        } else if (known) {
            dropMissing([], [fresh]).catch(notifyError);
        }
    };

    /**
     * Whether a competency may be added under a parent, read again just before (addunder.ts): core resets the parent's rule, so one
     * that has a rule now is asked about first. One that is gone is said to be, and leaves the tree; of a structure that cannot be
     * read nothing is said to be gone.
     *
     * @param {number} parent The parent, ROOT for the top level.
     * @returns {Promise} Resolves with whether to go on.
     */
    const mayAddUnder = async(parent: number): Promise<boolean> => {
        if (parent === ROOT) {
            return true;
        }
        const now = addUnder(await track('rule', readPlaces(askUnder(parent))));
        switch (now.kind) {
            case 'go':
                return true;
            case 'ask':
                return addquestion.ask({
                    title: labels['tool_lp:addcompetency'],
                    body: fill(labels['tool_lp:addingcompetencywillresetparentrule'], now.name),
                    yes: labels['core:continue'],
                });
            default: {
                // Core draws it as markup.
                const words = now.kind === 'gone' ? labels.competency_add_parent_gone
                    : escapeHtml(fill(labels.hubv2_add_unread, nameNow(parent)));
                if (now.kind === 'gone') {
                    dropGone(parent);
                }
                await (await load('local_dimensions/central/toast')).add(words, {type: 'danger'});
                return false;
            }
        }
    };

    /**
     * Show a competency the form created: its parent's children read again, the count, and itself revealed. The parent
     * is the one it was saved under, which the person may have changed in the form, and whose rule core has reset.
     *
     * @param {number} asked The parent the form was opened for, ROOT for the top level.
     * @param {number} id The competency, 0 when the server did not name it.
     * @returns {void}
     */
    const showCreated = (asked: number, id: number): void => {
        track('refresh', (async() => {
            const answer: NodeAnswer = id ? await getNode(id) : {found: false};
            const parentid = answer.node?.parentid ?? asked;
            await refreshParent(parentid);
            if (hasBranch(treeRef.current, parentid)) {
                await reloadBranch(parentid);
            }
            setCount(await countCompetencies(framework.id));
            if (answer.found) {
                await reveal(id, answer.pathids ?? []);
            }
            announce(answer.node ? fill(labels.hubv2_editor_created, answer.node.shortname) : labels['core:changessaved']);
            settled('addchild');
        })()).catch(notifyError);
    };

    /**
     * Open the form's window, or close it with null.
     *
     * @param {object|null} next The form.
     * @returns {void}
     */
    const showForm = (next: FormState | null): void => {
        formRef.current = next;
        setForm(next);
    };

    /**
     * Open the competency form: an edit of a competency, or a new child (of the framework with null). One at a time:
     * a press while it is open, or on its way there, opens no other.
     *
     * @param {object|null} node The competency to edit, or null.
     * @param {object|null} parent The new competency's parent, or null for the top level.
     * @param {string} section The field it is opened at; its beginning when left out.
     * @returns {void}
     */
    const openForm = (node: StructureNode | null, parent: StructureNode | null, section?: string): void => {
        if (formRef.current) {
            return;
        }
        const args = node
            ? {competencyframeworkid: framework.id, id: node.id, parentid: node.parentid}
            : {competencyframeworkid: framework.id, id: 0, parentid: parent ? parent.id : ROOT};
        const title = labels[node ? 'tool_lp:editcompetency' : 'tool_lp:addcompetency'];
        // What the last save said goes, so that the same words are a change again, which is what is read.
        announce('');
        askOnce(async() => {
            if (!node && !await mayAddUnder(args.parentid)) {
                return;
            }
            showForm({
                formclass: FORM_CLASS,
                title,
                args,
                section,
                item: node ? competencyKey(node.id) : parentKey(args.parentid),
                /**
                 * Show what was saved in the tree, on the map and in the panel.
                 *
                 * @param {*} answer What the form answered.
                 * @returns {void}
                 */
                saved: (answer) => {
                    // The form has the parent too.
                    wrote(node ? [node.id] : []);
                    // The panel may name what was saved beside another competency: among its related ones, for one.
                    if (selectedRef.current !== null && selectedRef.current !== node?.id) {
                        loadSelection(selectedRef.current);
                    }
                    if (node) {
                        track('refresh', refreshNode(node.id)).then(() => {
                            announce(labels['core:changessaved']);
                            settled('edit');
                            return undefined;
                        }).catch(notifyError);
                        return;
                    }
                    showCreated(args.parentid, Number((answer as {competencyid?: unknown} | null)?.competencyid) || 0);
                },
            });
        }).catch(notifyError);
    };

    /**
     * Open the window of a competency's rule, unless something else is on its way to its dialogue: that would open over it.
     *
     * @param {object} node The competency.
     * @returns {void}
     */
    const editRule = (node: StructureNode): void => {
        if (!asking.current) {
            rules.ask(node);
        }
    };

    /**
     * Open the window of what a competency is linked to, unless something else is on its way to its dialogue.
     *
     * @param {object} node The competency.
     * @returns {void}
     */
    const openLinks = (node: StructureNode): void => {
        if (!asking.current) {
            links.ask(node, framework.visible);
        }
    };

    /**
     * Move a competency one place among its siblings, reload them and say where it now stands.
     *
     * In the lane, one step after another: a key held or pressed again counts from where the step before left the
     * competency. The branch is reloaded as far as its new place: moved down past the loaded siblings, it would otherwise
     * drop out of the tree, and the focus with it. Its row and node keep their keys, so a competency moved from the keyboard
     * keeps the focus. Core steps it among the siblings it has now, which are others when somebody moved it meanwhile: the
     * reading after the step says so. A step whose turn comes when a question or a dialogue has the person's attention is let
     * go of, which is told while there is nothing to see of it.
     *
     * @param {number} id The competency.
     * @param {boolean} up Up when true.
     * @returns {void}
     */
    const stepMove = (id: number, up: boolean): void => {
        moves.run(async({live, free}) => {
            if (!free()) {
                return;
            }
            const node = treeRef.current.nodes[id];
            const state = actionState(up ? 'moveup' : 'movedown', contextFor(id));
            if (!node || state !== 'enabled') {
                if (node && state === 'disabled') {
                    announce(fill(up ? labels.hubv2_reorder_first : labels.hubv2_reorder_last, node.shortname));
                }
                return;
            }
            wrote([id]);
            const index = treeRef.current.branches[node.parentid]?.ids.indexOf(id) ?? -1;
            let failure: unknown = null;
            await sendMoves(id, [{kind: up ? 'up' : 'down'}]).catch((error: unknown) => {
                failure = error;
            });
            if (!live()) {
                return;
            }
            await reloadBranch(node.parentid, index + (up ? 1 : 2));
            const branch = treeRef.current.branches[node.parentid];
            const position = branch?.ids.indexOf(id) ?? -1;
            if (position < 0) {
                await showMovedAway(node);
            } else if (failure === null) {
                announce(fillObject(up ? labels.hubv2_reordered_up : labels.hubv2_reordered_down, {
                    name: node.shortname, position: String(position + 1), total: String(branch.total),
                }));
            }
            if (failure !== null) {
                throw failure;
            }
        }).catch(notifyError);
    };

    /**
     * Show a competency that left the branch the person sees it in, and say who moved it.
     *
     * @param {object} node The competency as the tree had it.
     * @returns {Promise} Resolves once shown.
     */
    const showMovedAway = async(node: StructureNode): Promise<void> => {
        const answer = await getNode(node.id);
        if (!answer.found) {
            dropGone(node.id);
            announce(fill(labels.hubv2_move_goneafter, node.shortname));
            return;
        }
        await relocate(node.id, node.parentid, answer);
        announce(fill(labels.hubv2_reorder_elsewhere, node.shortname));
    };

    /**
     * Turn the usage lens on, open what holds the uses of a branch or of the structure, and bring the first into sight, unless the
     * person has selected something since. The focus stays where it is.
     *
     * @param {number} within The branch, ROOT for the structure.
     * @param {string} measure What the lens counts.
     * @returns {void}
     */
    const markUses = (within: number, measure: Measure): void => {
        const asked = choices.current;
        changeMeasure(measure);
        track('uses', openUses(within, measure, {
            /**
             * The tree as it is now.
             *
             * @returns {object} The tree.
             */
            tree: () => treeRef.current,
            /**
             * The insights.
             *
             * @param {boolean} again Whether they are read again.
             * @returns {Promise} Resolves with them, null when they cannot be read.
             */
            insights: (again) => (again ? loadInsights() : ensureInsights()).then(() => indexRef.current),
            /**
             * Read some competencies.
             *
             * @param {Array} ids The competencies.
             * @returns {Promise} Resolves with the answers in the same order.
             */
            read: (ids) => getNodes(framework.id, ids),
            open: ensureVisible,
            openBranch,
        })).then((first) => {
            if (first !== null && choices.current === asked) {
                bringToSight(first);
            }
            return undefined;
        }).catch(notifyError);
    };

    /**
     * Bring a competency into sight in the panes that are drawn, by the least and without the focus, once they have it.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    const bringToSight = (id: number): void => {
        const key = competencyKey(id);
        centreOn.current = lead(id) ? key : null;
        [centreQuietly.current, centreStill.current] = [true, true];
        setLanded((current) => ({key, serial: (current?.serial ?? 0) + 1}));
    };

    /**
     * Show where a competency that core keeps is used: in the window that lists it, or by the lens that marks its branch.
     *
     * @param {number} id The competency.
     * @param {object} use What shows it.
     * @returns {void}
     */
    const showUse = (id: number, use: SeeUse): void => {
        if (use.by === 'lens') {
            markUses(id, use.measure);
            return;
        }
        if (selectedRef.current !== id) {
            // The window is of the competency selected, and a selection closes the one that was open.
            choose(id);
        }
        setUsageWindow(use.kind);
    };

    /**
     * Give the focus to what stands beside a competency that is about to leave the tree, when it is on that one or on one below it.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    const stepAside = (id: number): void => {
        const beside = itemKey(neighbourOf(treeRef.current, id));
        const pane = [{stop: outlineStop, box: listRef.current}, {stop: mapStop, box: canvasRef.current}]
            .find(({box}) => box?.contains(document.activeElement));
        const on = pane ? competencyOf(pane.stop.activeRef.current) : null;
        if (!pane || on === null) {
            return;
        }
        if (pane.stop === mapStop && network.on) {
            // Another that is related to it; with nobody left, what stands there then has it (useStateFocus()).
            const next = network.under(on, id) ? network.after(on, id) : null;
            if (next !== null) {
                mapStop.focusKey(next);
            }
        } else if (isWithin(treeRef.current, on, id)) {
            pane.stop.focusKey(beside);
        }
    };

    /**
     * Ask whether to delete something, unless another question is on its way: that one would open over this one.
     *
     * @param {object} subject What is deleted.
     * @returns {void}
     */
    const askDeletion = (subject: DeletionSubject): void => {
        if (!asking.current) {
            deletion.ask(subject);
        }
    };

    /**
     * Ask whether to delete a competency with what is below it, and delete it (usedeletion.ts).
     *
     * @param {object} node The competency.
     * @returns {void}
     */
    const remove = (node: StructureNode): void => askDeletion({
        kind: 'competency',
        name: node.shortname,
        /**
         * Read what core says of it, and how many are below it.
         *
         * @returns {Promise} Resolves with what it involves.
         */
        check: () => deleteCheck(node.id).then(involvedOf),
        /**
         * Delete it.
         *
         * @returns {Promise} Resolves with core's answer.
         */
        remove: () => deleteCompetency(node.id),
        wrote,
        /**
         * Mark it in the tree and on the map, with what of its branch is there.
         *
         * @param {boolean} on Whether to.
         * @returns {void}
         */
        mark: (on) => setImpact(on ? deleteImpact(treeRef.current, node.id) : NO_IMPACT),
        /**
         * Hiding the structure shown, and what shows where the competency is used.
         *
         * @param {object|null} involved What the server says of it.
         * @returns {object} The ways out.
         */
        ways: (involved) => {
            const use = seeUseOf(involved, offeredKinds(usage.state.access), kept.measure);
            return {
                hide: helpsToHide('competency', involved, framework.visible) ? () => runStructure('fwhide', framework, null) : null,
                see: use ? () => showUse(node.id, use) : null,
            };
        },
        /**
         * Take it out of the tree, whose focus goes to its neighbour, tell it, and read again what it was in.
         *
         * @param {object} involved What went.
         * @returns {Promise} Resolves once read.
         */
        done: async(involved) => {
            stepAside(node.id);
            branchGone([node.id]);
            commit((current) => removeNode(current, node.id));
            deselectGone();
            const words = doneWords(labels, node.shortname, involved.below);
            moves.notify({text: words, said: words, failed: false}, {undo: null, back: focusStop});
            settled('delete');
            await rereadParent(node.parentid);
            setCount(await countCompetencies(framework.id));
        },
        /**
         * Take it out of the tree, and say that it is not there any more.
         *
         * @returns {void}
         */
        gone: () => {
            stepAside(node.id);
            dropGone(node.id);
            const words = fill(labels.hubv2_move_gone, node.shortname);
            moves.tell({text: words, said: words, failed: true});
        },
        /**
         * Say that nobody answered, once what it was in was read again.
         *
         * @returns {Promise} Resolves once told.
         */
        unknown: async() => {
            const words = await afterSilence(fill(labels.hubv2_delete_unknown, node.shortname), () =>
                rereadDeleted([node.parentid]));
            settled('delete');
            moves.tell({text: words, said: words, failed: true});
        },
        /**
         * Tell why it was not deleted.
         *
         * @param {string} words The words.
         * @returns {void}
         */
        tell: (words) => moves.tell({text: words, said: words, failed: true}),
    });

    /**
     * Read a parent's children and its own fields again after competencies left or joined it.
     *
     * @param {number} parent The parent, ROOT for the top level.
     * @param {number} atleast How many children must be loaded at least.
     * @returns {Promise} Resolves once in the tree.
     */
    const rereadParent = async(parent: number, atleast: number = 1): Promise<void> => {
        if (hasBranch(treeRef.current, parent)) {
            await reloadBranch(parent, atleast);
        }
        await refreshParent(parent);
    };

    /**
     * Read again what competencies were deleted from, or may have been, and select nothing when what was selected is gone.
     *
     * @param {Array} parents Their parents, ROOT for the top level.
     * @returns {Promise} Resolves once in the tree; rejects when it cannot be read.
     */
    const rereadDeleted = async(parents: number[]): Promise<void> => {
        try {
            for (const parent of parents) {
                await rereadParent(parent);
            }
            setCount(await countCompetencies(framework.id));
        } finally {
            deselectGone();
        }
    };

    /**
     * Read again what a write that nobody answered may have changed, and say so when that cannot be read either: what is on
     * the page is then no sign of what became of it.
     *
     * @param {string} words What is told of the write.
     * @param {Function} read Reads it.
     * @returns {Promise} Resolves with the words; never rejects.
     */
    const afterSilence = (words: string, read: () => Promise<void>): Promise<string> =>
        track('refresh', read()).then(() => words, () => [words, labels.hubv2_unread].join(' '));

    /**
     * Give words about a write to the editor or the dialogue it was asked from. One that was left meanwhile shows nothing any
     * more, so they go in the message.
     *
     * @param {boolean} open Whether it is still open.
     * @param {string} words The words.
     * @returns {string|null} The words for it to show, null when they went in the message.
     */
    const answerIn = (open: boolean, words: string): string | null => {
        if (open) {
            return words;
        }
        moves.tell({text: words, said: words, failed: true});
        return null;
    };

    /**
     * Run one of the bulk dock's actions: each opens its dialogue, a delete once core's reasons are asked for.
     *
     * @param {string} id The action.
     * @returns {void}
     */
    const runBulkAction = (id: ActionId): void => {
        setMenu(null);
        if (id === 'bulkappearance') {
            runs.openAppearance(treeOrder(treeRef.current).filter((other) => pickedRef.current.ids.includes(other)), false);
        } else if (id === 'bulkmove') {
            runs.openMove();
        } else if (id === 'bulkdelete') {
            runs.openDeletion();
        }
    };

    /**
     * Reveal, select and centre a competency named by a search hit or a relation.
     *
     * @param {object} item The competency and its path.
     * @returns {void}
     */
    const revealItem = (item: PathItem): void => {
        track('reveal', reveal(item.id, item.pathids, 'chosen', narrowWalk())).catch(notifyError);
    };

    /**
     * Reveal, select and centre a competency named by id only (a lens's list, a finding): its path is the tree's
     * when it is loaded, the one its name came with, or asked of the server; the framework is selected for ROOT.
     *
     * What asks for one does not end what fills the panel: it is that, or it shows the one selected already.
     *
     * @param {number} id The competency, ROOT for the framework.
     * @param {object|null} walk What walks to a finding.
     * @returns {Promise} Resolves with whether it was gone to.
     */
    const revealId = (id: number, walk: Walk | null = null): Promise<boolean> => {
        if (id === ROOT) {
            lead(ROOT);
            choose(null, 'led');
            if (sheet.open) {
                sheet.lower('led');
            } else {
                focusItem(FRAMEWORK_ID);
            }
            return Promise.resolve(true);
        }
        let path: Promise<number[] | null>;
        if (treeRef.current.nodes[id]) {
            path = Promise.resolve(ancestors(treeRef.current, id));
        } else if (namedPaths.current[id] !== undefined) {
            path = Promise.resolve(namedPaths.current[id]);
        } else {
            path = getNode(id).then((answer) => (answer.found ? answer.pathids ?? [] : null));
        }
        return track('reveal', path.then((pathids) => reveal(id, pathids, 'led', walk)));
    };

    /**
     * Reveal a competency from a lens's list.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    const revealListed = (id: number): void => {
        revealId(id, narrowWalk()).catch(notifyError);
    };

    /**
     * Begin a walk to a competency, from where the person is now.
     *
     * @returns {object} The walk.
     */
    const startWalk = (): Walk => {
        const mine = ++walks.current;
        const since = choices.current;
        return {
            had: document.activeElement,
            sheet: sheet.box.current,
            /**
             * Whether it is still wanted: no other was asked for, and nothing was selected since.
             *
             * @returns {boolean} Whether it is.
             */
            still: () => mine === walks.current && since === choices.current,
        };
    };

    /**
     * Begin a walk on a narrow workspace, where every way out of the sheet is one: it may be put down before the answer comes. At
     * the panel's side a name goes to its competency whatever is done meanwhile.
     *
     * @returns {object|null} The walk, null for none.
     */
    const narrowWalk = (): Walk | null => (stacked ? startWalk() : null);

    /**
     * Go to a finding: mark it in the list, open the part and the page that hold it, select its competency in both panes with
     * the checker kept open, and say which it is ("Finding 2 of 6: No description, Domain A"). The focus goes to the competency,
     * in the pane last acted in, so its menu mends it and F8 goes on.
     *
     * @param {number} at The finding's place in the list.
     * @param {object} walk What walks there.
     * @returns {Promise} Resolves once there.
     */
    const goToFinding = async(at: number, walk: Walk): Promise<void> => {
        const index = indexRef.current;
        const check = index?.findings[at];
        if (!index || !check || !walk.still()) {
            return;
        }
        const before = checkRef.current.place;
        const comes = before === null || !before.on || isInside(index.findings[before.at]) !== true;
        turnCheck((view) => standOn(view, index.parts, at));
        if (!(await revealId(check.competencyid, walk))) {
            return;
        }
        // How many are in the branch that stands alone is said as the walk comes into it, and written there all along.
        const branch = comes && isInside(check) ? branchFindings(index) : null;
        announce([fillObject(labels.hubv2_checker_position, {
            position: String(at + 1),
            total: String(index.findings.length),
            title: codeTitle(labels, check.code),
            name: check.competencyid === ROOT ? framework.shortname : nameNow(check.competencyid),
        }), ...branch ? [findingsHere(labels, branch)] : []].join('. '));
    };

    /**
     * Whether a finding is in the branch that stands alone.
     *
     * @param {object} check The finding.
     * @returns {boolean|null} Whether it is, null where nothing read so far tells.
     */
    const isInside = (check: InsightCheck): boolean | null => (aloneRef.current === null ? false
        : isInBranch(treeRef.current, check, aloneRef.current, (id) => namedPaths.current[id] ?? indexRef.current?.paths.get(id)));

    /**
     * How many of the findings are in the branch that stands alone.
     *
     * @param {object|null} index The insights, null before they are read.
     * @param {boolean} asked Whether anybody asks.
     * @returns {object|null} How many, and of how many; null while that is not known of all of them, and for the whole structure.
     */
    const branchFindings = (index: InsightsIndex | null, asked: boolean = true): {here: number, total: number} | null => {
        if (!asked || index === null || aloneRef.current === null) {
            return null;
        }
        const {findings} = index;
        const places = findings.map(isInside);
        return places.includes(null) ? null : {here: places.filter((is) => is).length, total: findings.length};
    };

    /**
     * Which of the findings are in the branch that stands alone. Where some are is read first, once, all of them in one request.
     *
     * @param {object} index The insights.
     * @returns {Promise} Resolves with them, by their place in the list; none for the whole structure.
     */
    const findingsInside = async({findings}: InsightsIndex): Promise<Set<number>> => {
        const unknown = [...new Set(findings.filter((check) => isInside(check) === null).map(({competencyid}) => competencyid))];
        if (unknown.length > 0) {
            const answers = await getNodes(framework.id, unknown);
            const found: Record<number, string> = {};
            answers.forEach(({found: there, node: read, pathids}, position) => {
                found[unknown[position]] = there && read ? read.shortname : '-';
                namedPaths.current[unknown[position]] = pathids ?? [];
            });
            setNames((current) => ({...current, ...found}));
        }
        return new Set(findings.flatMap((check, at) => (isInside(check) ? [at] : [])));
    };

    /**
     * Go back to the findings, to the one gone to last: from the tree, where the walk leaves the focus, or from what the panel
     * describes meanwhile.
     *
     * @returns {void}
     */
    const backToFindings = (): void => {
        setMenu(null);
        const index = indexRef.current;
        const {place} = checkRef.current;
        if (index && place?.on) {
            turnCheck((view) => standOn(view, index.parts, place.at));
        }
        filling.back('checker');
    };

    /**
     * Open the checker in the panel, reading the insights when they are not read yet, its heading focused; or go back to it.
     *
     * @returns {void}
     */
    const openChecker = (): void => {
        if (!checker && checking) {
            backToFindings();
            return;
        }
        setMenu(null);
        filling.open('checker');
        ensureInsights().catch(notifyError);
    };

    /**
     * End the checker, the focus back on its button; the sheet gives it itself, once it is gone.
     *
     * @returns {void}
     */
    const closeChecker = (): void => {
        filling.endCheck();
        if (!stacked) {
            checkButton.current?.focus();
        }
    };

    /**
     * Go to the next finding, or the previous one, wrapping at both ends (F8, Shift+F8, the palette): the
     * checker opens, the insights are read first when they are not.
     *
     * @param {boolean} forward Forward when true.
     * @returns {void}
     */
    const stepToFinding = (forward: boolean): void => {
        const walk = startWalk();
        track('finding', (async() => {
            setMenu(null);
            filling.open('checker', {quiet: true});
            if (!indexRef.current) {
                await ensureInsights();
            }
            const index = indexRef.current;
            if (!index) {
                return;
            }
            const inside = await findingsInside(index);
            const next = stepInBranch(index.findings.length, checkRef.current.place, forward, inside);
            if (next === null) {
                announce(labels.hubv2_checker_none);
                return;
            }
            await goToFinding(next, walk);
        })()).catch(notifyError);
    };

    /**
     * Show a lens, and keep it where the next visit reads it: the address (lens=), the pane's data (a reload of
     * the pane, after a framework action, opens with it) and the saved preference.
     *
     * @param {string} next The lens.
     * @returns {void}
     */
    const changeLens = (next: Lens): void => {
        if (next !== 'rules' && link.marking()) {
            // What the lens says tells it (useLensSaid()).
            link.end(true);
            leftSimulation.current = true;
        }
        // The list is the other lens's.
        filling.dropList();
        setLens(next);
        lensRef.current = next;
        rememberLens(next);
        const pane = rootRef.current?.closest<HTMLElement>('[data-tab-content]');
        if (pane) {
            pane.dataset.lens = next;
        }
        load('local_dimensions/central/preferences')
            .then((preferences) => {
                preferences.saveDisplay({structure: {lens: next}});
                return null;
            })
            .catch(notifyError);
        if (next !== 'none') {
            ensureInsights().catch(notifyError);
        }
    };

    /**
     * Choose what the usage lens counts, which turns that lens on. It lasts for the visit.
     *
     * @param {string} next The measure.
     * @returns {void}
     */
    const changeMeasure = (next: Measure): void => {
        keep({measure: next});
        if (lensRef.current !== 'usage') {
            changeLens('usage');
        }
    };

    /**
     * Turn on the lens a number of the framework's summary leads to, and open its list.
     *
     * @param {string} next The lens.
     * @returns {void}
     */
    const leadToLens = (next: Lens): void => {
        changeLens(next);
        filling.open('list', {fromsummary: true});
    };

    /**
     * Load the next page of a parent, or what was lost of it, then focus the first competency it brought: for who is still on
     * the item that asked.
     *
     * @param {number} parent The parent.
     * @param {object} stop The pane's Tab stop.
     * @returns {void}
     */
    const loadMoreAndFocus = (parent: number, stop: Roving): void => {
        const reading = readOn(parent, () => stop.activeRef.current === moreKey(parent)
            && mayTakeFocus(document.activeElement, rootRef.current));
        (stop === mapStop ? holdMore(parent, reading) : reading).then((first) => {
            if (first !== null) {
                stop.focusKey(competencyKey(first));
            }
            return null;
        }).catch(notifyError);
    };
    /**
     * The same for a press on the card.
     *
     * @param {number} parent The parent.
     * @returns {void}
     */
    moreRef.current = (parent) => loadMoreAndFocus(parent, mapStop);

    /**
     * Move the outline's focus to the next visible name that starts with what was typed.
     *
     * @param {string} character The character typed.
     * @param {number} time The key's time stamp, in milliseconds.
     * @returns {boolean} Whether a name matched.
     */
    const typeTo = (character: string, time: number): boolean => {
        const previous = typed.current;
        const text = time - previous.at > TYPE_AHEAD_PAUSE ? character : previous.text + character;
        typed.current = {text, at: time};
        const key = typeAhead(rowsRef.current, outlineStop.activeRef.current, text);
        if (key !== null) {
            outlineStop.focusKey(key);
        }
        return key !== null;
    };

    /**
     * Open every branch of the visible tree, level by level, up to EXPAND_ALL_BOUND competencies.
     *
     * @returns {void}
     */
    const expandAll = (): void => {
        const run = ++expandRun.current;
        setExpanding(true);
        setNotice('');
        const lost = new Set<number>();
        // The branch that stands alone on the map, which the tree beside it then opens too.
        const from = (panesRef.current.map ? aloneRef.current : null) ?? ROOT;
        commit((current) => rootOpened(current, from));
        track('expandall', (async() => {
            let capped = false;
            // Each round opens at least one parent, so the walk ends; the bound on rounds is a guard.
            for (let round = 0; round < 100 && run === expandRun.current; round++) {
                const step = expandStep(treeRef.current, EXPAND_ALL_BOUND, pagesize, lost, from);
                capped = step.capped;
                for (let index = 0; index < step.load.length && run === expandRun.current; index += EXPAND_ALL_PARALLEL) {
                    const batch = step.load.slice(index, index + EXPAND_ALL_PARALLEL)
                        .filter((id) => !hasBranch(treeRef.current, id));
                    await Promise.all(batch.map((id) => loadPage(id, false).catch((error: unknown) => {
                        if (isRefusal(error)) {
                            throw error;
                        }
                        lost.add(id);
                    })));
                }
                if (run !== expandRun.current) {
                    return;
                }
                const ids = [...step.open, ...step.load];
                commit((current) => ids.filter((id) => !lost.has(id)).reduce((next, id) => setExpanded(next, id, true), current));
                if (capped || ids.length === 0) {
                    break;
                }
            }
            if (capped && run === expandRun.current) {
                const message = fill(labels.hubv2_expandall_capped, String(EXPAND_ALL_BOUND));
                setNotice(message);
                announce(message);
            }
        })()).finally(() => {
            if (run === expandRun.current) {
                setExpanding(false);
                // At the end, in one message: each level's would take the place of the one before.
                miss([...lost].map((parent) => ({parent, had: null})));
            }
        }).catch(notifyError);
    };

    /**
     * Close every branch, ending an "Expand all" still running.
     *
     * @returns {void}
     */
    const collapseEverything = (): void => {
        expandRun.current++;
        setExpanding(false);
        setNotice('');
        commit(collapseAll);
    };

    /**
     * What a press links as of this moment, as the registry's decision reads it.
     *
     * @returns {object|null} It, null while a press selects.
     */
    const linkingNow = (): ActionContext['linking'] => {
        const [kind, first] = [link.kindNow(), link.first()];
        return kind && {kind, first: first === null ? null : treeRef.current.nodes[first] ?? null};
    };

    /**
     * What the registry's decision reads for one competency, from the latest store (commands.actionState).
     *
     * @param {number|null} id The competency, or null for the framework.
     * @returns {object} The context.
     */
    const contextFor = (id: number | null): ActionContext => {
        const current = treeRef.current;
        const target = id !== null && id !== ROOT ? current.nodes[id] ?? null : null;
        const siblings = target ? current.branches[target.parentid] : undefined;
        const index = target && siblings ? siblings.ids.indexOf(target.id) : -1;
        return {
            node: target,
            frameworkcanmanage: framework.canmanage,
            linking: linkingNow(),
            simulating: link.marking(),
            rules: indexRef.current ? indexRef.current.answer.rules.length : null,
            first: index <= 0,
            last: !siblings || index < 0 || (index === siblings.ids.length - 1 && siblings.ids.length >= siblings.total),
            layout: layoutRef.current,
            arrangement: drawnNow() ?? 'columns',
            only: aloneRef.current,
            expanded: kept.expanded,
            stacked,
            empty: countRef.current === 0,
            expanding: expandingRef.current,
            frameworkvisible: framework.visible,
            cancreate: props.structures.cancreate,
            lens: lensRef.current,
            usagelevel: indexRef.current ? indexRef.current.answer.usagelevel : null,
            findings: indexRef.current ? indexRef.current.findings.length : null,
            checking,
            picked: pickedRef.current.ids.length,
            lastpicked: several.last(),
            several: several.mode,
            running: runs.busy(),
            relations: relatedCount(target?.id ?? null, related.status === 'ready' ? selectedRef.current : null, related.items,
                indexRef.current),
            undoable: moves.undoable(),
        };
    };

    /**
     * Show this framework again, as the server now has it, with the branches the viewer opened, the selection and the focus.
     *
     * @param {string|null} from The button of the bar that asked, which has the focus again; null for none. A window that was
     *     opened from it may not have given the focus back yet.
     * @param {boolean} led Whether an answer asks for it, and not the person.
     * @returns {void}
     */
    const showAgain = (from: BarPlace | null = null, led: boolean = false): void => places.show(framework.id, {
        from: from ?? undefined,
        led,
        /**
         * What is kept, read as the tab is about to be drawn. The focus is a pane's or, noted apart, the bar's.
         *
         * @returns {object} The carry.
         */
        keep: () => carryOf(framework.id, treeRef.current, selectedRef.current,
            (from ?? placeInBar(barbuttons)) === null ? lastPane.current : null, pickedRef.current.ids, several.mode,
            arranged.chosen),
    });

    /**
     * Show the framework's summary: the panel's content with nothing selected, its heading focused. A hidden panel is shown
     * for it, as its rail's button would.
     *
     * @returns {void}
     */
    const showSummary = (): void => {
        choose(null);
        if (stacked) {
            sheet.raise('summary');
            return;
        }
        side.show(false);
        window.requestAnimationFrame(() => summaryRef.current?.focus());
    };

    /**
     * Put the sheet down, by its cross, by Escape, by a press on what is behind it or by a finger.
     *
     * @returns {void}
     */
    const putDown = (): void => sheet.lower('down');

    /**
     * Bring the details of what is selected up in the sheet.
     *
     * @param {string|null} item The item whose menu asked, which has the focus again after it; null for the peek.
     * @returns {void}
     */
    const seeDetails = (item: string | null = null): void => {
        filling.describe();
        sheet.raise('name', item);
    };

    /**
     * Select an item, unless it is selected, and bring its details up.
     *
     * @param {number} id The competency, or ROOT.
     * @returns {void}
     */
    const seeDetailsOf = (id: number): void => {
        if (id !== (selectedRef.current ?? ROOT)) {
            choose(id === ROOT ? null : id);
        }
        seeDetails(itemKey(id));
    };

    /**
     * Whether an item has a menu now: what may be done to it or, on a narrow workspace, the way to its details.
     *
     * @param {number} id The competency, or ROOT.
     * @returns {boolean} Whether it has.
     */
    const hasMenu = (id: number): boolean =>
        menuActions(id).length > 0 || (stacked && !link.on() && !moves.holds(id));

    /**
     * Make a competency's row drawn (its ancestors loaded and opened), for the inline editor.
     *
     * @param {number} id The competency.
     * @returns {Promise} Resolves once drawn.
     */
    const reach = (id: number): Promise<void> => ensureVisible(id, ancestors(treeRef.current, id));

    /**
     * Open the outline's inline editor for a new competency: a sibling right after another, or the
     * first child of a parent, whose branch is opened first. The question about the parent's rule comes before
     * the editor: the siblings created on from it find the rule gone and are not asked again.
     *
     * @param {number} parent The new competency's parent, ROOT for the top level.
     * @param {number|null} after The sibling it follows, or null for a first child.
     * @returns {void}
     */
    const startCreate = (parent: number, after: number | null): void => {
        askOnce(async() => {
            if (!await mayAddUnder(parent)) {
                return;
            }
            await track('editor', openCreate(parent, after));
        }).catch(notifyError);
    };

    /**
     * Put the inline editor in the outline. It takes the focus and is no dialogue: under one that was opened while a move was
     * written or a branch was read, nobody would see what they type, nor would an Escape reach what lies over it.
     *
     * @param {object} next What it is for.
     * @returns {void}
     */
    const openEditor = (next: EditorState): void => {
        closeLayers();
        setEditor(next);
    };

    /**
     * Draw the inline editor for a new competency, its row's branch loaded and opened.
     *
     * @param {number} parent The new competency's parent, ROOT for the top level.
     * @param {number|null} after The sibling it follows, or null for a first child.
     * @returns {Promise} Resolves once the editor is set.
     */
    const openCreate = async(parent: number, after: number | null): Promise<void> => {
        if (after !== null) {
            await reach(after);
        } else if (parent !== ROOT) {
            await reach(parent);
            if (treeRef.current.nodes[parent]?.haschildren && !hasBranch(treeRef.current, parent)) {
                await loadPage(parent, false);
            }
            commit((current) => setExpanded(current, parent, true));
        }
        editorSerial.current++;
        openEditor({mode: 'create', parent, after, serial: editorSerial.current});
    };

    /**
     * Open the outline's inline editor on a competency's name.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    const startRename = (id: number): void => {
        track('editor', reach(id).then(() => openEditor({mode: 'rename', id}))).catch(notifyError);
    };

    /**
     * Close the inline editor and give the focus back to its row: the competency renamed, the last one
     * created, or the row the editor was opened from.
     *
     * @returns {void}
     */
    const closeEditor = (): void => {
        const current = editorRef.current;
        setEditor(null);
        if (!current) {
            return;
        }
        if (current.mode === 'rename') {
            outlineStop.focusKey(competencyKey(current.id));
        } else {
            outlineStop.focusKey(current.after !== null ? competencyKey(current.after) : parentKey(current.parent));
        }
    };

    /**
     * Where a competency just created goes: right after its sibling, or first. A sibling that left the tree meanwhile leaves
     * it where core put it, at the end.
     *
     * @param {number} id The competency.
     * @param {number} parent The parent, ROOT for the top level.
     * @param {number|null} after The sibling it follows, or null for a first child.
     * @param {string} name Its name.
     * @returns {object} The move.
     */
    const placeCreated = (id: number, parent: number, after: number | null, name: string): MoveAsk => {
        const branch = treeRef.current.branches[parent];
        const anchor = after === null ? -1 : branch?.ids.indexOf(after) ?? -1;
        const place = after !== null && anchor < 0 ? atTheEnd(parent)
            : {parent, position: anchor + 1, after, before: branch?.ids[anchor + 1] ?? null};
        return {id, from: parent, place, agreed: [], hint: branch?.total ?? 0, created: name,
            drawn: {from: branch?.ids.length ?? 0, to: branch?.ids.length ?? 0}};
    };

    /**
     * Read a branch again after nobody answered whether a competency was created in it.
     *
     * @param {number} parent The parent, ROOT for the top level.
     * @param {string} name The competency's name.
     * @returns {Promise} Resolves with what to tell beside the fields, which keep what was typed: to look for it in the tree
     *     only when the tree was read.
     */
    const createdOrNot = async(parent: number, name: string): Promise<string> => {
        const isread = await moves.run(async() => {
            await reloadBranch(parent, (treeRef.current.branches[parent]?.total ?? 0) + 1);
            await countCompetencies(framework.id).then(setCount).catch(notifyError);
            return true;
        }).catch(() => false);
        return fill(isread ? labels.hubv2_editor_unknown : labels.hubv2_editor_unread, name);
    };

    /**
     * Create the competency the inline editor holds, place it right after its anchor, and open the
     * editor again for the next sibling. Core appends a new competency after its siblings; what brings it under its anchor is
     * a move like any other, in the same turn of the lane.
     *
     * A page brought back from memory ends the wait. When the creation had been answered, the competency is looked for and told,
     * whether its move had begun or not (usemoves.ts); otherwise nobody knows whether it was created, as after a lost answer,
     * and what was typed is kept. An editor closed during the wait leaves what went wrong to the message.
     *
     * @param {number} parent The parent, ROOT for the top level.
     * @param {number|null} after The sibling it follows, or null for a first child.
     * @param {string} name The name.
     * @param {string} idnumber The ID number.
     * @returns {Promise} Resolves with what went wrong in words, or null once created.
     */
    const saveCreate = async(parent: number, after: number | null, name: string, idnumber: string): Promise<string | null> => {
        const asked = editorRef.current;
        const made: {id: number | null} = {id: null};
        try {
            const told = await track('editor', moves.run(async({fly, live}) => {
                wrote();
                const id = await createCompetency(framework.id, parent, name, idnumber);
                if (!live()) {
                    return true;
                }
                made.id = id;
                const outcome = await fly(placeCreated(id, parent, after, name));
                if (!live()) {
                    return true;
                }
                if ('placed' in outcome && outcome.placed) {
                    const {placed} = outcome;
                    commit((current) => settleMove(current, placed));
                } else {
                    await reloadBranch(parent, (treeRef.current.branches[parent]?.total ?? 0) + 1).catch(() => null);
                }
                commit((current) => setExpanded(current, parent, true));
                await countCompetencies(framework.id).then(setCount).catch(notifyError);
                settled('quicksibling');
                const words = createdWords(labels, name, outcome, nameNow);
                if (words.failed) {
                    moves.tell(words, outcome.kind === 'unknown' ? outcome.flight : null);
                } else {
                    announce(words.said);
                }
                return true;
            }));
            if (made.id === null) {
                const words = await createdOrNot(parent, name);
                return answerIn(editorRef.current === asked, words);
            }
            if (told === null) {
                await moves.whenQuiet();
                await countCompetencies(framework.id).then(setCount).catch(notifyError);
            }
            editorSerial.current++;
            // The next one follows it, or the same sibling when it is not in the tree.
            const next = treeRef.current.nodes[made.id]?.parentid === parent ? made.id : after;
            openEditor({mode: 'create', parent, after: next, serial: editorSerial.current});
            return null;
        } catch (error) {
            const words = made.id === null && !isRefusal(error) ? await createdOrNot(parent, name) : messageOf(error);
            return answerIn(editorRef.current === asked, words);
        }
    };

    /**
     * Rename the competency the inline editor holds, then close the editor. When nobody answered, the name the server has now
     * is read, which is what the row shows once the editor is closed.
     *
     * @param {number} id The competency.
     * @param {string} name The new name.
     * @returns {Promise} Resolves with what went wrong in words, or null once stored.
     */
    const saveRename = async(id: number, name: string): Promise<string | null> => {
        const asked = editorRef.current;
        const before = nameNow(id);
        try {
            await moves.whenQuiet();
            wrote();
            await track('editor', renameCompetency(id, name));
        } catch (error) {
            const words = isRefusal(error) ? messageOf(error)
                : await afterSilence(fill(labels.hubv2_editor_renameunknown, before), () => refreshNode(id));
            return answerIn(editorRef.current === asked, words);
        }
        await track('editor', refreshNode(id)).catch(notifyError);
        closeEditor();
        announce(labels['core:changessaved']);
        return null;
    };

    /**
     * Run an action on one competency.
     *
     * @param {string} id The action.
     * @param {object} target The competency.
     * @returns {void}
     */
    const runNodeAction = (id: ActionId, target: StructureNode): void => {
        switch (id) {
            case 'edit':
                openForm(target, null);
                break;
            case 'rename':
                startRename(target.id);
                break;
            case 'addchild':
                openForm(null, target);
                break;
            case 'quicksibling':
                startCreate(target.parentid, target.id);
                break;
            case 'quickchild':
                startCreate(target.id, null);
                break;
            case 'moveto':
                setMoveDialog(target.id);
                break;
            case 'movepick':
                link.begin(target.id, 'parent', true);
                break;
            case 'moveup':
            case 'movedown':
                stepMove(target.id, id === 'moveup');
                break;
            case 'rule':
                editRule(target);
                break;
            case 'links':
                openLinks(target);
                break;
            case 'appearance':
                runs.openAppearance([target.id], true);
                break;
            case 'relate':
                link.begin(target.id);
                break;
            case 'lines':
                if (selectedRef.current !== target.id) {
                    choose(target.id);
                }
                linesRef.current?.walkTo(target.id);
                break;
            case 'onlybranch':
                oncePaletteIsGone(() => alone.enter(target.id));
                break;
            case 'delete':
                remove(target);
                break;
            default:
                break;
        }
    };

    /**
     * Take what an answer says of the structure shown, in one change for the bar, the tree's first row, the card and the panel.
     *
     * @param {object} item The structure.
     * @returns {void}
     */
    const learn = ({shortname, idnumber, visible, competencycount}: StructureItem): void => {
        if (shortname !== framework.shortname || idnumber !== framework.idnumber || visible !== framework.visible) {
            setLearnt({shortname, idnumber, visible});
        }
        setCount(competencycount);
    };

    /**
     * Say that the structure shown is not there any more, and show the first one the server lists. Nothing is said to somebody
     * who is on the way elsewhere already: it would be read of the place they go to.
     *
     * @returns {void}
     */
    const leaveGone = (): void => {
        if (places.leaving()) {
            return;
        }
        load('local_dimensions/central/toast')
            .then((toast) => toast.add(labels.framework_gone, {type: 'warning'})).catch(notifyError);
        if (picker.current) {
            leaveBar('structure');
        }
        places.show(0, {from: 'structure', led: true});
    };

    /**
     * Read again what the page says of the structure shown: the list does, when it is open.
     *
     * @returns {Promise} Resolves once it is told; rejects when it cannot be read.
     */
    const readShown = async(): Promise<void> => {
        if (picker.current) {
            picker.current.readAgain();
            return;
        }
        const {contextid, children} = props.structures;
        const page = await listStructures({contextid, children, currentid: framework.id, limitnum: 1});
        const shown = shownIn({text: '', withhidden: false, currentid: framework.id}, page);
        if (shown === 'gone') {
            leaveGone();
        } else if (shown) {
            learn(shown);
        }
    };

    // What is done to a structure, to the one shown or to another of the list, and to the structures as a whole.
    const runStructure = useStructures({
        labels,
        structures: props.structures,
        place: contextName(labels, props.context),
        places,
        /**
         * Open the form's window.
         *
         * @param {object} next The form.
         * @returns {void}
         */
        openForm: (next) => showForm({...next, item: itemKey(ROOT)}),
        /**
         * Whether a form is open as of this moment.
         *
         * @returns {boolean} Whether one is.
         */
        formOpen: () => formRef.current !== null,
        over: {
            shownid: framework.id,
            /**
             * Show it again, now that it was saved.
             *
             * @param {string|null} from The button that asked.
             * @returns {void}
             */
            again: (from) => showAgain(from, true),
            wrote,
            writes,
            /**
             * Take a structure's new visibility: the list keeps its row, and the one shown changes where it stands.
             *
             * @param {number} id The structure.
             * @param {boolean} visible Whether it is visible now.
             * @returns {void}
             */
            changed: (id, visible) => {
                picker.current?.changed(id, visible);
                if (id === framework.id) {
                    setLearnt((known) => ({...known, visible}));
                }
            },
            reread: readShown,
            /**
             * Have the list read its rows again, when it is open.
             *
             * @returns {void}
             */
            relist: () => picker.current?.readAgain(),
            gone: leaveGone,
            /**
             * Tell it in the message about the last move. The focus goes from it to the structure's row, or to the bar.
             *
             * @param {number} id The structure.
             * @param {object} words The words.
             * @param {Function|null} undo What undoes it, or what its button does instead.
             * @param {string} way The word of the button then.
             * @returns {void}
             */
            notify: (id, words, undo, way) => moves.notify(words, {
                undo,
                way,
                /**
                 * Whether that can be pressed now: no structure is hidden or shown while a rule is simulated, by its menu or back.
                 *
                 * @returns {boolean} Whether it can.
                 */
                may: () => way !== undefined || !link.marking(),
                /**
                 * Give the focus to the structure's row, or to the bar.
                 *
                 * @returns {void}
                 */
                back: () => {
                    if (!picker.current?.focusRow(id)) {
                        namebutton.current?.focus();
                    }
                },
            }),
            askDeletion,
            /**
             * Read the insights unless they are read.
             *
             * @returns {void}
             */
            readUse: () => {
                ensureInsights().catch(notifyError);
            },
            /**
             * Turning the usage lens on, on what marks any.
             *
             * @returns {Function|null} It.
             */
            seeUse: () => {
                const counted = measureInUse(insightsState.index, kept.measure);
                return counted ? () => markUses(ROOT, counted) : null;
            },
        },
    });

    /**
     * Do what gives the focus to the panel, once the palette that asked for it has given its own back.
     *
     * @param {Function} act What to do.
     * @returns {void}
     */
    const oncePaletteIsGone = (act: () => void): void => {
        if (palette) {
            window.requestAnimationFrame(act);
            return;
        }
        act();
    };

    /**
     * Pick a set of competencies again, which may take a while to be read. They fill the panel as picks do, unless the person has
     * selected something meanwhile, which goes on being described.
     *
     * @param {Function} take What picks them.
     * @returns {void}
     */
    const bringBack = (take: () => Promise<void>): void => {
        const since = choices.current;
        track('picks', take().then(() => {
            if (since !== choices.current && pickedRef.current.ids.length > 0) {
                filling.selected('chosen');
            }
            return null;
        })).catch(notifyError);
    };

    /**
     * Open the way to the current competency in the tree. One branch alone and the network have a card for whom the tree may have
     * closed: as either ends, that would go, and nothing would say where the one in the panel is.
     *
     * @returns {void}
     */
    const reachCurrent = (): void => {
        const id = selectedRef.current;
        if (id !== null && treeRef.current.nodes[id]) {
            commit((current) => expandPath(current, ancestors(current, id)));
        }
    };

    /**
     * Arrange the map in another way. What is current stays so, and so do the picks, the lens and a press that links two; an open
     * line closes, and one that is held over the map is given up: both go by where the cards were.
     *
     * The network lasts for the visit, so nothing keeps it. It is drawn round who is current as it is entered, and has no parents
     * to choose and no boxes to pick by.
     *
     * @param {string} next The arrangement.
     * @returns {void}
     */
    const arrangeMap = (next: Drawn): void => {
        if (network.on) {
            reachCurrent();
        }
        settleReveal();
        linesRef.current?.close();
        if (link.searching === 'line') {
            link.closed();
        }
        // What became of a branch leads back to the arrangement there was.
        alone.close();
        if (next !== 'network') {
            arranged.arrange(next);
            return;
        }
        if (link.kindNow() === 'parent') {
            link.end();
        }
        area.turn(false);
        arranged.show({...arranged.chosen, arrangement: next, centre: selectedRef.current});
        ensureInsights().catch(notifyError);
    };
    /**
     * Show who is related to whom as a network, from a button that goes with it: the focus goes to the network.
     *
     * @returns {void}
     */
    const seeNetwork = (): void => {
        runAction('arrangenetwork', null);
        alone.owed.current = STOP;
    };

    /**
     * Run an action on the move in progress or on the workspace.
     *
     * @param {string} id The action.
     * @returns {void}
     */
    const runWorkspaceAction = (id: ActionId): void => {
        const view = VIEW_ACTIONS[id];
        if (view) {
            views.switchTo(view);
            return;
        }
        const chosen = LENS_ACTIONS[id];
        if (chosen) {
            changeLens(chosen);
            return;
        }
        const way = arrangementOf(id);
        if (way) {
            arrangeMap(way);
            return;
        }
        const whole: Partial<Record<ActionId, () => void>> = {
            /**
             * Pick the last set again.
             *
             * @returns {void}
             */
            pickagain: () => bringBack(several.again),
            /**
             * End one branch alone.
             *
             * @returns {void}
             */
            wholetree: () => oncePaletteIsGone(() => alone.leave('card')),
            expandall: expandAll,
            collapseall: collapseEverything,
            /**
             * Begin relating, with nobody chosen.
             *
             * @returns {void}
             */
            relatemode: () => link.begin(),
            /**
             * Begin changing parents, with nobody chosen.
             *
             * @returns {void}
             */
            reparentmode: () => link.begin(null, 'parent'),
            /**
             * End either.
             *
             * @returns {void}
             */
            relatedone: () => link.end(),
            /**
             * The same.
             *
             * @returns {void}
             */
            reparentdone: () => link.end(),
            simulate: link.simulate,
            /**
             * The same of a simulation.
             *
             * @returns {void}
             */
            simulatedone: () => link.end(),
            /**
             * Put the competency chosen for another parent at the top level.
             *
             * @returns {void}
             */
            moveroot: link.toRoot,
        };
        if (whole[id]) {
            whole[id]();
            return;
        }
        switch (id) {
            case 'expandview':
            case 'restoreview':
                keep({expanded: id === 'expandview'});
                break;
            case 'check':
                oncePaletteIsGone(openChecker);
                break;
            case 'nextfinding':
            case 'prevfinding':
                stepToFinding(id === 'nextfinding');
                break;
            case 'backfindings':
                oncePaletteIsGone(backToFindings);
                break;
            case 'addtop':
                openForm(null, null);
                break;
            case 'summary':
                showSummary();
                break;
            case 'refresh':
                showAgain();
                break;
            case 'undomove':
                moves.undo();
                break;
            case 'shortcuts':
                setKeylist(true);
                break;
            default:
                break;
        }
    };

    /**
     * Run an action of the registry on a competency (or on the workspace): the one implementation the
     * toolbars, the menus, the palette, the gestures and the keys reach. The registry's decision is read again here, so
     * no place can run what the registry refuses.
     *
     * One thing at a time: a competency whose move is being written takes no action, and one that opens something or writes
     * waits for the lane to be empty, to be decided again then.
     *
     * @param {string} id The action.
     * @param {number|null} targetid The competency, or null for the framework.
     * @param {object} item A structure of the list, for an action on that one; the one shown when left out.
     * @returns {void}
     */
    const runAction = (id: ActionId, targetid: number | null, item?: StructureItem): void => {
        const context = item ? contextOf(contextFor(null), item, framework.id) : contextFor(targetid);
        if (actionState(id, context) !== 'enabled' || (targetid !== null && moves.holds(targetid) && specOf(id).scope === 'node')) {
            return;
        }
        if (waitsForMoves(id) && moves.busy()) {
            moves.afterwards(() => runAction(id, targetid, item), opensSomething(id));
            return;
        }
        const scope = specOf(id).scope;
        if (scope === 'node' && context.node) {
            runNodeAction(id, context.node);
        } else if (scope === 'framework' || scope === 'structures') {
            if (scope === 'structures') {
                // It leads to another structure.
                link.end(true);
            }
            runStructure(id, scope === 'framework' ? item ?? framework : null, placeInBar(barbuttons));
        } else if (scope === 'bulk') {
            runBulkAction(id);
        } else {
            runWorkspaceAction(id);
        }
    };

    /**
     * The actions a menu offers: the competency's, or the framework's on the root (ROOT).
     *
     * @param {number} id The competency, or ROOT.
     * @returns {Array} The offered actions; none for a competency the tree no longer holds.
     */
    const menuActions = (id: number): ActionView[] => {
        const context = contextFor(id);
        return (id === ROOT || context.node) && !moves.holds(id) ? menuActionsFor(context) : [];
    };

    /**
     * Give the focus back after a layer closed, to an item in the pane focusreturn.focusReturn names.
     *
     * @param {object} origin What opened the layer.
     * @param {string} key The item's key.
     * @returns {void}
     */
    const giveFocusBack = (origin: LayerOrigin, key: string | ((pane: Pane) => string)): void => {
        const target = focusReturn(origin, lastPane.current, panesRef.current);
        if (target.kind === 'none') {
            return;
        }
        const asked = typeof key === 'string' ? key : key(target.pane);
        // What opened it may have no card on a map that was arranged in another way since.
        const item = stopsOf(target.pane).some((stop) => stop.key === asked) ? asked : nearest(competencyOf(asked))(target.pane);
        if (target.pane === 'outline') {
            outlineStop.focusKey(item);
        } else {
            mapStop.focusKey(item, false);
        }
    };

    /**
     * The item of a competency in whichever pane is asked, or the nearest one above it that is drawn there.
     *
     * @param {number|null} id The competency, null for the structure.
     * @returns {Function} It, by the pane.
     */
    const nearest = (id: number | null) => (pane: Pane): string => entryKey(treeRef.current, stopsOf(pane), id);

    /**
     * Note a pane as the one the person last acted in: the selected item's toolbar is pinned there.
     *
     * @param {string} pane The pane.
     * @returns {void}
     */
    const actIn = (pane: Pane): void => {
        actInPane(pane);
        setHover(null);
    };

    /**
     * Take the focus coming to a pane. One that Tab only crosses has the toolbar, and is not the one acted in.
     *
     * @param {string} pane The pane.
     * @returns {void}
     */
    const arrive = (pane: Pane): void => {
        arriveIn(pane);
        setHover(null);
    };

    /**
     * Take the pointer coming to an item or leaving it: on the selected one, its toolbar shows where the pointer is.
     *
     * @param {number} id The competency, or ROOT.
     * @param {string} pane The pane.
     * @param {boolean} on Whether it came.
     * @returns {void}
     */
    const hoverItem = (id: number, pane: Pane, on: boolean): void => {
        if (!on) {
            setHover(null);
        } else if (id === (selectedRef.current ?? ROOT)) {
            setHover({id, pane});
        }
    };

    /**
     * A press on an item as gestures.ts reads it.
     *
     * @param {number} id The competency, or ROOT.
     * @param {object} event The click.
     * @returns {object} The press.
     */
    const pressOf = (id: number, event: ReactMouseEvent): Press =>
        ({id, x: event.clientX, y: event.clientY, at: event.timeStamp,
            linking: link.on()});

    /**
     * Remember a click on an item, unless a control inside it was clicked.
     *
     * @param {number} id The competency, or ROOT.
     * @param {object} event The click.
     * @returns {void}
     */
    const notePress = (id: number, event: ReactMouseEvent): void => {
        if (!ownsPress(event.target as Element)) {
            pressed.current = pressAfter(pressed.current, pressOf(id, event));
        }
    };

    /**
     * Open an item's form: the competency's, or the framework's on the root.
     *
     * @param {number} id The competency, or ROOT.
     * @returns {void}
     */
    const editItem = (id: number): void => (id === ROOT ? runAction('fwedit', null) : runAction('edit', id));

    /**
     * Open an item's form on a double click, unless the first click of it chose one of two to link.
     *
     * @param {number} id The competency, or ROOT.
     * @returns {void}
     */
    const doubled = (id: number): void => {
        const linked = pressed.current?.linking ?? false;
        pressed.current = null;
        if (!linked) {
            editItem(id);
        }
    };

    /**
     * Take a double click on an item: a control inside it, or one held with a key that picks, is not one.
     *
     * @param {number} id The competency, or ROOT.
     * @param {object} event The double click.
     * @returns {void}
     */
    const onDouble = (id: number, event: ReactMouseEvent): void => {
        if (!ownsPress(event.target as Element) && !event.ctrlKey && !event.metaKey && !event.shiftKey
            && !isSecondPress(pickpress.current, pressOf(id, event))) {
            onceThere(id, () => doubled(id), 'here');
        }
    };

    /**
     * Open an item's menu at the pointer on a right click; where it has nothing to offer, or in a text field, the
     * browser's own menu stays.
     *
     * @param {number} id The competency, or ROOT.
     * @param {string} pane The pane.
     * @param {HTMLElement} item The row or the card.
     * @param {object} event The right click.
     * @returns {void}
     */
    const onContext = (id: number, pane: Pane, item: HTMLElement, event: ReactMouseEvent): void => {
        const unread = isUnread(id, pane);
        if (isTextField(event.target as Element) || (!unread && !hasMenu(id))) {
            return;
        }
        event.preventDefault();
        const box = item.getBoundingClientRect();
        const at = {x: event.clientX - box.left, y: event.clientY - box.top};
        /**
         * Open it.
         *
         * @returns {void}
         */
        const open = (): void => {
            if (hasMenu(id)) {
                setMenu({id, pane, anchor: item, at});
            }
        };
        (unread ? () => onceThere(id, open, 'here') : open)();
    };

    /**
     * Take a press on an item's toolbar. The item takes the focus before its action opens anything, so a dialogue
     * gives it back to the item: the button may be gone by then.
     *
     * @param {number} id The competency, or ROOT.
     * @param {string} pane The pane.
     * @param {string} action The action, or `menu`.
     * @param {object} event The click.
     * @returns {void}
     */
    const onTool = (id: number, pane: Pane, action: ActionId | 'menu', event: ReactMouseEvent<HTMLElement>): void => {
        if (isSecondPress(pressed.current, pressOf(id, event))) {
            doubled(id);
            return;
        }
        const anchor = event.currentTarget;
        if (action === 'menu') {
            setMenu((current) => (current && current.anchor === anchor ? null : {id, pane, anchor}));
            return;
        }
        (pane === 'outline' ? outlineStop : mapStop).focusKey(itemKey(id), false);
        runAction(action, id === ROOT ? null : id);
    };

    /**
     * Close the open menu and give the focus back to the item it belongs to, the row or node that owns the pane's
     * Tab stop, also when its toolbar opened it.
     *
     * @param {boolean} outside Whether a press outside the menu closed it.
     * @returns {void}
     */
    const closeMenu = (outside: boolean = false): void => {
        const current = menu;
        if (!current) {
            return;
        }
        setMenu(null);
        /**
         * Give the focus back to the item.
         *
         * @returns {void}
         */
        const back = (): void => giveFocusBack({kind: 'item', pane: current.pane}, itemKey(current.id));
        if (!outside) {
            back();
            return;
        }
        // A press outside may land on a control that takes the focus; only a press on nothing (which leaves
        // the focus on the body) gives it back, once the press is over.
        document.addEventListener('pointerup', () => {
            window.setTimeout(() => {
                const active = document.activeElement;
                if (!active || active === document.body) {
                    back();
                }
            }, 0);
        }, {once: true, capture: true});
    };

    /**
     * Close what of the bar is open and give the focus to one of its buttons, before what comes next: a window gives it back
     * there, and a reload notes it.
     *
     * @param {string} place The button.
     * @returns {void}
     */
    const leaveBar = (place: BarPlace): void => {
        setBarlayer(null);
        barbuttons[place].current?.focus();
    };

    /**
     * Run an action on a structure, or on the structures, from the bar.
     *
     * @param {string} id The action.
     * @param {string} place The button that has the focus afterwards.
     * @param {object} item A structure of the list; the one shown when left out.
     * @returns {void}
     */
    const runFromBar = (id: ActionId, place: BarPlace, item?: StructureItem): void => {
        leaveBar(place);
        runAction(id, null, item);
    };

    /**
     * Open one of the structure's two layers in the bar, or close it.
     *
     * @param {string} layer The layer.
     * @returns {void}
     */
    const toggleBar = (layer: BarLayer): void => {
        setMenu(null);
        setBarlayer((current) => (current === layer ? null : layer));
    };

    /**
     * Open the menu of the bulk dock, or close it and nothing that took its turn.
     *
     * @param {boolean} open Whether to open it.
     * @returns {void}
     */
    const openDockMenu = (open: boolean): void => {
        if (open) {
            setMenu(null);
            setBarlayer('dock');
        } else {
            setBarlayer((current) => (current === 'dock' ? null : current));
        }
    };

    /**
     * Act on a command key pressed on the root (the framework's item) of a pane: Ctrl+Shift+Enter in the outline
     * opens the editor for a new first top-level competency; Alt+Enter opens the framework's form; the menu key opens
     * the framework's menu on it, selecting the root first.
     *
     * @param {string} command The command.
     * @param {HTMLElement} element The focused item.
     * @param {string} from The pane.
     * @returns {boolean} Whether the key was used.
     */
    const rootCommand = (command: KeyCommand, element: HTMLElement, from: 'outline' | 'map'): boolean => {
        const allowed = framework.canmanage && !link.on() && layoutRef.current !== 'map';
        if (command === 'quickchild' && from === 'outline' && allowed) {
            moves.afterwards(() => startCreate(ROOT, null));
            return true;
        }
        if (command === 'edit' && actionState('fwedit', contextFor(null)) === 'enabled') {
            editItem(ROOT);
            return true;
        }
        if (command === 'menu' && hasMenu(ROOT)) {
            if (selectedRef.current !== null) {
                choose(null);
            }
            setMenu({id: ROOT, anchor: element, pane: from});
            return true;
        }
        return false;
    };

    /**
     * Act on a command key pressed on an item of a pane (commands.shortcutAction).
     *
     * The menu key selects the item and opens its menu on it; a reorder key at an end moves nothing and
     * says so; any other command runs when the registry offers it for the item. On the framework's row,
     * Ctrl+Shift+Enter opens the editor for a new first top-level competency.
     *
     * @param {string} command The command.
     * @param {string} key The focused item's key.
     * @param {HTMLElement} element The focused item.
     * @param {string} from The pane.
     * @param {boolean} held Whether the key repeats because it is held.
     * @returns {boolean} Whether the key was used.
     */
    const keyCommand = (command: KeyCommand, key: string, element: HTMLElement, from: Pane, held: boolean): boolean => {
        if (key === FRAMEWORK_ID) {
            return rootCommand(command, element, from);
        }
        const id = competencyOf(key);
        if (id === null || command === 'palette' || moves.holds(id)) {
            return false;
        }
        if (isUnread(id, from)) {
            onceThere(id, () => keyCommand(command, key, element, from, held), 'here');
            return true;
        }
        if (command === 'menu') {
            if (!hasMenu(id)) {
                return false;
            }
            if (selectedRef.current !== id) {
                choose(id);
            }
            setMenu({id, anchor: element, pane: from});
            return true;
        }
        // A step key that is held asks for the next step once the one before is done, or it would go on after it is let go.
        if ((command === 'moveup' || command === 'movedown') && held && moves.busy()) {
            return true;
        }
        const context = contextFor(id);
        const state = actionState(command, context);
        if ((command === 'moveup' || command === 'movedown') && state === 'disabled' && context.node) {
            announce(fill(command === 'moveup' ? labels.hubv2_reorder_first : labels.hubv2_reorder_last, context.node.shortname));
            return true;
        }
        if (state !== 'enabled') {
            return false;
        }
        runAction(command, id);
        return true;
    };

    /**
     * The button whose menu is open: the structure's, the view options' or the bulk dock's, which are layers of the bar; or the
     * lens's, which keeps its own.
     *
     * @returns {HTMLElement|null} The button, null when none is.
     */
    const barMenuButton = (): HTMLElement | null => {
        const layered: Partial<Record<BarLayer, RefObject<HTMLButtonElement | null>>> =
            {menu: menubutton, view: viewbutton, dock: dockmore};
        const button = barlayer === null ? undefined : layered[barlayer];
        return button?.current ?? (lensButton.current?.getAttribute('aria-expanded') === 'true' ? lensButton.current : null);
    };

    /**
     * Ctrl+K (Cmd+K on a Mac) opens the palette while the focus is anywhere inside the workspace; outside
     * it the browser keeps its own shortcut. F8 and Shift+F8 go to the next and the previous finding, from
     * anywhere inside it too, unless a layer (a menu, the palette, a dialogue) has the keys.
     *
     * A menu of the bar or of the dock hands these keys on, as an item's does. The palette closes it and gives the focus back to
     * its button.
     *
     * "?" opens the list of the keys from any item of the panes and from the bar's buttons (shortcuts.asksForKeys).
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onRootKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
        // The keys of the form's window come this way too, and are all its own.
        if (formRef.current) {
            return;
        }
        const command = shortcutAction(event, 'map');
        if (palette || windows.some((layer) => layer !== null)) {
            return;
        }
        if (asksForKeys(event, event.target as Element)) {
            event.preventDefault();
            runAction('shortcuts', null);
            return;
        }
        const barmenu = barMenuButton();
        if (command === 'nextfinding' || command === 'prevfinding') {
            if (menu === null && barmenu === null) {
                event.preventDefault();
                stepToFinding(command === 'nextfinding');
            }
            return;
        }
        if (command !== 'palette') {
            return;
        }
        event.preventDefault();
        setMenu(null);
        setBarlayer(null);
        barmenu?.focus();
        setPalette(true);
    };

    /**
     * Where the focus goes when a dialogue closes and the element that opened it is gone, or was another
     * layer: the selected item of the pane that last had the focus.
     *
     * @returns {void}
     */
    const restoreFocus = (): void => focusCurrent(null);

    /**
     * Give the focus to an item in the pane last acted in, or in the one that is drawn.
     *
     * @param {string|null} key The item's key, null for the one that is selected.
     * @returns {void}
     */
    const focusCurrent = (key: string | null): void =>
        giveFocusBack({kind: 'layer'}, key ?? nearest(selectedRef.current));

    /**
     * What stands at a narrow workspace's foot for its panel (turn.ts).
     *
     * @returns {HTMLElement|null} It.
     */
    const footButton = (): HTMLElement | null =>
        rootRef.current?.querySelector<HTMLElement>(FOOT_BUTTON) ?? null;

    /**
     * Bring the outline's row that has the focus into sight under the keyboard: when it is the Tab stop already nothing else does,
     * and it may have been scrolled away. Under a mouse all stays.
     *
     * @returns {void}
     */
    const rowInSight = (): void => {
        const row = document.activeElement as HTMLElement;
        if (listRef.current?.contains(row) && row.matches(`${ROW_SELECTOR}:focus-visible`)) {
            bringIntoSight(listRef.current, row, 0, 'keys');
        }
    };

    /**
     * Give the focus to the Tab stop of the pane last acted in, or of the one that is drawn, and bring it into sight under the
     * keyboard.
     *
     * @returns {void}
     */
    const focusStop = (): void => {
        const pane = drawnPane(lastPane.current, panesRef.current);
        if (!pane) {
            return;
        }
        const stop = pane === 'outline' ? outlineStop : mapStop;
        const key = stop.activeRef.current;
        stop.focusKey(key, false);
        rowInSight();
        if (pane === 'map' && (document.activeElement as HTMLElement).matches(`${NODE_SELECTOR}:focus-visible`)) {
            if (stacked) {
                canvasRef.current?.scrollIntoView({block: 'nearest'});
            }
            panTo(key);
        }
    };

    /**
     * Whether a form or a dialogue is open or on its way, as of this moment: what a press is told before it is drawn.
     *
     * @returns {boolean} Whether one is.
     */
    const taken = (): boolean => formRef.current !== null || asking.current !== null || deletion.open() || rules.open()
        || links.open();

    /**
     * Whether something is open over the panes, core's own dialogues included.
     *
     * @returns {boolean} Whether something is.
     */
    const overlaid = (): boolean => formRef.current !== null || layers.some((layer) => layer !== null) || palette
        || coreDialogueOpen();

    /**
     * Whether something is open over the panes, or a press on an item means something else: no row is dragged then.
     *
     * @returns {boolean} Whether something is.
     */
    const layered = (): boolean => overlaid() || link.on();

    /**
     * Whether something is open over the panes or on its way there.
     *
     * @returns {boolean} Whether something is.
     */
    const covered = (): boolean => taken() || layered();

    /**
     * What an Escape could be for now. What has the focus outside the workspace has the key too.
     *
     * @returns {object} The uses.
     */
    const escapes = (): Omit<EscapeFacts, 'expanded'> => {
        const active = document.activeElement;
        return {
            layer: overlaid() || menu !== null || drag.active() || oldDialogueOpen()
                || (active !== null && active !== document.body && rootRef.current?.contains(active) !== true),
            field: active !== null && isTextField(active),
            line: linesRef.current?.active() ?? false,
            first: link.first() !== null,
            mode: link.on(),
            area: area.active(),
            picks: pickedRef.current.ids.length > 0 || several.mode,
            branch: panesRef.current.map && aloneRef.current !== null,
        };
    };

    aloneHost.current = {
        /**
         * Close what goes by where the cards are.
         *
         * @returns {void}
         */
        settle: () => {
            settleReveal();
            linesRef.current?.close();
            if (link.searching === 'line') {
                link.closed();
            }
        },
        /**
         * Have the map drawn, where a narrow page shows the tree in its place.
         *
         * @returns {void}
         */
        draw: () => {
            if (!panesRef.current.map) {
                views.switchTo('map');
            }
            actIn('map');
        },
        choose, nameOf: nameNow, reach: reachCurrent,
        /**
         * Where the server has a competency now.
         *
         * @param {number} id The competency.
         * @returns {Promise} Resolves with those above it, null for one that is not there.
         */
        find: (id) => getNode(id).then((answer) => (answer.found ? answer.pathids ?? [] : null)),
        path: loadPath, reload: reloadBranch, read: readUnder,
        /**
         * Note a branch that came to nothing, for its card to ask again.
         *
         * @param {number} id The competency.
         * @returns {void}
         */
        strand: (id) => branches.strand([{parent: id, had: null}]),
    };
    sheetHost.current = {
        /**
         * The name of what the panel describes.
         *
         * @returns {HTMLElement|null} It.
         */
        name: () => side.refs.name.current,
        /**
         * The heading of what fills it.
         *
         * @returns {HTMLElement|null} It.
         */
        heading: () => fillingHeading.current,
        /**
         * The title of the structure's summary.
         *
         * @returns {HTMLElement|null} It.
         */
        summary: () => summaryRef.current,
        /**
         * Give the focus to where the sheet leaves it.
         *
         * @param {object} place The place.
         * @returns {void}
         */
        land: (place) => {
            if (place.to === 'item') {
                focusCurrent(place.key);
            } else if (place.to === 'stop') {
                focusStop();
            } else if (place.to === 'foot') {
                footButton()?.focus();
            } else {
                (place.to === 'legend' ? toolOf(listButton) : viewbutton.current)?.focus();
            }
        },
        /**
         * What was asked for by a name takes nobody anywhere any more.
         *
         * @returns {void}
         */
        onAway: () => {
            walks.current++;
        },
    };

    useTurn({
        stacked, layout, room: rowroom, barlayer, onLayer: setBarlayer,
        /**
         * The menu of an item that is open.
         *
         * @returns {object|null} It, null for none.
         */
        menu: () => menu && {key: itemKey(menu.id), drawn: panes[menu.pane], holds: hasMenu(menu.id)},
        /**
         * Close it.
         *
         * @returns {void}
         */
        closeMenu: () => setMenu(null),
        /**
         * Give the focus to what stands for where it was.
         *
         * @param {string} target The place.
         * @param {string|null} item The item that had it, null for the current one.
         * @returns {void}
         */
        focus: (target, item) => {
            // A row that is being renamed is not drawn: its editor is there in its place.
            const field = rootRef.current?.querySelector<HTMLElement>(EDITOR_FIELD);
            if (target === 'item') {
                focusFirst([() => focusCurrent(item), field]);
                return;
            }
            const places: Record<Exclude<Target, 'item' | null>, HTMLElement | null | undefined> = {
                link: document.querySelector<HTMLElement>(LINK_FIELD) ?? rootRef.current?.querySelector<HTMLElement>(LINK_DONE),
                line: rootRef.current?.querySelector<HTMLElement>(LINE_TOOL),
                maptools: rootRef.current?.querySelector<HTMLElement>(MAP_TOOL),
                legend: listButton.current,
                foot: footButton(),
                panel: side.refs.name.current ?? fillingHeading.current ?? side.refs.rail.current,
                view: viewbutton.current,
                cell: rootRef.current?.querySelector<HTMLElement>(VIEW_PRESSED),
                tools: lensButton.current,
                context: contextbutton.current,
            };
            focusFirst([places[target], () => focusCurrent(item), field]);
        },
    });

    useExpandedVisit(rootRef);
    useAskedList(rootRef, barlayer === 'structure', () => setBarlayer('structure'));
    useExpanded(rootRef, expanded, {
        uses: escapes,
        /**
         * Give the page back. The focus stays where it is.
         *
         * @returns {void}
         */
        leave: () => keep({expanded: false}),
    });

    dragHost.current = {
        rows, tree, rtl,
        /**
         * What keeps a row from being dragged: the viewer's rights (the rows of a reader never ask), an open layer or one on
         * its way, a selection for the dock, or a move that is out.
         *
         * @returns {string|null} Which, or null.
         */
        bar: () => {
            if (!framework.canmanage || covered()) {
                return 'silent';
            }
            if (several.mode && pickedRef.current.ids.length === 0) {
                // A press that trembles picks, and moves nothing.
                return 'silent';
            }
            if (pickedRef.current.ids.length > 0) {
                return 'picks';
            }
            return moves.busy() ? 'moves' : null;
        },
        /**
         * Give the row the focus, which it keeps wherever it lands. What was said last goes, or the same words would not be
         * read again.
         *
         * @param {number} id The competency.
         * @returns {void}
         */
        began: (id) => {
            setMenu(null);
            announce('');
            outlineStop.focusKey(competencyKey(id), false);
        },
        /**
         * Forget the press, so that the next one is no second of a double click.
         *
         * @returns {void}
         */
        ended: () => {
            pressed.current = null;
        },
        /**
         * Select the row pressed, when the press was a click after all.
         *
         * @param {number} id The competency.
         * @returns {void}
         */
        select: (id) => {
            pressed.current = null;
            if (selectedRef.current !== id) {
                activate(id, 'outline');
            }
        },
        /**
         * Move the row where it was let go, unless something opened over the panes meanwhile.
         *
         * @param {number} id The competency.
         * @param {object} place The place.
         * @returns {void}
         */
        drop: (id, place) => {
            if (!covered()) {
                moveTo(id, place);
            }
        },
        /**
         * Say that the drag was given up.
         *
         * @returns {void}
         */
        cancelled: () => announce(labels.hubv2_movecancelled),
        open: openBranch,
        more: loadMore,
    };

    /**
     * Whether the person may pick now, as of this moment: the one rule, which every way of picking asks.
     *
     * @returns {boolean} Whether they may.
     */
    const picksNow = (): boolean => mayPick(multiselect, link.on());

    bulkHost.current = {
        may: picksNow,
        /**
         * The tree as it is now.
         *
         * @returns {object} The tree.
         */
        tree: () => treeRef.current,
        /**
         * The walk of the pane last acted in, as it is now.
         *
         * @returns {Array} The items.
         */
        order: () => stopsOf(drawnPane(lastPane.current, panesRef.current) ?? 'map'),
        /**
         * Show the picks in the panel, and say the first of them, with where they are listed: the dock, which counts them from then
         * on, is not there to be heard yet. It is while a press picks, and says it itself.
         *
         * @param {number} before How many were picked.
         * @param {number} now How many are.
         * @param {number} gone How many of a set brought back are not there any more.
         * @param {boolean} quiet Whether only that is said.
         * @returns {void}
         */
        changed: (before, now, gone, quiet) => {
            filling.pickedOn();
            const lists = filling.content.filling === null && side.drawn;
            const words = [
                ...(before === 0 && now > 0 && !quiet && !several.mode
                    ? [`${fillCount(labels, 'hubv2_bulk_selected', now)}.`, ...(lists ? [labels.hubv2_bulk_listed] : [])] : []),
                ...(gone > 0 ? [fillCount(labels, 'hubv2_bulk_released', gone)] : []),
            ];
            if (words.length > 0) {
                announce(words.join(' '));
            }
        },
        /**
         * Say that nothing is picked any more, with the way back.
         *
         * @param {Function} undo What picks them again.
         * @returns {void}
         */
        cleared: (undo) => moves.notify(
            {text: labels.hubv2_bulk_cleared, said: labels.hubv2_bulk_cleared, failed: false},
            {undo, back: focusStop, may: picksNow}
        ),
        /**
         * Where the focus is.
         *
         * @returns {string} The place.
         */
        focusPlace: () => focusPlace(document.activeElement, rootRef.current),
        focusStop,
        returning: {
            /**
             * Whether the tree has a competency.
             *
             * @param {number} id The competency.
             * @returns {boolean} Whether it does.
             */
            has: (id) => treeRef.current.nodes[id] !== undefined,
            /**
             * How many children of a parent are loaded.
             *
             * @param {number} parent The parent.
             * @returns {number} The number.
             */
            loaded: (parent) => treeRef.current.branches[parent]?.ids.length ?? 0,
            read: reloadBranch,
            reach: reachChild,
            /**
             * Where the server has competencies.
             *
             * @param {Array} ids The competencies.
             * @returns {Promise} Resolves with the path of each, null for one that is gone.
             */
            find: async(ids) => (await getNodes(framework.id, ids)).map((answer) => (answer.found ? answer.pathids ?? [] : null)),
        },
    };

    runsHost.current = {
        /**
         * The tree as it is now.
         *
         * @returns {object} The tree.
         */
        tree: () => treeRef.current,
        commit,
        nameOf: nameNow,
        announce,
        deselect: deselectGone,
        drop: dropMissing,
        reread: rereadDeleted,
        afterSilence,
        settled,
        /**
         * Mark what a deletion being confirmed touches.
         *
         * @param {Array} ids The competencies core would delete.
         * @returns {void}
         */
        mark: (ids) => setImpact(ids.length > 0 ? new Set(ids) : NO_IMPACT),
        /**
         * Have the tree and the map entered beside the last of several that are about to leave them. The focus is in the dock,
         * which goes with them, and comes from there (usebulk.ts).
         *
         * @param {Array} ids The competencies, in the tree's order.
         * @returns {void}
         */
        stepAside: (ids) => {
            const beside = itemKey(neighbourOf(treeRef.current, ids[ids.length - 1], ids));
            [outlineStop, mapStop].forEach((stop) => stop.standAt(beside));
        },
        back: focusStop,
    };
    ruleHost.current = {
        /**
         * Show a competency as it was read beside a write or an Undo. The panel, the card and the lens take the rule from the
         * insights, which are read again with it. The write itself ends the offer to undo a move (userule.ts), and this does not.
         *
         * @param {object} fresh The competency.
         * @returns {void}
         */
        put: (fresh) => {
            putRead(fresh);
            rereadAfter('rule');
        },
        /**
         * Show a competency as the window of its rule read it, where a simulation tells of that rule behind it.
         *
         * @param {object} fresh The competency.
         * @returns {void}
         */
        seen: (fresh) => {
            if (link.marking()) {
                putRead(fresh);
            }
        },
        /**
         * Read a competency again after its rule was written, with what is said of the structure.
         *
         * @param {number} id The competency.
         * @returns {Promise} Resolves once read; never rejects.
         */
        reread: (id) => track('refresh', getNode(id)).then(({node: fresh}) => {
            if (fresh) {
                putRead(fresh);
                if (selectedRef.current === id) {
                    loadSelection(id);
                }
            }
            settled('rule');
            return undefined;
        }).catch(notifyError),
        /**
         * Take a competency that is not there any more out of the tree, whose focus goes to its neighbour, and tell it.
         *
         * @param {number} id The competency.
         * @param {string} name Its name.
         * @returns {void}
         */
        gone: (id, name) => {
            stepAside(id);
            dropGone(id);
            const words = fill(labels.hubv2_move_gone, name);
            moves.tell({text: words, said: words, failed: true});
        },
        /**
         * Give a competency's item the focus, or the nearest one drawn above it.
         *
         * @param {number} id The competency.
         * @returns {void}
         */
        back: (id) => giveFocusBack({kind: 'layer'}, nearest(id)),
    };
    linksHost.current = {
        gone: ruleHost.current.gone,
        /**
         * Read a competency again after something of it was linked, removed or given another outcome, with what is said of the
         * structure. It may come long after the window closed: nobody is taken anywhere, and a move made since can still be undone.
         *
         * @param {number} id The competency.
         * @returns {Promise} Resolves once read; never rejects.
         */
        reread: (id) => track('refresh', getNode(id)).then(({node: fresh}) => {
            if (fresh) {
                putRead(fresh);
                if (selectedRef.current === id) {
                    loadSelection(id);
                }
            }
            rereadAfter('links');
            return undefined;
        }).catch(notifyError),
    };
    movesHost.current = {
        /**
         * The tree as it is now.
         *
         * @returns {object} The tree.
         */
        tree: () => treeRef.current,
        nameOf: nameNow,
        land,
        /**
         * Whether what is told of a competency has to name it: it is not the one selected, or parents are being changed, and
         * whoever reads it is on the next one, or soon will be.
         *
         * @param {number} id The competency.
         * @returns {boolean} Whether it has.
         */
        names: (id) => link.kindNow() === 'parent' || selectedRef.current !== id,
        /**
         * Take out what the server no longer has, each with the branch it was in read again.
         *
         * @param {Array} ids The competencies.
         * @returns {void}
         */
        drop: (ids) => ids.forEach(dropGone),
        say: announce,
        /**
         * Give a competency's row the focus, or the nearest one drawn above it.
         *
         * @param {number} id The competency.
         * @returns {void}
         */
        focus: (id) => giveFocusBack({kind: 'layer'},
            nearest(link.goesOnFrom(id))),
        /**
         * Where the focus is.
         *
         * @returns {string} The place.
         */
        focusPlace: () => focusPlace(document.activeElement, rootRef.current),
        /**
         * Whether anything is open over the workspace, or a row is being dragged. What is only on its
         * way there has no use for a key yet, and is told to whoever presses one (taken()). The mode that links two is no layer:
         * what was linked last is undone by the key with it on.
         *
         * @returns {boolean} Whether something is.
         */
        layerOpen: () => overlaid() || menu !== null || drag.active(),
        // Nothing is written to the structure but by the window of a rule, whose message has its own way back. Who presses the key
        // then means the last mark.
        undoHeld: link.marking,
        taken,
        clear: closeLayers,
        /**
         * Read again what a new parent changes: the rules, and what the panel says beside them.
         *
         * @returns {void}
         */
        changed: () => rereadAfter('moveto'),
        /**
         * Relate two, or undo it.
         *
         * @param {object} ask What is asked.
         * @returns {void}
         */
        relate: (ask) => {
            relations.write(ask).catch(notifyError);
        },
        /**
         * Read again what nobody answered of two.
         *
         * @param {object} ask What was asked.
         * @returns {void}
         */
        readRelation: (ask) => {
            relations.again(ask).catch(notifyError);
        },
    };

    /**
     * Turn one of the outline's display options on or off, kept with the hub's other choices.
     *
     * @param {string} option The option.
     * @returns {void}
     */
    const toggleDisplay = (option: DisplayOption): void => {
        const next = {...display, [option]: !display[option]};
        setDisplay(next);
        load('local_dimensions/central/preferences')
            .then((preferences) => {
                preferences.saveDisplay({structure: {[DISPLAY_MEMBERS[option]]: next[option]}});
                return null;
            })
            .catch(notifyError);
    };

    /**
     * Take a click on a competency that is a pick of it: with a key held, or any while a press picks. The focus goes to what was
     * pressed, and nothing is selected.
     *
     * @param {number} id The competency, or ROOT, which is never picked.
     * @param {string} pane The pane.
     * @param {object} event The click.
     * @returns {boolean} Whether it was one.
     */
    const pickClick = (id: number, pane: Pane, event: ReactMouseEvent): boolean => {
        const gesture = clickGesture(event, several.mode);
        // What the dock does goes by the tree, which may lack what the network shows: nothing is picked there.
        if (gesture === null || id === ROOT || (pane === 'map' && network.on) || !picksNow()
            || ownsPress(event.target as Element)) {
            return false;
        }
        pickpress.current = pressOf(id, event);
        pressed.current = null;
        // First: a range runs over the walk of the pane acted in.
        actIn(pane);
        if (gesture === 'toggle') {
            several.pick(id);
        } else {
            several.extendTo(competencyOf(stops.current[pane]), id);
        }
        (pane === 'outline' ? outlineStop : mapStop).focusKey(competencyKey(id), false);
        return true;
    };

    /**
     * Have a press pick, and say so; or end that, with what is picked.
     *
     * @returns {void}
     */
    const pickSeveral = (): void => {
        if (several.mode) {
            several.clear();
            return;
        }
        setMenu(null);
        several.turnOn();
        announce(labels.hubv2_several_none);
    };

    /**
     * The multi-selection's keys on an item of a pane, a manager's while a press selects: Space picks or releases a
     * competency (on the framework and a "load more" item it keeps its own work), Shift+Up and Shift+Down move the
     * focus and extend the picks from the anchor, Ctrl+A (Cmd+A) picks the drawn competencies of the item's level.
     *
     * @param {object} event The key event.
     * @param {object} stop The pane's Tab stop.
     * @returns {boolean} Whether the key was used.
     */
    const pickKey = (event: ReactKeyboardEvent<HTMLElement>, stop: Roving): boolean => {
        if (!picksNow() || (stop === mapStop && network.on)) {
            return false;
        }
        const key = stop.activeRef.current;
        const id = competencyOf(key);
        const gesture = pickGesture(event);
        if (gesture === 'toggle' && id !== null) {
            several.pick(id);
            return true;
        }
        if (gesture === 'up' || gesture === 'down') {
            extendTo(stop, key, id, gesture === 'down');
            return true;
        }
        if (gesture === 'level') {
            several.level(key);
            return true;
        }
        return false;
    };

    /**
     * Move a pane's focus one item up or down and extend the picks from the anchor to it, when it is a competency.
     *
     * @param {object} stop The pane's Tab stop.
     * @param {string} key The item the focus leaves.
     * @param {number|null} from Its competency, or null for the framework or a "load more" item.
     * @param {boolean} down Down when true.
     * @returns {void}
     */
    const extendTo = (stop: Roving, key: string, from: number | null, down: boolean): void => {
        const walked: NavItem[] = stopsOf(stop === mapStop ? 'map' : 'outline');
        const index = walked.findIndex((item) => item.key === key);
        const next = index < 0 ? undefined : walked[index + (down ? 1 : -1)];
        if (!next) {
            return;
        }
        stop.focusKey(next.key);
        const to = competencyOf(next.key);
        if (to !== null) {
            several.extendTo(from, to);
        }
    };

    const sides = useSides();
    /**
     * Follow a relation on the network by the key of a side.
     *
     * @param {object} event The key event.
     * @returns {boolean} Whether the key was one.
     */
    const alongRelation = (event: ReactKeyboardEvent<HTMLElement>): boolean => {
        const to = drawing && sides(drawing, mapStop.activeRef.current, event);
        if (to === undefined || to === null) {
            return false;
        }
        event.preventDefault();
        if (to !== '') {
            mapStop.focusKey(to);
        }
        return true;
    };
    /**
     * Whether a key on an item is the item's own business, ahead of the walk: Enter or Space on a button inside the
     * item (focused by a click) is the button's, and a key of the multi-selection is done here, as is one that follows a relation.
     *
     * @param {object} event The key event.
     * @param {HTMLElement} element The item.
     * @param {object} stop The pane's Tab stop.
     * @returns {boolean} Whether the walk leaves the key alone.
     */
    const ownKey = (event: ReactKeyboardEvent<HTMLElement>, element: HTMLElement, stop: Roving): boolean => {
        if (element !== event.target && (event.key === 'Enter' || event.key === ' ')) {
            return true;
        }
        if (pickKey(event, stop)) {
            event.preventDefault();
            return true;
        }
        return stop === mapStop && alongRelation(event);
    };

    /**
     * Walk the tree with the keyboard in either pane (keynav.keyAction), .
     *
     * The item the key acts on is the pane's Tab stop, which moves at once, and the walk is read from
     * the latest tree, so a key repeated before React renders acts on where the previous one went. A
     * command key (commands.shortcutAction) acts on the same item before the walk sees it.
     *
     * @param {object} event The key event.
     * @param {object} stop The pane's Tab stop.
     * @param {string} selector The CSS selector of the pane's items.
     * @param {string} from The pane.
     * @returns {void}
     */
    const walk = (event: ReactKeyboardEvent<HTMLElement>, stop: Roving, selector: string, from: 'outline' | 'map'): void => {
        pressIn(from, event.key);
        const target = event.target as HTMLElement;
        const element = target.closest<HTMLElement>(selector);
        if (!element || !event.currentTarget.contains(element)) {
            return;
        }
        // Enter and Space on an item's own button are the button's; the multi-selection's keys are done there.
        if (ownKey(event, element, stop)) {
            return;
        }
        const command = shortcutAction(event, from);
        // The palette's key, that of the list of the keys and the checker's walk are the workspace root's (onRootKeyDown), and
        // undoing is the page's.
        if (command !== null && PAGE_KEYS.includes(command)) {
            return;
        }
        if (command !== null) {
            if (keyCommand(command, stop.activeRef.current, element, from, event.repeat)) {
                event.preventDefault();
            }
            return;
        }
        const action = keyAction(stopsOf(from), stop.activeRef.current, event, rtl);
        if (!action) {
            if (from === 'outline' && isTypeAheadKey(event) && typeTo(event.key, event.timeStamp)) {
                event.preventDefault();
            }
            return;
        }
        event.preventDefault();
        switch (action.type) {
            case 'focus':
                if (from !== 'map' || !['PageDown', 'PageUp'].includes(event.key) || !headOf(action.key)) {
                    stop.focusKey(action.key);
                }
                break;
            case 'expand':
                openBranch(action.id, from === 'map');
                break;
            case 'collapse':
                closeBranch(action.id, from === 'map');
                break;
            case 'select':
                activate(action.id, from, event.repeat);
                break;
            case 'loadmore':
                loadMoreAndFocus(action.parent, stop);
                break;
            default:
                break;
        }
    };

    const actions: PanelActions = {
        reveal: revealItem,
        /**
         * Show the selected competency in both panes.
         *
         * @returns {void}
         */
        locate: () => {
            if (selectedRef.current !== null) {
                revealListed(selectedRef.current);
            }
        },
        /**
         * Hide the panel, from its own button.
         *
         * @returns {void}
         */
        hide: () => side.hide('button'),
        /**
         * Fold a section or unfold it.
         *
         * @param {string} key The section.
         * @returns {void}
         */
        fold: (key) => keep({folds: toggleFold(kept.folds, key)}),
        /**
         * Open a kind's list under the numbers, or close it.
         *
         * @param {string|null} kind The kind, null to close.
         * @returns {void}
         */
        list: (kind) => keep({list: kind}),
        window: setUsageWindow,
        check: openChecker,
        lens: leadToLens,
        retryUsage: usage.retry,
        /**
         * Read the relations again.
         *
         * @returns {void}
         */
        retryRelated: () => {
            if (selectedRef.current !== null) {
                loadRelated(selectedRef.current);
            }
        },
        /**
         * Read the insights again.
         *
         * @returns {void}
         */
        retryInsights: () => {
            loadInsights().catch(notifyError);
        },
        /**
         * Read the companion sections of the selection again.
         *
         * @returns {void}
         */
        retrySections: () => {
            if (selectedRef.current !== null) {
                loadSections(selectedRef.current, true);
            }
        },
    };

    // The outline's display options, from the page's store.
    useEffect(() => {
        load('local_dimensions/central/preferences')
            .then((preferences) => {
                setDisplay(displayFrom(preferences.getDisplay().structure));
                return null;
            })
            .catch(notifyError);
    }, []);

    // The courses' number was painted from the tree. When the service gives another, a link changed since, and the tree's
    // number, which the map draws, is read again.
    const usedid = usage.state.competencyid;
    const coursestold = toldTotal(usage.state, 'courses');
    useEffect(() => {
        const known = usedid === null ? undefined : treeRef.current.nodes[usedid];
        if (known && coursestold !== null && known.coursecount !== coursestold) {
            refreshNumbers(known.id);
        }
    }, [usedid, coursestold, refreshNumbers]);

    // A page the browser brings back from memory asks again: core never settles a request the page left behind.
    useEffect(() => {
        /**
         * Let go of what was being asked when the page was left.
         *
         * @param {object} event The pageshow event.
         * @returns {void}
         */
        const onShow = (event: PageTransitionEvent): void => {
            if (event.persisted) {
                // The moves let go of theirs in their own listener (usemoves.ts).
                asking.current = null;
            }
        };
        window.addEventListener('pageshow', onShow);
        return () => window.removeEventListener('pageshow', onShow);
    }, []);

    const {opening: openingnow, paging} = branches;
    /**
     * What is said on the map in the place of children that are not read.
     *
     * @param {number} parent The parent.
     * @param {object} unread How many are left, and whether they were lost.
     * @returns {object} The words.
     */
    const moreOf = useCallback((parent: number, unread: Omit<Unread, 'of'>): MoreWords => moreWords(labels, {
        ...unread, of: parent === ROOT ? framework.shortname : treeRef.current.nodes[parent]?.shortname ?? '',
    }, paging.includes(parent), pagesize), [labels, pagesize, framework.shortname, paging]);

    /**
     * A competency node's accessible name.
     *
     * @param {object} info What to say.
     * @returns {string} The name.
     */
    const nameOf = useCallback((info: NameInfo): string => nodeName(labels, info), [labels]);

    /**
     * The framework node's accessible name.
     *
     * @param {number} total The framework's competency count.
     * @returns {string} The name.
     */
    const frameworkName = useCallback((total: number): string =>
        `${framework.shortname}, ${fillCount(labels, 'hubv2_competencies', total)}`, [framework.shortname, labels]);

    // Read the insights once shortly after mounting, so the checker's count shows; at once when a lens is shown, or a network
    // that was carried over waits for its relations.
    useEffect(() => {
        if (lensRef.current !== 'none' || drawnNow() === 'network') {
            ensureInsights().catch(notifyError);
            return undefined;
        }
        const timer = window.setTimeout(() => {
            ensureInsights().catch(notifyError);
        }, INSIGHTS_DELAY);
        return () => window.clearTimeout(timer);
    }, [ensureInsights, drawnNow]);

    // A later framework never takes an answer asked for this one.
    useEffect(() => () => insightsAsk.drop(), [insightsAsk]);

    const index = insightsState.index;
    const elsewhere = useMemo(
        () => (index && lens === 'relations' ? relatedElsewhere(index.answer.pairs, mapdrawn) : new Map<number, number>()),
        [index, lens, mapdrawn]
    );
    /**
     * A competency's name, from the tree or from the names read for the panel's lists.
     *
     * @param {number} id The competency, ROOT for the framework.
     * @returns {string|null} The name, or null while it is not known.
     */
    const nameById = (id: number): string | null => {
        if (id === ROOT) {
            return framework.shortname;
        }
        return maptree.nodes[id]?.shortname ?? tree.nodes[id]?.shortname ?? names[id] ?? null;
    };
    // What follows from the marks (usesimulation.ts): read as of now by the mode, and as last drawn by what shows it.
    const simulation = useSimulation(labels, {
        mode: link.simulating, tree, index, values: framework.scale.values, nameOf: nameNow, say: announce,
        /**
         * What it is worked out from, as of now.
         *
         * @returns {object} It.
         */
        now: () => ({tree: treeRef.current, index: indexRef.current, values: framework.scale.values}),
    });
    const {sim} = simulation;
    useAwayMarks(link.simulating, tree, {
        /**
         * Where competencies are by now.
         *
         * @param {Array} ids The competencies.
         * @returns {Promise} Resolves with those above each, null for one that is gone.
         */
        find: async(ids) => (await getNodes(framework.id, ids)).map((answer) => (answer.found ? answer.pathids ?? [] : null)),
        gone: branchGone,
    });
    const marks = useMemo(() => {
        const told = {
            labels,
            /**
             * The name of a parent a mark speaks of.
             *
             * @param {number} id The parent.
             * @returns {string} Its name, empty while unknown.
             */
            nameOf: (id: number): string => tree.nodes[id]?.shortname ?? names[id] ?? '',
            /**
             * A competency's parent.
             *
             * @param {number} id The competency.
             * @returns {number|null} The parent, null for a top-level one.
             */
            parentOf: (id: number): number | null => tree.nodes[id]?.parentid || null,
        };
        const shown = [...new Set([...drawn, ...mapdrawn])];
        if (sim) {
            return simMarks(told, sim, shown);
        }
        return index ? lensMarks(lens, shown, {...told, index, measure, elsewhere}) : NO_MARKS;
    }, [sim, index, lens, drawn, mapdrawn, labels, measure, elsewhere, tree, names]);
    // Whether the lens's lines lead to what is not drawn, which the legend then has a sign for.
    const leads = useMemo(() => leadsAway(panes.map && lens === 'relations' ? index : null, mapdrawn, mapway, selected,
        (id) => only === null || id === only || index?.paths.get(id)?.includes(only) === true),
    [panes.map, lens, index, mapdrawn, mapway, selected, only]);
    const {never: neverfires} = simulation;
    const legend = useMemo(() => {
        const view = lensLegend(labels, lens, insightsState, measure, leads, mapway);
        return view && sim ? {...view, entries: simEntries(labels, sim, neverfires)} : view;
    }, [labels, lens, insightsState, measure, leads, mapway, sim, neverfires]);
    // A simulation says itself as it begins, and turns its lens on without a word.
    useLensSaid(labels, lens, measure, legend, (words) => {
        announce(leftSimulation.current ? `${labels.hubv2_sim_off} ${words}` : words);
        leftSimulation.current = false;
    }, simulating);
    useEmptied(filling, listsNothing(index, legend));
    const findingsmarked = useMemo(
        () => (checking && index ? findingCounts(index.findings) : NO_FINDINGS),
        [checking, index]
    );
    const findingwords = useCallback((total: number): string => fillCount(labels, 'hubv2_findings', total), [labels]);
    const decor = useMemo(() => ({
        marks,
        findings: findingsmarked,
        findingwords,
        impact,
        relations: lens !== 'relations' && index
            /**
             * How many competencies one is related to.
             *
             * @param {number} id The competency.
             * @returns {number} The count.
             */
            ? (id: number): number => index.relations.get(id) ?? 0
            : undefined,
        flows: sim
            /**
             * Whether what is done of a competency flows on to its parent.
             *
             * @param {number} child The competency.
             * @returns {boolean} Whether it does.
             */
            ? (child: number): boolean => flowsUp(sim, child)
            : undefined,
        counts: lens === 'rules' && index && !sim
            /**
             * Whether the parent's rule counts the child.
             *
             * @param {number} parent The parent.
             * @param {number} child The child.
             * @returns {boolean} Whether it does.
             */
            ? (parent: number, child: number): boolean => countsChild(index, parent, child)
            : undefined,
    }), [marks, findingsmarked, findingwords, impact, lens, index, sim]);

    const relatedwords = useCallback((total: number): string => fillCount(labels, 'hubv2_outline_related', total), [labels]);
    const relatedids = useMemo(() => related.items.map((item) => item.id), [related]);
    const pickedset = useMemo(() => new Set(picked.ids), [picked]);
    const graphRef = useRef<Graph>({nodes: [], edges: [], boxes: {}});
    const inside = useMemo(() => heldInside(tree, picked.ids, drawn), [tree, picked, drawn]);
    /**
     * Whether a competency is drawn anywhere: on the map, which may be a board, or in the tree beside it.
     *
     * @param {number} id The competency.
     * @returns {boolean} Whether it is.
     */
    const isSeen = (id: number): boolean => (panes.map && mapdrawn.has(id)) || (panes.outline && drawn.has(id));
    // No branch is closed on the network, which has none.
    const mapinside = useMemo(() => {
        const held = mapdrawn === drawn ? inside : heldInside(tree, picked.ids, mapdrawn);
        return drawing ? undefined : held;
    }, [tree, picked, drawn, mapdrawn, inside, drawing]);
    const insidewords = useCallback((total: number): string => fillCount(labels, 'hubv2_bulk_inside', total), [labels]);
    const area = useArea(canvasRef, panes.map, {
        may: picksNow, lands: glide.land,
        laid: `${mapshape}`,
        /**
         * Where the cards are.
         *
         * @returns {object} The places, by key.
         */
        boxes: () => graphRef.current.boxes,
        /**
         * The map's view.
         *
         * @returns {object} The view.
         */
        viewport: () => flow.getViewport(),
        pick: several.area,
    });
    useEscape([area.on, several.some, linking, alone.on].includes(true), {
        uses: escapes,
        ends: {
            // One lets go of the first chosen, and the next one ends the mode.
            first: link.back,
            mode: link.back,
            /**
             * Turn picking by area off.
             *
             * @returns {void}
             */
            area: () => turnArea(false),
            picks: several.clear,
            /**
             * End one branch alone. The focus stays, unless it is on what goes with that.
             *
             * @returns {void}
             */
            branch: () => alone.leave(document.activeElement?.closest(BRANCH_CAPSULE) ? 'card' : 'stays'),
        },
    });
    const {touched} = area;
    // What each item is to the press that links two: the one rule, for how it looks before the press.
    const reparents = link.kind === 'parent';
    const partners = useMemo(() => partnersOf(reparents ? null : link.chosen, {
        all: pairsRead(index), current: selected, related: related.status === 'ready' ? relatedids : null,
    }, made), [reparents, link.chosen, index, selected, related.status, relatedids, made]);
    const {holds} = moves;
    const pointed = pointedWay(panes.map, area.offered);
    // Whom a mode gave the focus as it began, until the person goes elsewhere or presses it.
    const handed = useGivenFocus([!linking, link.refused !== null].includes(true));
    const linkLook = useMemo(() => quietAt(simulation.looks ?? looksIn(labels, link.mode, {
        ...placesIn(tree), may: true, moving: holds,
        /**
         * Whether the one chosen is related to another.
         *
         * @param {number} first The one chosen.
         * @param {number} other The other.
         * @returns {boolean} Whether it is.
         */
        related: (first, other) => partners.has(other),
    }, (id) => (id === link.chosen ? link.name : tree.nodes[id]?.shortname) ?? ''), handed.given === itemKey(ROOT) ? ROOT : null),
    [labels, handed.given, simulation.looks, link.mode, link.chosen, link.name, partners, holds, moves.out, tree]);
    // What the rectangle touches looks picked before it is let go of.
    const cardspicked = useMemo(() => (touched === null ? pickedset : new Set([...pickedset, ...touched])), [pickedset, touched]);
    const graph = useMemo(() => buildGraph({
        tree: maptree,
        items: mapitems,
        board: plan,
        network: network.graph,
        only,
        framework: {...framework, competencycount: count},
        selected,
        related: relatedids,
        opening: openingnow,
        labels: {
            roledescription: labels.hubv2_noderole,
            more: moreOf,
            name: nameOf,
            framework: frameworkName,
            picked: labels.hubv2_bulk_picked,
            inside: insidewords,
            related: relatedwords,
        },
        rtl,
        decor,
        picked: cardspicked,
        inside: mapinside,
        link: linkLook,
    }), [maptree, mapitems, plan, network.graph, only, framework, count, selected, relatedids, openingnow, labels, moreOf, nameOf,
        frameworkName, relatedwords, insidewords, rtl, decor, cardspicked, mapinside, linkLook]);

    graphRef.current = graph;
    // The map's view: React Flow reports every move, the column headings and the canvas's own zoom listen.
    const [viewfeed] = useState(viewportFeed);
    const readViewport = useCallback((): Viewport => flow.getViewport(), [flow]);
    // Whether the cards are too small for their toolbars; the current one's stands at the map's foot then, or that of a line.
    const away = useViewValue(readViewport, viewfeed.subscribe,
        useCallback((view: Viewport): boolean => toolsAway(view.zoom, stacked, rowroom.coarse, footed),
            [stacked, rowroom.coarse, footed]));
    // What the zoom leaves of a card.
    const step = useViewValue(readViewport, viewfeed.subscribe, stepAt);
    const onrow = useViewValue(readViewport, viewfeed.subscribe,
        useCallback((view: Viewport): boolean => opensOnRow(view.zoom, rowroom.coarse), [rowroom.coarse]));
    // On a board all of them would cross every column.
    const everyline = drawsAll(pairsRead(index), lens === 'relations', pairing, mapway);
    const lines = useMapLines({
        frameworkid: framework.id,
        labels, rtl, tree, drawn: mapdrawn, index, related, boxes: graph.boxes, relations, current: selected,
        drawnmap: panes.map, narrow: stacked, away, stands: `${coverroom} ${footroom} ${messageroom}`,
        low: window.matchMedia(LOW_PAGE).matches, others: [sheet.open, barlayer !== null, several.mode],
        lens: everyline, first: reparents ? null : link.chosen, hidden: reparents,
        // Nothing can be written while a rule is simulated.
        canmanage: [framework.canmanage, !simulating].every(Boolean),
        network: network.pairs, named: network.nodeOf,
        canvas: canvasRef, pressedat: pressedAt, read: readViewport, subscribe: viewfeed.subscribe, uses: escapes,
    }, maplinesHost);
    linesRef.current = lines;

    // Whether the keyboard is on the map's Tab stop.
    const [standing, setStanding] = useState(false);

    // Reveal the competency the address named, once, when the server found it in this framework; say so when it is not here.
    useLinkGone(rootRef, props.linkgone, labels);
    const linked = useRef(false);
    useEffect(() => {
        const target = props.reveal;
        if (linked.current || !target) {
            return;
        }
        linked.current = true;
        meetLink(target.id);
        track('reveal', ensureVisible(target.id, target.pathids).then(() => {
            if (treeRef.current.nodes[target.id]) {
                centreOn.current = lead(target.id) ? competencyKey(target.id) : null;
                choose(target.id);
            }
            return undefined;
        })).catch(notifyError);
    }, [props.reveal, ensureVisible, choose, lead]);

    // After a reload of the pane for this framework (an action on it), open again what the viewer had opened,
    // as many children loaded as before, and select what was selected (carry.ts). Once, at mount.
    const {takeBack, turnOn: pickByPressing} = several;
    const restores = useRef(false);
    const latestBring = useRef(bringBack);
    const latestHas = useRef(onmap);
    latestHas.current = onmap;
    latestBring.current = bringBack;
    useEffect(() => {
        const carry = carried.current;
        carried.current = null;
        if (!carry) {
            return;
        }
        restores.current = true;
        track('restore', (async() => {
            const refused = await openAgain(carry, {
                /**
                 * Whether the tree has it now.
                 *
                 * @param {number} id The competency.
                 * @returns {boolean} Whether it does.
                 */
                has: (id) => treeRef.current.nodes[id] !== undefined,
                /**
                 * How many of a parent's children are read now.
                 *
                 * @param {number} parent The parent.
                 * @returns {number|null} The number, null for none.
                 */
                read: (parent) => readOf(treeRef.current, parent),
                reload: reloadBranch,
                path: loadPath,
                /**
                 * Open some branches.
                 *
                 * @param {Array} ids The competencies.
                 * @returns {void}
                 */
                open: (ids) => commit((current) => expandPath(current, ids)),
                miss,
            });
            if (refused) {
                notifyError(refused).catch(() => undefined);
            }
            const chosen = carry.selected;
            if (chosen && treeRef.current.nodes[chosen.id]) {
                // One that was pressed in the tree, outside the branch that stands alone, had no card.
                centreOn.current = latestHas.current(chosen.id) ? competencyKey(chosen.id) : null;
                centreQuietly.current = carry.pane !== null || frombar;
                choose(chosen.id);
            }
            if (carry.pane && focusIsFree(document.activeElement, rootRef.current)) {
                giveFocusBack({kind: 'item', pane: carry.pane}, itemKey(ROOT));
            }
            if (carry.several) {
                pickByPressing();
            }
            latestBring.current(() => takeBack(carry.picked, true));
        })()).catch(notifyError).finally(() => setRestored(true));
    }, [carried, choose, commit, miss, loadPath, reloadBranch, frombar, takeBack, pickByPressing]);
    // Not before the last of it is drawn, which this comes with or after; and a board is read on after the outline is as it was.
    useEffect(() => {
        restores.current = restores.current && (!restored || reads.reading);
    }, [restored, reads.reading]);

    // Centre on a competency just revealed, once the layout has placed it.
    useEffect(() => {
        const key = centreOn.current;
        if (!key || !graph.boxes[key]) {
            return;
        }
        const walk = centreFor.current;
        centreOn.current = null;
        centreFor.current = null;
        // The later of the two has the map: a branch opened there before, read or not, no longer takes it from who is centred on.
        settleReveal();
        // After a reload the focus belongs to the framework's item, which was acted on, and not to the selection.
        if (walk && mayLand(walk, document.activeElement, mapStop.handed.current)) {
            giveFocusBack({kind: 'layer'}, key);
        } else if (!walk && !centreQuietly.current) {
            focusItem(key, false);
        }
        // The page may scroll for the row that has the focus, and the map is placed by what is then seen of it. What was brought
        // into sight for its own sake stays there (bringToSight()): the row with the focus may be far above it.
        const row = document.activeElement?.closest<HTMLElement>(ROW_SELECTOR);
        if (row && listRef.current?.contains(row) && !(centreQuietly.current && centreStill.current)) {
            bringIntoSight(listRef.current, row, 0, 'keys');
        }
        if (panesRef.current.map) {
            if (stackedRef.current && canvasRef.current && !centreStill.current) {
                showPane(canvasRef.current);
            }
            if (centreStill.current) {
                panTo(key, centreLeast.current ? 'least' : 'middle');
            } else {
                framing.go(leadAim((zoom) => boxOf(key, zoom), bareBox(key)), 'way').catch(() => null);
            }
        }
        [centreQuietly.current, centreStill.current, centreLeast.current] = [false, false, false];
    }, [graph, landed]);

    // Measured, not read from the width chosen: on a narrow workspace the outline is as wide as the page.
    useEffect(() => {
        const list = listRef.current;
        if (!list) {
            return undefined;
        }
        const observer = new ResizeObserver(() => setRowroom({
            width: list.clientWidth,
            narrow: list.offsetWidth < WHOLE_TOOLBAR,
            coarse: window.matchMedia('(pointer: coarse)').matches,
            stacked,
            // As the stylesheet has it: where nothing hovers, a narrow workspace's rows have no box until several are picked.
            boxless: stacked && window.matchMedia('(hover: none)').matches,
        }));
        observer.observe(list);
        return () => observer.disconnect();
    }, [layout, stacked]);

    // Once a branch opened on the map is drawn, move the viewport just enough to show the parent and the
    // start of its children (keynav.branchTarget), or the card of one that was lost (keynav.lostTarget); on a board, where
    // both stand under it, up or down alone (keynav.underTarget). Instant under reduced motion, no move when they fit.
    useEffect(() => {
        const id = revealing.current;
        if (id === null || !(board ? hasBranch : isExpanded)(treeRef.current, id)) {
            return;
        }
        const parent = graph.boxes[competencyKey(id)];
        const done = revealed.current;
        revealing.current = null;
        revealed.current = null;
        const keys = [...(treeRef.current.branches[id]?.ids ?? []).map(competencyKey), moreKey(id)];
        const children = keys.flatMap((key) => (graph.boxes[key] ? [graph.boxes[key]] : []));
        // One that was lost has its card alone there, and all that is said of it is in that.
        const beside = hasBranch(treeRef.current, id) ? branchTarget : lostTarget;
        const aim = board ? underTarget : beside;
        framing.go((from, {view, obstacles}) => (parent ? aim(parent, children, from, view, obstacles, rtl) : null))
            .finally(() => done?.()).catch(() => null);
    }, [graph, rtl, board]);

    // The registry's decision for the selected competency, which the palette, the dock and the move's controls read.
    const selectedcontext = contextFor(selected);
    const touch = window.matchMedia('(hover: none)').matches;
    // The toolbar moves with an open menu as it does with the pointer, so the menu never hangs from nothing.
    const home = toolbarHome(acted, menu ?? hover, selected ?? ROOT, panes);
    /**
     * An item's toolbar in a pane (itemtools.itemTools).
     *
     * @param {number} id The competency, or ROOT.
     * @param {string} pane The pane.
     * @param {boolean} hovered Whether the pointer is on it.
     * @param {string} room How much of it has room there; a card has room for all.
     * @returns {object|null} The toolbar, or null for none.
     */
    const toolsFor = (id: number, pane: Pane, hovered: boolean, room: RowTools = 'all'): ItemTools | null => {
        const context = contextFor(id);
        if ((id !== ROOT && !context.node) || moves.holds(id)) {
            return null;
        }
        return itemTools(context, {pane, selected: id === (selected ?? ROOT), hovered, touch, open: menuIn(menu, pane) === id,
            home, room});
    };
    const latestTools = useRef({toolsFor, onTool, hoverItem});
    latestTools.current = {toolsFor, onTool, hoverItem};
    // A new function whenever an answer can change, which is what draws the cards again; the others stay the same.
    const mapToolsFor = useCallback(
        (id: number, hovered: boolean): ItemTools | null => (away ? null : latestTools.current.toolsFor(id, 'map', hovered)),
        [tree, framework, selected, linking, picked, several.mode, home, menu, layout, stacked, count, moves.out, away]
    );
    /**
     * Take a press on a card's toolbar.
     *
     * @param {number} id The competency, or ROOT.
     * @param {string} action The action, or `menu`.
     * @param {object} event The click.
     * @returns {void}
     */
    const onMapTool = useCallback((id: number, action: ActionId | 'menu', event: ReactMouseEvent<HTMLElement>): void =>
        latestTools.current.onTool(id, 'map', action, event), []);
    /**
     * Take the pointer coming to a card or leaving it.
     *
     * @param {number} id The competency, or ROOT.
     * @param {boolean} on Whether it came.
     * @returns {void}
     */
    const onMapHover = useCallback((id: number, on: boolean): void => latestTools.current.hoverItem(id, 'map', on), []);

    const emptiness = useEmptiness({
        labels, framework, count, placing: linking, canimport: props.structures.cancreate, intree: panes.outline,
        /**
         * Run what it offers.
         *
         * @param {string} action The action.
         * @returns {void}
         */
        run: (action) => runAction(action, null),
    });
    /**
     * Whether the current item has its toolbar at the map's foot: on the network only who has a card there.
     *
     * @param {number} id The competency, or ROOT.
     * @returns {boolean} Whether it has.
     */
    const hasFoot = (id: number): boolean => hasFarTools(id === ROOT, stacked, board) && (!network.on || mapdrawn.has(id));
    /**
     * How much of the map's foot the current card's toolbar will take once the whole tree is framed.
     *
     * @returns {number} The height, in pixels.
     */
    const comingTools = (): number => comingRoom(canvasRef.current, graph.boxes, {
        comes: hasFoot(selected ?? ROOT) && toolsFor(selected ?? ROOT, 'map', false) !== null, away, stacked,
        low: window.matchMedia(LOW_PAGE).matches,
        coarse: rowroom.coarse, opens: !!tree.nodes[selected ?? ROOT]?.haschildren,
    });
    useZoom(canvasRef, panes.map, readViewport, viewfeed.subscribe);
    const stands = useMemo(() => ({legend, minimap, messageroom, linkroom, headroom}),
        [legend, minimap, messageroom, linkroom, headroom]);
    const linkview = linkView(linking, stacked, panes, linkroom);
    const lowmap = useLowMap(canvasRef, linkview.place === 'map');
    const textroom = useTextRoom(simulating);
    /**
     * What the map is drawn of, and where the card stands that is its Tab stop: a view that was left over another is none of this.
     *
     * @returns {string} It.
     */
    const mapOf = (): string => {
        const {x, y} = graph.boxes[mapStop.activeRef.current] ?? {x: 0, y: 0};
        return `${network.of} ${x} ${y}`;
    };
    const comesBack = useMapLeft({
        frameworkid: framework.id, shape: mapshape, read: readViewport, subscribe: viewfeed.subscribe, returns: views.returns,
        of: mapOf,
        /**
         * Whether the map is where somebody has it.
         *
         * @returns {boolean} Whether it is.
         */
        rests: () => network.framed && framing.rests(),
        /**
         * Whether a view is that of the whole tree.
         *
         * @param {object} view The view.
         * @returns {boolean} Whether it is.
         */
        isWhole: (view) => framing.isWhole(view),
        /**
         * The card that is the map's Tab stop.
         *
         * @returns {string} Its key.
         */
        current: () => mapStop.activeRef.current,
    });
    const low = window.matchMedia(LOW_PAGE).matches;
    // Before the map is framed, by what is seen of it then.
    useShownMap(canvasRef, arranged.drawn, low, input.keys);
    const framing = useFraming({
        flow, canvas: canvasRef, foot: footroom, dock: coverroom, shows: stands,
        settled: isAnswered(legend, reads, network.waits), shape: mapshape, glide, few: network.on,
        /**
         * Where the cards are, or are going to.
         *
         * @returns {object} The places, by key.
         */
        boxes: () => graph.boxes,
        first: comesBack, rtl, cards: graph.nodes.length,
        /**
         * Whether what was open before is on its way back.
         *
         * @returns {boolean} Whether it is.
         */
        restores: () => restores.current,
        board: apartFraming(plan, network.on, graph.boxes, {tree, current: selected, only, centre: network.centre,
            pairs: network.pairs, stacked, low, rtl}),
        /**
         * Where it is first seen by columns, when that is later than the page opened.
         *
         * @param {object} map The map.
         * @returns {object|null} The view, null for the whole tree.
         */
        later: (map) => lateView(Object.values(graph.boxes), boxOf(mapStop.activeRef.current, OVER_DOMAIN), map, rtl),
        /**
         * Where it was left as it is arranged now.
         *
         * @returns {object|null} The view, null for none.
         */
        was: () => shapeLeft(framework.id, mapshape, mapStop.activeRef.current, mapOf()),
        /**
         * What clears the current card of what is told of a branch that ended, and the map's first cards.
         *
         * @returns {Function|null} The aim, null while nothing is told.
         */
        clears: () => {
            const [key, over] = [mapStop.activeRef.current, overMap(BRANCH_LEFT, RING)];
            const bare = bareBox(key);
            return over && bare ? clearAim((zoom) => boxOf(key, zoom), bare, Object.values(graph.boxes), over) : null;
        },
        reserve: comingTools, head: Math.max(linkview.head, headroom),
        /**
         * The column the map opens on.
         *
         * @returns {object|null} It, null where it opens on the whole tree.
         */
        opening: () => (!footed && opensOnColumn({stacked, low, empty: emptiness.map !== null})
            ? openingColumn(graph.boxes, itemKey(only ?? ROOT), selected === null ? null : competencyKey(selected)) : null),
        /**
         * The box of the card that is the map's Tab stop.
         *
         * @returns {object|null} The box.
         */
        current: () => boxOf(mapStop.activeRef.current),
        /**
         * Its key.
         *
         * @returns {string} The key.
         */
        stop: () => mapStop.activeRef.current,
        /**
         * The box of that card alone, on a narrow workspace.
         *
         * @returns {object|null} The box.
         */
        bare: () => (stacked ? bareBox(mapStop.activeRef.current) : null),
        /**
         * What the relations' lines take beside the cards.
         *
         * @returns {object} It.
         */
        beside: () => ({...besideCards(lines.lines, graph.boxes, rtl), rtl}),
        onView: viewfeed.publish, onStands: keepMapStood,
    });
    // What says what a press means lies over the map once it is measured. It comes after the map has taken what stands on it.
    const means = meansIn(pairing, simulating);
    useUncovered(means, standsAt(linkview, linkroom, coverroom), {
        /**
         * Bring the page to the map, whatever was pressed: that was no card.
         *
         * @returns {void}
         */
        show: () => showForKey(canvasRef.current, low || stacked, true),
        /**
         * Whether the map goes to the children of who is current.
         *
         * @returns {boolean} Whether it does.
         */
        leaves: () => revealing.current !== null,
        /**
         * Whether a map by columns stands over the whole tree.
         *
         * @returns {boolean} Whether it does.
         */
        whole: () => !footed && framing.isWhole(readViewport()),
        fit: framing.fit,
        /**
         * Bring the card with the Tab stop from under it, and the map's first cards.
         *
         * @param {boolean} first Whether those too.
         * @returns {void}
         */
        bring: (first) => {
            const [key, over] = [mapStop.activeRef.current, overMap(OVER_MAP)];
            const bare = bareBox(key);
            if (!first || !bare || !over) {
                panTo(key, 'still');
                return;
            }
            framing.go(clearAim((zoom) => boxOf(key, zoom), bare, Object.values(graph.boxes), over)).catch(() => null);
        },
        /**
         * Whether what came lies on that card, or on any of the map's.
         *
         * @param {boolean} any Whether on any.
         * @returns {boolean} Whether it does.
         */
        covers: (any) => {
            const what = rootRef.current?.querySelector(CAPSULE)?.getBoundingClientRect();
            return [...canvasRef.current?.querySelectorAll<HTMLElement>(NODE_SELECTOR) ?? []].some((card) =>
                (any || card.dataset.id === mapStop.activeRef.current) && liesOn(what, card.getBoundingClientRect()));
        },
    });
    useNewcomer(drawing, made.map(({pair}) => pair), (came, before) => {
        const key = came ?? nearest(selected)('map');
        const bare = bareBox(key);
        framing.join(before, cardAim((zoom) => boxOf(key, zoom), bare, 'least'));
    });
    useOwedFocus(alone.owed, panes.map, graph.boxes, (key) => {
        owing.current = true;
        mapStop.focusKey(key);
        owing.current = false;
    },
        (key) => {
            if (network.on) {
                return drawing && mapStop.activeRef.current;
            }
            // The card of one whose parent is closed is not to come, once what all of it hangs from is there.
            return mapview.only === null || mapdrawn.has(mapview.only) ? nearest(competencyOf(key))('map') : null;
        });
    useStateFocus(network.stage, statePlace, () => {
        const isowed = alone.owed.current !== null || mapStop.inside.current;
        alone.owed.current = null;
        return isowed;
    });
    useLedOnceRead(centreOn, centreQuietly, network, mapdrawn, lead, tellUnread);
    // No parent is drawn on the network: whoever gives one goes to where it is.
    useNoParents([reparents, network.on].every((is) => is), arranged.kept, leaveNetwork);
    maplinesHost.current = {
        /**
         * Have the map show the whole structure, where the relations all lead out of the branch that stands alone on it.
         *
         * @param {Array} ids Whom the competency is related to.
         * @returns {boolean} Whether it does so now.
         */
        leadOut: (ids) => {
            const [first] = ids;
            const here = selectedRef.current;
            if (network.on) {
                // Who is not among the nearest asks for the network round them.
                return here !== null && !mapdrawn.has(here) && lead(here);
            }
            if (only === null || first === undefined || ids.some((id) => mapdrawn.has(id))) {
                return false;
            }
            alone.leaveFor(related.items.find(({id}) => id === first)?.shortname ?? '');
            return true;
        },
        /**
         * Whether the network is still being read.
         *
         * @returns {boolean} Whether it is.
         */
        waits: () => network.waits,
        /**
         * The competencies the map draws now, or the tree where there is no map.
         *
         * @returns {Set} Them.
         */
        shown: () => new Set(stopsOf(panesRef.current.map ? 'map' : 'outline').flatMap(({kind, id}) =>
            (kind === 'competency' ? [id] : []))),
        /**
         * The tree as it is now.
         *
         * @returns {object} The tree.
         */
        tree: () => treeRef.current,
        /**
         * The competency selected now.
         *
         * @returns {number|null} It, null for the framework.
         */
        selected: () => selectedRef.current,
        nameOf: nameNow,
        /**
         * Whether a press on the map is none on a line: it picks one of several.
         *
         * @returns {boolean} Whether it is.
         */
        picking: () => several.mode,
        /**
         * Have the cards at their places.
         *
         * @returns {void}
         */
        lands: () => glide.land(null),
        draw: views.switchTo,
        /**
         * Note the map as the pane acted in.
         *
         * @returns {void}
         */
        act: () => actIn('map'),
        /**
         * The pane last acted in.
         *
         * @returns {string|null} It, null for none yet.
         */
        pane: () => lastPane.current,
        reveal,
        open: ensureVisible,
        /**
         * Give the item a line was opened from the focus, in the pane it was opened in. The page may have scrolled from its row to
         * the map; its card is where it was.
         *
         * @param {object} from The item and its pane.
         * @returns {void}
         */
        focusItem: ({pane, key}) => {
            giveFocusBack(pane ? {kind: 'item', pane} : {kind: 'layer'}, key);
            rowInSight();
        },
        /**
         * Give a card the focus and bring it into sight.
         *
         * @param {string} key The card's key.
         * @returns {void}
         */
        focusCard: (key) => mapStop.focusKey(key, true),
        /**
         * Give the map's Tab stop the focus.
         *
         * @returns {void}
         */
        focusMap: () => mapStop.focusKey(mapStop.activeRef.current, false),
        say: announce,
        /**
         * Whether an answer may take the focus.
         *
         * @returns {boolean} Whether it may.
         */
        mayFocus: () => mayTakeFocus(document.activeElement, rootRef.current),
        /**
         * Read again what draws a competency that is gone.
         *
         * @returns {void}
         */
        gone: () => {
            loadInsights().catch(notifyError);
            if (selectedRef.current !== null) {
                loadRelated(selectedRef.current);
            }
        },
        left: link.left,
        undone: link.undone,
    };
    thereHost.current = {
        open: loadPath, above: lines.above,
        /**
         * Where the server has a competency now.
         *
         * @param {number} id The competency.
         * @returns {Promise} Resolves with those above it, null for one that is gone.
         */
        find: (id) => getNode(id).then((answer) => (answer.found ? answer.pathids ?? [] : null)),
        /**
         * Whether the tree has it now.
         *
         * @param {number} id The competency, or ROOT.
         * @returns {boolean} Whether it does.
         */
        has: (id) => id === ROOT || treeRef.current.nodes[id] !== undefined,
        /**
         * Say that it is gone, and read again what named it.
         *
         * @returns {void}
         */
        gone: () => {
            tellGone(labels);
            loadInsights().catch(notifyError);
        },
        /**
         * How many times something was selected.
         *
         * @returns {number} The number.
         */
        choices: () => choices.current,
    };
    linkHost.current = {
        /**
         * What the mode asks, as of now.
         *
         * @returns {object} The facts.
         */
        facts: () => ({
            ...placesIn(treeRef.current), may: framework.canmanage, moving: moves.holds, completed: simulation.completed,
            /**
             * Whether two are known to be related.
             *
             * @param {number} a The one.
             * @param {number} b The other.
             * @returns {boolean} Whether they are.
             */
            related: (a, b) => partnersOf(a, {
                all: pairsRead(indexRef.current), current: selected, related: related.status === 'ready' ? relatedids : null,
            }, madeRef.current).has(b),
        }),
        nameOf: nameNow,
        /**
         * How the person links as far as is known.
         *
         * @returns {string} The way.
         */
        way: () => (input.keys() ? 'keys' : pointed),
        /**
         * The pane last acted in, or the one that is drawn.
         *
         * @returns {string} The pane.
         */
        pane: () => drawnPane(lastPane.current, panesRef.current) ?? 'map',
        say: announce,
        afterwards: moves.afterwards,
        /**
         * Let go of what else a press meant, and read who is related.
         *
         * @returns {void}
         */
        clear: () => {
            closeLayers();
            area.turn(false);
            several.clear();
            // What was pressed to select is no first press of a double one.
            pressed.current = null;
            ensureInsights().catch(notifyError);
        },
        /**
         * Give the focus to the item chosen, which is selected, or to the Tab stop of the pane last acted in.
         *
         * @param {number|null} first The competency.
         * @returns {void}
         */
        start: (first) => {
            if (first === null) {
                focusStop();
                handed.give(mapStop.activeRef.current);
                return;
            }
            if (selectedRef.current !== first) {
                choose(first);
            }
            giveFocusBack({kind: 'layer'}, competencyKey(first));
        },
        /**
         * Select the first chosen, so that the panel says whom it is related to. One chosen in the outline comes into the map's
         * view. A hit of a branch nobody has opened stays there, and what is selected stays selected.
         *
         * @param {number} id The competency.
         * @param {string} from The pane.
         * @returns {void}
         */
        select: (id, from) => {
            if (!treeRef.current.nodes[id]) {
                return;
            }
            if (selectedRef.current !== id) {
                choose(id);
            }
            if (from === 'outline' && panesRef.current.map) {
                panTo(competencyKey(id));
            }
        },
        /**
         * Relate two.
         *
         * @param {number} a The first.
         * @param {number} b The other.
         * @returns {void}
         */
        write: (a, b) => {
            relations.write({a, b, on: true}).catch(notifyError);
        },
        /**
         * Give a competency another parent, as the last of its children.
         *
         * @param {number} id The competency.
         * @param {number} parent The parent, ROOT for the top level.
         * @returns {void}
         */
        move: (id, parent) => moveTo(id, atTheEnd(parent)),
        places: setMoveDialog,
        /**
         * The item of a pane that has the focus.
         *
         * @returns {string|null} Its key, null for none.
         */
        focused: () => {
            const item = document.activeElement?.closest<HTMLElement>(`${ROW_SELECTOR}, ${NODE_SELECTOR}`);
            return item?.dataset.key ?? item?.dataset.id ?? null;
        },
        /**
         * Open the line of two, from the second.
         *
         * @param {number} a The first.
         * @param {number} b The other.
         * @param {string} pane The pane the other was pressed in.
         * @returns {boolean} Whether there is one to open.
         */
        open: (a, b, pane) => lines.openPair([a, b], {pane, key: endOf(b, {drawn: mapdrawn, above: lines.above})}),
        /**
         * Give the focus to the pane last acted in, unless it is on something that stays.
         *
         * @returns {void}
         */
        release: () => {
            const active = document.activeElement;
            if (!active || active === document.body || active.closest(CAPSULE)) {
                focusStop();
            }
        },
        simulation: {
            /**
             * Turn its lens on, as a measure does the usage one; read the rules again, once; and open the branch of the current
             * competency, when that has a rule: it is what the person is about to mark.
             *
             * @returns {void}
             */
            begun: () => {
                if (lensRef.current !== 'rules') {
                    changeLens('rules');
                }
                const reading = insightsStatus.current === 'loading' ? insightsAsk.idle() : loadInsights();
                const id = selectedRef.current;
                /**
                 * Open it, when it has a rule as of now.
                 *
                 * @returns {boolean} Whether it has one.
                 */
                const opens = (): boolean => {
                    const has = id !== null && treeRef.current.nodes[id]?.haschildren && simulation.hasRule(id);
                    if (has) {
                        openBranch(id, panesRef.current.map && !network.on);
                    }
                    return has === true;
                };
                if (!opens()) {
                    // What was read before may not know of a rule that is there now. Whoever began to press is not led away by it.
                    reading.then(() => link.unpressed() && selectedRef.current === id && opens()).catch(notifyError);
                }
            },
            heard: simulation.heard,
        },
    };
    relationsHost.current = {
        nameOf: nameNow,
        /**
         * Put what a competency is related to now where it is shown: the panel, the map's lines, the lens and the numbers. Only
         * the other one's own list is read, when that is the current one.
         *
         * @param {number} id The competency.
         * @param {Array} items What it is related to.
         * @param {number} other The other of the two.
         * @returns {void}
         */
        put: (id, items, other) => {
            const known = indexRef.current;
            if (known) {
                const next = withRelations(known, id, lines.above(id) ?? link.known(id)?.pathids ?? [], items);
                indexRef.current = next;
                setInsights((current) => ({...current, index: next}));
            }
            if (insightsStatus.current === 'loading') {
                // One on its way may have been read before the write.
                loadInsights().catch(notifyError);
            }
            const chosen = selectedRef.current;
            if (chosen === id) {
                putRelated(items);
            } else if (chosen === other) {
                loadRelated(other);
            }
            if (chosen === id || chosen === other) {
                loadSections(chosen, true);
            }
        },
        /**
         * Take out what the server no longer has.
         *
         * @param {Array} ids The competencies.
         * @returns {void}
         */
        drop: (ids) => ids.forEach(dropGone),
        /**
         * Keep what was related in this visit.
         *
         * @param {object} ask What was asked.
         * @param {object} end How it ended.
         * @returns {void}
         */
        ended: (ask, end) => {
            keepMade(madeAfter(madeRef.current, ask, end));
        },
    };
    /**
     * Turn picking by area on or off, and say so, with the ways of the keyboard, for which it does nothing.
     *
     * @param {boolean} on Whether it is on.
     * @returns {void}
     */
    const turnArea = (on: boolean): void => {
        area.turn(on);
        announce(on ? labels.hubv2_area_on : labels.hubv2_area_off);
    };
    /**
     * Run a tool of the map's toolbar.
     *
     * @param {string} id The tool.
     * @returns {void}
     */
    const runMapTool = (id: ToolId): void => {
        switch (id) {
            case 'zoomin':
                framing.zoom((zoom) => zoom * ZOOM_STEP);
                break;
            case 'zoomout':
                framing.zoom((zoom) => zoom / ZOOM_STEP);
                break;
            case 'percent':
                framing.zoom(() => 1);
                break;
            case 'fit':
                framing.fit();
                break;
            case 'pickarea':
                turnArea(!area.on);
                break;
            case 'relate':
                actIn('map');
                (link.kindNow() === null ? link.begin : link.end)();
                break;
            default:
                break;
        }
    };
    // How the network is, and who is not on it.
    const nettold = useNetworkTold(labels, network, {alone: mapview.only !== null, current: selected, nameOf: nameNow});
    // What the board waits for, and what it does not show.
    const slowboard = useSlowly(readingWords(labels, reads));
    // Whether the board stands over all that the least zoom shows of it, which is not all.
    const iscut = useViewValue(readViewport, viewfeed.subscribe, useCallback((view: Viewport): boolean => {
        const box = canvasRef.current;
        return board && box !== null && isPastMap(view.zoom, Object.values(graph.boxes),
            {width: box.clientWidth, height: box.clientHeight, foot: footroom});
    }, [board, graph.boxes, footroom]));
    /**
     * What is written at the map's foot.
     *
     * @returns {object|null} The note, null for nothing.
     */
    const footNote = (): MapNote | null => (network.on ? nettold.note : waitNote(slowboard)
        ?? boardNote(labels, {plan, held: reads.held, shown: mapdrawn.size, total: only === null ? count : null,
            small: !onrow, cut: iscut}));
    const mapnote = footNote();
    /**
     * What is said of the map after it was arranged in another way.
     *
     * @returns {object|null} The note, null for nothing.
     */
    const saidNote = (): MapNote | null => (network.on ? nettold.said : mapnote);
    // How many of the findings are in the branch that stands alone, for who walks them.
    const branchfindings = branchFindings(index, checking);
    // What a live region of its own says of the board, after what was chosen.
    const boardwords = useArrangeSaid(labels, {
        chosen: arranged.chosen.arrangement, count: countOn(tree, only, count),
        reading: [reads.reading, network.waits].includes(true),
        note: saidNote(), told: alone.left !== null,
    }, announce);
    // The level of the card the map hangs from: a competency's where its branch stands alone.
    const top = topLevel(maptree, only);
    const levels = useMemo(() => Math.max(top, deepestLevel(maptree, mapitems)), [maptree, mapitems, top]);
    const heads = useMemo(
        // A board has no column for a level, and the network no level.
        () => (footed ? [] : columnHeads(levels, framework.taxonomies, framework.taxonomyfallback, rtl, undefined, top)),
        [footed, levels, framework.taxonomies, framework.taxonomyfallback, rtl, top]
    );
    /**
     * Open the framework's form at its level names, from the heading of its column.
     *
     * @returns {void}
     */
    const editLevels = (): void => runAction('fwlevels', null);
    /**
     * Whether the headings lead there: on a narrow map they have no room for it, over one branch alone the structure's card, which
     * it stands over, is not there, and the structure's menu has it.
     *
     * @returns {boolean} Whether they do.
     */
    const headsLead = (): boolean => !stacked && only === null && actionState('fwlevels', contextFor(null)) === 'enabled';

    const severalRef = useRef(several);
    severalRef.current = several;
    /**
     * Pick a card's competency from its box; stable, so the cards are not drawn again for it.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    const pickOnMap = useCallback((id: number): void => severalRef.current.pick(id), []);
    // No card has a box while a press links two, nor on the network.
    const boxes = [mayPick(multiselect, linking), !network.on].every((is) => is);
    const mapMenu = menuIn(menu, 'map');
    // On which sides of a card what a press on it does is told (connector.ts).
    const wordsside = useMemo(() => {
        /**
         * Ask it of a card, once it and the map are there to be measured.
         *
         * @param {number} id The competency, or ROOT.
         * @param {Function} ask What is asked, of the card's box and of the map.
         * @returns {boolean} The answer.
         */
        const asked = (id: number, ask: (card: Rect, map: MapMeasure) => boolean): boolean => {
            const [at, {x, y, zoom}] = [graphRef.current.boxes[itemKey(id)], readViewport()];
            const map = at ? measureMap(canvasRef.current) : null;
            return map !== null
                && ask({x: x + at.x * zoom, y: y + at.y * zoom, width: at.width * zoom, height: at.height * zoom}, map);
        };
        return {
            read: readViewport, subscribe: viewfeed.subscribe,
            /**
             * Whether it is over the card.
             *
             * @param {number} id The competency, or ROOT.
             * @returns {boolean} Whether it is.
             */
            over: (id: number) => asked(id, (card, map) => wordsOver(card, map, rtl)),
            /**
             * Whether it ends at the card's far side.
             *
             * @param {number} id The competency, or ROOT.
             * @returns {boolean} Whether it does.
             */
            back: (id: number) => asked(id, (card, map) => wordsBack(card, map.view.width, rtl)),
        };
    }, [readViewport, viewfeed.subscribe, rtl]);
    const canvasActions: CanvasActions = useMemo(
        () => ({
            labels, pagesize, rtl, step, coarse: rowroom.coarse, onrow, toggle: toggleOnMap, loadMore: loadMoreOnMap,
            hover: onMapHover, multiselect: boxes, pick: pickOnMap, linking: link.kind, side: wordsside, empty: emptiness.map,
        }),
        [labels, pagesize, rtl, step, rowroom.coarse, onrow, toggleOnMap, loadMoreOnMap, onMapHover, boxes, pickOnMap, link.kind,
            wordsside, emptiness.map]
    );
    // Apart from that: these are other ones with every press, and a card has nothing else to draw for it.
    const cardTools: CardToolsActions = useMemo(
        () => ({toolsFor: mapToolsFor, menuOpen: mapMenu, press: onMapTool}), [mapToolsFor, mapMenu, onMapTool]);

    /**
     * Take a press on an item as one of two to link, while a press does that (gestures.ts says what it is to it).
     *
     * @param {number} id The competency, or ROOT.
     * @param {string} pane The pane.
     * @param {object} next The press.
     * @returns {boolean} Whether it was one.
     */
    const linkPress = (id: number, pane: Pane, next: Press): boolean => {
        const read = readLinkPress(pressed.current, next, {on: link.on(), chosen: link.first() !== null, still: hand.still()});
        if (read === null) {
            return false;
        }
        pressed.current = pressAfter(pressed.current, next);
        hand.pressed(next);
        if (read === 'press') {
            activate(id, pane);
        } else if (read === 'strayed') {
            link.remind();
        }
        return true;
    };

    /**
     * Take a click on an item as one of two to link; a control inside it keeps its own.
     *
     * @param {number} id The competency, or ROOT.
     * @param {string} pane The pane.
     * @param {object} event The click.
     * @returns {boolean} Whether it was one.
     */
    const takeLink = (id: number, pane: Pane, event: ReactMouseEvent): boolean =>
        !ownsPress(event.target as Element) && linkPress(id, pane, pressOf(id, event));
    const connector = useConnector(canvasRef, link.searching === 'line', {
        drawn: panes.map, joins: reparents, laid: `${layout} ${stacked} ${expanded} ${mapshape}`, rtl, itemOf,
        read: readViewport,
        verdict: link.verdict, drop: link.drop, giveUp: link.giveUp, close: link.closed,
        /**
         * Where the cards are.
         *
         * @returns {object} The places, by key.
         */
        boxes: () => graphRef.current.boxes,
        /**
         * Move the map.
         *
         * @param {object} view Where to.
         * @returns {void}
         */
        move: (view) => {
            flow.setViewport(view).catch(() => null);
        },
        /**
         * Begin a line from an item.
         *
         * @param {number} id The competency, or ROOT.
         * @returns {boolean} Whether there is one.
         */
        draw: (id) => {
            lines.close();
            return link.draw(id);
        },
    });
    useLinkPress(canvasRef, linkview.pressed.map, {
        item: NODE_SELECTOR,
        // A simulation pairs nobody: nothing is drawn from a card.
        round: ofPairs(connector.round),
        line: ofPairs(connector.line),
        /**
         * Have the cards at their places, with the one a line sets out from where it is.
         *
         * @param {HTMLElement} element The card.
         * @returns {void}
         */
        lands: (element) => glide.land(element.dataset.id ?? null),
        /**
         * The item a card draws.
         *
         * @param {HTMLElement} element The card.
         * @returns {number|null} The competency, ROOT for the framework.
         */
        idOf: (element) => itemOf(element.dataset.id ?? ''),
        /**
         * Press it.
         *
         * @param {number} id The competency, or ROOT.
         * @param {object} up Where and when it was let go of.
         * @returns {void}
         */
        press: (id, up) => {
            lines.close();
            linkPress(id, 'map', {id, ...up, linking: true});
        },
    });
    useLinkPress(listRef, linkview.pressed.outline, {
        item: ROW_SELECTOR,
        /**
         * The item a row draws.
         *
         * @param {HTMLElement} element The row.
         * @returns {number|null} The competency, ROOT for the framework.
         */
        idOf: (element) => itemOf(element.dataset.key ?? ''),
        /**
         * Press it.
         *
         * @param {number} id The competency, or ROOT.
         * @param {object} up Where and when it was let go of.
         * @returns {void}
         */
        press: (id, up) => linkPress(id, 'outline', {id, ...up, linking: true}),
    });

    const outlineActions: OutlineActions = {
        /**
         * Select the competency of a row, or pick it when a key held says so; a "load more" row does neither.
         *
         * @param {object} row The row.
         * @param {object} event The click.
         * @returns {void}
         */
        activate: (row, event) => {
            if (row.kind !== 'more' && !takeLink(row.id, 'outline', event) && !pickClick(row.id, 'outline', event)) {
                notePress(row.id, event);
                activate(row.id, 'outline');
            }
        },
        /**
         * Edit the item of a row double-clicked.
         *
         * @param {object} row The row.
         * @param {object} event The double click.
         * @returns {void}
         */
        doubleClick: (row, event) => onDouble(row.id, event),
        /**
         * Open the menu of a row right-clicked.
         *
         * @param {object} row The row.
         * @param {object} event The right click.
         * @returns {void}
         */
        rightClick: (row, event) => onContext(row.id, 'outline', event.currentTarget, event),
        grab: drag.press,
        /**
         * Take the pointer coming to a row or leaving it.
         *
         * @param {number} id The competency, or ROOT.
         * @param {boolean} on Whether it came.
         * @returns {void}
         */
        hover: (id, on) => hoverItem(id, 'outline', on),
        /**
         * Take a press on a row's toolbar.
         *
         * @param {number} id The competency, or ROOT.
         * @param {string} action The action, or `menu`.
         * @param {object} event The click.
         * @returns {void}
         */
        press: (id, action, event) => onTool(id, 'outline', action, event),
        toggle,
        /**
         * Load a branch's next page and move the focus to its first new item.
         *
         * @param {number} parent The branch.
         * @returns {void}
         */
        loadMore: (parent) => loadMoreAndFocus(parent, outlineStop),
        expandAll,
        collapseAll: collapseEverything,
        /**
         * Walk the outline with the tree's keys.
         *
         * @param {object} event The key event.
         * @returns {void}
         */
        onKeyDown: (event) => walk(event, outlineStop, ROW_SELECTOR, 'outline'),
        /**
         * Note that the focus is in the outline, then follow its Tab stop.
         *
         * @param {object} event The focus event.
         * @returns {void}
         */
        onFocus: (event) => {
            arrive('outline');
            outlineStop.onFocus(event);
        },
        onBlur: outlineStop.onBlur,
        toggleDisplay,
        pick: several.pick,
    };

    /**
     * The inline editor, drawn by the outline after its anchor's row or in place of the renamed one.
     *
     * @returns {object|null} The editor and its place, or null when none is open or its row is not drawn.
     */
    const outlineEditor = (): OutlineEditor | null => {
        if (editor && editor.mode === 'rename') {
            const renamedid = editor.id;
            const renamed = tree.nodes[renamedid];
            const row = rows.find((item) => item.key === competencyKey(renamedid));
            if (renamed && row) {
                return {key: row.key, replace: true, node: (
                    <Editor key={`rename-${renamedid}`} labels={labels} mode="rename"
                        label={fill(labels.hubv2_editor_rename, renamed.shortname)} level={row.level} narrow={rowroom.narrow}
                        initialname={renamed.shortname} initialidnumber=""
                        onSave={(name) => saveRename(renamedid, name)} onCancel={closeEditor} />
                )};
            }
        } else if (editor) {
            const parentkey = parentKey(editor.parent);
            const parentrow = rows.find((item) => item.key === parentkey);
            const slot = editorSlot(rows, parentkey, editor.after === null ? null : competencyKey(editor.after));
            if (parentrow && slot) {
                const siblings = (tree.branches[editor.parent]?.ids ?? []).map((id) => tree.nodes[id]?.idnumber ?? '');
                const taken = Object.values(tree.nodes).map((known) => known.idnumber);
                const {parent, after} = editor;
                return {key: slot, replace: false, node: (
                    <Editor key={`create-${editor.serial}`} labels={labels} mode="create"
                        label={fill(labels.hubv2_editor_new, parentrow.name)} level={parentrow.level + 1} narrow={rowroom.narrow}
                        initialname="" initialidnumber={suggestIdnumber(siblings, taken)}
                        onSave={(name, idnumber) => saveCreate(parent, after, name, idnumber)} onCancel={closeEditor} />
                )};
            }
        }
        return null;
    };

    /**
     * An action as the palette lists it.
     *
     * @param {object} view The action and its state.
     * @returns {object} The entry.
     */
    const entryOf = (view: ActionView): PaletteEntry => ({
        id: view.spec.id,
        // The one action whose words hold a number.
        label: view.spec.id === 'pickagain' ? fillCount(labels, view.spec.label, several.last()) : labels[view.spec.label],
        icon: view.spec.icon,
        turns: view.spec.turns,
        shortcut: view.spec.shortcut,
    });

    /**
     * Whether an item's menu acts on it alone though others are picked.
     *
     * @param {number} id The competency, or ROOT, whose actions are never the picks'.
     * @returns {boolean} Whether it does.
     */
    const actsAlone = (id: number): boolean => id !== ROOT && picked.ids.some((other) => other !== id);

    /**
     * The open menu's items: the registry's actions on its competency (or on the framework, for ROOT), a
     * separator between groups. While others are picked they are headed as this one's alone, and a picked one's menu leads first
     * to the dock, which acts on them all.
     *
     * @param {number} id The competency, or ROOT.
     * @returns {Array} The items.
     */
    const menuItems = (id: number): MenuItem[] => {
        const [first, ...rest] = itemsOf(menuActions(id));
        if (!first || !actsAlone(id)) {
            return first ? [first, ...rest] : [];
        }
        const only = {...first, heading: fill(labels.hubv2_bulk_only, nameOfItem(id) ?? '')};
        return pickedset.has(id) ? [
            {id: TO_THE_DOCK, label: fill(labels.hubv2_bulk_act, String(picked.ids.length)), icon: 'fa-list-check'},
            {...only, separator: true}, ...rest,
        ] : [only, ...rest];
    };

    /**
     * What an item's menu is called: that it acts on this one alone, where nothing in it leads to the others.
     *
     * @param {number} id The competency, or ROOT.
     * @param {string} name Its name.
     * @returns {string} The menu's name.
     */
    const menuName = (id: number, name: string): string =>
        fill(actsAlone(id) && !pickedset.has(id) ? labels.hubv2_bulk_only : labels.hubv2_actionsof, name);

    /**
     * Give the focus to the dock, to act on what is picked. Its ring is drawn whatever asked for it: nothing else shows where the
     * person was taken.
     *
     * @returns {void}
     */
    const focusDock = (): void => {
        setMenu(null);
        const options: FocusOptions & {focusVisible?: boolean} = {focusVisible: true};
        rootRef.current?.querySelector<HTMLElement>(DOCK_ACTION)?.focus(options);
    };

    /**
     * Offered actions as a menu's items.
     *
     * @param {Array} views The actions.
     * @returns {Array} The items.
     */
    const itemsOf = (views: ActionView[]): MenuItem[] => views.map((view, index, all) => ({
        id: view.spec.id,
        label: labels[view.spec.label],
        icon: view.spec.icon,
        turns: view.spec.turns,
        shortcut: view.spec.shortcut,
        disabled: view.state === 'disabled',
        danger: view.spec.danger,
        separator: index > 0 && all[index - 1].spec.group !== view.spec.group,
    }));

    /**
     * Nothing to say.
     *
     * @returns {string} The empty string.
     */
    const silent = (): string => '';

    const walkwords = walkWords(labels, mapway, means);
    const aria: Partial<AriaLabelConfig> = useMemo(() => ({
        // Both, because the library shows keyboardDisabled's text when its own keyboard is off
        // (nodesFocusable false); every node's aria-describedby points at it.
        'node.a11yDescription.default': walkwords,
        'node.a11yDescription.keyboardDisabled': walkwords,
        // Spoken when a node is moved by the arrow keys, which a node that cannot be dragged never is.
        'node.a11yDescription.ariaLiveMessage': silent,
        'minimap.ariaLabel': labels.hubv2_minimap,
        'handle.ariaLabel': labels.hubv2_a11y_handle,
    }), [labels, walkwords]);

    const node = selected !== null ? tree.nodes[selected] ?? null : null;

    /**
     * The name of an item a menu belongs to: the framework's for the root, else the competency's.
     *
     * @param {number} id The competency, or ROOT.
     * @returns {string|undefined} The name, undefined for a competency no longer in the tree.
     */
    const nameOfItem = (id: number): string | undefined =>
        (id === ROOT ? framework.shortname : tree.nodes[id]?.shortname);

    /**
     * The name of the item whose menu is drawn.
     *
     * @returns {string|undefined} The name; undefined while none is open, or where a width took the menu's pane.
     */
    const openMenuOf = (): string | undefined => (menu && panes[menu.pane] ? nameOfItem(menu.id) : undefined);

    /**
     * Compare a number the usage window read with the panel's: when a link changed in between, the panel reads its own again.
     *
     * @param {string} kind The kind.
     * @param {object} count The window's number.
     * @returns {void}
     */
    const confirmCount = (kind: UsageKind, count: TabCount): void => {
        const {competencyid, cells} = usageRef.current;
        const cell = cells[kind];
        if (competencyid !== null && cell?.status === 'ready' && cell.list
            && (cell.list.total !== count.total || cell.list.partial !== count.partial)) {
            loadSelection(competencyid);
        }
    };

    /**
     * What the structure's buttons in the bar opened: its menu, or the list of the structures.
     *
     * @returns {object} The layer that is open, if any.
     */
    const barLayers = (): ReactNode => (
        <>
            {barlayer === 'menu' && menubutton.current ? (
                <Menu
                    label={fill(labels.hubv2_actionsof, framework.shortname)}
                    items={menuItems(ROOT)}
                    anchor={menubutton.current}
                    pane={null}
                    rtl={rtl}
                    mac={mac}
                    onRun={(id) => runFromBar(id as ActionId, OPENS.includes(id as ActionId) ? 'structure' : 'menu')}
                    onClose={(outside) => (outside ? setBarlayer(null) : leaveBar('menu'))}
                />
            ) : null}
            {barlayer === 'structure' && namebutton.current ? (
                <StructurePicker
                    labels={labels}
                    structures={props.structures}
                    place={contextName(labels, props.context)}
                    shown={{...framework, competencycount: count}}
                    id={pickerid}
                    anchor={namebutton.current}
                    rtl={rtl}
                    mac={mac}
                    pickerRef={picker}
                    message={lastMessage}
                    menuOf={(item) => itemsOf(menuActionsFor(contextOf(contextFor(null), item, framework.id)))}
                    onAct={(id, item) => (OPENS.includes(id) ? runFromBar(id, 'structure', item) : runAction(id, null, item))}
                    onShown={learn}
                    onGone={leaveGone}
                    onClose={() => setBarlayer(null)}
                    onChoose={(id) => {
                        leaveBar('structure');
                        places.show(id, {from: 'structure'});
                    }}
                    onNew={() => runFromBar('fwnew', 'structure')}
                    onImport={() => runFromBar('fwimport', 'structure')}
                />
            ) : null}
        </>
    );

    /**
     * The tools at the bar's end: the lens, the check, the commands, the keys and the whole page. A narrow workspace has them in
     * the view options.
     *
     * @returns {object} The tools.
     */
    const tools = (): ReactNode => (
        <div className="local-dimensions-hubv2-bartools">
            <LensButton labels={labels} lens={lens} measure={measure} offered={offeredlenses} asked={question !== null || palette}
                rtl={rtl} mac={mac} buttonRef={lensButton} onLens={changeLens} onMeasure={changeMeasure}
                simulate={simulateItem} onSimulate={toggleSimulation} />
            <CheckButton labels={labels} findings={facts.findings} open={checker}
                buttonRef={checkButton} onToggle={() => (checker ? closeChecker() : openChecker())} />
            <span className="local-dimensions-hubv2-tool-sep" aria-hidden="true" />
            <button
                ref={commandsbutton}
                type="button"
                className={`${BAR_TIP} local-dimensions-hubv2-iconbtn local-dimensions-hubv2-bartool`}
                data-dim-tip={`${labels.hubv2_commands} (${shortcutCaps(PALETTE_SHORTCUT, mac).join(mac ? '' : '+')})`}
                aria-label={labels.hubv2_commands}
                aria-haspopup="dialog"
                aria-keyshortcuts={ariaShortcut(PALETTE_SHORTCUT, mac)}
                onClick={() => {
                    setMenu(null);
                    setPalette(true);
                }}
            >
                <i className="fa fa-terminal" aria-hidden="true" />
            </button>
            <button
                type="button"
                className={`${BAR_TIP} local-dimensions-hubv2-iconbtn local-dimensions-hubv2-bartool`}
                data-dim-tip={`${labels.hubv2_keys} (?)`}
                aria-label={labels.hubv2_keys}
                aria-haspopup="dialog"
                aria-keyshortcuts="?"
                onClick={() => {
                    setMenu(null);
                    runAction('shortcuts', null);
                }}
            >
                <i className={iconClass(specOf('shortcuts'))} aria-hidden="true" />
            </button>
            <button
                type="button"
                className={`${BAR_TIP} local-dimensions-hubv2-iconbtn local-dimensions-hubv2-bartool`}
                data-dim-tip={expanded ? labels.hubv2_restoreview : labels.hubv2_expandview}
                aria-label={labels.hubv2_expandview}
                aria-pressed={expanded}
                onClick={() => runAction(expanded ? 'restoreview' : 'expandview', null)}
            >
                <i className={`fa ${expanded ? 'fa-compress' : 'fa-expand'}`} aria-hidden="true" />
            </button>
        </div>
    );

    /**
     * The registry's decision on an action of the workspace.
     *
     * @param {string} id The action.
     * @returns {string} The state.
     */
    const offeredNow = (id: ActionId): ActionState => actionState(id, wholetree);
    /**
     * The view options of a narrow workspace.
     *
     * @returns {object|null} The button with its menu, null where the bar has the tools themselves.
     */
    const viewOptions = (): ReactNode => {
        if (!stacked) {
            return null;
        }
        const viewfacts: ViewFacts = {
            labels, lens, measure, simulate: simulateItem, findings: facts.findings, display: panes.outline ? display : null,
            arrangement: panes.map && count > 0 ? arrangement : null,
            several: picksNow() ? several.mode : null,
            stateOf: offeredNow,
            context: {
                name: contextName(labels, props.context), icon: props.context.type === 'system' ? 'fa-globe' : 'fa-folder',
                locked: props.context.locked,
            },
        };
        return (
            <BarMenu facts={viewfacts} offered={offeredlenses} open={barlayer === 'view'} rtl={rtl} mac={mac} buttonRef={viewbutton}
                onOpen={(open) => {
                    setMenu(null);
                    setBarlayer(open ? 'view' : null);
                }}
                run={{
                    lens: changeLens,
                    measure: changeMeasure,
                    display: toggleDisplay,
                    /**
                     * Open what an item names, or run its action.
                     *
                     * @param {string} id The item.
                     * @returns {void}
                     */
                    action: (id) => {
                        if (id === 'context') {
                            setBarlayer('context');
                        } else if (id === 'commands') {
                            setPalette(true);
                        } else if (id === 'several') {
                            pickSeveral();
                        } else if (id === 'simulate') {
                            toggleSimulation();
                        } else {
                            runAction(id as ActionId, null);
                        }
                    },
                }} />
        );
    };

    /**
     * The window of what a competency is linked to.
     *
     * @returns {ReactNode} It, nothing while it is closed.
     */
    const linksWindow = (): ReactNode => (links.layer ? (
        <LinksWindow
            key={links.layer.serial}
            labels={labels}
            rtl={rtl}
            name={links.layer.name}
            session={links.layer.session}
            access={usage.state.access}
            courseoutcomes={props.courseoutcomes}
            moduleoutcomes={props.moduleoutcomes}
            onClose={links.close}
            onLostFocus={() => ruleHost.current?.back(links.layer?.id ?? ROOT)}
        />
    ) : null);

    /**
     * The list of the keys.
     *
     * @returns {ReactNode} It, nothing while it is closed.
     */
    const keysWindow = (): ReactNode => (keylist ? (
        <ShortcutsWindow
            labels={labels}
            viewer={{canmanage: framework.canmanage, mac, rtl, pointer: area.offered}}
            onClose={() => setKeylist(null)}
            onLostFocus={restoreFocus}
        />
    ) : null);

    /**
     * The layers over the workspace: a node's menu, the command palette, the form's window, the "Move to" dialogue,
     * the usage window, the bulk dock's dialogues.
     *
     * @returns {object} The layers that are open.
     */
    const overlays = (): ReactNode => {
        const menuname = openMenuOf();
        const movednode = moveto;
        const offered = palette ? actionsFor(['node', 'framework', 'link', 'workspace', 'structures'], selectedcontext) : [];
        /**
         * Whether an action belongs to the selected item (a competency or the framework).
         *
         * @param {ActionView} view The action as offered.
         * @returns {boolean} True for an action on the selection.
         */
        const onthis = (view: ActionView): boolean => view.spec.scope === 'node' || view.spec.scope === 'framework';
        const enabled = offered.filter((view) => view.state === 'enabled');
        return (
            <>
                {menu && menuname !== undefined ? (
                    <Menu
                        label={menuName(menu.id, menuname)}
                        items={withDetails(labels, menuItems(menu.id), stacked)}
                        anchor={menu.anchor}
                        at={menu.at}
                        // The pane's bottom decides whether the menu goes above its anchor.
                        pane={menu.pane === 'outline' ? listRef.current : canvasRef.current}
                        rtl={rtl}
                        mac={mac}
                        onRun={(id) => {
                            if (id === TO_THE_DOCK) {
                                focusDock();
                                return;
                            }
                            closeMenu();
                            if (id === SEE_DETAILS) {
                                seeDetailsOf(menu.id);
                                return;
                            }
                            runAction(id as ActionId, menu.id === ROOT ? null : menu.id);
                        }}
                        onClose={closeMenu}
                    />
                ) : null}
                {barLayers()}
                {panelSheet()}
                {palette ? (
                    <Palette
                        labels={labels}
                        mac={mac}
                        frameworkid={framework.id}
                        actionstitle={fill(labels.hubv2_palette_on, node ? node.shortname : framework.shortname)}
                        actions={enabled.filter(onthis).map(entryOf)}
                        commands={enabled.filter((view) => !onthis(view)).map(entryOf)}
                        onRun={(id, hit) => {
                            setPalette(false);
                            if (hit) {
                                revealItem(hit);
                            } else {
                                runAction(id as ActionId, selectedRef.current);
                            }
                        }}
                        onClose={() => setPalette(false)}
                        onLostFocus={restoreFocus}
                    />
                ) : null}
                {keysWindow()}
                {form ? (
                    <FormWindow
                        {...form}
                        labels={labels}
                        onSaved={(answer, late) => {
                            // It may come after the person stopped waiting, with another form open.
                            if (formRef.current === form) {
                                showForm(null);
                            }
                            form.saved(answer, late);
                        }}
                        onClose={() => showForm(null)}
                        onUnread={form.unread}
                        onLostFocus={() => giveFocusBack({kind: 'layer'}, form.item)}
                    />
                ) : null}
                {movednode ? (
                    <MoveDialog
                        key={dialogueKey(question)}
                        labels={labels}
                        tree={tree}
                        subjects={movesubjects}
                        frameworkid={framework.id}
                        frameworkname={framework.shortname}
                        rtl={rtl}
                        pagesize={pagesize}
                        canpick={panes.map}
                        loadBranch={(parent, more) => track('children', loadPage(parent, more))}
                        read={readPlaces}
                        question={question ? {place: question.ask.place, rules: question.rules} : null}
                        onPick={() => {
                            closeMoveDialog('picked');
                            // It gives the focus back itself, to the button that opened it, and the competency has it after that.
                            whenMoveGone().then(() => link.pick(movednode.id)).catch(notifyError);
                        }}
                        onCommit={(place, agreed) => commitMove(movednode.id, place, agreed)}
                        onClose={() => {
                            closeMoveDialog('unanswered');
                            link.closed();
                        }}
                        // Who had the next one chosen as the question of an earlier move came goes on from there: on the one that
                        // was asked about, the next Enter would make it a parent.
                        onLostFocus={() => giveFocusBack(
                            {kind: 'layer'},
                            nearest(link.goesOnFrom(movednode.id))
                        )}
                        // The capsule's button is there still when nothing was moved.
                        returnTo={link.searching === 'button' ? 'opener' : 'item'}
                        onTarget={onMoveTarget}
                    />
                ) : null}
                {bulksubjects.length > 0 ? (
                    <MoveDialog
                        labels={labels}
                        tree={tree}
                        subjects={bulksubjects}
                        along={picked.ids.length - bulksubjects.length}
                        outofsight={new Set(picked.ids.filter((id) => !isSeen(id)))}
                        frameworkid={framework.id}
                        frameworkname={framework.shortname}
                        rtl={rtl}
                        pagesize={pagesize}
                        canpick={false}
                        loadBranch={(parent, more) => track('children', loadPage(parent, more))}
                        read={readPlaces}
                        onPick={runs.close}
                        onCommit={runs.move}
                        onClose={runs.close}
                        onLostFocus={restoreFocus}
                        returnTo="opener"
                    />
                ) : null}
                {usageWindow !== null && node ? (
                    <UsageWindow
                        key={node.id}
                        labels={labels}
                        rtl={rtl}
                        competency={node}
                        kind={usageWindow}
                        kinds={offeredKinds(usage.state.access)}
                        counts={{
                            courses: usage.state.cells.courses?.list,
                            activities: usage.state.cells.activities?.list,
                            templates: usage.state.cells.templates?.list,
                        }}
                        withheld={withheldLines(usage.state.access)}
                        scoped={isScoped(usage.state.access)}
                        onCount={confirmCount}
                        onAccess={usage.tell}
                        onClose={() => setUsageWindow(null)}
                        onLostFocus={() => {
                            const number = document.querySelector<HTMLElement>(`#${PANEL_ID} button[data-kind="${usageWindow}"]`);
                            const place = number ?? side.refs.name.current;
                            // A question may have opened it where no panel is drawn.
                            if (place) {
                                place.focus();
                            } else {
                                restoreFocus();
                            }
                        }}
                    />
                ) : null}
                {bulk?.kind === 'appearance' ? (
                    <AppearanceWindow
                        key={bulk.serial}
                        labels={labels}
                        subjects={bulk.ids.flatMap((id) => (tree.nodes[id] ? [{node: tree.nodes[id], shown: isSeen(id)}] : []))}
                        one={bulk.one}
                        options={props.appearance ?? {tag1: [], tag2: [], type: []}}
                        onCommit={runs.dress}
                        onClose={runs.close}
                        onFullForm={() => {
                            const whole = tree.nodes[bulk.ids[0]];
                            runs.close();
                            openForm(whole, null, FORM_SECTION);
                        }}
                        onLostFocus={() => (bulk.one ? giveFocusBack({kind: 'layer'}, itemKey(bulk.ids[0])) : restoreFocus())}
                    />
                ) : null}
                {deletion.layer ? (
                    <DeletionQuestion
                        key={deletion.layer.serial}
                        labels={labels}
                        layer={deletion.layer}
                        onAgain={deletion.again}
                        onAgree={deletion.agree}
                        onDismiss={deletion.dismiss}
                        onLeaveFor={deletion.leaveFor}
                        onLostFocus={restoreFocus}
                    />
                ) : null}
                {addquestion.layer}
                {rules.layer ? (
                    <RuleWindow
                        key={rules.layer.serial}
                        labels={labels}
                        name={rules.layer.name}
                        modules={props.rulesmodules}
                        scale={framework.scale.values}
                        simulating={simulating}
                        onRead={rules.read}
                        onSave={rules.save}
                        onClose={rules.close}
                        onLostFocus={() => ruleHost.current?.back(rules.layer?.id ?? ROOT)}
                    />
                ) : null}
                {linksWindow()}
                {bulk?.kind === 'delete' ? (
                    <DeleteDialog
                        labels={labels}
                        names={bulk.ids.flatMap((id) => (tree.nodes[id]
                            ? [{id, name: tree.nodes[id].shortname, shown: isSeen(id)}] : []))}
                        along={Math.max(0, picked.ids.length - bulk.ids.length)}
                        gone={bulk.gone}
                        away={bulk.away}
                        summary={bulk.summary}
                        busy={bulk.busy}
                        changed={bulk.changed}
                        onCommit={runs.remove}
                        onClose={runs.close}
                        onLostFocus={restoreFocus}
                    />
                ) : null}
            </>
        );
    };

    // The subjects of "Move to": the competency of a node's menu, or the topmost picks of the bulk dock.
    const moveto = movedid !== null ? tree.nodes[movedid] : undefined;
    const movesubjects = useMemo(() => (moveto ? [moveto] : []), [moveto]);
    useClosedOver(movedid !== null && !moveto, () => {
        closeMoveDialog('unanswered');
        link.closed();
    });
    const bulkmoving = bulk?.kind === 'move';
    const bulksubjects = useMemo(
        () => (bulkmoving ? topmost(tree, picked.ids).map((id) => tree.nodes[id]) : []),
        [bulkmoving, tree, picked]
    );

    const facts = insightFacts(index);
    const offeredlenses = offeredLenses({current: lens, usagelevel: facts.usagelevel, canmanage: framework.canmanage});
    /**
     * What shows the relations as a network, where there are some and that is not what the map shows.
     *
     * @param {boolean} asks Whether anybody asks.
     * @returns {Function|null} It, null where it is not offered.
     */
    const wayToNetwork = (asks: boolean): (() => void) | null => (asks && index !== null && index.pairs.length > 0
        && actionState('arrangenetwork', contextFor(null)) === 'enabled' ? seeNetwork : null);
    /**
     * What begins a simulation from a button that goes with it.
     *
     * @param {boolean} asks Whether anybody asks.
     * @returns {Function|null} It, null where that is not offered.
     */
    const waySimulated = (asks: boolean = true): (() => void) | null => (asks
        && actionState('simulate', contextFor(null)) === 'enabled' ? () => runAction('simulate', null) : null);
    const simulateItem: ViewFacts['simulate'] = {on: simulating, usable: waySimulated() !== null};
    /**
     * Begin a simulation, or end it: its item in the lens's menu is pressed for either.
     *
     * @returns {void}
     */
    const toggleSimulation = (): void => runAction(link.marking() ? 'simulatedone' : 'simulate', null);
    const legendprops: LegendProps | null = legend && {
        labels, view: legend, step, listed: filling.content.filling === 'list', listRef: listButton,
        onList: filling.toggleList, onRetry: actions.retryInsights, lensRef: lensButton,
        onNetwork: wayToNetwork(lens === 'relations'), onSimulate: waySimulated(lens === 'rules'),
    };
    /**
     * The legend at the tree's foot, while no map is drawn to have it.
     *
     * @returns {object|null} The legend.
     */
    const treeLegend = (): ReactNode => (legendprops && !panes.map
        ? <TreeLegend {...legendprops} folds={textroom.low || textroom.slim} /> : null);
    const wholetree = contextFor(null);
    const loadedids = Object.keys(tree.nodes).map(Number);
    /**
     * The checker's panel mode.
     *
     * @returns {object} The checker.
     */
    const checkerPanel = (): ReactNode => (
        <Checker
            labels={labels}
            state={insightsState}
            told={lens !== 'none'}
            view={filling.check}
            onTurn={turnCheck}
            frameworkname={framework.shortname}
            canmanage={framework.canmanage}
            touch={rowroom.coarse}
            nameOf={nameById}
            need={need}
            onFinding={(at) => {
                goToFinding(at, startWalk()).catch(notifyError);
            }}
            onAgain={() => {
                loadInsights().catch(notifyError);
            }}
            onClose={closeChecker}
            headingRef={fillingHeading}
        />
    );

    /**
     * The picks, in the panel.
     *
     * @returns {object} The list.
     */
    const picksPanel = (): ReactNode => (
        <PicksList
            labels={labels}
            rows={treeOrder(tree).filter((id) => pickedset.has(id)).map((id) =>
                ({node: tree.nodes[id], children: tree.nodes[id].haschildren ? childrenOf(tree, id) : null, shown: isSeen(id)}))}
            current={(node ?? framework).shortname}
            trail={filling.picktrail}
            usable={boxes}
            onName={(id, trail) => {
                filling.leavePicks(trail);
                revealListed(id);
            }}
            onLetGo={several.letGo}
            onCurrent={() => filling.selected('chosen')}
            onHide={stacked ? null : actions.hide}
            onClose={stacked ? putDown : undefined}
            headingRef={fillingHeading}
            hideRef={side.refs.button}
        />
    );

    /**
     * What fills the panel in place of what is selected.
     *
     * @returns {object|null} The checker, the picks or the lens's list with the panel's name, null while nothing does.
     */
    const filled = (): {label: string, content: ReactNode} | null => {
        if (checker) {
            return {label: labels.hubv2_checker_title, content: checkerPanel()};
        }
        const {content, closeList} = filling;
        if (content.filling === 'picks') {
            return {label: fillCount(labels, 'hubv2_bulk_selected', picked.ids.length), content: picksPanel()};
        }
        if (content.filling !== 'list' || legend === null || lens === 'none') {
            return null;
        }
        return {label: legend.list?.title ?? legend.title, content: (
            <LensList
                key={`${lens} ${measure}`}
                labels={labels}
                lens={lens}
                state={insightsState}
                measure={measure}
                view={legend}
                loaded={loadedids}
                trail={content.trail}
                nameOf={nameById}
                need={need}
                onName={(id, trail) => {
                    filling.leave(trail);
                    revealListed(id);
                }}
                onRetry={actions.retryInsights}
                onClose={() => closeList()}
                headingRef={fillingHeading}
            />
        )};
    };

    /**
     * The way back to what was left last, over the name of what the panel describes.
     *
     * @returns {object|null} Its words and what goes back, null for none.
     */
    const wayBack = (): BackProps | null => {
        switch (leftLast(filling.content)) {
            case 'checker':
                return {
                    words: facts.findings ? fillCount(labels, 'hubv2_check_back', facts.findings) : labels.hubv2_check_back_none,
                    onBack: backToFindings,
                };
            case 'picks':
                return {
                    words: fillCount(labels, 'hubv2_bulk_back', picked.ids.length),
                    /**
                     * Go back to them.
                     *
                     * @returns {void}
                     */
                    onBack: () => filling.back('picks'),
                };
            case 'list':
                return legend?.list ? {
                    words: labels.hubv2_lens_list_back,
                    count: legend.list.count,
                    /**
                     * Go back to it.
                     *
                     * @returns {void}
                     */
                    onBack: () => filling.back('list'),
                } : null;
            default:
                return null;
        }
    };

    /**
     * The panel, at the workspace's side or in its sheet.
     *
     * @returns {object} The panel.
     */
    const panel = (): ReactNode => (
        <Panel
            labels={labels}
            framework={framework}
            node={node}
            path={node ? ancestors(tree, node.id).map((id) => tree.nodes[id].shortname) : []}
            usage={usage.state}
            list={kept.list}
            folds={kept.folds}
            related={related}
            insights={insightsState}
            lenson={lens !== 'none'}
            actions={actions}
            canhide={!stacked}
            onClose={stacked ? putDown : undefined}
            asrows={boxesAsRows(side.panel.shown)}
            astable={listAsTable(side.panel.shown)}
            nameRef={side.refs.name}
            hideRef={side.refs.button}
            summaryRef={summaryRef}
            filled={filled()}
            back={wayBack()}
            held={heldpanel}
            sections={sectionsFor(sectionsState, selected)}
            onSimulate={waySimulated()}
            simulated={sim && {sim, nameOf: nameNow}}
        />
    );

    /**
     * The panel with the divider that sizes it, or the rail that shows it again. A narrow workspace has it in a sheet.
     *
     * @returns {object|null} The page's end side.
     */
    const panelSide = (): ReactNode => (stacked ? null : (
        <>
            {side.drawn ? (
                <Splitter
                    label={labels.hubv2_resizepanel}
                    controls={PANEL_ID}
                    side="end"
                    region="panel-divider"
                    width={side.panel.width}
                    bounds={side.panel.bounds}
                    rtl={rtl}
                    onWidth={side.panel.resize}
                    onReset={() => side.panel.resize(0, true)}
                    onToggle={() => side.hide('divider')}
                    dividerRef={side.refs.divider}
                />
            ) : null}
            {side.drawn ? panel() : (
                <div className="local-dimensions-hubv2-rail">
                    <button ref={side.refs.rail} type="button" data-action="show-panel"
                        className="local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom"
                        aria-label={labels.hubv2_panel_show} data-dim-tip={labels.hubv2_panel_show}
                        onClick={() => side.show(true)}>
                        <i className="fa fa-angles-left local-dimensions-hubv2-chevron" aria-hidden="true" />
                    </button>
                </div>
            )}
        </>
    ));

    /**
     * The panel's sheet.
     *
     * @returns {object|null} It, null while it is down.
     */
    const panelSheet = (): ReactNode => (side.drawn && sheet.open ? (
        <PanelSheet label={filled()?.label ?? (node ?? framework).shortname} sheet={sheet} onClose={putDown}>{panel()}</PanelSheet>
    ) : null);

    /**
     * The peek at a narrow workspace's foot.
     *
     * @returns {object|null} It, null where the dock or the panel itself is.
     */
    const peek = (): ReactNode => {
        if (!peeks) {
            return null;
        }
        const seen = framework.visible ? labels['tool_lp:visible'] : labels.hubv2_fw_hidden;
        return (
            <Peek
                labels={labels}
                kind={node ? node.taxonomy : labels.central_browseframeworks_framework}
                idnumber={(node ?? framework).idnumber}
                name={(node ?? framework).shortname}
                line={node ? peekLine(labels, usage.state, node.coursecount) : {words: `${seen} · ${framework.contextname}`}}
                back={wayBack()}
                onOpen={() => seeDetails()}
                onRoom={(height) => setCoverroom(peekRoom(height, low, panes.map))}
            />
        );
    };

    /**
     * The message about the last thing done.
     *
     * @param {Function} onRoom Told how much room it takes, in pixels, and 0 once it is gone.
     * @returns {object|null} The message, null when there is none.
     */
    const lastMessage = (onRoom: (height: number) => void): ReactNode => {
        const {toast} = moves;
        return toast ? (
            <MoveToast
                // The same box for as long as something that went wrong stands in it.
                key={(toast.standing[0] ?? toast).serial}
                labels={labels}
                // No "Undo" that would do nothing now: picking again what was let go of, while a press links two; or a move's,
                // while a rule is simulated.
                toast={{...toast, undo: offersUndo(toast, simulating)}}
                onUndo={() => {
                    if (!toast.notice) {
                        moves.undo();
                        return;
                    }
                    moves.closeToast(false);
                    toast.notice.back();
                    toast.notice.undo?.();
                }}
                onAgain={(lost) => {
                    moves.again(lost);
                    giveFocusBack({kind: 'layer'}, itemKey('ask' in lost ? lost.ask.id : lost.a));
                }}
                onClose={() => {
                    const place = focusPlace(document.activeElement, rootRef.current);
                    moves.closeToast();
                    if (toast.notice) {
                        toast.notice.back();
                    } else if (place === 'toast' || place === 'nothing') {
                        restoreFocus();
                    }
                }}
                onTold={() => moves.closeToast(false)}
                onRoom={onRoom}
                onPressed={messagePressed}
            />
        ) : null;
    };

    /**
     * Where the message stands: over the tree's foot or, with the map alone, over the map's. A move that takes long has no row
     * to say so on the map alone, and says it there. The structures' list lies over both, and has the message while it is open.
     *
     * @param {string} pane The pane that asks for it.
     * @returns {object|null} The message, null when there is nothing to tell there.
     */
    const message = (pane: Pane): ReactNode => {
        const {out, toast} = moves;
        if (panes.outline !== (pane === 'outline') || (toast && barlayer === 'structure')) {
            return null;
        }
        if (!toast) {
            // A competency's row says it itself. The two of a relation may both be in sight or neither, and it ends here too.
            const waits = relations.slowly || (panes.outline ? '' : out?.words ?? '');
            return waits === '' ? null : (
                <div className="local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--told" aria-hidden="true">
                    <p className="local-dimensions-hubv2-movetoast-text">{waits}</p>
                </div>
            );
        }
        return lastMessage((height) => {
            setMessageroom(height);
            if (height === 0) {
                setLanded(null);
            }
        });
    };
    /**
     * What follows the pointer: the row dragged and where it would land, or why no row can be.
     *
     * @returns {object|null} The layer, null while nothing is dragged.
     */
    const dragging = (): ReactNode => {
        const source = dragged ? tree.nodes[dragged.id] : undefined;
        const why = barred === 'picks' ? labels.hubv2_drag_picked : moves.out?.words || labels.hubv2_moving;
        if (dragged && source) {
            return (
                <DragLayer labels={labels} layerRef={dragLayer} place={drag.place}
                    copy={{
                        name: source.shortname,
                        band: bandOf(source),
                        children: source.haschildren ? childrenOf(tree, source.id) : 0,
                    }}
                    words={dropWords(labels, dragged.target, nameNow)} refused={dragged.target.kind === 'refused'} />
            );
        }
        return barred === 'picks' || (barred && moves.working)
            ? <DragLayer labels={labels} layerRef={dragLayer} place={drag.place} copy={null} words={why} refused={false} /> : null;
    };
    /**
     * What the map's toolbar has of picking by area: for a manager, where there is a mouse or a pen.
     *
     * @returns {object|null} Its state, null where it is not offered.
     */
    const areaTool = (): ToolFacts['area'] => (multiselect && area.offered ? {on: area.on, usable: boxes} : null);
    /**
     * What it has of relating two, for a manager.
     *
     * @returns {object|null} Its state, null for a reader.
     */
    const relateTool = (): MapFootProps['facts']['relate'] => (framework.canmanage ? {on: pairing, usable: count > 0} : null);
    /**
     * The menu of how the map is arranged.
     *
     * @returns {object} What it holds, and what runs it.
     */
    const waysMenu = (): MapFootProps['arrange'] => ({
        items: arrangeMenu({labels, arrangement, stateOf: offeredNow}),
        asked: question !== null || palette, mac,
        /**
         * Run what was chosen.
         *
         * @param {string} id The action.
         * @returns {void}
         */
        onRun: (id) => runAction(id, null),
    });
    /**
     * The toolbar of the relation that is open, at the tree's foot while no map is drawn to have it.
     *
     * @returns {object|null} The toolbar.
     */
    const treeLine = (): ReactNode => (panes.map ? null : lines.atfoot);
    /**
     * Undo a relation made in this visit.
     *
     * @param {Array} pair The two.
     * @returns {void}
     */
    const undoMade = (pair: Pair): void => {
        relations.write(undoOf(made, pair, selectedRef.current)).catch(notifyError);
    };
    const madelist: LinkCapsuleProps['list'] = {
        rtl, canmanage: framework.canmanage, out: relations.out, onGo: lines.goTo, onUndo: undoMade, onPressed: messagePressed,
        names: {
            /**
             * How a competency of the list is known.
             *
             * @param {number} id The competency.
             * @returns {object} Its name as it was related, and its ID number.
             */
            of: (id) => ({
                name: made.find(({names}) => names[id])?.names[id] ?? nameNow(id),
                idnumber: (tree.nodes[id] ?? link.known(id))?.idnumber ?? '',
            }),
            failed: false,
            /**
             * Nothing is read for them.
             *
             * @returns {void}
             */
            retry: () => undefined,
        },
    };
    /**
     * Take how tall what says that a press links two, or marks, is where it stands: at the workspace's foot it stands as the dock
     * and the peek do.
     *
     * @param {string} place The place.
     * @param {number} height How tall, 0 once it is gone.
     * @returns {void}
     */
    const capsuleRoom = (place: CapsulePlace, height: number): void => {
        if (place !== 'foot') {
            setLinkroom(height);
        } else {
            setCoverroom(height === 0 || stacked ? height : height + DOCK_STANDS);
        }
    };
    /**
     * What the list of what follows from the marks needs.
     *
     * @param {object} simulated What follows.
     * @returns {object} It.
     */
    const simulatedList = (simulated: Simulation): SimCapsuleProps['list'] => ({
        rtl, sim: simulated, nameOf: nameNow, onGo: lines.goTo,
        /**
         * A competency's parent.
         *
         * @param {number} id The competency.
         * @returns {number|null} The parent, null for a top-level one.
         */
        parentOf: (id) => tree.nodes[id]?.parentid || null,
        /**
         * How many of a competency's children are not loaded.
         *
         * @param {number} id The competency.
         * @returns {number} The number.
         */
        unreadOf: (id) => unreadOf(tree, id),
        /**
         * Whether a competency's children are drawn anywhere, and what loads more of them after them.
         *
         * @param {number} id The competency.
         * @returns {boolean} Whether they are.
         */
        isOpen: (id) => tree.branches[id]?.ids.some(isSeen) === true,
        /**
         * Whether the person may change a competency's rule.
         *
         * @param {number} id The competency.
         * @returns {boolean} Whether they may.
         */
        mayset: (id) => actionState('rule', contextFor(id)) === 'enabled',
        /**
         * Mark one, as a press on it does.
         *
         * @param {number} id The competency.
         * @returns {void}
         */
        onMark: (id) => {
            link.press(id, 'outline');
        },
        /**
         * Open the window of its rule.
         *
         * @param {number} id The competency.
         * @returns {void}
         */
        onRule: (id) => runAction('rule', id),
    });
    /**
     * What says that a press marks in a simulation, and the way out of it.
     *
     * @param {string} place The place that asks for it.
     * @returns {object|null} It, null while none does, or for another place.
     */
    const simCapsule = (place: CapsulePlace): ReactNode => (place !== linkview.place || !link.simulating || !simulation.drawn ? null
        : (
            <SimCapsule labels={labels} place={place} mode={link.simulating} says={simulation.drawn.says}
                brief={simulation.drawn.brief} slim={textroom.slim} whole={simulation.drawn.whole} refused={link.refused}
                of={node?.haschildren && simulation.hasRule(node.id) ? node.shortname : null} waits={drawingwaits}
                low={lowmap || textroom.low} input={input} onClear={link.clearMarks} onDone={() => link.end()}
                list={simulatedList(simulation.drawn.sim)} onRoom={(height) => capsuleRoom(place, height)} />
        ));
    /**
     * What says that a press links two, and the way out of it.
     *
     * @param {string} place The place that asks for it.
     * @returns {object|null} It, null while no press does, or for another place.
     */
    const linkCapsule = (place: CapsulePlace): ReactNode => (!pairing || place !== linkview.place ? simCapsule(place) : (
        <LinkCapsule
            labels={labels}
            rtl={rtl}
            place={place}
            kind={link.kind ?? 'relate'}
            onKind={link.turn}
            stacked={stacked}
            name={link.name}
            refused={link.refused}
            note={linkNote({
                relates: !reparents, status: insightsState.status, known: index !== null, waits: drawingwaits,
                many: panes.map && !everyline, board,
            })}
            low={lowmap}
            input={input}
            draws={pointed === 'draw'}
            again={link.again}
            made={made}
            list={madelist}
            child={reparents && link.chosen !== null ? {
                onRoot: actionState('moveroot', wholetree) === 'enabled' ? () => runAction('moveroot', null) : null,
                onPlaces: link.search,
            } : null}
            searching={link.searching !== null}
            search={link.searching === 'button' ? linkSearch : null}
            onSearch={link.searching === 'button' ? link.closed : link.search}
            onAgain={link.another}
            onRetry={actions.retryInsights}
            onNetwork={wayToNetwork(true)}
            onDone={() => link.end()}
            onRoom={(height) => capsuleRoom(place, height)}
        />
    ));
    /**
     * End one branch alone by its cross.
     *
     * @returns {void}
     */
    const leaveBranch = (): void => alone.leave('card');
    /**
     * Close what became of one. The focus goes to the map, over which it was.
     *
     * @returns {void}
     */
    const closeBranchTold = (): void => {
        alone.close();
        mapStop.focusKey(mapStop.activeRef.current, false);
    };
    /**
     * Go back to what ended. Whoever goes back to the network gives nobody another parent any more.
     *
     * @returns {void}
     */
    const backAgain = (): void => {
        if (reparents) {
            link.end();
        }
        alone.again();
    };
    /**
     * What stands on the map in the place of a network that has no card.
     *
     * @returns {object|null} It, null while there are cards, and on another map.
     */
    const networkState = (): ReactNode => (network.stage === 'off' || network.stage === 'drawn' ? null : (
        <NetworkState labels={labels} stage={network.stage} place={statePlace}
            words={nettold.state} onRetry={network.retry && (() => {
                // What is pressed goes with the wait, and the focus is the first card's then.
                alone.owed.current = STOP;
                network.retry?.();
            })}
            onRelate={framework.canmanage ? () => {
                arrangeMap(arranged.kept);
                actIn('map');
                link.begin();
            } : null} />
    ));
    /**
     * The current card with its toolbar, and the one of the branch that ended, where the map goes back to as it was left, which is
     * what it does as a branch ends.
     *
     * @returns {Array} Their boxes, in the map's pixels; none where it is first seen so, by what stands at its head.
     */
    const cardsBack = (): Rect[] => {
        const view = shapeLeft(framework.id, mapshape, mapStop.activeRef.current)?.view;
        const ended = alone.left?.id ?? null;
        const keys = new Set([itemKey(selected ?? ROOT), ...ended === null ? [] : [competencyKey(ended)]]);
        return view ? [...keys].flatMap((key) => {
            const card = boxOf(key, view.zoom);
            return card ? [{x: card.x * view.zoom + view.x, y: card.y * view.zoom + view.y,
                width: Math.max(card.width * view.zoom, TOOLBAR_LEAST), height: card.height * view.zoom}] : [];
        }) : [];
    };
    /**
     * What says over the map that one branch stands alone there, and after it what became of it, with the way back.
     *
     * @returns {object|null} It, null while the whole structure is shown and nothing is told.
     */
    const branchCapsule = (): ReactNode => {
        const {left} = alone;
        const isalone = mapview.only !== null;
        if (!isalone && left === null) {
            return null;
        }
        return (
            <BranchCapsule
                labels={labels}
                alone={isalone ? {
                    name: alone.name,
                    note: left ? leftWords(labels, left).text
                        : aloneNote(labels, {outside: alone.outside, lost: alone.lost ? alone.name : '', findings: branchfindings}),
                    onRetry: alone.lost ? alone.retry : null,
                    onLeave: leaveBranch,
                } : null}
                left={left && {
                    ...leftWords(labels, left), onBack: backAgain, onTold: alone.close, onClose: closeBranchTold,
                }}
                shuns={cardsBack}
                heads={heads.length > 0}
                beside={linkview.head}
                onRoom={setHeadroom}
            />
        );
    };
    /**
     * Close the search for one to relate. The focus goes back to its button by itself; from the end of a line, which takes none, to
     * the card that is drawn from.
     *
     * @returns {void}
     */
    const closeLinkSearch = (): void => {
        const {from} = connector;
        const held = document.activeElement?.closest(LINK_SEARCH);
        link.closed();
        if (link.searching === 'line' && from !== null && held) {
            giveFocusBack({kind: 'layer'}, competencyKey(from));
        }
    };
    /**
     * The search for one of two to relate.
     *
     * @param {HTMLElement} anchor What it hangs from.
     * @returns {ReactNode} The search.
     */
    const linkSearch = (anchor: HTMLElement): ReactNode => (
        <LinkSearch labels={labels} rtl={rtl} frameworkid={framework.id} anchor={anchor} chosen={link.chosen} name={link.name}
            related={(id) => partners.has(id)} text={link.typed()} onText={link.type} onHit={link.hit} onClose={closeLinkSearch} />
    );
    /**
     * The line being drawn, or the one whose search is open.
     *
     * @returns {object|null} The line.
     */
    const linkLine = (): ReactNode => (connector.from === null || !pairing ? null : (
        <ConnectorLayer labels={labels} kind={link.kind ?? 'relate'} nameOf={nameNow} aim={connector.aim}
            rests={link.searching === 'line'} layerRef={connector.layer}
            place={connector.place} subscribe={viewfeed.subscribe} boxes={graph.boxes}>
            {reparents ? undefined : linkSearch}
        </ConnectorLayer>
    ));
    /**
     * The current card's toolbar, while it stands at the map's foot.
     *
     * @returns {object|null} It with the card's name, null while the card has it, or has none.
     */
    const farTools = (): MapFootProps['far'] => {
        const id = selected ?? ROOT;
        if (!hasFoot(id)) {
            return null;
        }
        const held = away ? toolsFor(id, 'map', false) : null;
        const card = graph.nodes.find((one) => one.id === itemKey(id))?.data;
        const opens = away ? farOpens(labels, card?.kind === 'competency' ? card : undefined, {step, coarse: rowroom.coarse, rtl,
            onrow, busy: linking || several.mode || picked.ids.length > 0}, toggleOnMap) : null;
        return (held || opens) && {
            name: (node ?? framework).shortname, tools: held, opens, menuopen: menuIn(menu, 'map') === id,
            /**
             * Take a press on it.
             *
             * @param {string} action The action, or `menu`.
             * @param {object} event The click.
             * @returns {void}
             */
            onPress: (action, event) => onTool(id, 'map', action, event),
        };
    };
    /**
     * The rectangle, while one is drawn.
     *
     * @returns {object|null} The rectangle.
     */
    const areaLayer = (): ReactNode => (touched === null ? null
        : <AreaLayer layerRef={area.layer} place={area.place} count={touched.length} />);
    /**
     * Whether the panel lists the picks, for all to see.
     *
     * @returns {boolean} Whether it does.
     */
    const listsPicks = (): boolean => filling.content.filling === 'picks' && side.drawn;
    const relatedcount = related.status === 'ready' ? related.items.length : null;
    const sitebar = useSiteBar(linkview.stays, expanded, workspacewidth);
    const floats = useFloats(rootRef, stacked, workspacewidth, rtl);
    const widthstyle = {
        [WIDTH_PROPERTY]: `${side.outline.width}px`, [PANEL_WIDTH_PROPERTY]: `${side.panel.width}px`,
        [MESSAGE_PROPERTY]: `calc(0.5rem + ${coverroom}px)`, [FOOT_PROPERTY]: `${footroom}px`,
        [COVER_PROPERTY]: `${coverroom}px`, [SITE_PROPERTY]: `${sitebar}px`, [FLOATS_PROPERTY]: `${floats}px`,
        [LINK_PROPERTY]: linkview.lower,
    } as CSSProperties;
    const states: [boolean, string][] = [
        [linking, 'local-dimensions-hubv2-linking'],
        [connector.held, 'local-dimensions-hubv2-connecting'],
        [linking && lines.open !== null, 'local-dimensions-hubv2-lineopen'],
        [picked.ids.length > 0, 'local-dimensions-hubv2-haspicks'],
        [several.mode, 'local-dimensions-hubv2-severalon'],
        [area.on, 'local-dimensions-hubv2-areaon'],
        [touched !== null, 'local-dimensions-hubv2-areadraws'],
        [side.stacked, 'local-dimensions-hubv2-stacked'],
        [expanded, 'local-dimensions-hubv2-expanded'],
        [editor !== null, 'local-dimensions-hubv2-editing'],
    ];
    const rootclasses = ['local-dimensions-hubv2-layout', LAYOUT_CLASSES[layout],
        ...states.filter(([on]) => on).map(([, name]) => name)];

    /**
     * Whether the network has the current card, whose lines stand out of the others then.
     *
     * @returns {boolean} Whether it has.
     */
    const isQuiet = (): boolean => network.on && selected !== null && mapdrawn.has(selected);

    const workspace = (
        <div className={rootclasses.join(' ')} style={widthstyle} ref={rootRef} onKeyDown={onRootKeyDown}>
            <Bar
                labels={labels}
                context={props.context}
                rtl={rtl}
                stacked={stacked}
                weight={`${layout} ${lens}`}
                buttons={barbuttons}
                layer={barlayer}
                onLayer={setBarlayer}
                onContext={places.goTo}
                search={{frameworkid: framework.id, onChoose: actions.reveal}}
                structure={(
                    <StructureButton
                        labels={labels}
                        structure={{...framework, count}}
                        canmanage={framework.canmanage}
                        linking={linking}
                        layer={barlayer}
                        pickerid={pickerid}
                        buttons={barbuttons}
                        onPicker={() => toggleBar('structure')}
                        onMenu={() => toggleBar('menu')}
                        onEdit={() => runFromBar('fwedit', 'structure')}
                    />
                )}
                views={<ViewSwitch labels={labels} layout={layout} stacked={stacked} onView={views.switchTo}
                    onAgain={(view) => showForPress(view === 'outline' ? null : canvasRef.current, low, input.keys())} />}
                options={viewOptions()}
            >
                {tools()}
            </Bar>
            <ClassicGone labels={labels} told={props.classicgone} canmanage={framework.canmanage} touch={rowroom.coarse}
                onClosed={() => namebutton.current?.focus()} />
            <div className="local-dimensions-hubv2-body">
                <div className="local-dimensions-hubv2-main">
                    {linkCapsule('strip')}
                    <div
                        className="local-dimensions-hubv2-panes"
                        ref={panesBox}
                        onPointerDownCapture={(event) => {
                            pressedAt.current = {x: event.clientX, y: event.clientY};
                            // Before the press gives the focus, and the Tab stop, to what it is on.
                            stops.current = {outline: outlineStop.activeRef.current, map: mapStop.activeRef.current};
                        }}
                        onMouseDown={(event) => {
                            // Shift would extend what is selected of the page's text to here; in a field that is what it is for.
                            if (event.shiftKey && picksNow() && !isTextField(event.target as Element)) {
                                event.preventDefault();
                            }
                        }}
                    >
                        {panes.outline ? (
                            <Outline
                                labels={labels}
                                framework={framework}
                                count={count}
                                rows={rows}
                                selected={selected}
                                relatedcount={relatedcount}
                                active={outlineStop.active}
                                loading={branches.opening}
                                paging={branches.paging}
                                expanding={expanding}
                                notice={notice}
                                rtl={rtl}
                                pagesize={pagesize}
                                listRef={listRef}
                                actions={outlineActions}
                                display={display}
                                bare={stacked}
                                narrow={rowroom.narrow}
                                toolsFor={(row, hovered) => (dragged ? null
                                    : toolsFor(row.id, 'outline', hovered, rowTools(rowroom, row.level)))}
                                menuOpen={menuIn(menu, 'outline')}
                                editor={outlineEditor()}
                                mac={mac}
                                marks={marks}
                                findings={findingsmarked}
                                findingwords={findingwords}
                                impact={impact}
                                multiselect={multiselect}
                                picked={pickedset}
                                inside={inside}
                                link={linkLook}
                                out={moves.out}
                                dragged={dragged}
                                cue={cueFor(rows, dragged, moves.out)}
                                message={message('outline')}
                                line={treeLine()}
                                legend={treeLegend()}
                                empty={emptiness.tree}
                                room={messageroom}
                                // On a narrow workspace the list is as tall as its rows and the page scrolls past the dock.
                                dock={stacked ? 0 : coverroom}
                                asked={question !== null}
                                landed={landed}
                            />
                        ) : null}
                        {layout === 'both' && !stacked ? (
                            <Splitter
                                label={labels.hubv2_resizeoutline}
                                controls={OUTLINE_ID}
                                side="start"
                                width={side.outline.width}
                                bounds={side.outline.bounds}
                                rtl={rtl}
                                onWidth={side.outline.resize}
                                onReset={() => side.outline.resize(0, true)}
                            />
                        ) : null}
                        {panes.map ? (
                            <div
                                className={canvasClass(lines.crowded, isQuiet())}
                                role="region"
                                aria-label={labels.hubv2_canvas}
                                aria-describedby={heads.length > 0 ? COLUMNS_ID : undefined}
                                ref={canvasRef}
                                onKeyDown={(event) => walk(event, mapStop, NODE_SELECTOR, 'map')}
                                onFocus={(event) => {
                                    arrive('map');
                                    mapStop.onFocus(event);
                                    handed.came(mapStop.activeRef.current);
                                    setStanding((event.target as HTMLElement).matches(`${NODE_SELECTOR}:focus-visible`));
                                }}
                                onBlur={(event) => {
                                    mapStop.onBlur(event);
                                    setStanding(false);
                                }}
                                onClickCapture={(event) => {
                                    const card = cardAt(event);
                                    if (!card) {
                                        // Before React Flow, which lets go of the current card for a press on its ground.
                                        if (lines.press(event)) {
                                            event.preventDefault();
                                            event.stopPropagation();
                                        }
                                        return;
                                    }
                                    lines.close();
                                    // Before React Flow, which says nothing of a click on the card that is selected already.
                                    if (takeLink(card.id, 'map', event)) {
                                        event.preventDefault();
                                        event.stopPropagation();
                                        return;
                                    }
                                    // A click with a key held picks the card, before React Flow selects the node.
                                    if (pickClick(card.id, 'map', event)) {
                                        event.preventDefault();
                                        event.stopPropagation();
                                        return;
                                    }
                                    notePress(card.id, event);
                                    // React Flow says nothing of a click on the card that is selected already: it is described.
                                    if (filling.content.filling === 'picks' && card.id === (selectedRef.current ?? ROOT)
                                        && picksNow() && !ownsPress(event.target as Element)) {
                                        filling.selected('chosen');
                                    }
                                }}
                                onDoubleClick={(event) => {
                                    const card = cardAt(event);
                                    if (card) {
                                        onDouble(card.id, event);
                                    }
                                }}
                                onContextMenu={(event) => {
                                    const card = cardAt(event);
                                    if (card) {
                                        onContext(card.id, 'map', card.element, event);
                                    }
                                }}
                            >
                                <ColumnHeads
                                    labels={labels}
                                    heads={heads}
                                    cardwidth={CARD.width}
                                    read={readViewport}
                                    subscribe={viewfeed.subscribe}
                                    describedby={COLUMNS_ID}
                                    canedit={headsLead()}
                                    onEdit={editLevels}
                                />
                                {linkCapsule('map')}
                                {branchCapsule()}
                                {networkState()}
                                <ToolsContext.Provider value={cardTools}>
                                    <CanvasContext.Provider value={canvasActions}>
                                        <MapCanvas
                                            name={framework.shortname}
                                            aria={aria}
                                            rtl={rtl}
                                            step={step}
                                            canvas={canvasRef}
                                            graph={graph}
                                            glide={glide}
                                            lines={lines}
                                            stop={mapStop.active}
                                            current={selected}
                                            menu={mapMenu}
                                            first={link.chosen}
                                            linking={linking}
                                            standing={standing}
                                            read={readViewport}
                                            publish={viewfeed.publish}
                                            onNodesChange={onNodesChange}
                                        />
                                    </CanvasContext.Provider>
                                </ToolsContext.Provider>
                                {areaLayer()}
                                {linkLine()}
                                {lines.onmap}
                                <div className="local-dimensions-hubv2-mapslot">
                                    <MapFoot
                                        labels={labels}
                                        rtl={rtl}
                                        facts={{stacked, area: areaTool(), arrange: {now: arrangement, usable: count > 0},
                                            relate: relateTool()}}
                                        low={low}
                                        arrange={waysMenu()}
                                        read={readViewport}
                                        subscribe={viewfeed.subscribe}
                                        isWhole={framing.isWhole}
                                        onRun={runMapTool}
                                        far={farTools()}
                                        minimap={minimap}
                                        onMinimap={(shown) => keep({minimap: shown})}
                                        note={mapnote}
                                        legend={legendprops}
                                        folds={[simulating, lowmap].every(Boolean)} pressing={simulating}
                                        onRoom={setFootroom}
                                        line={lines.atfoot}
                                    />
                                    {message('map')}
                                </div>
                            </div>
                        ) : null}
                    </div>
                    <Dock
                        labels={labels}
                        count={picked.ids.length}
                        hidden={picked.ids.filter((id) => !isSeen(id)).length}
                        actions={actionsFor(['bulk'], selectedcontext)}
                        onRun={(id) => runAction(id, null)}
                        onClear={several.clear}
                        listed={listsPicks()}
                        panelid={PANEL_ID}
                        onList={() => filling.togglePicks(listsPicks())}
                        open={barlayer === 'dock'}
                        onOpen={openDockMenu}
                        more={dockmore}
                        rtl={rtl}
                        mac={mac}
                        stacked={stacked}
                        mode={several.mode}
                        // At a narrow workspace's foot it stands on the window's, as the peek does.
                        onRoom={(height) => setCoverroom(height === 0 || stacked ? height : height + DOCK_STANDS)}
                    />
                    {peek()}
                    {linkCapsule('foot')}
                </div>
                {panelSide()}
            </div>
            <div className="visually-hidden" aria-live="polite">{announcement}</div>
            <div className="visually-hidden" role="status">{branches.said}</div>
            <div className="visually-hidden" role="status">{boardwords}</div>
            <div className="visually-hidden" role="status">{alone.said}</div>
            <div className="visually-hidden" role="status">{relations.slowly}</div>
            <div className="visually-hidden" role="alert">{branches.lost}</div>
            {dragging()}
            {overlays()}
        </div>
    );
    return (
        <>
            {workspace}
            {/* Its place in the page while it covers it: the page is where it was scrolled once it comes back. */}
            {expanded ? <div className="local-dimensions-hubv2-gap" /> : null}
        </>
    );
};

/**
 * The hub: the strings first, read in one call from the page's own cache, and meanwhile the frame the page drew.
 *
 * Core draws the tab again as the page opens. When this script comes after that, core mounts the first drawing all the same, on a
 * node that is no longer in the page, and never unmounts it: a workspace nobody sees that answered to the page's keys and events
 * for the one in sight. Such a one stays the frame, which hears nothing.
 *
 * @param {object} props The page's props.
 * @returns {ReactNode} The workspace over the framework, or the hub with none.
 */
const Hub = (props: HubProps | EmptyProps): ReactNode => {
    const [labels, setLabels] = useState<Labels | null>(null);
    const [lost, setLost] = useState(false);
    // The frame's width as the workspace takes its place, by which it is first drawn.
    const [room, setRoom] = useState(0);
    const place = useRef<HTMLDivElement>(null);
    const noteFocus = useFrameFocus(place, stageOf(labels !== null, lost));
    useEffect(() => {
        if (place.current?.isConnected) {
            track('strings', loadLabels()).then((words) => {
                noteFocus();
                setRoom(place.current?.clientWidth ?? 0);
                setLabels(words);
                return null;
            }).catch(() => {
                noteFocus();
                setLost(true);
            });
        }
    }, [noteFocus]);
    const {wayout, frame} = props;
    if (!labels) {
        return lost ? <WordsLost wayout={wayout} frame={frame} /> : <Skeleton wayout={wayout} frame={frame} place={place} />;
    }
    return (
        <Boundary labels={labels} wayout={wayout} frame={frame}>
            {props.framework === null ? <EmptyHub {...props} labels={labels} /> : (
                <ReactFlowProvider>
                    <Workspace {...props} labels={labels} room={room} />
                </ReactFlowProvider>
            )}
        </Boundary>
    );
};

export default Hub;
