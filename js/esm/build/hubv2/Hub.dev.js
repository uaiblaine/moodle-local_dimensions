var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The workspace of the hub's Competencies tab: a framework's tree as an outline (Outline.tsx, an ARIA
 * tree) and as a map of nodes (React Flow), side by side or one at a time, with a detail panel.
 *
 * Drawn by the bundle's entry (js/esm/src/Entry.tsx), mounted by templates/central/structure.mustache in the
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
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  LENS_ACTIONS,
  PALETTE_SHORTCUT,
  VIEW_ACTIONS,
  actionState,
  actionsFor,
  ariaShortcut,
  arrangementOf,
  contextOf,
  iconClass,
  isMac,
  menuActionsFor,
  opensSomething,
  shortcutAction,
  shortcutCaps,
  specOf,
  waitsForMoves
} from "./commands";
import AreaLayer from "./AreaLayer";
import Bar from "./Bar";
import BarMenu from "./BarMenu";
import { BAR_TIP } from "./barfit";
import { placeInBar, useBarFocus } from "./barfocus";
import { Boundary, WordsLost } from "./Boundary";
import { FORM_SECTION } from "./appearance";
import { addUnder, askUnder } from "./addunder";
import AppearanceWindow from "./AppearanceWindow";
import { DeleteDialog } from "./BulkDialogs";
import { topmost, treeOrder } from "./bulk";
import Dock from "./Dock";
import Editor from "./Editor";
import EmptyHub from "./EmptyHub";
import { useEmptiness } from "./EmptyStructure";
import FormWindow from "./FormWindow";
import { codeTitle, findingCounts, resume, standOn } from "./findings";
import { NO_IMPACT, deleteImpact, moveImpact, sameImpact } from "./impact";
import { IDLE, indexInsights, insightFacts, latest, lensOf, offeredLenses, relatedCount, withRelations } from "./insights";
import { lensLegend, listsNothing } from "./legendview";
import { TreeLegend } from "./Legend";
import LinkCapsule from "./LinkCapsule";
import LinkSearch from "./LinkSearch";
import { looksIn, pointedWay, quietAt } from "./linkmode";
import { SIGN_STANDS, liesOn, linkNote, linkView, meansIn, pairsRead, placesIn, standsAt, withOver } from "./linkview";
import LinksWindow from "./LinksWindow";
import LensButton from "./LensButton";
import { countsChild, leadsAway, lensMarks, relatedElsewhere } from "./lenses";
import MapCanvas from "./MapCanvas";
import LensList from "./LensList";
import Checker from "./Checker";
import ClassicGone from "./ClassicGone";
import { CheckButton } from "./LensPanel";
import MapFoot from "./MapFoot";
import { LOW_PAGE, hasFarTools, toolbarRoom, toolsAway } from "./toolgroups";
import { CAPSULE, drawnPane, focusPlace, focusReturn, mayLand, mayTakeFocus } from "./focusreturn";
import { comingRoom, isPastMap, peekRoom } from "./footroom";
import { useHeldFocus } from "./heldfocus";
import { suggestIdnumber } from "./idnumber";
import DragLayer, { dropWords } from "./DragLayer";
import { cueOf } from "./droptarget";
import { isSecondPress, isTextField, ownsPress, pressAfter, readLinkPress } from "./gestures";
import { goTo } from "./goto";
import { itemTools, toolbarHome } from "./itemtools";
import Menu from "./Menu";
import { shapeOf, topLevel } from "./mapview";
import MoveDialog from "./MoveDialog";
import NetworkState from "./NetworkState";
import Palette from "./Palette";
import { boardNote, waitNote, walkWords } from "./boardnote";
import { farOpens } from "./cardopens";
import { opensOnRow, stepAt } from "./cardstep";
import BranchCapsule from "./BranchCapsule";
import { isInBranch, stepInBranch } from "./branchfindings";
import { aloneNote, findingsHere, leftWords } from "./branchwords";
import { carriedBranch, carryOf, focusIsFree, useCarried } from "./carry";
import ColumnHeads from "./ColumnHeads";
import ConnectorLayer from "./ConnectorLayer";
import { contextName } from "./ContextPicker";
import { columnHeads, deepestLevel } from "./columns";
import { wordsBack, wordsOver } from "./connector";
import { ReactFlowProvider, useReactFlow } from "../../vendor/xyflow/xyflow.js";
import { load, notifyError } from "./amd";
import { CARD, FRAMEWORK_ID, buildGraph, competencyKey, competencyOf, itemOf, moreKey, parentKey } from "./graph";
import { EXPAND_ALL_BOUND, collapseAll, expandStep, rootOpened } from "./expandall";
import { OVER_DOMAIN, apartFraming, isAnswered, lateView } from "./firstview";
import {
  blockTarget,
  branchTarget,
  entryKey,
  isTypeAheadKey,
  keyAction,
  lostTarget,
  navOrder,
  nodeName,
  typeAhead,
  underTarget
} from "./keynav";
import Outline, { OUTLINE_ID, bandOf } from "./Outline";
import { DISPLAY_MEMBERS, displayFrom, editorSlot, outlineRows } from "./outlinerows";
import { bringIntoSight, showPane } from "./scroller";
import { useRoving } from "./roving";
import RuleWindow from "./RuleWindow";
import { madeAfter, madeSince, partnersOf, undoOf } from "./madepairs";
import { clickGesture, heldInside, mayPick, pickGesture } from "./multiselect";
import { panesOf } from "./selection";
import Splitter from "./Splitter";
import { UNMEASURED, WHOLE_TOOLBAR, rowTools } from "./outlinewidth";
import { rememberLens, rememberSelection } from "./deeplink";
import { doneWords, helpsToHide, involvedOf, seeUseOf } from "./deletion";
import DeletionQuestion from "./DeletionQuestion";
import { escapeHtml } from "./html";
import { createdWords } from "./move";
import { landing } from "./landing";
import { meetLink } from "./linkgone";
import { moreWords } from "./morewords";
import { isRefusal, moveAsk } from "./moves";
import { PAGE_MAX, atTheEnd } from "./movesteps";
import MoveToast from "./MoveToast";
import { CanvasContext, ToolsContext } from "./Nodes";
import Panel, { PANEL_ID } from "./Panel";
import PanelSheet from "./PanelSheet";
import { keepMapStood, leftLast, peekDrawn, toggleFold } from "./panelstate";
import Peek from "./Peek";
import { peekLine } from "./peekline";
import PicksList from "./PicksList";
import { coreDialogueOpen, oldDialogueOpen } from "./overlay";
import { boxesAsRows, isStacked, listAsTable } from "./panelwidth";
import { track } from "./pending";
import {
  browse,
  browseMany,
  countCompetencies,
  createCompetency,
  deleteCheck,
  deleteCompetency,
  getNode,
  getNodes,
  insights as readInsights,
  listStructures,
  readForMove,
  renameCompetency,
  sendMoves
} from "./repository";
import { recounter } from "./recount";
import { besideCards, drawsAll, endOf, pairOf } from "./relationlines";
import { sectionsFor } from "./sections";
import { asksForKeys } from "./shortcuts";
import SimCapsule from "./SimCapsule";
import ShortcutsWindow from "./ShortcutsWindow";
import Skeleton from "./Skeleton";
import StructureButton from "./StructureButton";
import { shownIn } from "./structurelist";
import StructurePicker from "./StructurePicker";
import { fill, fillCount, fillObject, loadLabels } from "./strings";
import {
  ROOT,
  ancestors,
  branchHas,
  childrenOf,
  countOn,
  createTree,
  expandPath,
  followMove,
  forgetBranch,
  hasBranch,
  insertChildren,
  isBranchOld,
  isExpanded,
  isWithin,
  knownCount,
  missingBranches,
  neighbourOf,
  putFresh,
  removeNode,
  setExpanded,
  settleMove,
  unreadOf
} from "./tree";
import { isScoped, offeredKinds, toldTotal, withheldLines } from "./usage";
import UsageWindow from "./UsageWindow";
import { readOf, useBranches } from "./usebranches";
import { openingColumn, opensOnColumn } from "./openingview";
import { openAgain } from "./openagain";
import { useAskedList } from "./openlist";
import { useAnnouncer } from "./useannouncer";
import { useArea } from "./usearea";
import { useArrange } from "./usearrange";
import { useArrangeSaid } from "./usearrangesaid";
import { readingWords, useBoardReads } from "./useboardreads";
import { useBulk } from "./usebulk";
import { useBulkRuns } from "./usebulkruns";
import { useConnector } from "./useconnector";
import { useEscape } from "./useescape";
import { useExpanded, useExpandedVisit } from "./useexpanded";
import { useEmptied, useFilling } from "./usefilling";
import { FLOATS_PROPERTY, useFloats } from "./usefloats";
import { stageOf, useFrameFocus } from "./useframefocus";
import { useSimulation } from "./usesimulation";
import { useAwayMarks } from "./useawaymarks";
import { useGivenFocus } from "./usegivenfocus";
import { useTextRoom } from "./usetextroom";
import { useUncovered } from "./useuncovered";
import { flowsUp, simEntries, simMarks } from "./simmarks";
import { OVER_MAP, ZOOM_STEP, cardAim, clearAim, leadAim, measureMap, stillAim, useFraming, useLowMap } from "./useframing";
import { glideClock } from "./useglide";
import { useLastInput } from "./uselastinput";
import { useLastPane } from "./uselastpane";
import { useLensSaid } from "./uselenssaid";
import { useLinkMode } from "./uselinkmode";
import { useLinkPress } from "./uselinkpress";
import { useMapLines } from "./usemaplines";
import { useMapView } from "./usemapview";
import { useFramedShape, useNetworkMap } from "./usenetworkmap";
import { useNetworkTold } from "./usenetworktold";
import { useLedOnceRead, useNewcomer, useOnceThere, useSides, useStateFocus } from "./usenetworkways";
import { STOP, useBranchAlone, useNoParents, useOwedFocus } from "./usebranchalone";
import { showForKey, showForPress, useShownMap } from "./useshownmap";
import { useSlowly } from "./useslowly";
import { dialogueKey, offersUndo, useMoves } from "./usemoves";
import { usePanes } from "./usepanes";
import { usePlaces } from "./useplace";
import { useDeletion } from "./usedeletion";
import { useQuestion } from "./usequestion";
import { useRedraw } from "./useredraw";
import { useRelated } from "./userelated";
import { useRelations } from "./userelations";
import { useSecondClick } from "./usesecondclick";
import { tellGone, useLinkGone } from "./uselinkgone";
import { useLinks } from "./uselinks";
import { useRule } from "./userule";
import { useSections } from "./usesections";
import { tellsWay, useSheet } from "./usesheet";
import { useStill } from "./usestill";
import { useStructures, useWrites } from "./usestructures";
import { useTurn } from "./useturn";
import { FOOT_BUTTON, LINE_TOOL, LINK_DONE, LINK_FIELD, LINK_SEARCH, MAP_TOOL, focusFirst } from "./turn";
import { useTreeDrag } from "./usetreedrag";
import { useUsage } from "./useusage";
import { shapeLeft, useKeptView, useMapLeft, useSiteBar, useStackedRoom, useView } from "./useview";
import { useZoom } from "./usezoom";
import ViewSwitch from "./ViewSwitch";
import { SEE_DETAILS, arrangeMenu, withDetails } from "./viewmenu";
import { useViewValue } from "./useviewvalue";
import { useClosedOver, useWhenGone } from "./whengone";
import { viewportFeed } from "./viewportfeed";
import { measureInUse, openUses } from "./whereused";
const cueFor = /* @__PURE__ */ __name((rows, dragged, out) => {
  if (dragged) {
    return dragged.target.kind === "place" ? dragged.target : null;
  }
  return out && out.place ? cueOf(rows, out.place) : null;
}, "cueFor");
const FORM_CLASS = "local_dimensions\\form\\competency_dynamic_form";
const COLUMNS_ID = "local-dimensions-hubv2-columns";
const NODE_SELECTOR = ".react-flow__node";
const ROW_SELECTOR = '[role="treeitem"]';
const TYPE_AHEAD_PAUSE = 500;
const PAGE_KEYS = ["palette", "shortcuts", "nextfinding", "prevfinding", "undomove"];
const EXPAND_ALL_PARALLEL = 4;
const menuIn = /* @__PURE__ */ __name((menu, pane) => menu && menu.pane === pane ? menu.id : null, "menuIn");
const itemKey = /* @__PURE__ */ __name((id) => id === ROOT ? FRAMEWORK_ID : competencyKey(id), "itemKey");
const movedIdOf = /* @__PURE__ */ __name((question, chosen) => question ? question.ask.id : chosen, "movedIdOf");
const messageOf = /* @__PURE__ */ __name((error) => {
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
    return error.message;
  }
  return String(error);
}, "messageOf");
const cardAt = /* @__PURE__ */ __name((event) => {
  const element = event.target.closest(NODE_SELECTOR);
  const id = itemOf(element?.dataset.id ?? "");
  return element && id !== null ? { id, element } : null;
}, "cardAt");
const canvasClass = /* @__PURE__ */ __name((crowded, quiet) => [
  "local-dimensions-hubv2-canvas",
  ...crowded ? ["local-dimensions-hubv2-canvas--crowded"] : [],
  ...quiet ? ["local-dimensions-hubv2-canvas--quiet"] : []
].join(" "), "canvasClass");
const TOOLBAR_LEAST = 232;
const BRANCH_LEFT = '[data-region="branch-left"]';
const RING = 4;
const LAYOUT_CLASSES = {
  outline: "local-dimensions-hubv2-layout-outline",
  map: "local-dimensions-hubv2-layout-map",
  both: "local-dimensions-hubv2-layout-both"
};
const WIDTH_PROPERTY = "--local-dimensions-hubv2-outline-width";
const PANEL_WIDTH_PROPERTY = "--local-dimensions-hubv2-panel-width";
const MESSAGE_PROPERTY = "--local-dimensions-hubv2-messagefoot";
const DOCK_STANDS = 12;
const FOOT_PROPERTY = "--local-dimensions-hubv2-mapfoot";
const COVER_PROPERTY = "--local-dimensions-hubv2-coverroom";
const SITE_PROPERTY = "--local-dimensions-hubv2-sitebar";
const LINK_PROPERTY = "--local-dimensions-hubv2-linkroom";
const INSIGHTS_DELAY = 800;
const NAME_BATCH = 50;
const OPENS = ["fwedit", "fwlevels", "fwscale", "addtop", "fwdelete"];
const NO_MARKS = /* @__PURE__ */ new Map();
const TO_THE_DOCK = "todock";
const DOCK_ACTION = ".local-dimensions-hubv2-dockactions button";
const PICKS_REGION = '[data-region="picks"]';
const BRANCH_CAPSULE = '[data-region="branch-capsule"]';
const EDITOR_FIELD = ".local-dimensions-hubv2-oeditor input";
const VIEW_PRESSED = '.local-dimensions-hubv2-bar-views [aria-pressed="true"]';
const NO_FINDINGS = /* @__PURE__ */ new Map();
const Workspace = /* @__PURE__ */ __name((props) => {
  const { labels, pagesize, rtl } = props;
  const flow = useReactFlow();
  const [learnt, setLearnt] = useState({});
  const framework = useMemo(() => ({ ...props.framework, ...learnt }), [props.framework, learnt]);
  const rootRef = useRef(null);
  const workspacewidth = useStackedRoom(rootRef, props.room);
  const stacked = isStacked(workspacewidth);
  const { view: kept, keep } = useKeptView();
  const [editor, setEditor] = useState(null);
  const views = useView({
    opened: props.layout,
    stacked,
    holds: editor !== null,
    narrow: kept.narrow,
    keep,
    /**
     * Close the editor: the view without it was asked for.
     *
     * @returns {void}
     */
    letGo: /* @__PURE__ */ __name(() => setEditor(null), "letGo"),
    /**
     * Have the tab, the address and the saved preference follow (amd/src/central/structure.js showView()).
     *
     * @param {string} next The view.
     * @returns {Promise} Rejects without the page's script.
     */
    show: /* @__PURE__ */ __name((next) => track("view", load("local_dimensions/central/structure")).then((tab) => tab.showView(next)), "show")
  });
  const { layout } = views;
  const panes = panesOf(layout);
  const panesRef = useRef(panes);
  panesRef.current = panes;
  const [tree, setTree] = useState(() => createTree(props.roots));
  const treeRef = useRef(tree);
  const [selected, setSelected] = useState(null);
  const selectedRef = useRef(null);
  const [made, setMade] = useState([]);
  const madeRef = useRef(made);
  madeRef.current = made;
  const keepMade = useCallback((next) => {
    madeRef.current = next;
    setMade(next);
  }, []);
  const { state: related, read: loadRelated, put: putRelated, clear: clearRelated } = useRelated((id, items) => keepMade(madeSince(madeRef.current, items.map((item) => pairOf(id, item.id)), id)));
  const [told, setCount] = useState(framework.competencycount);
  const known = useMemo(() => knownCount(tree), [tree]);
  const count = Math.max(told, known);
  const carried = useCarried(framework.id);
  const [carriedonly] = useState(() => carriedBranch(carried.current));
  const [glide] = useState(() => glideClock(flow));
  const arranged = useArrange(props.arrangement, carried.current, { some: count > 0, drawn: panes.map });
  const { view: mapview, board, onboard, drawnNow, way: mapway, footed } = arranged;
  const apart = useCallback(() => !["columns", null].includes(drawnNow()), [drawnNow]);
  const { arrangement } = mapview;
  const aloneRef = useRef(mapview.only);
  aloneRef.current = mapview.only;
  const aloneHost = useRef(null);
  const linkHost = useRef(null);
  const link = useLinkMode(labels, linkHost, count === 0);
  const pairing = link.mode !== null;
  const simulating = link.simulating !== null;
  const linking = [pairing, simulating].includes(true);
  const ofPairs = /* @__PURE__ */ __name((what) => pairing ? what : void 0, "ofPairs");
  const { forget: forgetMarks } = link;
  const input = useLastInput();
  const { words: announcement, announce } = useAnnouncer();
  const centreOn = useRef(null);
  const centreQuietly = useRef(false);
  const centreStill = useRef(false);
  const centreLeast = useRef(false);
  const centreFor = useRef(null);
  const [landed, setLanded] = useState(null);
  const [messageroom, setMessageroom] = useState(0);
  const [coverroom, setCoverroom] = useState(0);
  const [footroom, setFootroom] = useState(0);
  const [linkroom, setLinkroom] = useState(0);
  const [headroom, setHeadroom] = useState(0);
  const [restored, setRestored] = useState(false);
  const asking = useRef(null);
  const [expanding, setExpanding] = useState(false);
  const expandRun = useRef(0);
  const [notice, setNotice] = useState("");
  const [usageWindow, setUsageWindow] = useState(null);
  const [rowroom, setRowroom] = useState(() => ({ ...UNMEASURED, coarse: window.matchMedia("(pointer: coarse)").matches }));
  const panesBox = useRef(null);
  const canvasRef = useRef(null);
  const listRef = useRef(null);
  const typed = useRef({ text: "", at: 0 });
  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const countRef = useRef(count);
  countRef.current = count;
  const expandingRef = useRef(expanding);
  expandingRef.current = expanding;
  const [menu, setMenu] = useState(null);
  const [palette, setPalette] = useState(false);
  const [keylist, setKeylist] = useState(null);
  const [barlayer, setBarlayer] = useState(null);
  const namebutton = useRef(null);
  const menubutton = useRef(null);
  const contextbutton = useRef(null);
  const commandsbutton = useRef(null);
  const viewbutton = useRef(null);
  const [barbuttons] = useState(() => ({ structure: namebutton, menu: menubutton, context: contextbutton, commands: commandsbutton, view: viewbutton }));
  const toolOf = /* @__PURE__ */ __name((tool) => tool.current ?? viewbutton.current, "toolOf");
  const pickerid = useId();
  const picker = useRef(null);
  const [moveDialog, setMoveDialog] = useState(null);
  const [form, setForm] = useState(null);
  const formRef = useRef(null);
  const editorRef = useRef(null);
  editorRef.current = editor;
  const editorSerial = useRef(0);
  const [display, setDisplay] = useState(() => displayFrom({}));
  const summaryRef = useRef(null);
  const mac = useMemo(isMac, []);
  const { last: lastPane, acted, act: actInPane, arrive: arriveIn, press: pressIn } = useLastPane();
  const [hover, setHover] = useState(null);
  const pressed = useRef(null);
  const revealing = useRef(null);
  const revealed = useRef(null);
  const settleReveal = /* @__PURE__ */ __name(() => {
    revealing.current = null;
    revealed.current?.();
    revealed.current = null;
  }, "settleReveal");
  const [lens, setLens] = useState(() => lensOf(props.lens));
  const lensRef = useRef(lens);
  lensRef.current = lens;
  const leftSimulation = useRef(false);
  const [insightsState, setInsights] = useState(IDLE);
  const insightsStatus = useRef("idle");
  const indexRef = useRef(null);
  const insightsAsk = useMemo(latest, []);
  const recount = useMemo(recounter, []);
  const readInsightsAgain = useRef(() => Promise.resolve());
  const [names, setNames] = useState({});
  const naming = useRef(/* @__PURE__ */ new Set());
  const namedPaths = useRef({});
  const multiselect = framework.canmanage;
  const bulkHost = useRef(null);
  const several = useBulk(framework.id, tree, bulkHost, { stacked, linking });
  const { picked, pickedRef } = several;
  const stops = useRef({ outline: FRAMEWORK_ID, map: FRAMEWORK_ID });
  const pickpress = useRef(null);
  const checkButton = useRef(null);
  const lensButton = useRef(null);
  const dockmore = useRef(null);
  const listButton = useRef(null);
  const fillingHeading = useRef(null);
  const sheetHost = useRef(null);
  const sheet = useSheet(stacked, sheetHost);
  const filling = useFilling(
    { heading: fillingHeading, summary: summaryRef, listbutton: listButton, lensbutton: lensButton },
    several,
    {
      stacked,
      open: sheet.open,
      /**
       * Bring the sheet up for what fills it.
       *
       * @returns {void}
       */
      raise: /* @__PURE__ */ __name(() => sheet.raise("filled"), "raise"),
      /**
       * Put it down once what filled it is over.
       *
       * @param {string} what What filled it.
       * @param {boolean} itself Whether nobody ended it.
       * @returns {void}
       */
      over: /* @__PURE__ */ __name((what, itself) => sheet.lower("ended", what, itself), "over")
    }
  );
  const { selected: endFilling, checkRef, turnCheck } = filling;
  const { lower: lowerSheet } = sheet;
  const checker = filling.content.filling === "checker";
  const checkerRef = useRef(checker);
  checkerRef.current = checker;
  const checking = checker || filling.content.ways.includes("checker");
  const choices = useRef(0);
  const walks = useRef(0);
  const side = usePanes({
    saved: props.panes,
    layout: views.chosen,
    workspace: workspacewidth,
    sheet: sheet.open,
    content: filling.content,
    panes: panesBox,
    fallback: fillingHeading,
    onHide: filling.clear
  });
  const heldpanel = useHeldFocus((gone) => gone.closest(PICKS_REGION) && pickedRef.current.ids.length === 0 ? null : side.refs.rail.current ?? side.refs.name.current ?? fillingHeading.current);
  const { measure, minimap, expanded } = kept;
  const peeks = peekDrawn(stacked, picked.ids.length, several.mode, linking);
  const stackedRef = useRef(stacked);
  stackedRef.current = stacked;
  const usage = useUsage(props.usageaccess, side.describes || peeks);
  const { read: readUses, clear: clearUses } = usage;
  const { state: sectionsState, read: loadSections, clear: clearSections } = useSections(props.sections === true, side.describes);
  const usageRef = useRef(usage.state);
  usageRef.current = usage.state;
  const [impact, setImpactState] = useState(NO_IMPACT);
  const movesHost = useRef(null);
  const moves = useMoves(labels, framework.id, mac, movesHost);
  const { question, wrote, busy } = moves;
  const runsHost = useRef(null);
  const runs = useBulkRuns(labels, framework.id, several, moves, runsHost);
  const { layer: bulk } = runs;
  const deletion = useDeletion(labels);
  const addquestion = useQuestion(labels, () => restoreFocus());
  const ruleHost = useRef(null);
  const rules = useRule(labels, framework.id, moves, ruleHost);
  const linksHost = useRef(null);
  const links = useLinks(labels, moves, linksHost);
  const relationsHost = useRef(null);
  const relations = useRelations(labels, framework.id, moves, relationsHost);
  const messagePressed = useSecondClick();
  const linesRef = useRef(null);
  const maplinesHost = useRef(null);
  const hand = useStill();
  const pressedAt = useRef({ x: 0, y: 0 });
  const movedid = movedIdOf(question, moveDialog);
  const whenMoveGone = useWhenGone(movedid);
  const movedRef = useRef(null);
  movedRef.current = movedid;
  const rows = useMemo(() => outlineRows(tree, framework.shortname), [tree, framework.shortname]);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  const dragLayer = useRef(null);
  const dragHost = useRef(null);
  const { dragged, barred, ...drag } = useTreeDrag(listRef, dragLayer, dragHost, rows, moves.working);
  const writes = useWrites();
  const layersRef = useRef(false);
  const windows = [
    moveDialog,
    question,
    bulk,
    keylist,
    usageWindow,
    deletion.layer,
    addquestion.layer,
    rules.layer,
    links.layer,
    sheet.layer
  ];
  const layers = [editor, ...windows, barlayer];
  layersRef.current = [...layers, dragged].some((layer) => layer !== null);
  const { failure } = moves;
  const drawingwaits = useRedraw({
    /**
     * Whether something is open, or a write out.
     *
     * @returns {boolean} Whether it is.
     */
    busy: /* @__PURE__ */ __name(() => formRef.current !== null || layersRef.current || busy() || runs.busy() || deletion.busy() || rules.busy() || links.busy() || writes.busy() || link.on(), "busy"),
    /**
     * Hand what went wrong with a move to the page's own messages, which outlive this workspace. What was asked to be drawn
     * is not held back for it: the person would find another structure's name dead until they closed a message.
     *
     * @returns {void}
     */
    before: /* @__PURE__ */ __name(() => {
      const words = failure();
      if (words !== null) {
        load("local_dimensions/central/toast").then((toast) => toast.add(escapeHtml(words), { type: "danger", autohide: false })).catch(notifyError);
      }
    }, "before")
  }, [
    form,
    ...layers,
    dragged,
    moves.working,
    runs.working,
    deletion.working,
    rules.working,
    links.working,
    writes.working,
    linking
  ]);
  const places = usePlaces(rootRef, barbuttons, labels, () => link.end(true));
  const frombar = useBarFocus(rootRef, (place) => barbuttons[place].current ?? (place === "menu" ? namebutton : viewbutton).current ?? namebutton.current);
  const commit = useCallback((update) => {
    treeRef.current = update(treeRef.current);
    setTree(treeRef.current);
  }, []);
  const readPage = useCallback(
    (parent, append) => browse(framework.id, parent, append ? treeRef.current.branches[parent]?.ids.length ?? 0 : 0, pagesize),
    [framework.id, pagesize]
  );
  const readBranch = useCallback(async (parent, atleast = 1) => {
    const wanted = Math.max(treeRef.current.branches[parent]?.ids.length ?? 0, atleast, 1);
    const items = [];
    let total = 0;
    do {
      const page = await browse(framework.id, parent, items.length, PAGE_MAX);
      items.push(...page.items);
      total = page.total;
      if (page.items.length === 0) {
        break;
      }
    } while (items.length < Math.min(wanted, total));
    return { items: items.slice(0, Math.max(wanted, pagesize)), total };
  }, [framework.id, pagesize]);
  const branches = useBranches({
    labels,
    rootname: framework.shortname,
    tree,
    treeRef,
    commit,
    read: readPage,
    again: readBranch,
    /**
     * Whether the map draws a parent's children though the tree has it closed.
     *
     * @param {number} parent The parent.
     * @returns {boolean} Whether it does.
     */
    onboard: /* @__PURE__ */ __name((parent) => onboard() || parent === aloneRef.current, "onboard")
  });
  const { asked, open: openRead, read: readUnder, load: loadPage, next: readOn, miss } = branches;
  const reloadBranch = useCallback(async (parent, atleast = 1) => {
    const page = await readBranch(parent, atleast);
    commit((current) => insertChildren(current, parent, page));
  }, [commit, readBranch]);
  const refreshParent = useCallback(async (parent) => {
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
    active: board,
    only: mapview.only,
    tree,
    treeRef,
    commit,
    pagesize,
    ledger: branches.ledger,
    lost: branches.adrift,
    lostNow: branches.adriftNow,
    strand: branches.strand,
    /**
     * Ask for several pages in one request.
     *
     * @param {Array} pages The pages.
     * @returns {Promise} Resolves with what became of each.
     */
    browse: /* @__PURE__ */ __name((pages) => browseMany(framework.id, pages, pagesize), "browse"),
    reload: reloadBranch
  });
  const reachChild = useCallback(async (parent, child) => {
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
  const loadPath = useCallback(async (id, pathids) => {
    const chain = [ROOT, ...pathids];
    for (let index2 = 0; index2 < chain.length; index2++) {
      const parent = chain[index2];
      const child = index2 + 1 < chain.length ? chain[index2 + 1] : id;
      if (!hasBranch(treeRef.current, parent)) {
        await loadPage(parent, false);
      }
      await reachChild(parent, child);
    }
  }, [loadPage, reachChild]);
  const ensureVisible = useCallback(async (id, pathids) => {
    await loadPath(id, pathids);
    commit((current) => expandPath(current, pathids));
  }, [commit, loadPath]);
  const loadSelection = useCallback((id) => {
    readUses(id);
    loadRelated(id);
  }, [readUses, loadRelated]);
  const choose = useCallback((id, cause = "chosen") => {
    choices.current++;
    if (id !== selectedRef.current) {
      setUsageWindow(null);
    }
    selectedRef.current = id;
    setSelected(id);
    if (id !== null && (apart() || aloneRef.current !== null)) {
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
  const alone = useBranchAlone({
    labels,
    view: mapview,
    show: arranged.show,
    tree,
    treeRef,
    selected,
    adrift: branches.adrift,
    carried: carriedonly,
    restored,
    drawn: panes.map
  }, aloneHost);
  const { gone: branchEnds, leaveNetwork } = alone;
  const statePlace = useRef(null);
  const network = useNetworkMap({
    labels,
    frameworkid: framework.id,
    on: arranged.drawn === "network",
    view: mapview,
    show: arranged.show,
    tree,
    insights: insightsState,
    current: selected,
    related,
    /**
     * Read the structure's relations again.
     *
     * @returns {void}
     */
    reread: /* @__PURE__ */ __name(() => {
      readInsightsAgain.current().catch(notifyError);
    }, "reread")
  });
  const { drawing, gone: networkLoses } = network;
  const branchGone = useCallback((ids) => {
    branchEnds(ids);
    networkLoses(ids);
    forgetMarks(ids, treeRef.current);
  }, [branchEnds, networkLoses, forgetMarks]);
  const tellUnread = useCallback(() => {
    announce(labels.hubv2_network_failed);
    if (document.activeElement === null || document.activeElement === document.body) {
      statePlace.current?.focus();
    }
  }, [announce, labels]);
  const {
    items: mapitems,
    only,
    tree: maptree,
    plan,
    drawn: mapdrawn,
    intree: drawn,
    order: maporder,
    stops: stopsOf,
    lead,
    has: onmap
  } = useMapView({
    tree,
    treeRef,
    view: mapview,
    show: alone.led,
    adrift: branches.adrift,
    rtl,
    network,
    kept: arranged.kept,
    untold: tellUnread
  });
  const mapshape = useFramedShape(shapeOf({ arrangement, only: mapview.only }), network.framed);
  const reveal = useCallback((id, pathids, cause = "chosen", walk2 = null) => goTo(id, pathids, {
    open: ensureVisible,
    /**
     * Where it is now.
     *
     * @param {number} asked The competency.
     * @returns {Promise} Resolves with those above it, null for one that is gone.
     */
    find: /* @__PURE__ */ __name((asked2) => getNode(asked2).then((answer) => answer.found ? answer.pathids ?? [] : null), "find"),
    /**
     * Whether the tree has it now.
     *
     * @param {number} asked The competency.
     * @returns {boolean} Whether it does.
     */
    has: /* @__PURE__ */ __name((asked2) => !!treeRef.current.nodes[asked2], "has"),
    /**
     * Select it and centre the map on it.
     *
     * @param {number} found The competency.
     * @returns {void}
     */
    select: /* @__PURE__ */ __name((found) => {
      centreOn.current = lead(found) ? competencyKey(found) : null;
      centreFor.current = walk2;
      choose(found, cause);
      lowerSheet("led");
    }, "select"),
    /**
     * Say that it is gone, where everybody sees and hears it, and read again what named it.
     *
     * @returns {void}
     */
    gone: /* @__PURE__ */ __name(() => {
      tellGone(labels);
      if (insightsStatus.current !== "idle") {
        readInsightsAgain.current().catch(notifyError);
      }
    }, "gone"),
    still: walk2?.still
  }), [choose, ensureVisible, labels, lead, lowerSheet]);
  const relocate = useCallback(async (id, oldparent, answer) => {
    const fresh = answer.node;
    commit((current) => forgetBranch(current, id));
    await reloadBranch(oldparent);
    await refreshParent(oldparent);
    if (hasBranch(treeRef.current, fresh.parentid)) {
      await reloadBranch(fresh.parentid);
    }
    await refreshParent(fresh.parentid);
    await reveal(id, answer.pathids ?? [], selectedRef.current === id ? "followed" : "chosen");
  }, [commit, refreshParent, reloadBranch, reveal]);
  const putAgain = useCallback((fresh) => {
    const describe = /* @__PURE__ */ __name(() => {
      if (selectedRef.current !== null && !treeRef.current.nodes[selectedRef.current]) {
        choose(null, "followed");
      }
      return null;
    }, "describe");
    const isold = isBranchOld(treeRef.current, fresh);
    const reading = recount.put(fresh, { treeRef, commit, read: readBranch });
    if (reading) {
      track("refresh", reading).then(describe).catch(notifyError);
    } else if (isold) {
      describe();
    }
  }, [choose, commit, readBranch, recount]);
  const refreshNode = useCallback(async (id) => {
    const answer = await getNode(id);
    const known2 = treeRef.current.nodes[id];
    if (!answer.found || !answer.node) {
      branchGone([id]);
      commit((current) => removeNode(current, id));
      if (selectedRef.current === id) {
        choose(null, "followed");
      }
      return;
    }
    if (known2 && known2.parentid !== answer.node.parentid) {
      await relocate(id, known2.parentid, answer);
      return;
    }
    putAgain(answer.node);
    if (selectedRef.current === id) {
      loadSelection(id);
    }
  }, [branchGone, choose, commit, loadSelection, putAgain, relocate]);
  const refreshNumbers = useCallback((id) => {
    track("refresh", getNode(id)).then((answer) => {
      const fresh = answer.found ? answer.node : void 0;
      if (fresh && treeRef.current.nodes[id]?.parentid === fresh.parentid) {
        putAgain(fresh);
      }
      return null;
    }).catch(notifyError);
  }, [putAgain]);
  const openBranch = useCallback((id, onmap2 = false) => {
    const under = onmap2 && onboard();
    const isOpen = /* @__PURE__ */ __name(() => (under ? hasBranch : isExpanded)(treeRef.current, id), "isOpen");
    if (isOpen() || asked(id)) {
      return;
    }
    if (onmap2 && panesRef.current.map) {
      glide.press({ key: competencyKey(id), done: isOpen });
      settleReveal();
      revealing.current = id;
      track("reveal", new Promise((resolve) => {
        revealed.current = resolve;
      })).catch(notifyError);
    }
    (under ? readUnder : openRead)(id).catch(notifyError).finally(() => {
      if (!isOpen()) {
        glide.forget(competencyKey(id));
        if (revealing.current === id) {
          settleReveal();
        }
      }
    });
  }, [asked, openRead, readUnder, onboard, glide]);
  const closeBranch = useCallback((id, onmap2 = false) => {
    if (onmap2) {
      glide.press({
        key: competencyKey(id),
        /**
         * Whether it is closed.
         *
         * @returns {boolean} Whether it is.
         */
        done: /* @__PURE__ */ __name(() => !isExpanded(treeRef.current, id), "done")
      });
    }
    commit((current) => setExpanded(current, id, false));
  }, [commit, glide]);
  const toggle = useCallback((id, onmap2 = false) => {
    if (isExpanded(treeRef.current, id) && !(onmap2 && onboard())) {
      closeBranch(id, onmap2);
    } else {
      openBranch(id, onmap2);
    }
  }, [closeBranch, openBranch, onboard]);
  const toggleOnMap = useCallback((id) => toggle(id, true), [toggle]);
  const loadMore = useCallback((parent) => {
    readOn(parent).catch(notifyError);
  }, [readOn]);
  const holdMore = useCallback((parent, reading) => {
    const read = /* @__PURE__ */ __name(() => treeRef.current.branches[parent]?.ids ?? [], "read");
    const [before, key] = [read().length, moreKey(parent)];
    const done = /* @__PURE__ */ __name(() => read().length > before, "done");
    glide.press({
      key,
      done,
      /**
       * The first of those it brought.
       *
       * @returns {string} Its key.
       */
      lands: /* @__PURE__ */ __name(() => competencyKey(read()[before]), "lands")
    });
    return reading.finally(() => done() ? void 0 : glide.forget(key));
  }, [glide]);
  const moreRef = useRef(() => void 0);
  const loadMoreOnMap = useCallback((parent) => moreRef.current(parent), []);
  const closeLayers = /* @__PURE__ */ __name(() => {
    setPalette(false);
    setMenu(null);
    setUsageWindow(null);
    setBarlayer(null);
    setKeylist(null);
    linesRef.current?.close();
    link.closed();
    sheet.lower("asked");
  }, "closeLayers");
  const loadInsights = useCallback(() => {
    const ticket = insightsAsk.begin();
    insightsStatus.current = "loading";
    setInsights((current) => ({ status: "loading", index: current.index }));
    const read = track("insights", recount.after(readInsights(framework.id))).then((answer) => {
      if (!insightsAsk.current(ticket)) {
        return void 0;
      }
      const before = indexRef.current;
      const index2 = indexInsights(answer);
      indexRef.current = index2;
      insightsStatus.current = "ready";
      setInsights({ status: "ready", index: index2 });
      keepMade(madeSince(madeRef.current, index2.pairs));
      turnCheck((view) => ({ ...view, place: resume(before?.findings ?? [], index2.findings, view.place) }));
      const total = index2.findings.length;
      if (checkerRef.current && before && before.findings.length !== total) {
        announce(total === 0 ? labels.hubv2_checker_none : fillCount(labels, "hubv2_findings", total));
      }
      return void 0;
    }, () => {
      if (insightsAsk.current(ticket)) {
        insightsStatus.current = "failed";
        setInsights((current) => ({ status: "failed", index: current.index }));
      }
      return void 0;
    });
    insightsAsk.keep(read);
    return read;
  }, [framework.id, insightsAsk, labels, turnCheck, keepMade, recount]);
  readInsightsAgain.current = loadInsights;
  const ensureInsights = useCallback(() => {
    if (insightsStatus.current === "idle" || insightsStatus.current === "failed") {
      loadInsights().catch(notifyError);
    }
    return insightsAsk.idle();
  }, [insightsAsk, loadInsights]);
  const rereadAfter = useCallback((id) => {
    if (specOf(id).changes && insightsStatus.current !== "idle") {
      loadInsights().catch(notifyError);
    }
    if (specOf(id).changes && selectedRef.current !== null) {
      loadSections(selectedRef.current, true);
    }
  }, [loadInsights, loadSections]);
  const settled = useCallback((id) => {
    wrote();
    rereadAfter(id);
  }, [rereadAfter, wrote]);
  const need = useCallback((ids) => {
    const missing = ids.filter((id) => id > 0 && !treeRef.current.nodes[id] && !naming.current.has(id) && namedPaths.current[id] === void 0);
    for (let start = 0; start < missing.length; start += NAME_BATCH) {
      const batch = missing.slice(start, start + NAME_BATCH);
      batch.forEach((id) => naming.current.add(id));
      track("names", getNodes(framework.id, batch)).then((answers) => {
        const found = {};
        answers.forEach((answer, position) => {
          const id = batch[position];
          found[id] = answer.found && answer.node ? answer.node.shortname : "-";
          namedPaths.current[id] = answer.pathids ?? [];
        });
        setNames((current) => ({ ...current, ...found }));
        return null;
      }).finally(() => batch.forEach((id) => naming.current.delete(id))).catch(notifyError);
    }
  }, [framework.id]);
  const setImpact = useCallback((next) => {
    setImpactState((current) => sameImpact(current, next) ? current : next);
  }, []);
  const onMoveTarget = useCallback((target) => {
    const source = movedRef.current !== null ? treeRef.current.nodes[movedRef.current] : void 0;
    setImpact(source && target !== null ? moveImpact(source.parentid, target) : NO_IMPACT);
  }, [setImpact]);
  const signRoom = /* @__PURE__ */ __name(() => link.marking() ? SIGN_STANDS : 0, "signRoom");
  const boxOf = /* @__PURE__ */ __name((key, zoom = flow.getZoom()) => {
    const box = graphRef.current.boxes[key];
    if (!box) {
      return null;
    }
    const room = framework.canmanage && !link.on() ? toolbarRoom(zoom, stackedRef.current, rowroom.coarse, footed) : signRoom();
    return withOver(box, room);
  }, "boxOf");
  const bareBox = /* @__PURE__ */ __name((key) => {
    const box = graphRef.current.boxes[key];
    return box ? withOver(box, signRoom()) : null;
  }, "bareBox");
  const panTo = /* @__PURE__ */ __name((key, by = "middle") => {
    const bare = bareBox(key);
    if (bare) {
      showForKey(canvasRef.current, low, input.keys());
      const card = /* @__PURE__ */ __name((zoom) => boxOf(key, zoom), "card");
      framing.go(by === "still" ? stillAim(card, bare) : cardAim(card, bare, by)).catch(() => null);
    }
    return bare !== null;
  }, "panTo");
  const headOf = /* @__PURE__ */ __name((key) => {
    const frame = plan?.frames.find((one) => one.key === key);
    if (frame) {
      showForKey(canvasRef.current, low, input.keys());
      framing.go((from, { view, obstacles }) => blockTarget(frame, from, view, obstacles, rtl)).catch(() => null);
      mapStop.focusKey(key, false);
    }
    return frame !== void 0;
  }, "headOf");
  const overMap = /* @__PURE__ */ __name((selector, more = 0) => {
    const [box, over] = [".react-flow", selector].map((one) => canvasRef.current?.querySelector(one)?.getBoundingClientRect());
    return box && over ? { x: over.left - box.left, y: over.top - box.top, width: over.width, height: over.height + more } : null;
  }, "overMap");
  const order = useMemo(() => navOrder(tree), [tree]);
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
    keyOf: /* @__PURE__ */ __name((element) => element.dataset.id, "keyOf"),
    /**
     * A node's element on the map.
     *
     * @param {string} key The node.
     * @returns {HTMLElement|null} Its wrapper, when it is drawn.
     */
    find: /* @__PURE__ */ __name((key) => canvasRef.current?.querySelector(`${NODE_SELECTOR}[data-id="${key}"]`) ?? null, "find"),
    /**
     * Bring a node into view before it takes the focus.
     *
     * @param {string} key The node.
     * @param {boolean} pan Whether the viewport may move.
     * @returns {boolean} Whether there is nothing left to bring.
     */
    beforeFocus: /* @__PURE__ */ __name((key, pan) => !pan || panTo(key, owing.current ? "still" : "middle"), "beforeFocus"),
    onEnter: panTo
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
    keyOf: /* @__PURE__ */ __name((element) => element.dataset.key, "keyOf"),
    /**
     * An item's row in the outline.
     *
     * @param {string} key The item.
     * @returns {HTMLElement|null} Its row, when it is drawn.
     */
    find: /* @__PURE__ */ __name((key) => listRef.current?.querySelector(`[data-key="${key}"]`) ?? null, "find")
  });
  const focusItem = /* @__PURE__ */ __name((key, pan = true) => {
    if (panesRef.current.outline) {
      outlineStop.focusKey(key);
    } else {
      mapStop.focusKey(key, pan);
    }
  }, "focusItem");
  const readPlaces = useCallback((ask) => readForMove(framework.id, ask), [framework.id]);
  const askOnce = /* @__PURE__ */ __name(async (ask) => {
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
  }, "askOnce");
  const moveTo = /* @__PURE__ */ __name((id, place, agreed = []) => {
    const ask = moveAsk(treeRef.current, id, place, agreed);
    if (ask) {
      moves.move(ask).catch(notifyError);
    }
  }, "moveTo");
  const commitMove = /* @__PURE__ */ __name((id, place, agreed) => {
    const asked2 = question?.ask;
    closeMoveDialog("answered");
    link.placed(id);
    if (asked2 && asked2.place === place) {
      moves.move({ ...asked2, agreed }).catch(notifyError);
    } else {
      moveTo(id, place, agreed);
    }
  }, "commitMove");
  const closeMoveDialog = /* @__PURE__ */ __name((end) => {
    setMoveDialog(null);
    moves.closeQuestion(end);
    setImpact(NO_IMPACT);
  }, "closeMoveDialog");
  const thereHost = useRef(null);
  const onceThere = useOnceThere(thereHost);
  const isUnread = /* @__PURE__ */ __name((id, from) => from === "map" && network.on && id !== ROOT && !treeRef.current.nodes[id], "isUnread");
  const activate = /* @__PURE__ */ __name((id, from, echo = false) => {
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
    if (from === "outline" && panesRef.current.map) {
      panTo(itemKey(id));
    }
  }, "activate");
  const onNodesChange = /* @__PURE__ */ __name((changes) => {
    if (link.on()) {
      return;
    }
    const selections = changes.getByType("select");
    const picked2 = selections.find((change) => change.selected);
    if (picked2) {
      const id = picked2.id === FRAMEWORK_ID ? ROOT : competencyOf(picked2.id);
      if (id === null) {
        return;
      }
      activate(id, "map");
      return;
    }
    const unselected = selections.some((change) => !change.selected);
    if (unselected) {
      choose(null);
    }
  }, "onNodesChange");
  const nameNow = /* @__PURE__ */ __name((id) => treeRef.current.nodes[id]?.shortname ?? network.nodeOf(id)?.shortname ?? names[id] ?? linesRef.current?.nameOf(id) ?? link.known(id)?.shortname ?? "", "nameNow");
  const land = /* @__PURE__ */ __name(async (placed, joined) => {
    const { id } = placed.node;
    const { tree: next, lost } = await landing(
      () => treeRef.current,
      placed,
      (other) => link.holds().includes(other) || moves.holds(other),
      (parent, from) => browse(framework.id, parent, from, pagesize)
    );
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
    if (missingBranches(treeRef.current, placed.pathids).length > 0 || !treeRef.current.nodes[id] || placed.pathids.some((above) => !treeRef.current.nodes[above])) {
      await ensureVisible(id, placed.pathids);
    }
    if (!lead(id)) {
      centreOn.current = null;
    }
    if (selectedRef.current !== id) {
      choose(id);
    }
    setLanded((current) => ({ key: competencyKey(id), serial: (current?.serial ?? 0) + 1 }));
  }, "land");
  const deselectGone = /* @__PURE__ */ __name(() => {
    if (selectedRef.current !== null && !treeRef.current.nodes[selectedRef.current]) {
      choose(null, "followed");
    }
  }, "deselectGone");
  const rereadFrom = /* @__PURE__ */ __name(async (id) => {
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
  }, "rereadFrom");
  const dropGone = /* @__PURE__ */ __name((id) => {
    const chosen = link.holds().filter((held) => isWithin(treeRef.current, held, id));
    track("refresh", (async () => {
      await rereadFrom(id);
      if (!treeRef.current.nodes[id]) {
        link.gone(chosen);
      }
      deselectGone();
      setCount(await countCompetencies(framework.id));
      settled("delete");
    })()).catch(notifyError);
  }, "dropGone");
  const dropMissing = /* @__PURE__ */ __name((ids, moved = []) => {
    const parents = [...new Set(ids.map((id) => treeRef.current.nodes[id]?.parentid ?? ROOT))];
    branchGone(ids);
    commit((current) => moved.reduce(followMove, ids.reduce(removeNode, current)));
    deselectGone();
    return track("refresh", (async () => {
      for (const parent of parents) {
        await rereadFrom(parent);
      }
      for (const parent of new Set(moved.map((node2) => node2.parentid))) {
        if (hasBranch(treeRef.current, parent)) {
          await reloadBranch(parent);
        }
      }
      deselectGone();
      setCount(await countCompetencies(framework.id));
      settled("delete");
    })()).catch(notifyError);
  }, "dropMissing");
  const putRead = /* @__PURE__ */ __name((fresh) => {
    const known2 = treeRef.current.nodes[fresh.id];
    if (known2 && known2.parentid === fresh.parentid) {
      putAgain(fresh);
    } else if (known2) {
      dropMissing([], [fresh]).catch(notifyError);
    }
  }, "putRead");
  const mayAddUnder = /* @__PURE__ */ __name(async (parent) => {
    if (parent === ROOT) {
      return true;
    }
    const now = addUnder(await track("rule", readPlaces(askUnder(parent))));
    switch (now.kind) {
      case "go":
        return true;
      case "ask":
        return addquestion.ask({
          title: labels["tool_lp:addcompetency"],
          body: fill(labels["tool_lp:addingcompetencywillresetparentrule"], now.name),
          yes: labels["core:continue"]
        });
      default: {
        const words = now.kind === "gone" ? labels.competency_add_parent_gone : escapeHtml(fill(labels.hubv2_add_unread, nameNow(parent)));
        if (now.kind === "gone") {
          dropGone(parent);
        }
        await (await load("local_dimensions/central/toast")).add(words, { type: "danger" });
        return false;
      }
    }
  }, "mayAddUnder");
  const showCreated = /* @__PURE__ */ __name((asked2, id) => {
    track("refresh", (async () => {
      const answer = id ? await getNode(id) : { found: false };
      const parentid = answer.node?.parentid ?? asked2;
      await refreshParent(parentid);
      if (hasBranch(treeRef.current, parentid)) {
        await reloadBranch(parentid);
      }
      setCount(await countCompetencies(framework.id));
      if (answer.found) {
        await reveal(id, answer.pathids ?? []);
      }
      announce(answer.node ? fill(labels.hubv2_editor_created, answer.node.shortname) : labels["core:changessaved"]);
      settled("addchild");
    })()).catch(notifyError);
  }, "showCreated");
  const showForm = /* @__PURE__ */ __name((next) => {
    formRef.current = next;
    setForm(next);
  }, "showForm");
  const openForm = /* @__PURE__ */ __name((node2, parent, section) => {
    if (formRef.current) {
      return;
    }
    const args = node2 ? { competencyframeworkid: framework.id, id: node2.id, parentid: node2.parentid } : { competencyframeworkid: framework.id, id: 0, parentid: parent ? parent.id : ROOT };
    const title = labels[node2 ? "tool_lp:editcompetency" : "tool_lp:addcompetency"];
    announce("");
    askOnce(async () => {
      if (!node2 && !await mayAddUnder(args.parentid)) {
        return;
      }
      showForm({
        formclass: FORM_CLASS,
        title,
        args,
        section,
        item: node2 ? competencyKey(node2.id) : parentKey(args.parentid),
        /**
         * Show what was saved in the tree, on the map and in the panel.
         *
         * @param {*} answer What the form answered.
         * @returns {void}
         */
        saved: /* @__PURE__ */ __name((answer) => {
          wrote(node2 ? [node2.id] : []);
          if (selectedRef.current !== null && selectedRef.current !== node2?.id) {
            loadSelection(selectedRef.current);
          }
          if (node2) {
            track("refresh", refreshNode(node2.id)).then(() => {
              announce(labels["core:changessaved"]);
              settled("edit");
              return void 0;
            }).catch(notifyError);
            return;
          }
          showCreated(args.parentid, Number(answer?.competencyid) || 0);
        }, "saved")
      });
    }).catch(notifyError);
  }, "openForm");
  const editRule = /* @__PURE__ */ __name((node2) => {
    if (!asking.current) {
      rules.ask(node2);
    }
  }, "editRule");
  const openLinks = /* @__PURE__ */ __name((node2) => {
    if (!asking.current) {
      links.ask(node2, framework.visible);
    }
  }, "openLinks");
  const stepMove = /* @__PURE__ */ __name((id, up) => {
    moves.run(async ({ live, free }) => {
      if (!free()) {
        return;
      }
      const node2 = treeRef.current.nodes[id];
      const state = actionState(up ? "moveup" : "movedown", contextFor(id));
      if (!node2 || state !== "enabled") {
        if (node2 && state === "disabled") {
          announce(fill(up ? labels.hubv2_reorder_first : labels.hubv2_reorder_last, node2.shortname));
        }
        return;
      }
      wrote([id]);
      const index2 = treeRef.current.branches[node2.parentid]?.ids.indexOf(id) ?? -1;
      let failure2 = null;
      await sendMoves(id, [{ kind: up ? "up" : "down" }]).catch((error) => {
        failure2 = error;
      });
      if (!live()) {
        return;
      }
      await reloadBranch(node2.parentid, index2 + (up ? 1 : 2));
      const branch = treeRef.current.branches[node2.parentid];
      const position = branch?.ids.indexOf(id) ?? -1;
      if (position < 0) {
        await showMovedAway(node2);
      } else if (failure2 === null) {
        announce(fillObject(up ? labels.hubv2_reordered_up : labels.hubv2_reordered_down, {
          name: node2.shortname,
          position: String(position + 1),
          total: String(branch.total)
        }));
      }
      if (failure2 !== null) {
        throw failure2;
      }
    }).catch(notifyError);
  }, "stepMove");
  const showMovedAway = /* @__PURE__ */ __name(async (node2) => {
    const answer = await getNode(node2.id);
    if (!answer.found) {
      dropGone(node2.id);
      announce(fill(labels.hubv2_move_goneafter, node2.shortname));
      return;
    }
    await relocate(node2.id, node2.parentid, answer);
    announce(fill(labels.hubv2_reorder_elsewhere, node2.shortname));
  }, "showMovedAway");
  const markUses = /* @__PURE__ */ __name((within, measure2) => {
    const asked2 = choices.current;
    changeMeasure(measure2);
    track("uses", openUses(within, measure2, {
      /**
       * The tree as it is now.
       *
       * @returns {object} The tree.
       */
      tree: /* @__PURE__ */ __name(() => treeRef.current, "tree"),
      /**
       * The insights.
       *
       * @param {boolean} again Whether they are read again.
       * @returns {Promise} Resolves with them, null when they cannot be read.
       */
      insights: /* @__PURE__ */ __name((again) => (again ? loadInsights() : ensureInsights()).then(() => indexRef.current), "insights"),
      /**
       * Read some competencies.
       *
       * @param {Array} ids The competencies.
       * @returns {Promise} Resolves with the answers in the same order.
       */
      read: /* @__PURE__ */ __name((ids) => getNodes(framework.id, ids), "read"),
      open: ensureVisible,
      openBranch
    })).then((first) => {
      if (first !== null && choices.current === asked2) {
        bringToSight(first);
      }
      return void 0;
    }).catch(notifyError);
  }, "markUses");
  const bringToSight = /* @__PURE__ */ __name((id) => {
    const key = competencyKey(id);
    centreOn.current = lead(id) ? key : null;
    [centreQuietly.current, centreStill.current] = [true, true];
    setLanded((current) => ({ key, serial: (current?.serial ?? 0) + 1 }));
  }, "bringToSight");
  const showUse = /* @__PURE__ */ __name((id, use) => {
    if (use.by === "lens") {
      markUses(id, use.measure);
      return;
    }
    if (selectedRef.current !== id) {
      choose(id);
    }
    setUsageWindow(use.kind);
  }, "showUse");
  const stepAside = /* @__PURE__ */ __name((id) => {
    const beside = itemKey(neighbourOf(treeRef.current, id));
    const pane = [{ stop: outlineStop, box: listRef.current }, { stop: mapStop, box: canvasRef.current }].find(({ box }) => box?.contains(document.activeElement));
    const on = pane ? competencyOf(pane.stop.activeRef.current) : null;
    if (!pane || on === null) {
      return;
    }
    if (pane.stop === mapStop && network.on) {
      const next = network.under(on, id) ? network.after(on, id) : null;
      if (next !== null) {
        mapStop.focusKey(next);
      }
    } else if (isWithin(treeRef.current, on, id)) {
      pane.stop.focusKey(beside);
    }
  }, "stepAside");
  const askDeletion = /* @__PURE__ */ __name((subject) => {
    if (!asking.current) {
      deletion.ask(subject);
    }
  }, "askDeletion");
  const remove = /* @__PURE__ */ __name((node2) => askDeletion({
    kind: "competency",
    name: node2.shortname,
    /**
     * Read what core says of it, and how many are below it.
     *
     * @returns {Promise} Resolves with what it involves.
     */
    check: /* @__PURE__ */ __name(() => deleteCheck(node2.id).then(involvedOf), "check"),
    /**
     * Delete it.
     *
     * @returns {Promise} Resolves with core's answer.
     */
    remove: /* @__PURE__ */ __name(() => deleteCompetency(node2.id), "remove"),
    wrote,
    /**
     * Mark it in the tree and on the map, with what of its branch is there.
     *
     * @param {boolean} on Whether to.
     * @returns {void}
     */
    mark: /* @__PURE__ */ __name((on) => setImpact(on ? deleteImpact(treeRef.current, node2.id) : NO_IMPACT), "mark"),
    /**
     * Hiding the structure shown, and what shows where the competency is used.
     *
     * @param {object|null} involved What the server says of it.
     * @returns {object} The ways out.
     */
    ways: /* @__PURE__ */ __name((involved) => {
      const use = seeUseOf(involved, offeredKinds(usage.state.access), kept.measure);
      return {
        hide: helpsToHide("competency", involved, framework.visible) ? () => runStructure("fwhide", framework, null) : null,
        see: use ? () => showUse(node2.id, use) : null
      };
    }, "ways"),
    /**
     * Take it out of the tree, whose focus goes to its neighbour, tell it, and read again what it was in.
     *
     * @param {object} involved What went.
     * @returns {Promise} Resolves once read.
     */
    done: /* @__PURE__ */ __name(async (involved) => {
      stepAside(node2.id);
      branchGone([node2.id]);
      commit((current) => removeNode(current, node2.id));
      deselectGone();
      const words = doneWords(labels, node2.shortname, involved.below);
      moves.notify({ text: words, said: words, failed: false }, { undo: null, back: focusStop });
      settled("delete");
      await rereadParent(node2.parentid);
      setCount(await countCompetencies(framework.id));
    }, "done"),
    /**
     * Take it out of the tree, and say that it is not there any more.
     *
     * @returns {void}
     */
    gone: /* @__PURE__ */ __name(() => {
      stepAside(node2.id);
      dropGone(node2.id);
      const words = fill(labels.hubv2_move_gone, node2.shortname);
      moves.tell({ text: words, said: words, failed: true });
    }, "gone"),
    /**
     * Say that nobody answered, once what it was in was read again.
     *
     * @returns {Promise} Resolves once told.
     */
    unknown: /* @__PURE__ */ __name(async () => {
      const words = await afterSilence(fill(labels.hubv2_delete_unknown, node2.shortname), () => rereadDeleted([node2.parentid]));
      settled("delete");
      moves.tell({ text: words, said: words, failed: true });
    }, "unknown"),
    /**
     * Tell why it was not deleted.
     *
     * @param {string} words The words.
     * @returns {void}
     */
    tell: /* @__PURE__ */ __name((words) => moves.tell({ text: words, said: words, failed: true }), "tell")
  }), "remove");
  const rereadParent = /* @__PURE__ */ __name(async (parent, atleast = 1) => {
    if (hasBranch(treeRef.current, parent)) {
      await reloadBranch(parent, atleast);
    }
    await refreshParent(parent);
  }, "rereadParent");
  const rereadDeleted = /* @__PURE__ */ __name(async (parents) => {
    try {
      for (const parent of parents) {
        await rereadParent(parent);
      }
      setCount(await countCompetencies(framework.id));
    } finally {
      deselectGone();
    }
  }, "rereadDeleted");
  const afterSilence = /* @__PURE__ */ __name((words, read) => track("refresh", read()).then(() => words, () => [words, labels.hubv2_unread].join(" ")), "afterSilence");
  const answerIn = /* @__PURE__ */ __name((open, words) => {
    if (open) {
      return words;
    }
    moves.tell({ text: words, said: words, failed: true });
    return null;
  }, "answerIn");
  const runBulkAction = /* @__PURE__ */ __name((id) => {
    setMenu(null);
    if (id === "bulkappearance") {
      runs.openAppearance(treeOrder(treeRef.current).filter((other) => pickedRef.current.ids.includes(other)), false);
    } else if (id === "bulkmove") {
      runs.openMove();
    } else if (id === "bulkdelete") {
      runs.openDeletion();
    }
  }, "runBulkAction");
  const revealItem = /* @__PURE__ */ __name((item) => {
    track("reveal", reveal(item.id, item.pathids, "chosen", narrowWalk())).catch(notifyError);
  }, "revealItem");
  const revealId = /* @__PURE__ */ __name((id, walk2 = null) => {
    if (id === ROOT) {
      lead(ROOT);
      choose(null, "led");
      if (sheet.open) {
        sheet.lower("led");
      } else {
        focusItem(FRAMEWORK_ID);
      }
      return Promise.resolve(true);
    }
    let path;
    if (treeRef.current.nodes[id]) {
      path = Promise.resolve(ancestors(treeRef.current, id));
    } else if (namedPaths.current[id] !== void 0) {
      path = Promise.resolve(namedPaths.current[id]);
    } else {
      path = getNode(id).then((answer) => answer.found ? answer.pathids ?? [] : null);
    }
    return track("reveal", path.then((pathids) => reveal(id, pathids, "led", walk2)));
  }, "revealId");
  const revealListed = /* @__PURE__ */ __name((id) => {
    revealId(id, narrowWalk()).catch(notifyError);
  }, "revealListed");
  const startWalk = /* @__PURE__ */ __name(() => {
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
      still: /* @__PURE__ */ __name(() => mine === walks.current && since === choices.current, "still")
    };
  }, "startWalk");
  const narrowWalk = /* @__PURE__ */ __name(() => stacked ? startWalk() : null, "narrowWalk");
  const goToFinding = /* @__PURE__ */ __name(async (at, walk2) => {
    const index2 = indexRef.current;
    const check = index2?.findings[at];
    if (!index2 || !check || !walk2.still()) {
      return;
    }
    const before = checkRef.current.place;
    const comes = before === null || !before.on || isInside(index2.findings[before.at]) !== true;
    turnCheck((view) => standOn(view, index2.parts, at));
    if (!await revealId(check.competencyid, walk2)) {
      return;
    }
    const branch = comes && isInside(check) ? branchFindings(index2) : null;
    announce([fillObject(labels.hubv2_checker_position, {
      position: String(at + 1),
      total: String(index2.findings.length),
      title: codeTitle(labels, check.code),
      name: check.competencyid === ROOT ? framework.shortname : nameNow(check.competencyid)
    }), ...branch ? [findingsHere(labels, branch)] : []].join(". "));
  }, "goToFinding");
  const isInside = /* @__PURE__ */ __name((check) => aloneRef.current === null ? false : isInBranch(treeRef.current, check, aloneRef.current, (id) => namedPaths.current[id] ?? indexRef.current?.paths.get(id)), "isInside");
  const branchFindings = /* @__PURE__ */ __name((index2, asked2 = true) => {
    if (!asked2 || index2 === null || aloneRef.current === null) {
      return null;
    }
    const { findings } = index2;
    const places2 = findings.map(isInside);
    return places2.includes(null) ? null : { here: places2.filter((is) => is).length, total: findings.length };
  }, "branchFindings");
  const findingsInside = /* @__PURE__ */ __name(async ({ findings }) => {
    const unknown = [...new Set(findings.filter((check) => isInside(check) === null).map(({ competencyid }) => competencyid))];
    if (unknown.length > 0) {
      const answers = await getNodes(framework.id, unknown);
      const found = {};
      answers.forEach(({ found: there, node: read, pathids }, position) => {
        found[unknown[position]] = there && read ? read.shortname : "-";
        namedPaths.current[unknown[position]] = pathids ?? [];
      });
      setNames((current) => ({ ...current, ...found }));
    }
    return new Set(findings.flatMap((check, at) => isInside(check) ? [at] : []));
  }, "findingsInside");
  const backToFindings = /* @__PURE__ */ __name(() => {
    setMenu(null);
    const index2 = indexRef.current;
    const { place } = checkRef.current;
    if (index2 && place?.on) {
      turnCheck((view) => standOn(view, index2.parts, place.at));
    }
    filling.back("checker");
  }, "backToFindings");
  const openChecker = /* @__PURE__ */ __name(() => {
    if (!checker && checking) {
      backToFindings();
      return;
    }
    setMenu(null);
    filling.open("checker");
    ensureInsights().catch(notifyError);
  }, "openChecker");
  const closeChecker = /* @__PURE__ */ __name(() => {
    filling.endCheck();
    if (!stacked) {
      checkButton.current?.focus();
    }
  }, "closeChecker");
  const stepToFinding = /* @__PURE__ */ __name((forward) => {
    const walk2 = startWalk();
    track("finding", (async () => {
      setMenu(null);
      filling.open("checker", { quiet: true });
      if (!indexRef.current) {
        await ensureInsights();
      }
      const index2 = indexRef.current;
      if (!index2) {
        return;
      }
      const inside2 = await findingsInside(index2);
      const next = stepInBranch(index2.findings.length, checkRef.current.place, forward, inside2);
      if (next === null) {
        announce(labels.hubv2_checker_none);
        return;
      }
      await goToFinding(next, walk2);
    })()).catch(notifyError);
  }, "stepToFinding");
  const changeLens = /* @__PURE__ */ __name((next) => {
    if (next !== "rules" && link.marking()) {
      link.end(true);
      leftSimulation.current = true;
    }
    filling.dropList();
    setLens(next);
    lensRef.current = next;
    rememberLens(next);
    const pane = rootRef.current?.closest("[data-tab-content]");
    if (pane) {
      pane.dataset.lens = next;
    }
    load("local_dimensions/central/preferences").then((preferences) => {
      preferences.saveDisplay({ structure: { lens: next } });
      return null;
    }).catch(notifyError);
    if (next !== "none") {
      ensureInsights().catch(notifyError);
    }
  }, "changeLens");
  const changeMeasure = /* @__PURE__ */ __name((next) => {
    keep({ measure: next });
    if (lensRef.current !== "usage") {
      changeLens("usage");
    }
  }, "changeMeasure");
  const leadToLens = /* @__PURE__ */ __name((next) => {
    changeLens(next);
    filling.open("list", { fromsummary: true });
  }, "leadToLens");
  const loadMoreAndFocus = /* @__PURE__ */ __name((parent, stop) => {
    const reading = readOn(parent, () => stop.activeRef.current === moreKey(parent) && mayTakeFocus(document.activeElement, rootRef.current));
    (stop === mapStop ? holdMore(parent, reading) : reading).then((first) => {
      if (first !== null) {
        stop.focusKey(competencyKey(first));
      }
      return null;
    }).catch(notifyError);
  }, "loadMoreAndFocus");
  moreRef.current = (parent) => loadMoreAndFocus(parent, mapStop);
  const typeTo = /* @__PURE__ */ __name((character, time) => {
    const previous = typed.current;
    const text = time - previous.at > TYPE_AHEAD_PAUSE ? character : previous.text + character;
    typed.current = { text, at: time };
    const key = typeAhead(rowsRef.current, outlineStop.activeRef.current, text);
    if (key !== null) {
      outlineStop.focusKey(key);
    }
    return key !== null;
  }, "typeTo");
  const expandAll = /* @__PURE__ */ __name(() => {
    const run = ++expandRun.current;
    setExpanding(true);
    setNotice("");
    const lost = /* @__PURE__ */ new Set();
    const from = (panesRef.current.map ? aloneRef.current : null) ?? ROOT;
    commit((current) => rootOpened(current, from));
    track("expandall", (async () => {
      let capped = false;
      for (let round = 0; round < 100 && run === expandRun.current; round++) {
        const step2 = expandStep(treeRef.current, EXPAND_ALL_BOUND, pagesize, lost, from);
        capped = step2.capped;
        for (let index2 = 0; index2 < step2.load.length && run === expandRun.current; index2 += EXPAND_ALL_PARALLEL) {
          const batch = step2.load.slice(index2, index2 + EXPAND_ALL_PARALLEL).filter((id) => !hasBranch(treeRef.current, id));
          await Promise.all(batch.map((id) => loadPage(id, false).catch((error) => {
            if (isRefusal(error)) {
              throw error;
            }
            lost.add(id);
          })));
        }
        if (run !== expandRun.current) {
          return;
        }
        const ids = [...step2.open, ...step2.load];
        commit((current) => ids.filter((id) => !lost.has(id)).reduce((next, id) => setExpanded(next, id, true), current));
        if (capped || ids.length === 0) {
          break;
        }
      }
      if (capped && run === expandRun.current) {
        const message2 = fill(labels.hubv2_expandall_capped, String(EXPAND_ALL_BOUND));
        setNotice(message2);
        announce(message2);
      }
    })()).finally(() => {
      if (run === expandRun.current) {
        setExpanding(false);
        miss([...lost].map((parent) => ({ parent, had: null })));
      }
    }).catch(notifyError);
  }, "expandAll");
  const collapseEverything = /* @__PURE__ */ __name(() => {
    expandRun.current++;
    setExpanding(false);
    setNotice("");
    commit(collapseAll);
  }, "collapseEverything");
  const linkingNow = /* @__PURE__ */ __name(() => {
    const [kind, first] = [link.kindNow(), link.first()];
    return kind && { kind, first: first === null ? null : treeRef.current.nodes[first] ?? null };
  }, "linkingNow");
  const contextFor = /* @__PURE__ */ __name((id) => {
    const current = treeRef.current;
    const target = id !== null && id !== ROOT ? current.nodes[id] ?? null : null;
    const siblings = target ? current.branches[target.parentid] : void 0;
    const index2 = target && siblings ? siblings.ids.indexOf(target.id) : -1;
    return {
      node: target,
      frameworkcanmanage: framework.canmanage,
      linking: linkingNow(),
      simulating: link.marking(),
      rules: indexRef.current ? indexRef.current.answer.rules.length : null,
      first: index2 <= 0,
      last: !siblings || index2 < 0 || index2 === siblings.ids.length - 1 && siblings.ids.length >= siblings.total,
      layout: layoutRef.current,
      arrangement: drawnNow() ?? "columns",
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
      relations: relatedCount(
        target?.id ?? null,
        related.status === "ready" ? selectedRef.current : null,
        related.items,
        indexRef.current
      ),
      undoable: moves.undoable()
    };
  }, "contextFor");
  const showAgain = /* @__PURE__ */ __name((from = null, led = false) => places.show(framework.id, {
    from: from ?? void 0,
    led,
    /**
     * What is kept, read as the tab is about to be drawn. The focus is a pane's or, noted apart, the bar's.
     *
     * @returns {object} The carry.
     */
    keep: /* @__PURE__ */ __name(() => carryOf(
      framework.id,
      treeRef.current,
      selectedRef.current,
      (from ?? placeInBar(barbuttons)) === null ? lastPane.current : null,
      pickedRef.current.ids,
      several.mode,
      arranged.chosen
    ), "keep")
  }), "showAgain");
  const showSummary = /* @__PURE__ */ __name(() => {
    choose(null);
    if (stacked) {
      sheet.raise("summary");
      return;
    }
    side.show(false);
    window.requestAnimationFrame(() => summaryRef.current?.focus());
  }, "showSummary");
  const putDown = /* @__PURE__ */ __name(() => sheet.lower("down"), "putDown");
  const seeDetails = /* @__PURE__ */ __name((item = null) => {
    filling.describe();
    sheet.raise("name", item);
  }, "seeDetails");
  const seeDetailsOf = /* @__PURE__ */ __name((id) => {
    if (id !== (selectedRef.current ?? ROOT)) {
      choose(id === ROOT ? null : id);
    }
    seeDetails(itemKey(id));
  }, "seeDetailsOf");
  const hasMenu = /* @__PURE__ */ __name((id) => menuActions(id).length > 0 || stacked && !link.on() && !moves.holds(id), "hasMenu");
  const reach = /* @__PURE__ */ __name((id) => ensureVisible(id, ancestors(treeRef.current, id)), "reach");
  const startCreate = /* @__PURE__ */ __name((parent, after) => {
    askOnce(async () => {
      if (!await mayAddUnder(parent)) {
        return;
      }
      await track("editor", openCreate(parent, after));
    }).catch(notifyError);
  }, "startCreate");
  const openEditor = /* @__PURE__ */ __name((next) => {
    closeLayers();
    setEditor(next);
  }, "openEditor");
  const openCreate = /* @__PURE__ */ __name(async (parent, after) => {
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
    openEditor({ mode: "create", parent, after, serial: editorSerial.current });
  }, "openCreate");
  const startRename = /* @__PURE__ */ __name((id) => {
    track("editor", reach(id).then(() => openEditor({ mode: "rename", id }))).catch(notifyError);
  }, "startRename");
  const closeEditor = /* @__PURE__ */ __name(() => {
    const current = editorRef.current;
    setEditor(null);
    if (!current) {
      return;
    }
    if (current.mode === "rename") {
      outlineStop.focusKey(competencyKey(current.id));
    } else {
      outlineStop.focusKey(current.after !== null ? competencyKey(current.after) : parentKey(current.parent));
    }
  }, "closeEditor");
  const placeCreated = /* @__PURE__ */ __name((id, parent, after, name) => {
    const branch = treeRef.current.branches[parent];
    const anchor = after === null ? -1 : branch?.ids.indexOf(after) ?? -1;
    const place = after !== null && anchor < 0 ? atTheEnd(parent) : { parent, position: anchor + 1, after, before: branch?.ids[anchor + 1] ?? null };
    return {
      id,
      from: parent,
      place,
      agreed: [],
      hint: branch?.total ?? 0,
      created: name,
      drawn: { from: branch?.ids.length ?? 0, to: branch?.ids.length ?? 0 }
    };
  }, "placeCreated");
  const createdOrNot = /* @__PURE__ */ __name(async (parent, name) => {
    const isread = await moves.run(async () => {
      await reloadBranch(parent, (treeRef.current.branches[parent]?.total ?? 0) + 1);
      await countCompetencies(framework.id).then(setCount).catch(notifyError);
      return true;
    }).catch(() => false);
    return fill(isread ? labels.hubv2_editor_unknown : labels.hubv2_editor_unread, name);
  }, "createdOrNot");
  const saveCreate = /* @__PURE__ */ __name(async (parent, after, name, idnumber) => {
    const asked2 = editorRef.current;
    const made2 = { id: null };
    try {
      const told2 = await track("editor", moves.run(async ({ fly, live }) => {
        wrote();
        const id = await createCompetency(framework.id, parent, name, idnumber);
        if (!live()) {
          return true;
        }
        made2.id = id;
        const outcome = await fly(placeCreated(id, parent, after, name));
        if (!live()) {
          return true;
        }
        if ("placed" in outcome && outcome.placed) {
          const { placed } = outcome;
          commit((current) => settleMove(current, placed));
        } else {
          await reloadBranch(parent, (treeRef.current.branches[parent]?.total ?? 0) + 1).catch(() => null);
        }
        commit((current) => setExpanded(current, parent, true));
        await countCompetencies(framework.id).then(setCount).catch(notifyError);
        settled("quicksibling");
        const words = createdWords(labels, name, outcome, nameNow);
        if (words.failed) {
          moves.tell(words, outcome.kind === "unknown" ? outcome.flight : null);
        } else {
          announce(words.said);
        }
        return true;
      }));
      if (made2.id === null) {
        const words = await createdOrNot(parent, name);
        return answerIn(editorRef.current === asked2, words);
      }
      if (told2 === null) {
        await moves.whenQuiet();
        await countCompetencies(framework.id).then(setCount).catch(notifyError);
      }
      editorSerial.current++;
      const next = treeRef.current.nodes[made2.id]?.parentid === parent ? made2.id : after;
      openEditor({ mode: "create", parent, after: next, serial: editorSerial.current });
      return null;
    } catch (error) {
      const words = made2.id === null && !isRefusal(error) ? await createdOrNot(parent, name) : messageOf(error);
      return answerIn(editorRef.current === asked2, words);
    }
  }, "saveCreate");
  const saveRename = /* @__PURE__ */ __name(async (id, name) => {
    const asked2 = editorRef.current;
    const before = nameNow(id);
    try {
      await moves.whenQuiet();
      wrote();
      await track("editor", renameCompetency(id, name));
    } catch (error) {
      const words = isRefusal(error) ? messageOf(error) : await afterSilence(fill(labels.hubv2_editor_renameunknown, before), () => refreshNode(id));
      return answerIn(editorRef.current === asked2, words);
    }
    await track("editor", refreshNode(id)).catch(notifyError);
    closeEditor();
    announce(labels["core:changessaved"]);
    return null;
  }, "saveRename");
  const runNodeAction = /* @__PURE__ */ __name((id, target) => {
    switch (id) {
      case "edit":
        openForm(target, null);
        break;
      case "rename":
        startRename(target.id);
        break;
      case "addchild":
        openForm(null, target);
        break;
      case "quicksibling":
        startCreate(target.parentid, target.id);
        break;
      case "quickchild":
        startCreate(target.id, null);
        break;
      case "moveto":
        setMoveDialog(target.id);
        break;
      case "movepick":
        link.begin(target.id, "parent", true);
        break;
      case "moveup":
      case "movedown":
        stepMove(target.id, id === "moveup");
        break;
      case "rule":
        editRule(target);
        break;
      case "links":
        openLinks(target);
        break;
      case "appearance":
        runs.openAppearance([target.id], true);
        break;
      case "relate":
        link.begin(target.id);
        break;
      case "lines":
        if (selectedRef.current !== target.id) {
          choose(target.id);
        }
        linesRef.current?.walkTo(target.id);
        break;
      case "onlybranch":
        oncePaletteIsGone(() => alone.enter(target.id));
        break;
      case "delete":
        remove(target);
        break;
      default:
        break;
    }
  }, "runNodeAction");
  const learn = /* @__PURE__ */ __name(({ shortname, idnumber, visible, competencycount }) => {
    if (shortname !== framework.shortname || idnumber !== framework.idnumber || visible !== framework.visible) {
      setLearnt({ shortname, idnumber, visible });
    }
    setCount(competencycount);
  }, "learn");
  const leaveGone = /* @__PURE__ */ __name(() => {
    if (places.leaving()) {
      return;
    }
    load("local_dimensions/central/toast").then((toast) => toast.add(labels.framework_gone, { type: "warning" })).catch(notifyError);
    if (picker.current) {
      leaveBar("structure");
    }
    places.show(0, { from: "structure", led: true });
  }, "leaveGone");
  const readShown = /* @__PURE__ */ __name(async () => {
    if (picker.current) {
      picker.current.readAgain();
      return;
    }
    const { contextid, children } = props.structures;
    const page = await listStructures({ contextid, children, currentid: framework.id, limitnum: 1 });
    const shown = shownIn({ text: "", withhidden: false, currentid: framework.id }, page);
    if (shown === "gone") {
      leaveGone();
    } else if (shown) {
      learn(shown);
    }
  }, "readShown");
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
    openForm: /* @__PURE__ */ __name((next) => showForm({ ...next, item: itemKey(ROOT) }), "openForm"),
    /**
     * Whether a form is open as of this moment.
     *
     * @returns {boolean} Whether one is.
     */
    formOpen: /* @__PURE__ */ __name(() => formRef.current !== null, "formOpen"),
    over: {
      shownid: framework.id,
      /**
       * Show it again, now that it was saved.
       *
       * @param {string|null} from The button that asked.
       * @returns {void}
       */
      again: /* @__PURE__ */ __name((from) => showAgain(from, true), "again"),
      wrote,
      writes,
      /**
       * Take a structure's new visibility: the list keeps its row, and the one shown changes where it stands.
       *
       * @param {number} id The structure.
       * @param {boolean} visible Whether it is visible now.
       * @returns {void}
       */
      changed: /* @__PURE__ */ __name((id, visible) => {
        picker.current?.changed(id, visible);
        if (id === framework.id) {
          setLearnt((known2) => ({ ...known2, visible }));
        }
      }, "changed"),
      reread: readShown,
      /**
       * Have the list read its rows again, when it is open.
       *
       * @returns {void}
       */
      relist: /* @__PURE__ */ __name(() => picker.current?.readAgain(), "relist"),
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
      notify: /* @__PURE__ */ __name((id, words, undo, way) => moves.notify(words, {
        undo,
        way,
        /**
         * Whether that can be pressed now: no structure is hidden or shown while a rule is simulated, by its menu or back.
         *
         * @returns {boolean} Whether it can.
         */
        may: /* @__PURE__ */ __name(() => way !== void 0 || !link.marking(), "may"),
        /**
         * Give the focus to the structure's row, or to the bar.
         *
         * @returns {void}
         */
        back: /* @__PURE__ */ __name(() => {
          if (!picker.current?.focusRow(id)) {
            namebutton.current?.focus();
          }
        }, "back")
      }), "notify"),
      askDeletion,
      /**
       * Read the insights unless they are read.
       *
       * @returns {void}
       */
      readUse: /* @__PURE__ */ __name(() => {
        ensureInsights().catch(notifyError);
      }, "readUse"),
      /**
       * Turning the usage lens on, on what marks any.
       *
       * @returns {Function|null} It.
       */
      seeUse: /* @__PURE__ */ __name(() => {
        const counted = measureInUse(insightsState.index, kept.measure);
        return counted ? () => markUses(ROOT, counted) : null;
      }, "seeUse")
    }
  });
  const oncePaletteIsGone = /* @__PURE__ */ __name((act) => {
    if (palette) {
      window.requestAnimationFrame(act);
      return;
    }
    act();
  }, "oncePaletteIsGone");
  const bringBack = /* @__PURE__ */ __name((take) => {
    const since = choices.current;
    track("picks", take().then(() => {
      if (since !== choices.current && pickedRef.current.ids.length > 0) {
        filling.selected("chosen");
      }
      return null;
    })).catch(notifyError);
  }, "bringBack");
  const reachCurrent = /* @__PURE__ */ __name(() => {
    const id = selectedRef.current;
    if (id !== null && treeRef.current.nodes[id]) {
      commit((current) => expandPath(current, ancestors(current, id)));
    }
  }, "reachCurrent");
  const arrangeMap = /* @__PURE__ */ __name((next) => {
    if (network.on) {
      reachCurrent();
    }
    settleReveal();
    linesRef.current?.close();
    if (link.searching === "line") {
      link.closed();
    }
    alone.close();
    if (next !== "network") {
      arranged.arrange(next);
      return;
    }
    if (link.kindNow() === "parent") {
      link.end();
    }
    area.turn(false);
    arranged.show({ ...arranged.chosen, arrangement: next, centre: selectedRef.current });
    ensureInsights().catch(notifyError);
  }, "arrangeMap");
  const seeNetwork = /* @__PURE__ */ __name(() => {
    runAction("arrangenetwork", null);
    alone.owed.current = STOP;
  }, "seeNetwork");
  const runWorkspaceAction = /* @__PURE__ */ __name((id) => {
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
    const whole = {
      /**
       * Pick the last set again.
       *
       * @returns {void}
       */
      pickagain: /* @__PURE__ */ __name(() => bringBack(several.again), "pickagain"),
      /**
       * End one branch alone.
       *
       * @returns {void}
       */
      wholetree: /* @__PURE__ */ __name(() => oncePaletteIsGone(() => alone.leave("card")), "wholetree"),
      expandall: expandAll,
      collapseall: collapseEverything,
      /**
       * Begin relating, with nobody chosen.
       *
       * @returns {void}
       */
      relatemode: /* @__PURE__ */ __name(() => link.begin(), "relatemode"),
      /**
       * Begin changing parents, with nobody chosen.
       *
       * @returns {void}
       */
      reparentmode: /* @__PURE__ */ __name(() => link.begin(null, "parent"), "reparentmode"),
      /**
       * End either.
       *
       * @returns {void}
       */
      relatedone: /* @__PURE__ */ __name(() => link.end(), "relatedone"),
      /**
       * The same.
       *
       * @returns {void}
       */
      reparentdone: /* @__PURE__ */ __name(() => link.end(), "reparentdone"),
      simulate: link.simulate,
      /**
       * The same of a simulation.
       *
       * @returns {void}
       */
      simulatedone: /* @__PURE__ */ __name(() => link.end(), "simulatedone"),
      /**
       * Put the competency chosen for another parent at the top level.
       *
       * @returns {void}
       */
      moveroot: link.toRoot
    };
    if (whole[id]) {
      whole[id]();
      return;
    }
    switch (id) {
      case "expandview":
      case "restoreview":
        keep({ expanded: id === "expandview" });
        break;
      case "check":
        oncePaletteIsGone(openChecker);
        break;
      case "nextfinding":
      case "prevfinding":
        stepToFinding(id === "nextfinding");
        break;
      case "backfindings":
        oncePaletteIsGone(backToFindings);
        break;
      case "addtop":
        openForm(null, null);
        break;
      case "summary":
        showSummary();
        break;
      case "refresh":
        showAgain();
        break;
      case "undomove":
        moves.undo();
        break;
      case "shortcuts":
        setKeylist(true);
        break;
      default:
        break;
    }
  }, "runWorkspaceAction");
  const runAction = /* @__PURE__ */ __name((id, targetid, item) => {
    const context = item ? contextOf(contextFor(null), item, framework.id) : contextFor(targetid);
    if (actionState(id, context) !== "enabled" || targetid !== null && moves.holds(targetid) && specOf(id).scope === "node") {
      return;
    }
    if (waitsForMoves(id) && moves.busy()) {
      moves.afterwards(() => runAction(id, targetid, item), opensSomething(id));
      return;
    }
    const scope = specOf(id).scope;
    if (scope === "node" && context.node) {
      runNodeAction(id, context.node);
    } else if (scope === "framework" || scope === "structures") {
      if (scope === "structures") {
        link.end(true);
      }
      runStructure(id, scope === "framework" ? item ?? framework : null, placeInBar(barbuttons));
    } else if (scope === "bulk") {
      runBulkAction(id);
    } else {
      runWorkspaceAction(id);
    }
  }, "runAction");
  const menuActions = /* @__PURE__ */ __name((id) => {
    const context = contextFor(id);
    return (id === ROOT || context.node) && !moves.holds(id) ? menuActionsFor(context) : [];
  }, "menuActions");
  const giveFocusBack = /* @__PURE__ */ __name((origin, key) => {
    const target = focusReturn(origin, lastPane.current, panesRef.current);
    if (target.kind === "none") {
      return;
    }
    const asked2 = typeof key === "string" ? key : key(target.pane);
    const item = stopsOf(target.pane).some((stop) => stop.key === asked2) ? asked2 : nearest(competencyOf(asked2))(target.pane);
    if (target.pane === "outline") {
      outlineStop.focusKey(item);
    } else {
      mapStop.focusKey(item, false);
    }
  }, "giveFocusBack");
  const nearest = /* @__PURE__ */ __name((id) => (pane) => entryKey(treeRef.current, stopsOf(pane), id), "nearest");
  const actIn = /* @__PURE__ */ __name((pane) => {
    actInPane(pane);
    setHover(null);
  }, "actIn");
  const arrive = /* @__PURE__ */ __name((pane) => {
    arriveIn(pane);
    setHover(null);
  }, "arrive");
  const hoverItem = /* @__PURE__ */ __name((id, pane, on) => {
    if (!on) {
      setHover(null);
    } else if (id === (selectedRef.current ?? ROOT)) {
      setHover({ id, pane });
    }
  }, "hoverItem");
  const pressOf = /* @__PURE__ */ __name((id, event) => ({
    id,
    x: event.clientX,
    y: event.clientY,
    at: event.timeStamp,
    linking: link.on()
  }), "pressOf");
  const notePress = /* @__PURE__ */ __name((id, event) => {
    if (!ownsPress(event.target)) {
      pressed.current = pressAfter(pressed.current, pressOf(id, event));
    }
  }, "notePress");
  const editItem = /* @__PURE__ */ __name((id) => id === ROOT ? runAction("fwedit", null) : runAction("edit", id), "editItem");
  const doubled = /* @__PURE__ */ __name((id) => {
    const linked2 = pressed.current?.linking ?? false;
    pressed.current = null;
    if (!linked2) {
      editItem(id);
    }
  }, "doubled");
  const onDouble = /* @__PURE__ */ __name((id, event) => {
    if (!ownsPress(event.target) && !event.ctrlKey && !event.metaKey && !event.shiftKey && !isSecondPress(pickpress.current, pressOf(id, event))) {
      onceThere(id, () => doubled(id), "here");
    }
  }, "onDouble");
  const onContext = /* @__PURE__ */ __name((id, pane, item, event) => {
    const unread = isUnread(id, pane);
    if (isTextField(event.target) || !unread && !hasMenu(id)) {
      return;
    }
    event.preventDefault();
    const box = item.getBoundingClientRect();
    const at = { x: event.clientX - box.left, y: event.clientY - box.top };
    const open = /* @__PURE__ */ __name(() => {
      if (hasMenu(id)) {
        setMenu({ id, pane, anchor: item, at });
      }
    }, "open");
    (unread ? () => onceThere(id, open, "here") : open)();
  }, "onContext");
  const onTool = /* @__PURE__ */ __name((id, pane, action, event) => {
    if (isSecondPress(pressed.current, pressOf(id, event))) {
      doubled(id);
      return;
    }
    const anchor = event.currentTarget;
    if (action === "menu") {
      setMenu((current) => current && current.anchor === anchor ? null : { id, pane, anchor });
      return;
    }
    (pane === "outline" ? outlineStop : mapStop).focusKey(itemKey(id), false);
    runAction(action, id === ROOT ? null : id);
  }, "onTool");
  const closeMenu = /* @__PURE__ */ __name((outside = false) => {
    const current = menu;
    if (!current) {
      return;
    }
    setMenu(null);
    const back = /* @__PURE__ */ __name(() => giveFocusBack({ kind: "item", pane: current.pane }, itemKey(current.id)), "back");
    if (!outside) {
      back();
      return;
    }
    document.addEventListener("pointerup", () => {
      window.setTimeout(() => {
        const active = document.activeElement;
        if (!active || active === document.body) {
          back();
        }
      }, 0);
    }, { once: true, capture: true });
  }, "closeMenu");
  const leaveBar = /* @__PURE__ */ __name((place) => {
    setBarlayer(null);
    barbuttons[place].current?.focus();
  }, "leaveBar");
  const runFromBar = /* @__PURE__ */ __name((id, place, item) => {
    leaveBar(place);
    runAction(id, null, item);
  }, "runFromBar");
  const toggleBar = /* @__PURE__ */ __name((layer) => {
    setMenu(null);
    setBarlayer((current) => current === layer ? null : layer);
  }, "toggleBar");
  const openDockMenu = /* @__PURE__ */ __name((open) => {
    if (open) {
      setMenu(null);
      setBarlayer("dock");
    } else {
      setBarlayer((current) => current === "dock" ? null : current);
    }
  }, "openDockMenu");
  const rootCommand = /* @__PURE__ */ __name((command, element, from) => {
    const allowed = framework.canmanage && !link.on() && layoutRef.current !== "map";
    if (command === "quickchild" && from === "outline" && allowed) {
      moves.afterwards(() => startCreate(ROOT, null));
      return true;
    }
    if (command === "edit" && actionState("fwedit", contextFor(null)) === "enabled") {
      editItem(ROOT);
      return true;
    }
    if (command === "menu" && hasMenu(ROOT)) {
      if (selectedRef.current !== null) {
        choose(null);
      }
      setMenu({ id: ROOT, anchor: element, pane: from });
      return true;
    }
    return false;
  }, "rootCommand");
  const keyCommand = /* @__PURE__ */ __name((command, key, element, from, held) => {
    if (key === FRAMEWORK_ID) {
      return rootCommand(command, element, from);
    }
    const id = competencyOf(key);
    if (id === null || command === "palette" || moves.holds(id)) {
      return false;
    }
    if (isUnread(id, from)) {
      onceThere(id, () => keyCommand(command, key, element, from, held), "here");
      return true;
    }
    if (command === "menu") {
      if (!hasMenu(id)) {
        return false;
      }
      if (selectedRef.current !== id) {
        choose(id);
      }
      setMenu({ id, anchor: element, pane: from });
      return true;
    }
    if ((command === "moveup" || command === "movedown") && held && moves.busy()) {
      return true;
    }
    const context = contextFor(id);
    const state = actionState(command, context);
    if ((command === "moveup" || command === "movedown") && state === "disabled" && context.node) {
      announce(fill(command === "moveup" ? labels.hubv2_reorder_first : labels.hubv2_reorder_last, context.node.shortname));
      return true;
    }
    if (state !== "enabled") {
      return false;
    }
    runAction(command, id);
    return true;
  }, "keyCommand");
  const barMenuButton = /* @__PURE__ */ __name(() => {
    const layered2 = { menu: menubutton, view: viewbutton, dock: dockmore };
    const button = barlayer === null ? void 0 : layered2[barlayer];
    return button?.current ?? (lensButton.current?.getAttribute("aria-expanded") === "true" ? lensButton.current : null);
  }, "barMenuButton");
  const onRootKeyDown = /* @__PURE__ */ __name((event) => {
    if (formRef.current) {
      return;
    }
    const command = shortcutAction(event, "map");
    if (palette || windows.some((layer) => layer !== null)) {
      return;
    }
    if (asksForKeys(event, event.target)) {
      event.preventDefault();
      runAction("shortcuts", null);
      return;
    }
    const barmenu = barMenuButton();
    if (command === "nextfinding" || command === "prevfinding") {
      if (menu === null && barmenu === null) {
        event.preventDefault();
        stepToFinding(command === "nextfinding");
      }
      return;
    }
    if (command !== "palette") {
      return;
    }
    event.preventDefault();
    setMenu(null);
    setBarlayer(null);
    barmenu?.focus();
    setPalette(true);
  }, "onRootKeyDown");
  const restoreFocus = /* @__PURE__ */ __name(() => focusCurrent(null), "restoreFocus");
  const focusCurrent = /* @__PURE__ */ __name((key) => giveFocusBack({ kind: "layer" }, key ?? nearest(selectedRef.current)), "focusCurrent");
  const footButton = /* @__PURE__ */ __name(() => rootRef.current?.querySelector(FOOT_BUTTON) ?? null, "footButton");
  const rowInSight = /* @__PURE__ */ __name(() => {
    const row = document.activeElement;
    if (listRef.current?.contains(row) && row.matches(`${ROW_SELECTOR}:focus-visible`)) {
      bringIntoSight(listRef.current, row, 0, "keys");
    }
  }, "rowInSight");
  const focusStop = /* @__PURE__ */ __name(() => {
    const pane = drawnPane(lastPane.current, panesRef.current);
    if (!pane) {
      return;
    }
    const stop = pane === "outline" ? outlineStop : mapStop;
    const key = stop.activeRef.current;
    stop.focusKey(key, false);
    rowInSight();
    if (pane === "map" && document.activeElement.matches(`${NODE_SELECTOR}:focus-visible`)) {
      if (stacked) {
        canvasRef.current?.scrollIntoView({ block: "nearest" });
      }
      panTo(key);
    }
  }, "focusStop");
  const taken = /* @__PURE__ */ __name(() => formRef.current !== null || asking.current !== null || deletion.open() || rules.open() || links.open(), "taken");
  const overlaid = /* @__PURE__ */ __name(() => formRef.current !== null || layers.some((layer) => layer !== null) || palette || coreDialogueOpen(), "overlaid");
  const layered = /* @__PURE__ */ __name(() => overlaid() || link.on(), "layered");
  const covered = /* @__PURE__ */ __name(() => taken() || layered(), "covered");
  const escapes = /* @__PURE__ */ __name(() => {
    const active = document.activeElement;
    return {
      layer: overlaid() || menu !== null || drag.active() || oldDialogueOpen() || active !== null && active !== document.body && rootRef.current?.contains(active) !== true,
      field: active !== null && isTextField(active),
      line: linesRef.current?.active() ?? false,
      first: link.first() !== null,
      mode: link.on(),
      area: area.active(),
      picks: pickedRef.current.ids.length > 0 || several.mode,
      branch: panesRef.current.map && aloneRef.current !== null
    };
  }, "escapes");
  aloneHost.current = {
    /**
     * Close what goes by where the cards are.
     *
     * @returns {void}
     */
    settle: /* @__PURE__ */ __name(() => {
      settleReveal();
      linesRef.current?.close();
      if (link.searching === "line") {
        link.closed();
      }
    }, "settle"),
    /**
     * Have the map drawn, where a narrow page shows the tree in its place.
     *
     * @returns {void}
     */
    draw: /* @__PURE__ */ __name(() => {
      if (!panesRef.current.map) {
        views.switchTo("map");
      }
      actIn("map");
    }, "draw"),
    choose,
    nameOf: nameNow,
    reach: reachCurrent,
    /**
     * Where the server has a competency now.
     *
     * @param {number} id The competency.
     * @returns {Promise} Resolves with those above it, null for one that is not there.
     */
    find: /* @__PURE__ */ __name((id) => getNode(id).then((answer) => answer.found ? answer.pathids ?? [] : null), "find"),
    path: loadPath,
    reload: reloadBranch,
    read: readUnder,
    /**
     * Note a branch that came to nothing, for its card to ask again.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    strand: /* @__PURE__ */ __name((id) => branches.strand([{ parent: id, had: null }]), "strand")
  };
  sheetHost.current = {
    /**
     * The name of what the panel describes.
     *
     * @returns {HTMLElement|null} It.
     */
    name: /* @__PURE__ */ __name(() => side.refs.name.current, "name"),
    /**
     * The heading of what fills it.
     *
     * @returns {HTMLElement|null} It.
     */
    heading: /* @__PURE__ */ __name(() => fillingHeading.current, "heading"),
    /**
     * The title of the structure's summary.
     *
     * @returns {HTMLElement|null} It.
     */
    summary: /* @__PURE__ */ __name(() => summaryRef.current, "summary"),
    /**
     * Give the focus to where the sheet leaves it.
     *
     * @param {object} place The place.
     * @returns {void}
     */
    land: /* @__PURE__ */ __name((place) => {
      if (place.to === "item") {
        focusCurrent(place.key);
      } else if (place.to === "stop") {
        focusStop();
      } else if (place.to === "foot") {
        footButton()?.focus();
      } else {
        (place.to === "legend" ? toolOf(listButton) : viewbutton.current)?.focus();
      }
    }, "land"),
    /**
     * What was asked for by a name takes nobody anywhere any more.
     *
     * @returns {void}
     */
    onAway: /* @__PURE__ */ __name(() => {
      walks.current++;
    }, "onAway")
  };
  useTurn({
    stacked,
    layout,
    room: rowroom,
    barlayer,
    onLayer: setBarlayer,
    /**
     * The menu of an item that is open.
     *
     * @returns {object|null} It, null for none.
     */
    menu: /* @__PURE__ */ __name(() => menu && { key: itemKey(menu.id), drawn: panes[menu.pane], holds: hasMenu(menu.id) }, "menu"),
    /**
     * Close it.
     *
     * @returns {void}
     */
    closeMenu: /* @__PURE__ */ __name(() => setMenu(null), "closeMenu"),
    /**
     * Give the focus to what stands for where it was.
     *
     * @param {string} target The place.
     * @param {string|null} item The item that had it, null for the current one.
     * @returns {void}
     */
    focus: /* @__PURE__ */ __name((target, item) => {
      const field = rootRef.current?.querySelector(EDITOR_FIELD);
      if (target === "item") {
        focusFirst([() => focusCurrent(item), field]);
        return;
      }
      const places2 = {
        link: document.querySelector(LINK_FIELD) ?? rootRef.current?.querySelector(LINK_DONE),
        line: rootRef.current?.querySelector(LINE_TOOL),
        maptools: rootRef.current?.querySelector(MAP_TOOL),
        legend: listButton.current,
        foot: footButton(),
        panel: side.refs.name.current ?? fillingHeading.current ?? side.refs.rail.current,
        view: viewbutton.current,
        cell: rootRef.current?.querySelector(VIEW_PRESSED),
        tools: lensButton.current,
        context: contextbutton.current
      };
      focusFirst([places2[target], () => focusCurrent(item), field]);
    }, "focus")
  });
  useExpandedVisit(rootRef);
  useAskedList(rootRef, barlayer === "structure", () => setBarlayer("structure"));
  useExpanded(rootRef, expanded, {
    uses: escapes,
    /**
     * Give the page back. The focus stays where it is.
     *
     * @returns {void}
     */
    leave: /* @__PURE__ */ __name(() => keep({ expanded: false }), "leave")
  });
  dragHost.current = {
    rows,
    tree,
    rtl,
    /**
     * What keeps a row from being dragged: the viewer's rights (the rows of a reader never ask), an open layer or one on
     * its way, a selection for the dock, or a move that is out.
     *
     * @returns {string|null} Which, or null.
     */
    bar: /* @__PURE__ */ __name(() => {
      if (!framework.canmanage || covered()) {
        return "silent";
      }
      if (several.mode && pickedRef.current.ids.length === 0) {
        return "silent";
      }
      if (pickedRef.current.ids.length > 0) {
        return "picks";
      }
      return moves.busy() ? "moves" : null;
    }, "bar"),
    /**
     * Give the row the focus, which it keeps wherever it lands. What was said last goes, or the same words would not be
     * read again.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    began: /* @__PURE__ */ __name((id) => {
      setMenu(null);
      announce("");
      outlineStop.focusKey(competencyKey(id), false);
    }, "began"),
    /**
     * Forget the press, so that the next one is no second of a double click.
     *
     * @returns {void}
     */
    ended: /* @__PURE__ */ __name(() => {
      pressed.current = null;
    }, "ended"),
    /**
     * Select the row pressed, when the press was a click after all.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    select: /* @__PURE__ */ __name((id) => {
      pressed.current = null;
      if (selectedRef.current !== id) {
        activate(id, "outline");
      }
    }, "select"),
    /**
     * Move the row where it was let go, unless something opened over the panes meanwhile.
     *
     * @param {number} id The competency.
     * @param {object} place The place.
     * @returns {void}
     */
    drop: /* @__PURE__ */ __name((id, place) => {
      if (!covered()) {
        moveTo(id, place);
      }
    }, "drop"),
    /**
     * Say that the drag was given up.
     *
     * @returns {void}
     */
    cancelled: /* @__PURE__ */ __name(() => announce(labels.hubv2_movecancelled), "cancelled"),
    open: openBranch,
    more: loadMore
  };
  const picksNow = /* @__PURE__ */ __name(() => mayPick(multiselect, link.on()), "picksNow");
  bulkHost.current = {
    may: picksNow,
    /**
     * The tree as it is now.
     *
     * @returns {object} The tree.
     */
    tree: /* @__PURE__ */ __name(() => treeRef.current, "tree"),
    /**
     * The walk of the pane last acted in, as it is now.
     *
     * @returns {Array} The items.
     */
    order: /* @__PURE__ */ __name(() => stopsOf(drawnPane(lastPane.current, panesRef.current) ?? "map"), "order"),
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
    changed: /* @__PURE__ */ __name((before, now, gone, quiet) => {
      filling.pickedOn();
      const lists = filling.content.filling === null && side.drawn;
      const words = [
        ...before === 0 && now > 0 && !quiet && !several.mode ? [`${fillCount(labels, "hubv2_bulk_selected", now)}.`, ...lists ? [labels.hubv2_bulk_listed] : []] : [],
        ...gone > 0 ? [fillCount(labels, "hubv2_bulk_released", gone)] : []
      ];
      if (words.length > 0) {
        announce(words.join(" "));
      }
    }, "changed"),
    /**
     * Say that nothing is picked any more, with the way back.
     *
     * @param {Function} undo What picks them again.
     * @returns {void}
     */
    cleared: /* @__PURE__ */ __name((undo) => moves.notify(
      { text: labels.hubv2_bulk_cleared, said: labels.hubv2_bulk_cleared, failed: false },
      { undo, back: focusStop, may: picksNow }
    ), "cleared"),
    /**
     * Where the focus is.
     *
     * @returns {string} The place.
     */
    focusPlace: /* @__PURE__ */ __name(() => focusPlace(document.activeElement, rootRef.current), "focusPlace"),
    focusStop,
    returning: {
      /**
       * Whether the tree has a competency.
       *
       * @param {number} id The competency.
       * @returns {boolean} Whether it does.
       */
      has: /* @__PURE__ */ __name((id) => treeRef.current.nodes[id] !== void 0, "has"),
      /**
       * How many children of a parent are loaded.
       *
       * @param {number} parent The parent.
       * @returns {number} The number.
       */
      loaded: /* @__PURE__ */ __name((parent) => treeRef.current.branches[parent]?.ids.length ?? 0, "loaded"),
      read: reloadBranch,
      reach: reachChild,
      /**
       * Where the server has competencies.
       *
       * @param {Array} ids The competencies.
       * @returns {Promise} Resolves with the path of each, null for one that is gone.
       */
      find: /* @__PURE__ */ __name(async (ids) => (await getNodes(framework.id, ids)).map((answer) => answer.found ? answer.pathids ?? [] : null), "find")
    }
  };
  runsHost.current = {
    /**
     * The tree as it is now.
     *
     * @returns {object} The tree.
     */
    tree: /* @__PURE__ */ __name(() => treeRef.current, "tree"),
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
    mark: /* @__PURE__ */ __name((ids) => setImpact(ids.length > 0 ? new Set(ids) : NO_IMPACT), "mark"),
    /**
     * Have the tree and the map entered beside the last of several that are about to leave them. The focus is in the dock,
     * which goes with them, and comes from there (usebulk.ts).
     *
     * @param {Array} ids The competencies, in the tree's order.
     * @returns {void}
     */
    stepAside: /* @__PURE__ */ __name((ids) => {
      const beside = itemKey(neighbourOf(treeRef.current, ids[ids.length - 1], ids));
      [outlineStop, mapStop].forEach((stop) => stop.standAt(beside));
    }, "stepAside"),
    back: focusStop
  };
  ruleHost.current = {
    /**
     * Show a competency as it was read beside a write or an Undo. The panel, the card and the lens take the rule from the
     * insights, which are read again with it. The write itself ends the offer to undo a move (userule.ts), and this does not.
     *
     * @param {object} fresh The competency.
     * @returns {void}
     */
    put: /* @__PURE__ */ __name((fresh) => {
      putRead(fresh);
      rereadAfter("rule");
    }, "put"),
    /**
     * Show a competency as the window of its rule read it, where a simulation tells of that rule behind it.
     *
     * @param {object} fresh The competency.
     * @returns {void}
     */
    seen: /* @__PURE__ */ __name((fresh) => {
      if (link.marking()) {
        putRead(fresh);
      }
    }, "seen"),
    /**
     * Read a competency again after its rule was written, with what is said of the structure.
     *
     * @param {number} id The competency.
     * @returns {Promise} Resolves once read; never rejects.
     */
    reread: /* @__PURE__ */ __name((id) => track("refresh", getNode(id)).then(({ node: fresh }) => {
      if (fresh) {
        putRead(fresh);
        if (selectedRef.current === id) {
          loadSelection(id);
        }
      }
      settled("rule");
      return void 0;
    }).catch(notifyError), "reread"),
    /**
     * Take a competency that is not there any more out of the tree, whose focus goes to its neighbour, and tell it.
     *
     * @param {number} id The competency.
     * @param {string} name Its name.
     * @returns {void}
     */
    gone: /* @__PURE__ */ __name((id, name) => {
      stepAside(id);
      dropGone(id);
      const words = fill(labels.hubv2_move_gone, name);
      moves.tell({ text: words, said: words, failed: true });
    }, "gone"),
    /**
     * Give a competency's item the focus, or the nearest one drawn above it.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    back: /* @__PURE__ */ __name((id) => giveFocusBack({ kind: "layer" }, nearest(id)), "back")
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
    reread: /* @__PURE__ */ __name((id) => track("refresh", getNode(id)).then(({ node: fresh }) => {
      if (fresh) {
        putRead(fresh);
        if (selectedRef.current === id) {
          loadSelection(id);
        }
      }
      rereadAfter("links");
      return void 0;
    }).catch(notifyError), "reread")
  };
  movesHost.current = {
    /**
     * The tree as it is now.
     *
     * @returns {object} The tree.
     */
    tree: /* @__PURE__ */ __name(() => treeRef.current, "tree"),
    nameOf: nameNow,
    land,
    /**
     * Whether what is told of a competency has to name it: it is not the one selected, or parents are being changed, and
     * whoever reads it is on the next one, or soon will be.
     *
     * @param {number} id The competency.
     * @returns {boolean} Whether it has.
     */
    names: /* @__PURE__ */ __name((id) => link.kindNow() === "parent" || selectedRef.current !== id, "names"),
    /**
     * Take out what the server no longer has, each with the branch it was in read again.
     *
     * @param {Array} ids The competencies.
     * @returns {void}
     */
    drop: /* @__PURE__ */ __name((ids) => ids.forEach(dropGone), "drop"),
    say: announce,
    /**
     * Give a competency's row the focus, or the nearest one drawn above it.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    focus: /* @__PURE__ */ __name((id) => giveFocusBack(
      { kind: "layer" },
      nearest(link.goesOnFrom(id))
    ), "focus"),
    /**
     * Where the focus is.
     *
     * @returns {string} The place.
     */
    focusPlace: /* @__PURE__ */ __name(() => focusPlace(document.activeElement, rootRef.current), "focusPlace"),
    /**
     * Whether anything is open over the workspace, or a row is being dragged. What is only on its
     * way there has no use for a key yet, and is told to whoever presses one (taken()). The mode that links two is no layer:
     * what was linked last is undone by the key with it on.
     *
     * @returns {boolean} Whether something is.
     */
    layerOpen: /* @__PURE__ */ __name(() => overlaid() || menu !== null || drag.active(), "layerOpen"),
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
    changed: /* @__PURE__ */ __name(() => rereadAfter("moveto"), "changed"),
    /**
     * Relate two, or undo it.
     *
     * @param {object} ask What is asked.
     * @returns {void}
     */
    relate: /* @__PURE__ */ __name((ask) => {
      relations.write(ask).catch(notifyError);
    }, "relate"),
    /**
     * Read again what nobody answered of two.
     *
     * @param {object} ask What was asked.
     * @returns {void}
     */
    readRelation: /* @__PURE__ */ __name((ask) => {
      relations.again(ask).catch(notifyError);
    }, "readRelation")
  };
  const toggleDisplay = /* @__PURE__ */ __name((option) => {
    const next = { ...display, [option]: !display[option] };
    setDisplay(next);
    load("local_dimensions/central/preferences").then((preferences) => {
      preferences.saveDisplay({ structure: { [DISPLAY_MEMBERS[option]]: next[option] } });
      return null;
    }).catch(notifyError);
  }, "toggleDisplay");
  const pickClick = /* @__PURE__ */ __name((id, pane, event) => {
    const gesture = clickGesture(event, several.mode);
    if (gesture === null || id === ROOT || pane === "map" && network.on || !picksNow() || ownsPress(event.target)) {
      return false;
    }
    pickpress.current = pressOf(id, event);
    pressed.current = null;
    actIn(pane);
    if (gesture === "toggle") {
      several.pick(id);
    } else {
      several.extendTo(competencyOf(stops.current[pane]), id);
    }
    (pane === "outline" ? outlineStop : mapStop).focusKey(competencyKey(id), false);
    return true;
  }, "pickClick");
  const pickSeveral = /* @__PURE__ */ __name(() => {
    if (several.mode) {
      several.clear();
      return;
    }
    setMenu(null);
    several.turnOn();
    announce(labels.hubv2_several_none);
  }, "pickSeveral");
  const pickKey = /* @__PURE__ */ __name((event, stop) => {
    if (!picksNow() || stop === mapStop && network.on) {
      return false;
    }
    const key = stop.activeRef.current;
    const id = competencyOf(key);
    const gesture = pickGesture(event);
    if (gesture === "toggle" && id !== null) {
      several.pick(id);
      return true;
    }
    if (gesture === "up" || gesture === "down") {
      extendTo(stop, key, id, gesture === "down");
      return true;
    }
    if (gesture === "level") {
      several.level(key);
      return true;
    }
    return false;
  }, "pickKey");
  const extendTo = /* @__PURE__ */ __name((stop, key, from, down) => {
    const walked = stopsOf(stop === mapStop ? "map" : "outline");
    const index2 = walked.findIndex((item) => item.key === key);
    const next = index2 < 0 ? void 0 : walked[index2 + (down ? 1 : -1)];
    if (!next) {
      return;
    }
    stop.focusKey(next.key);
    const to = competencyOf(next.key);
    if (to !== null) {
      several.extendTo(from, to);
    }
  }, "extendTo");
  const sides = useSides();
  const alongRelation = /* @__PURE__ */ __name((event) => {
    const to = drawing && sides(drawing, mapStop.activeRef.current, event);
    if (to === void 0 || to === null) {
      return false;
    }
    event.preventDefault();
    if (to !== "") {
      mapStop.focusKey(to);
    }
    return true;
  }, "alongRelation");
  const ownKey = /* @__PURE__ */ __name((event, element, stop) => {
    if (element !== event.target && (event.key === "Enter" || event.key === " ")) {
      return true;
    }
    if (pickKey(event, stop)) {
      event.preventDefault();
      return true;
    }
    return stop === mapStop && alongRelation(event);
  }, "ownKey");
  const walk = /* @__PURE__ */ __name((event, stop, selector, from) => {
    pressIn(from, event.key);
    const target = event.target;
    const element = target.closest(selector);
    if (!element || !event.currentTarget.contains(element)) {
      return;
    }
    if (ownKey(event, element, stop)) {
      return;
    }
    const command = shortcutAction(event, from);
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
      if (from === "outline" && isTypeAheadKey(event) && typeTo(event.key, event.timeStamp)) {
        event.preventDefault();
      }
      return;
    }
    event.preventDefault();
    switch (action.type) {
      case "focus":
        if (from !== "map" || !["PageDown", "PageUp"].includes(event.key) || !headOf(action.key)) {
          stop.focusKey(action.key);
        }
        break;
      case "expand":
        openBranch(action.id, from === "map");
        break;
      case "collapse":
        closeBranch(action.id, from === "map");
        break;
      case "select":
        activate(action.id, from, event.repeat);
        break;
      case "loadmore":
        loadMoreAndFocus(action.parent, stop);
        break;
      default:
        break;
    }
  }, "walk");
  const actions = {
    reveal: revealItem,
    /**
     * Show the selected competency in both panes.
     *
     * @returns {void}
     */
    locate: /* @__PURE__ */ __name(() => {
      if (selectedRef.current !== null) {
        revealListed(selectedRef.current);
      }
    }, "locate"),
    /**
     * Hide the panel, from its own button.
     *
     * @returns {void}
     */
    hide: /* @__PURE__ */ __name(() => side.hide("button"), "hide"),
    /**
     * Fold a section or unfold it.
     *
     * @param {string} key The section.
     * @returns {void}
     */
    fold: /* @__PURE__ */ __name((key) => keep({ folds: toggleFold(kept.folds, key) }), "fold"),
    /**
     * Open a kind's list under the numbers, or close it.
     *
     * @param {string|null} kind The kind, null to close.
     * @returns {void}
     */
    list: /* @__PURE__ */ __name((kind) => keep({ list: kind }), "list"),
    window: setUsageWindow,
    check: openChecker,
    lens: leadToLens,
    retryUsage: usage.retry,
    /**
     * Read the relations again.
     *
     * @returns {void}
     */
    retryRelated: /* @__PURE__ */ __name(() => {
      if (selectedRef.current !== null) {
        loadRelated(selectedRef.current);
      }
    }, "retryRelated"),
    /**
     * Read the insights again.
     *
     * @returns {void}
     */
    retryInsights: /* @__PURE__ */ __name(() => {
      loadInsights().catch(notifyError);
    }, "retryInsights"),
    /**
     * Read the companion sections of the selection again.
     *
     * @returns {void}
     */
    retrySections: /* @__PURE__ */ __name(() => {
      if (selectedRef.current !== null) {
        loadSections(selectedRef.current, true);
      }
    }, "retrySections")
  };
  useEffect(() => {
    load("local_dimensions/central/preferences").then((preferences) => {
      setDisplay(displayFrom(preferences.getDisplay().structure));
      return null;
    }).catch(notifyError);
  }, []);
  const usedid = usage.state.competencyid;
  const coursestold = toldTotal(usage.state, "courses");
  useEffect(() => {
    const known2 = usedid === null ? void 0 : treeRef.current.nodes[usedid];
    if (known2 && coursestold !== null && known2.coursecount !== coursestold) {
      refreshNumbers(known2.id);
    }
  }, [usedid, coursestold, refreshNumbers]);
  useEffect(() => {
    const onShow = /* @__PURE__ */ __name((event) => {
      if (event.persisted) {
        asking.current = null;
      }
    }, "onShow");
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);
  const { opening: openingnow, paging } = branches;
  const moreOf = useCallback((parent, unread) => moreWords(labels, {
    ...unread,
    of: parent === ROOT ? framework.shortname : treeRef.current.nodes[parent]?.shortname ?? ""
  }, paging.includes(parent), pagesize), [labels, pagesize, framework.shortname, paging]);
  const nameOf = useCallback((info) => nodeName(labels, info), [labels]);
  const frameworkName = useCallback((total) => `${framework.shortname}, ${fillCount(labels, "hubv2_competencies", total)}`, [framework.shortname, labels]);
  useEffect(() => {
    if (lensRef.current !== "none" || drawnNow() === "network") {
      ensureInsights().catch(notifyError);
      return void 0;
    }
    const timer = window.setTimeout(() => {
      ensureInsights().catch(notifyError);
    }, INSIGHTS_DELAY);
    return () => window.clearTimeout(timer);
  }, [ensureInsights, drawnNow]);
  useEffect(() => () => insightsAsk.drop(), [insightsAsk]);
  const index = insightsState.index;
  const elsewhere = useMemo(
    () => index && lens === "relations" ? relatedElsewhere(index.answer.pairs, mapdrawn) : /* @__PURE__ */ new Map(),
    [index, lens, mapdrawn]
  );
  const nameById = /* @__PURE__ */ __name((id) => {
    if (id === ROOT) {
      return framework.shortname;
    }
    return maptree.nodes[id]?.shortname ?? tree.nodes[id]?.shortname ?? names[id] ?? null;
  }, "nameById");
  const simulation = useSimulation(labels, {
    mode: link.simulating,
    tree,
    index,
    values: framework.scale.values,
    nameOf: nameNow,
    say: announce,
    /**
     * What it is worked out from, as of now.
     *
     * @returns {object} It.
     */
    now: /* @__PURE__ */ __name(() => ({ tree: treeRef.current, index: indexRef.current, values: framework.scale.values }), "now")
  });
  const { sim } = simulation;
  useAwayMarks(link.simulating, tree, {
    /**
     * Where competencies are by now.
     *
     * @param {Array} ids The competencies.
     * @returns {Promise} Resolves with those above each, null for one that is gone.
     */
    find: /* @__PURE__ */ __name(async (ids) => (await getNodes(framework.id, ids)).map((answer) => answer.found ? answer.pathids ?? [] : null), "find"),
    gone: branchGone
  });
  const marks = useMemo(() => {
    const told2 = {
      labels,
      /**
       * The name of a parent a mark speaks of.
       *
       * @param {number} id The parent.
       * @returns {string} Its name, empty while unknown.
       */
      nameOf: /* @__PURE__ */ __name((id) => tree.nodes[id]?.shortname ?? names[id] ?? "", "nameOf"),
      /**
       * A competency's parent.
       *
       * @param {number} id The competency.
       * @returns {number|null} The parent, null for a top-level one.
       */
      parentOf: /* @__PURE__ */ __name((id) => tree.nodes[id]?.parentid || null, "parentOf")
    };
    const shown = [.../* @__PURE__ */ new Set([...drawn, ...mapdrawn])];
    if (sim) {
      return simMarks(told2, sim, shown);
    }
    return index ? lensMarks(lens, shown, { ...told2, index, measure, elsewhere }) : NO_MARKS;
  }, [sim, index, lens, drawn, mapdrawn, labels, measure, elsewhere, tree, names]);
  const leads = useMemo(
    () => leadsAway(
      panes.map && lens === "relations" ? index : null,
      mapdrawn,
      mapway,
      selected,
      (id) => only === null || id === only || index?.paths.get(id)?.includes(only) === true
    ),
    [panes.map, lens, index, mapdrawn, mapway, selected, only]
  );
  const { never: neverfires } = simulation;
  const legend = useMemo(() => {
    const view = lensLegend(labels, lens, insightsState, measure, leads, mapway);
    return view && sim ? { ...view, entries: simEntries(labels, sim, neverfires) } : view;
  }, [labels, lens, insightsState, measure, leads, mapway, sim, neverfires]);
  useLensSaid(labels, lens, measure, legend, (words) => {
    announce(leftSimulation.current ? `${labels.hubv2_sim_off} ${words}` : words);
    leftSimulation.current = false;
  }, simulating);
  useEmptied(filling, listsNothing(index, legend));
  const findingsmarked = useMemo(
    () => checking && index ? findingCounts(index.findings) : NO_FINDINGS,
    [checking, index]
  );
  const findingwords = useCallback((total) => fillCount(labels, "hubv2_findings", total), [labels]);
  const decor = useMemo(() => ({
    marks,
    findings: findingsmarked,
    findingwords,
    impact,
    relations: lens !== "relations" && index ? (id) => index.relations.get(id) ?? 0 : void 0,
    flows: sim ? (child) => flowsUp(sim, child) : void 0,
    counts: lens === "rules" && index && !sim ? (parent, child) => countsChild(index, parent, child) : void 0
  }), [marks, findingsmarked, findingwords, impact, lens, index, sim]);
  const relatedwords = useCallback((total) => fillCount(labels, "hubv2_outline_related", total), [labels]);
  const relatedids = useMemo(() => related.items.map((item) => item.id), [related]);
  const pickedset = useMemo(() => new Set(picked.ids), [picked]);
  const graphRef = useRef({ nodes: [], edges: [], boxes: {} });
  const inside = useMemo(() => heldInside(tree, picked.ids, drawn), [tree, picked, drawn]);
  const isSeen = /* @__PURE__ */ __name((id) => panes.map && mapdrawn.has(id) || panes.outline && drawn.has(id), "isSeen");
  const mapinside = useMemo(() => {
    const held = mapdrawn === drawn ? inside : heldInside(tree, picked.ids, mapdrawn);
    return drawing ? void 0 : held;
  }, [tree, picked, drawn, mapdrawn, inside, drawing]);
  const insidewords = useCallback((total) => fillCount(labels, "hubv2_bulk_inside", total), [labels]);
  const area = useArea(canvasRef, panes.map, {
    may: picksNow,
    lands: glide.land,
    laid: `${mapshape}`,
    /**
     * Where the cards are.
     *
     * @returns {object} The places, by key.
     */
    boxes: /* @__PURE__ */ __name(() => graphRef.current.boxes, "boxes"),
    /**
     * The map's view.
     *
     * @returns {object} The view.
     */
    viewport: /* @__PURE__ */ __name(() => flow.getViewport(), "viewport"),
    pick: several.area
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
      area: /* @__PURE__ */ __name(() => turnArea(false), "area"),
      picks: several.clear,
      /**
       * End one branch alone. The focus stays, unless it is on what goes with that.
       *
       * @returns {void}
       */
      branch: /* @__PURE__ */ __name(() => alone.leave(document.activeElement?.closest(BRANCH_CAPSULE) ? "card" : "stays"), "branch")
    }
  });
  const { touched } = area;
  const reparents = link.kind === "parent";
  const partners = useMemo(() => partnersOf(reparents ? null : link.chosen, {
    all: pairsRead(index),
    current: selected,
    related: related.status === "ready" ? relatedids : null
  }, made), [reparents, link.chosen, index, selected, related.status, relatedids, made]);
  const { holds } = moves;
  const pointed = pointedWay(panes.map, area.offered);
  const handed = useGivenFocus([!linking, link.refused !== null].includes(true));
  const linkLook = useMemo(
    () => quietAt(simulation.looks ?? looksIn(labels, link.mode, {
      ...placesIn(tree),
      may: true,
      moving: holds,
      /**
       * Whether the one chosen is related to another.
       *
       * @param {number} first The one chosen.
       * @param {number} other The other.
       * @returns {boolean} Whether it is.
       */
      related: /* @__PURE__ */ __name((first, other) => partners.has(other), "related")
    }, (id) => (id === link.chosen ? link.name : tree.nodes[id]?.shortname) ?? ""), handed.given === itemKey(ROOT) ? ROOT : null),
    [labels, handed.given, simulation.looks, link.mode, link.chosen, link.name, partners, holds, moves.out, tree]
  );
  const cardspicked = useMemo(() => touched === null ? pickedset : /* @__PURE__ */ new Set([...pickedset, ...touched]), [pickedset, touched]);
  const graph = useMemo(() => buildGraph({
    tree: maptree,
    items: mapitems,
    board: plan,
    network: network.graph,
    only,
    framework: { ...framework, competencycount: count },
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
      related: relatedwords
    },
    rtl,
    decor,
    picked: cardspicked,
    inside: mapinside,
    link: linkLook
  }), [
    maptree,
    mapitems,
    plan,
    network.graph,
    only,
    framework,
    count,
    selected,
    relatedids,
    openingnow,
    labels,
    moreOf,
    nameOf,
    frameworkName,
    relatedwords,
    insidewords,
    rtl,
    decor,
    cardspicked,
    mapinside,
    linkLook
  ]);
  graphRef.current = graph;
  const [viewfeed] = useState(viewportFeed);
  const readViewport = useCallback(() => flow.getViewport(), [flow]);
  const away = useViewValue(
    readViewport,
    viewfeed.subscribe,
    useCallback(
      (view) => toolsAway(view.zoom, stacked, rowroom.coarse, footed),
      [stacked, rowroom.coarse, footed]
    )
  );
  const step = useViewValue(readViewport, viewfeed.subscribe, stepAt);
  const onrow = useViewValue(
    readViewport,
    viewfeed.subscribe,
    useCallback((view) => opensOnRow(view.zoom, rowroom.coarse), [rowroom.coarse])
  );
  const everyline = drawsAll(pairsRead(index), lens === "relations", pairing, mapway);
  const lines = useMapLines({
    frameworkid: framework.id,
    labels,
    rtl,
    tree,
    drawn: mapdrawn,
    index,
    related,
    boxes: graph.boxes,
    relations,
    current: selected,
    drawnmap: panes.map,
    narrow: stacked,
    away,
    stands: `${coverroom} ${footroom} ${messageroom}`,
    low: window.matchMedia(LOW_PAGE).matches,
    others: [sheet.open, barlayer !== null, several.mode],
    lens: everyline,
    first: reparents ? null : link.chosen,
    hidden: reparents,
    // Nothing can be written while a rule is simulated.
    canmanage: [framework.canmanage, !simulating].every(Boolean),
    network: network.pairs,
    named: network.nodeOf,
    canvas: canvasRef,
    pressedat: pressedAt,
    read: readViewport,
    subscribe: viewfeed.subscribe,
    uses: escapes
  }, maplinesHost);
  linesRef.current = lines;
  const [standing, setStanding] = useState(false);
  useLinkGone(rootRef, props.linkgone, labels);
  const linked = useRef(false);
  useEffect(() => {
    const target = props.reveal;
    if (linked.current || !target) {
      return;
    }
    linked.current = true;
    meetLink(target.id);
    track("reveal", ensureVisible(target.id, target.pathids).then(() => {
      if (treeRef.current.nodes[target.id]) {
        centreOn.current = lead(target.id) ? competencyKey(target.id) : null;
        choose(target.id);
      }
      return void 0;
    })).catch(notifyError);
  }, [props.reveal, ensureVisible, choose, lead]);
  const { takeBack, turnOn: pickByPressing } = several;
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
    track("restore", (async () => {
      const refused = await openAgain(carry, {
        /**
         * Whether the tree has it now.
         *
         * @param {number} id The competency.
         * @returns {boolean} Whether it does.
         */
        has: /* @__PURE__ */ __name((id) => treeRef.current.nodes[id] !== void 0, "has"),
        /**
         * How many of a parent's children are read now.
         *
         * @param {number} parent The parent.
         * @returns {number|null} The number, null for none.
         */
        read: /* @__PURE__ */ __name((parent) => readOf(treeRef.current, parent), "read"),
        reload: reloadBranch,
        path: loadPath,
        /**
         * Open some branches.
         *
         * @param {Array} ids The competencies.
         * @returns {void}
         */
        open: /* @__PURE__ */ __name((ids) => commit((current) => expandPath(current, ids)), "open"),
        miss
      });
      if (refused) {
        notifyError(refused).catch(() => void 0);
      }
      const chosen = carry.selected;
      if (chosen && treeRef.current.nodes[chosen.id]) {
        centreOn.current = latestHas.current(chosen.id) ? competencyKey(chosen.id) : null;
        centreQuietly.current = carry.pane !== null || frombar;
        choose(chosen.id);
      }
      if (carry.pane && focusIsFree(document.activeElement, rootRef.current)) {
        giveFocusBack({ kind: "item", pane: carry.pane }, itemKey(ROOT));
      }
      if (carry.several) {
        pickByPressing();
      }
      latestBring.current(() => takeBack(carry.picked, true));
    })()).catch(notifyError).finally(() => setRestored(true));
  }, [carried, choose, commit, miss, loadPath, reloadBranch, frombar, takeBack, pickByPressing]);
  useEffect(() => {
    restores.current = restores.current && (!restored || reads.reading);
  }, [restored, reads.reading]);
  useEffect(() => {
    const key = centreOn.current;
    if (!key || !graph.boxes[key]) {
      return;
    }
    const walk2 = centreFor.current;
    centreOn.current = null;
    centreFor.current = null;
    settleReveal();
    if (walk2 && mayLand(walk2, document.activeElement, mapStop.handed.current)) {
      giveFocusBack({ kind: "layer" }, key);
    } else if (!walk2 && !centreQuietly.current) {
      focusItem(key, false);
    }
    const row = document.activeElement?.closest(ROW_SELECTOR);
    if (row && listRef.current?.contains(row) && !(centreQuietly.current && centreStill.current)) {
      bringIntoSight(listRef.current, row, 0, "keys");
    }
    if (panesRef.current.map) {
      if (stackedRef.current && canvasRef.current && !centreStill.current) {
        showPane(canvasRef.current);
      }
      if (centreStill.current) {
        panTo(key, centreLeast.current ? "least" : "middle");
      } else {
        framing.go(leadAim((zoom) => boxOf(key, zoom), bareBox(key)), "way").catch(() => null);
      }
    }
    [centreQuietly.current, centreStill.current, centreLeast.current] = [false, false, false];
  }, [graph, landed]);
  useEffect(() => {
    const list = listRef.current;
    if (!list) {
      return void 0;
    }
    const observer = new ResizeObserver(() => setRowroom({
      width: list.clientWidth,
      narrow: list.offsetWidth < WHOLE_TOOLBAR,
      coarse: window.matchMedia("(pointer: coarse)").matches,
      stacked,
      // As the stylesheet has it: where nothing hovers, a narrow workspace's rows have no box until several are picked.
      boxless: stacked && window.matchMedia("(hover: none)").matches
    }));
    observer.observe(list);
    return () => observer.disconnect();
  }, [layout, stacked]);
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
    const children = keys.flatMap((key) => graph.boxes[key] ? [graph.boxes[key]] : []);
    const beside = hasBranch(treeRef.current, id) ? branchTarget : lostTarget;
    const aim = board ? underTarget : beside;
    framing.go((from, { view, obstacles }) => parent ? aim(parent, children, from, view, obstacles, rtl) : null).finally(() => done?.()).catch(() => null);
  }, [graph, rtl, board]);
  const selectedcontext = contextFor(selected);
  const touch = window.matchMedia("(hover: none)").matches;
  const home = toolbarHome(acted, menu ?? hover, selected ?? ROOT, panes);
  const toolsFor = /* @__PURE__ */ __name((id, pane, hovered, room = "all") => {
    const context = contextFor(id);
    if (id !== ROOT && !context.node || moves.holds(id)) {
      return null;
    }
    return itemTools(context, {
      pane,
      selected: id === (selected ?? ROOT),
      hovered,
      touch,
      open: menuIn(menu, pane) === id,
      home,
      room
    });
  }, "toolsFor");
  const latestTools = useRef({ toolsFor, onTool, hoverItem });
  latestTools.current = { toolsFor, onTool, hoverItem };
  const mapToolsFor = useCallback(
    (id, hovered) => away ? null : latestTools.current.toolsFor(id, "map", hovered),
    [tree, framework, selected, linking, picked, several.mode, home, menu, layout, stacked, count, moves.out, away]
  );
  const onMapTool = useCallback((id, action, event) => latestTools.current.onTool(id, "map", action, event), []);
  const onMapHover = useCallback((id, on) => latestTools.current.hoverItem(id, "map", on), []);
  const emptiness = useEmptiness({
    labels,
    framework,
    count,
    placing: linking,
    canimport: props.structures.cancreate,
    intree: panes.outline,
    /**
     * Run what it offers.
     *
     * @param {string} action The action.
     * @returns {void}
     */
    run: /* @__PURE__ */ __name((action) => runAction(action, null), "run")
  });
  const hasFoot = /* @__PURE__ */ __name((id) => hasFarTools(id === ROOT, stacked, board) && (!network.on || mapdrawn.has(id)), "hasFoot");
  const comingTools = /* @__PURE__ */ __name(() => comingRoom(canvasRef.current, graph.boxes, {
    comes: hasFoot(selected ?? ROOT) && toolsFor(selected ?? ROOT, "map", false) !== null,
    away,
    stacked,
    low: window.matchMedia(LOW_PAGE).matches,
    coarse: rowroom.coarse,
    opens: !!tree.nodes[selected ?? ROOT]?.haschildren
  }), "comingTools");
  useZoom(canvasRef, panes.map, readViewport, viewfeed.subscribe);
  const stands = useMemo(
    () => ({ legend, minimap, messageroom, linkroom, headroom }),
    [legend, minimap, messageroom, linkroom, headroom]
  );
  const linkview = linkView(linking, stacked, panes, linkroom);
  const lowmap = useLowMap(canvasRef, linkview.place === "map");
  const textroom = useTextRoom(simulating);
  const mapOf = /* @__PURE__ */ __name(() => {
    const { x, y } = graph.boxes[mapStop.activeRef.current] ?? { x: 0, y: 0 };
    return `${network.of} ${x} ${y}`;
  }, "mapOf");
  const comesBack = useMapLeft({
    frameworkid: framework.id,
    shape: mapshape,
    read: readViewport,
    subscribe: viewfeed.subscribe,
    returns: views.returns,
    of: mapOf,
    /**
     * Whether the map is where somebody has it.
     *
     * @returns {boolean} Whether it is.
     */
    rests: /* @__PURE__ */ __name(() => network.framed && framing.rests(), "rests"),
    /**
     * Whether a view is that of the whole tree.
     *
     * @param {object} view The view.
     * @returns {boolean} Whether it is.
     */
    isWhole: /* @__PURE__ */ __name((view) => framing.isWhole(view), "isWhole"),
    /**
     * The card that is the map's Tab stop.
     *
     * @returns {string} Its key.
     */
    current: /* @__PURE__ */ __name(() => mapStop.activeRef.current, "current")
  });
  const low = window.matchMedia(LOW_PAGE).matches;
  useShownMap(canvasRef, arranged.drawn, low, input.keys);
  const framing = useFraming({
    flow,
    canvas: canvasRef,
    foot: footroom,
    dock: coverroom,
    shows: stands,
    settled: isAnswered(legend, reads, network.waits),
    shape: mapshape,
    glide,
    few: network.on,
    /**
     * Where the cards are, or are going to.
     *
     * @returns {object} The places, by key.
     */
    boxes: /* @__PURE__ */ __name(() => graph.boxes, "boxes"),
    first: comesBack,
    rtl,
    cards: graph.nodes.length,
    /**
     * Whether what was open before is on its way back.
     *
     * @returns {boolean} Whether it is.
     */
    restores: /* @__PURE__ */ __name(() => restores.current, "restores"),
    board: apartFraming(plan, network.on, graph.boxes, {
      tree,
      current: selected,
      only,
      centre: network.centre,
      pairs: network.pairs,
      stacked,
      low,
      rtl
    }),
    /**
     * Where it is first seen by columns, when that is later than the page opened.
     *
     * @param {object} map The map.
     * @returns {object|null} The view, null for the whole tree.
     */
    later: /* @__PURE__ */ __name((map) => lateView(Object.values(graph.boxes), boxOf(mapStop.activeRef.current, OVER_DOMAIN), map, rtl), "later"),
    /**
     * Where it was left as it is arranged now.
     *
     * @returns {object|null} The view, null for none.
     */
    was: /* @__PURE__ */ __name(() => shapeLeft(framework.id, mapshape, mapStop.activeRef.current, mapOf()), "was"),
    /**
     * What clears the current card of what is told of a branch that ended, and the map's first cards.
     *
     * @returns {Function|null} The aim, null while nothing is told.
     */
    clears: /* @__PURE__ */ __name(() => {
      const [key, over] = [mapStop.activeRef.current, overMap(BRANCH_LEFT, RING)];
      const bare = bareBox(key);
      return over && bare ? clearAim((zoom) => boxOf(key, zoom), bare, Object.values(graph.boxes), over) : null;
    }, "clears"),
    reserve: comingTools,
    head: Math.max(linkview.head, headroom),
    /**
     * The column the map opens on.
     *
     * @returns {object|null} It, null where it opens on the whole tree.
     */
    opening: /* @__PURE__ */ __name(() => !footed && opensOnColumn({ stacked, low, empty: emptiness.map !== null }) ? openingColumn(graph.boxes, itemKey(only ?? ROOT), selected === null ? null : competencyKey(selected)) : null, "opening"),
    /**
     * The box of the card that is the map's Tab stop.
     *
     * @returns {object|null} The box.
     */
    current: /* @__PURE__ */ __name(() => boxOf(mapStop.activeRef.current), "current"),
    /**
     * Its key.
     *
     * @returns {string} The key.
     */
    stop: /* @__PURE__ */ __name(() => mapStop.activeRef.current, "stop"),
    /**
     * The box of that card alone, on a narrow workspace.
     *
     * @returns {object|null} The box.
     */
    bare: /* @__PURE__ */ __name(() => stacked ? bareBox(mapStop.activeRef.current) : null, "bare"),
    /**
     * What the relations' lines take beside the cards.
     *
     * @returns {object} It.
     */
    beside: /* @__PURE__ */ __name(() => ({ ...besideCards(lines.lines, graph.boxes, rtl), rtl }), "beside"),
    onView: viewfeed.publish,
    onStands: keepMapStood
  });
  const means = meansIn(pairing, simulating);
  useUncovered(means, standsAt(linkview, linkroom, coverroom), {
    /**
     * Bring the page to the map, whatever was pressed: that was no card.
     *
     * @returns {void}
     */
    show: /* @__PURE__ */ __name(() => showForKey(canvasRef.current, low || stacked, true), "show"),
    /**
     * Whether the map goes to the children of who is current.
     *
     * @returns {boolean} Whether it does.
     */
    leaves: /* @__PURE__ */ __name(() => revealing.current !== null, "leaves"),
    /**
     * Whether a map by columns stands over the whole tree.
     *
     * @returns {boolean} Whether it does.
     */
    whole: /* @__PURE__ */ __name(() => !footed && framing.isWhole(readViewport()), "whole"),
    fit: framing.fit,
    /**
     * Bring the card with the Tab stop from under it, and the map's first cards.
     *
     * @param {boolean} first Whether those too.
     * @returns {void}
     */
    bring: /* @__PURE__ */ __name((first) => {
      const [key, over] = [mapStop.activeRef.current, overMap(OVER_MAP)];
      const bare = bareBox(key);
      if (!first || !bare || !over) {
        panTo(key, "still");
        return;
      }
      framing.go(clearAim((zoom) => boxOf(key, zoom), bare, Object.values(graph.boxes), over)).catch(() => null);
    }, "bring"),
    /**
     * Whether what came lies on that card, or on any of the map's.
     *
     * @param {boolean} any Whether on any.
     * @returns {boolean} Whether it does.
     */
    covers: /* @__PURE__ */ __name((any) => {
      const what = rootRef.current?.querySelector(CAPSULE)?.getBoundingClientRect();
      return [...canvasRef.current?.querySelectorAll(NODE_SELECTOR) ?? []].some((card) => (any || card.dataset.id === mapStop.activeRef.current) && liesOn(what, card.getBoundingClientRect()));
    }, "covers")
  });
  useNewcomer(drawing, made.map(({ pair }) => pair), (came, before) => {
    const key = came ?? nearest(selected)("map");
    const bare = bareBox(key);
    framing.join(before, cardAim((zoom) => boxOf(key, zoom), bare, "least"));
  });
  useOwedFocus(
    alone.owed,
    panes.map,
    graph.boxes,
    (key) => {
      owing.current = true;
      mapStop.focusKey(key);
      owing.current = false;
    },
    (key) => {
      if (network.on) {
        return drawing && mapStop.activeRef.current;
      }
      return mapview.only === null || mapdrawn.has(mapview.only) ? nearest(competencyOf(key))("map") : null;
    }
  );
  useStateFocus(network.stage, statePlace, () => {
    const isowed = alone.owed.current !== null || mapStop.inside.current;
    alone.owed.current = null;
    return isowed;
  });
  useLedOnceRead(centreOn, centreQuietly, network, mapdrawn, lead, tellUnread);
  useNoParents([reparents, network.on].every((is) => is), arranged.kept, leaveNetwork);
  maplinesHost.current = {
    /**
     * Have the map show the whole structure, where the relations all lead out of the branch that stands alone on it.
     *
     * @param {Array} ids Whom the competency is related to.
     * @returns {boolean} Whether it does so now.
     */
    leadOut: /* @__PURE__ */ __name((ids) => {
      const [first] = ids;
      const here = selectedRef.current;
      if (network.on) {
        return here !== null && !mapdrawn.has(here) && lead(here);
      }
      if (only === null || first === void 0 || ids.some((id) => mapdrawn.has(id))) {
        return false;
      }
      alone.leaveFor(related.items.find(({ id }) => id === first)?.shortname ?? "");
      return true;
    }, "leadOut"),
    /**
     * Whether the network is still being read.
     *
     * @returns {boolean} Whether it is.
     */
    waits: /* @__PURE__ */ __name(() => network.waits, "waits"),
    /**
     * The competencies the map draws now, or the tree where there is no map.
     *
     * @returns {Set} Them.
     */
    shown: /* @__PURE__ */ __name(() => new Set(stopsOf(panesRef.current.map ? "map" : "outline").flatMap(({ kind, id }) => kind === "competency" ? [id] : [])), "shown"),
    /**
     * The tree as it is now.
     *
     * @returns {object} The tree.
     */
    tree: /* @__PURE__ */ __name(() => treeRef.current, "tree"),
    /**
     * The competency selected now.
     *
     * @returns {number|null} It, null for the framework.
     */
    selected: /* @__PURE__ */ __name(() => selectedRef.current, "selected"),
    nameOf: nameNow,
    /**
     * Whether a press on the map is none on a line: it picks one of several.
     *
     * @returns {boolean} Whether it is.
     */
    picking: /* @__PURE__ */ __name(() => several.mode, "picking"),
    /**
     * Have the cards at their places.
     *
     * @returns {void}
     */
    lands: /* @__PURE__ */ __name(() => glide.land(null), "lands"),
    draw: views.switchTo,
    /**
     * Note the map as the pane acted in.
     *
     * @returns {void}
     */
    act: /* @__PURE__ */ __name(() => actIn("map"), "act"),
    /**
     * The pane last acted in.
     *
     * @returns {string|null} It, null for none yet.
     */
    pane: /* @__PURE__ */ __name(() => lastPane.current, "pane"),
    reveal,
    open: ensureVisible,
    /**
     * Give the item a line was opened from the focus, in the pane it was opened in. The page may have scrolled from its row to
     * the map; its card is where it was.
     *
     * @param {object} from The item and its pane.
     * @returns {void}
     */
    focusItem: /* @__PURE__ */ __name(({ pane, key }) => {
      giveFocusBack(pane ? { kind: "item", pane } : { kind: "layer" }, key);
      rowInSight();
    }, "focusItem"),
    /**
     * Give a card the focus and bring it into sight.
     *
     * @param {string} key The card's key.
     * @returns {void}
     */
    focusCard: /* @__PURE__ */ __name((key) => mapStop.focusKey(key, true), "focusCard"),
    /**
     * Give the map's Tab stop the focus.
     *
     * @returns {void}
     */
    focusMap: /* @__PURE__ */ __name(() => mapStop.focusKey(mapStop.activeRef.current, false), "focusMap"),
    say: announce,
    /**
     * Whether an answer may take the focus.
     *
     * @returns {boolean} Whether it may.
     */
    mayFocus: /* @__PURE__ */ __name(() => mayTakeFocus(document.activeElement, rootRef.current), "mayFocus"),
    /**
     * Read again what draws a competency that is gone.
     *
     * @returns {void}
     */
    gone: /* @__PURE__ */ __name(() => {
      loadInsights().catch(notifyError);
      if (selectedRef.current !== null) {
        loadRelated(selectedRef.current);
      }
    }, "gone"),
    left: link.left,
    undone: link.undone
  };
  thereHost.current = {
    open: loadPath,
    above: lines.above,
    /**
     * Where the server has a competency now.
     *
     * @param {number} id The competency.
     * @returns {Promise} Resolves with those above it, null for one that is gone.
     */
    find: /* @__PURE__ */ __name((id) => getNode(id).then((answer) => answer.found ? answer.pathids ?? [] : null), "find"),
    /**
     * Whether the tree has it now.
     *
     * @param {number} id The competency, or ROOT.
     * @returns {boolean} Whether it does.
     */
    has: /* @__PURE__ */ __name((id) => id === ROOT || treeRef.current.nodes[id] !== void 0, "has"),
    /**
     * Say that it is gone, and read again what named it.
     *
     * @returns {void}
     */
    gone: /* @__PURE__ */ __name(() => {
      tellGone(labels);
      loadInsights().catch(notifyError);
    }, "gone"),
    /**
     * How many times something was selected.
     *
     * @returns {number} The number.
     */
    choices: /* @__PURE__ */ __name(() => choices.current, "choices")
  };
  linkHost.current = {
    /**
     * What the mode asks, as of now.
     *
     * @returns {object} The facts.
     */
    facts: /* @__PURE__ */ __name(() => ({
      ...placesIn(treeRef.current),
      may: framework.canmanage,
      moving: moves.holds,
      completed: simulation.completed,
      /**
       * Whether two are known to be related.
       *
       * @param {number} a The one.
       * @param {number} b The other.
       * @returns {boolean} Whether they are.
       */
      related: /* @__PURE__ */ __name((a, b) => partnersOf(a, {
        all: pairsRead(indexRef.current),
        current: selected,
        related: related.status === "ready" ? relatedids : null
      }, madeRef.current).has(b), "related")
    }), "facts"),
    nameOf: nameNow,
    /**
     * How the person links as far as is known.
     *
     * @returns {string} The way.
     */
    way: /* @__PURE__ */ __name(() => input.keys() ? "keys" : pointed, "way"),
    /**
     * The pane last acted in, or the one that is drawn.
     *
     * @returns {string} The pane.
     */
    pane: /* @__PURE__ */ __name(() => drawnPane(lastPane.current, panesRef.current) ?? "map", "pane"),
    say: announce,
    afterwards: moves.afterwards,
    /**
     * Let go of what else a press meant, and read who is related.
     *
     * @returns {void}
     */
    clear: /* @__PURE__ */ __name(() => {
      closeLayers();
      area.turn(false);
      several.clear();
      pressed.current = null;
      ensureInsights().catch(notifyError);
    }, "clear"),
    /**
     * Give the focus to the item chosen, which is selected, or to the Tab stop of the pane last acted in.
     *
     * @param {number|null} first The competency.
     * @returns {void}
     */
    start: /* @__PURE__ */ __name((first) => {
      if (first === null) {
        focusStop();
        handed.give(mapStop.activeRef.current);
        return;
      }
      if (selectedRef.current !== first) {
        choose(first);
      }
      giveFocusBack({ kind: "layer" }, competencyKey(first));
    }, "start"),
    /**
     * Select the first chosen, so that the panel says whom it is related to. One chosen in the outline comes into the map's
     * view. A hit of a branch nobody has opened stays there, and what is selected stays selected.
     *
     * @param {number} id The competency.
     * @param {string} from The pane.
     * @returns {void}
     */
    select: /* @__PURE__ */ __name((id, from) => {
      if (!treeRef.current.nodes[id]) {
        return;
      }
      if (selectedRef.current !== id) {
        choose(id);
      }
      if (from === "outline" && panesRef.current.map) {
        panTo(competencyKey(id));
      }
    }, "select"),
    /**
     * Relate two.
     *
     * @param {number} a The first.
     * @param {number} b The other.
     * @returns {void}
     */
    write: /* @__PURE__ */ __name((a, b) => {
      relations.write({ a, b, on: true }).catch(notifyError);
    }, "write"),
    /**
     * Give a competency another parent, as the last of its children.
     *
     * @param {number} id The competency.
     * @param {number} parent The parent, ROOT for the top level.
     * @returns {void}
     */
    move: /* @__PURE__ */ __name((id, parent) => moveTo(id, atTheEnd(parent)), "move"),
    places: setMoveDialog,
    /**
     * The item of a pane that has the focus.
     *
     * @returns {string|null} Its key, null for none.
     */
    focused: /* @__PURE__ */ __name(() => {
      const item = document.activeElement?.closest(`${ROW_SELECTOR}, ${NODE_SELECTOR}`);
      return item?.dataset.key ?? item?.dataset.id ?? null;
    }, "focused"),
    /**
     * Open the line of two, from the second.
     *
     * @param {number} a The first.
     * @param {number} b The other.
     * @param {string} pane The pane the other was pressed in.
     * @returns {boolean} Whether there is one to open.
     */
    open: /* @__PURE__ */ __name((a, b, pane) => lines.openPair([a, b], { pane, key: endOf(b, { drawn: mapdrawn, above: lines.above }) }), "open"),
    /**
     * Give the focus to the pane last acted in, unless it is on something that stays.
     *
     * @returns {void}
     */
    release: /* @__PURE__ */ __name(() => {
      const active = document.activeElement;
      if (!active || active === document.body || active.closest(CAPSULE)) {
        focusStop();
      }
    }, "release"),
    simulation: {
      /**
       * Turn its lens on, as a measure does the usage one; read the rules again, once; and open the branch of the current
       * competency, when that has a rule: it is what the person is about to mark.
       *
       * @returns {void}
       */
      begun: /* @__PURE__ */ __name(() => {
        if (lensRef.current !== "rules") {
          changeLens("rules");
        }
        const reading = insightsStatus.current === "loading" ? insightsAsk.idle() : loadInsights();
        const id = selectedRef.current;
        const opens = /* @__PURE__ */ __name(() => {
          const has = id !== null && treeRef.current.nodes[id]?.haschildren && simulation.hasRule(id);
          if (has) {
            openBranch(id, panesRef.current.map && !network.on);
          }
          return has === true;
        }, "opens");
        if (!opens()) {
          reading.then(() => link.unpressed() && selectedRef.current === id && opens()).catch(notifyError);
        }
      }, "begun"),
      heard: simulation.heard
    }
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
    put: /* @__PURE__ */ __name((id, items, other) => {
      const known2 = indexRef.current;
      if (known2) {
        const next = withRelations(known2, id, lines.above(id) ?? link.known(id)?.pathids ?? [], items);
        indexRef.current = next;
        setInsights((current) => ({ ...current, index: next }));
      }
      if (insightsStatus.current === "loading") {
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
    }, "put"),
    /**
     * Take out what the server no longer has.
     *
     * @param {Array} ids The competencies.
     * @returns {void}
     */
    drop: /* @__PURE__ */ __name((ids) => ids.forEach(dropGone), "drop"),
    /**
     * Keep what was related in this visit.
     *
     * @param {object} ask What was asked.
     * @param {object} end How it ended.
     * @returns {void}
     */
    ended: /* @__PURE__ */ __name((ask, end) => {
      keepMade(madeAfter(madeRef.current, ask, end));
    }, "ended")
  };
  const turnArea = /* @__PURE__ */ __name((on) => {
    area.turn(on);
    announce(on ? labels.hubv2_area_on : labels.hubv2_area_off);
  }, "turnArea");
  const runMapTool = /* @__PURE__ */ __name((id) => {
    switch (id) {
      case "zoomin":
        framing.zoom((zoom) => zoom * ZOOM_STEP);
        break;
      case "zoomout":
        framing.zoom((zoom) => zoom / ZOOM_STEP);
        break;
      case "percent":
        framing.zoom(() => 1);
        break;
      case "fit":
        framing.fit();
        break;
      case "pickarea":
        turnArea(!area.on);
        break;
      case "relate":
        actIn("map");
        (link.kindNow() === null ? link.begin : link.end)();
        break;
      default:
        break;
    }
  }, "runMapTool");
  const nettold = useNetworkTold(labels, network, { alone: mapview.only !== null, current: selected, nameOf: nameNow });
  const slowboard = useSlowly(readingWords(labels, reads));
  const iscut = useViewValue(readViewport, viewfeed.subscribe, useCallback((view) => {
    const box = canvasRef.current;
    return board && box !== null && isPastMap(
      view.zoom,
      Object.values(graph.boxes),
      { width: box.clientWidth, height: box.clientHeight, foot: footroom }
    );
  }, [board, graph.boxes, footroom]));
  const footNote = /* @__PURE__ */ __name(() => network.on ? nettold.note : waitNote(slowboard) ?? boardNote(labels, {
    plan,
    held: reads.held,
    shown: mapdrawn.size,
    total: only === null ? count : null,
    small: !onrow,
    cut: iscut
  }), "footNote");
  const mapnote = footNote();
  const saidNote = /* @__PURE__ */ __name(() => network.on ? nettold.said : mapnote, "saidNote");
  const branchfindings = branchFindings(index, checking);
  const boardwords = useArrangeSaid(labels, {
    chosen: arranged.chosen.arrangement,
    count: countOn(tree, only, count),
    reading: [reads.reading, network.waits].includes(true),
    note: saidNote(),
    told: alone.left !== null
  }, announce);
  const top = topLevel(maptree, only);
  const levels = useMemo(() => Math.max(top, deepestLevel(maptree, mapitems)), [maptree, mapitems, top]);
  const heads = useMemo(
    // A board has no column for a level, and the network no level.
    () => footed ? [] : columnHeads(levels, framework.taxonomies, framework.taxonomyfallback, rtl, void 0, top),
    [footed, levels, framework.taxonomies, framework.taxonomyfallback, rtl, top]
  );
  const editLevels = /* @__PURE__ */ __name(() => runAction("fwlevels", null), "editLevels");
  const headsLead = /* @__PURE__ */ __name(() => !stacked && only === null && actionState("fwlevels", contextFor(null)) === "enabled", "headsLead");
  const severalRef = useRef(several);
  severalRef.current = several;
  const pickOnMap = useCallback((id) => severalRef.current.pick(id), []);
  const boxes = [mayPick(multiselect, linking), !network.on].every((is) => is);
  const mapMenu = menuIn(menu, "map");
  const wordsside = useMemo(() => {
    const asked2 = /* @__PURE__ */ __name((id, ask) => {
      const [at, { x, y, zoom }] = [graphRef.current.boxes[itemKey(id)], readViewport()];
      const map = at ? measureMap(canvasRef.current) : null;
      return map !== null && ask({ x: x + at.x * zoom, y: y + at.y * zoom, width: at.width * zoom, height: at.height * zoom }, map);
    }, "asked");
    return {
      read: readViewport,
      subscribe: viewfeed.subscribe,
      /**
       * Whether it is over the card.
       *
       * @param {number} id The competency, or ROOT.
       * @returns {boolean} Whether it is.
       */
      over: /* @__PURE__ */ __name((id) => asked2(id, (card, map) => wordsOver(card, map, rtl)), "over"),
      /**
       * Whether it ends at the card's far side.
       *
       * @param {number} id The competency, or ROOT.
       * @returns {boolean} Whether it does.
       */
      back: /* @__PURE__ */ __name((id) => asked2(id, (card, map) => wordsBack(card, map.view.width, rtl)), "back")
    };
  }, [readViewport, viewfeed.subscribe, rtl]);
  const canvasActions = useMemo(
    () => ({
      labels,
      pagesize,
      rtl,
      step,
      coarse: rowroom.coarse,
      onrow,
      toggle: toggleOnMap,
      loadMore: loadMoreOnMap,
      hover: onMapHover,
      multiselect: boxes,
      pick: pickOnMap,
      linking: link.kind,
      side: wordsside,
      empty: emptiness.map
    }),
    [
      labels,
      pagesize,
      rtl,
      step,
      rowroom.coarse,
      onrow,
      toggleOnMap,
      loadMoreOnMap,
      onMapHover,
      boxes,
      pickOnMap,
      link.kind,
      wordsside,
      emptiness.map
    ]
  );
  const cardTools = useMemo(
    () => ({ toolsFor: mapToolsFor, menuOpen: mapMenu, press: onMapTool }),
    [mapToolsFor, mapMenu, onMapTool]
  );
  const linkPress = /* @__PURE__ */ __name((id, pane, next) => {
    const read = readLinkPress(pressed.current, next, { on: link.on(), chosen: link.first() !== null, still: hand.still() });
    if (read === null) {
      return false;
    }
    pressed.current = pressAfter(pressed.current, next);
    hand.pressed(next);
    if (read === "press") {
      activate(id, pane);
    } else if (read === "strayed") {
      link.remind();
    }
    return true;
  }, "linkPress");
  const takeLink = /* @__PURE__ */ __name((id, pane, event) => !ownsPress(event.target) && linkPress(id, pane, pressOf(id, event)), "takeLink");
  const connector = useConnector(canvasRef, link.searching === "line", {
    drawn: panes.map,
    joins: reparents,
    laid: `${layout} ${stacked} ${expanded} ${mapshape}`,
    rtl,
    itemOf,
    read: readViewport,
    verdict: link.verdict,
    drop: link.drop,
    giveUp: link.giveUp,
    close: link.closed,
    /**
     * Where the cards are.
     *
     * @returns {object} The places, by key.
     */
    boxes: /* @__PURE__ */ __name(() => graphRef.current.boxes, "boxes"),
    /**
     * Move the map.
     *
     * @param {object} view Where to.
     * @returns {void}
     */
    move: /* @__PURE__ */ __name((view) => {
      flow.setViewport(view).catch(() => null);
    }, "move"),
    /**
     * Begin a line from an item.
     *
     * @param {number} id The competency, or ROOT.
     * @returns {boolean} Whether there is one.
     */
    draw: /* @__PURE__ */ __name((id) => {
      lines.close();
      return link.draw(id);
    }, "draw")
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
    lands: /* @__PURE__ */ __name((element) => glide.land(element.dataset.id ?? null), "lands"),
    /**
     * The item a card draws.
     *
     * @param {HTMLElement} element The card.
     * @returns {number|null} The competency, ROOT for the framework.
     */
    idOf: /* @__PURE__ */ __name((element) => itemOf(element.dataset.id ?? ""), "idOf"),
    /**
     * Press it.
     *
     * @param {number} id The competency, or ROOT.
     * @param {object} up Where and when it was let go of.
     * @returns {void}
     */
    press: /* @__PURE__ */ __name((id, up) => {
      lines.close();
      linkPress(id, "map", { id, ...up, linking: true });
    }, "press")
  });
  useLinkPress(listRef, linkview.pressed.outline, {
    item: ROW_SELECTOR,
    /**
     * The item a row draws.
     *
     * @param {HTMLElement} element The row.
     * @returns {number|null} The competency, ROOT for the framework.
     */
    idOf: /* @__PURE__ */ __name((element) => itemOf(element.dataset.key ?? ""), "idOf"),
    /**
     * Press it.
     *
     * @param {number} id The competency, or ROOT.
     * @param {object} up Where and when it was let go of.
     * @returns {void}
     */
    press: /* @__PURE__ */ __name((id, up) => linkPress(id, "outline", { id, ...up, linking: true }), "press")
  });
  const outlineActions = {
    /**
     * Select the competency of a row, or pick it when a key held says so; a "load more" row does neither.
     *
     * @param {object} row The row.
     * @param {object} event The click.
     * @returns {void}
     */
    activate: /* @__PURE__ */ __name((row, event) => {
      if (row.kind !== "more" && !takeLink(row.id, "outline", event) && !pickClick(row.id, "outline", event)) {
        notePress(row.id, event);
        activate(row.id, "outline");
      }
    }, "activate"),
    /**
     * Edit the item of a row double-clicked.
     *
     * @param {object} row The row.
     * @param {object} event The double click.
     * @returns {void}
     */
    doubleClick: /* @__PURE__ */ __name((row, event) => onDouble(row.id, event), "doubleClick"),
    /**
     * Open the menu of a row right-clicked.
     *
     * @param {object} row The row.
     * @param {object} event The right click.
     * @returns {void}
     */
    rightClick: /* @__PURE__ */ __name((row, event) => onContext(row.id, "outline", event.currentTarget, event), "rightClick"),
    grab: drag.press,
    /**
     * Take the pointer coming to a row or leaving it.
     *
     * @param {number} id The competency, or ROOT.
     * @param {boolean} on Whether it came.
     * @returns {void}
     */
    hover: /* @__PURE__ */ __name((id, on) => hoverItem(id, "outline", on), "hover"),
    /**
     * Take a press on a row's toolbar.
     *
     * @param {number} id The competency, or ROOT.
     * @param {string} action The action, or `menu`.
     * @param {object} event The click.
     * @returns {void}
     */
    press: /* @__PURE__ */ __name((id, action, event) => onTool(id, "outline", action, event), "press"),
    toggle,
    /**
     * Load a branch's next page and move the focus to its first new item.
     *
     * @param {number} parent The branch.
     * @returns {void}
     */
    loadMore: /* @__PURE__ */ __name((parent) => loadMoreAndFocus(parent, outlineStop), "loadMore"),
    expandAll,
    collapseAll: collapseEverything,
    /**
     * Walk the outline with the tree's keys.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    onKeyDown: /* @__PURE__ */ __name((event) => walk(event, outlineStop, ROW_SELECTOR, "outline"), "onKeyDown"),
    /**
     * Note that the focus is in the outline, then follow its Tab stop.
     *
     * @param {object} event The focus event.
     * @returns {void}
     */
    onFocus: /* @__PURE__ */ __name((event) => {
      arrive("outline");
      outlineStop.onFocus(event);
    }, "onFocus"),
    onBlur: outlineStop.onBlur,
    toggleDisplay,
    pick: several.pick
  };
  const outlineEditor = /* @__PURE__ */ __name(() => {
    if (editor && editor.mode === "rename") {
      const renamedid = editor.id;
      const renamed = tree.nodes[renamedid];
      const row = rows.find((item) => item.key === competencyKey(renamedid));
      if (renamed && row) {
        return { key: row.key, replace: true, node: /* @__PURE__ */ jsxDEV(
          Editor,
          {
            labels,
            mode: "rename",
            label: fill(labels.hubv2_editor_rename, renamed.shortname),
            level: row.level,
            narrow: rowroom.narrow,
            initialname: renamed.shortname,
            initialidnumber: "",
            onSave: (name) => saveRename(renamedid, name),
            onCancel: closeEditor
          },
          `rename-${renamedid}`,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
            lineNumber: 6511,
            columnNumber: 21
          }
        ) };
      }
    } else if (editor) {
      const parentkey = parentKey(editor.parent);
      const parentrow = rows.find((item) => item.key === parentkey);
      const slot = editorSlot(rows, parentkey, editor.after === null ? null : competencyKey(editor.after));
      if (parentrow && slot) {
        const siblings = (tree.branches[editor.parent]?.ids ?? []).map((id) => tree.nodes[id]?.idnumber ?? "");
        const taken2 = Object.values(tree.nodes).map((known2) => known2.idnumber);
        const { parent, after } = editor;
        return { key: slot, replace: false, node: /* @__PURE__ */ jsxDEV(
          Editor,
          {
            labels,
            mode: "create",
            label: fill(labels.hubv2_editor_new, parentrow.name),
            level: parentrow.level + 1,
            narrow: rowroom.narrow,
            initialname: "",
            initialidnumber: suggestIdnumber(siblings, taken2),
            onSave: (name, idnumber) => saveCreate(parent, after, name, idnumber),
            onCancel: closeEditor
          },
          `create-${editor.serial}`,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
            lineNumber: 6526,
            columnNumber: 21
          }
        ) };
      }
    }
    return null;
  }, "outlineEditor");
  const entryOf = /* @__PURE__ */ __name((view) => ({
    id: view.spec.id,
    // The one action whose words hold a number.
    label: view.spec.id === "pickagain" ? fillCount(labels, view.spec.label, several.last()) : labels[view.spec.label],
    icon: view.spec.icon,
    turns: view.spec.turns,
    shortcut: view.spec.shortcut
  }), "entryOf");
  const actsAlone = /* @__PURE__ */ __name((id) => id !== ROOT && picked.ids.some((other) => other !== id), "actsAlone");
  const menuItems = /* @__PURE__ */ __name((id) => {
    const [first, ...rest] = itemsOf(menuActions(id));
    if (!first || !actsAlone(id)) {
      return first ? [first, ...rest] : [];
    }
    const only2 = { ...first, heading: fill(labels.hubv2_bulk_only, nameOfItem(id) ?? "") };
    return pickedset.has(id) ? [
      { id: TO_THE_DOCK, label: fill(labels.hubv2_bulk_act, String(picked.ids.length)), icon: "fa-list-check" },
      { ...only2, separator: true },
      ...rest
    ] : [only2, ...rest];
  }, "menuItems");
  const menuName = /* @__PURE__ */ __name((id, name) => fill(actsAlone(id) && !pickedset.has(id) ? labels.hubv2_bulk_only : labels.hubv2_actionsof, name), "menuName");
  const focusDock = /* @__PURE__ */ __name(() => {
    setMenu(null);
    const options = { focusVisible: true };
    rootRef.current?.querySelector(DOCK_ACTION)?.focus(options);
  }, "focusDock");
  const itemsOf = /* @__PURE__ */ __name((views2) => views2.map((view, index2, all) => ({
    id: view.spec.id,
    label: labels[view.spec.label],
    icon: view.spec.icon,
    turns: view.spec.turns,
    shortcut: view.spec.shortcut,
    disabled: view.state === "disabled",
    danger: view.spec.danger,
    separator: index2 > 0 && all[index2 - 1].spec.group !== view.spec.group
  })), "itemsOf");
  const silent = /* @__PURE__ */ __name(() => "", "silent");
  const walkwords = walkWords(labels, mapway, means);
  const aria = useMemo(() => ({
    // Both, because the library shows keyboardDisabled's text when its own keyboard is off
    // (nodesFocusable false); every node's aria-describedby points at it.
    "node.a11yDescription.default": walkwords,
    "node.a11yDescription.keyboardDisabled": walkwords,
    // Spoken when a node is moved by the arrow keys, which a node that cannot be dragged never is.
    "node.a11yDescription.ariaLiveMessage": silent,
    "minimap.ariaLabel": labels.hubv2_minimap,
    "handle.ariaLabel": labels.hubv2_a11y_handle
  }), [labels, walkwords]);
  const node = selected !== null ? tree.nodes[selected] ?? null : null;
  const nameOfItem = /* @__PURE__ */ __name((id) => id === ROOT ? framework.shortname : tree.nodes[id]?.shortname, "nameOfItem");
  const openMenuOf = /* @__PURE__ */ __name(() => menu && panes[menu.pane] ? nameOfItem(menu.id) : void 0, "openMenuOf");
  const confirmCount = /* @__PURE__ */ __name((kind, count2) => {
    const { competencyid, cells } = usageRef.current;
    const cell = cells[kind];
    if (competencyid !== null && cell?.status === "ready" && cell.list && (cell.list.total !== count2.total || cell.list.partial !== count2.partial)) {
      loadSelection(competencyid);
    }
  }, "confirmCount");
  const barLayers = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Fragment, { children: [
    barlayer === "menu" && menubutton.current ? /* @__PURE__ */ jsxDEV(
      Menu,
      {
        label: fill(labels.hubv2_actionsof, framework.shortname),
        items: menuItems(ROOT),
        anchor: menubutton.current,
        pane: null,
        rtl,
        mac,
        onRun: (id) => runFromBar(id, OPENS.includes(id) ? "structure" : "menu"),
        onClose: (outside) => outside ? setBarlayer(null) : leaveBar("menu")
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 6679,
        columnNumber: 17
      }
    ) : null,
    barlayer === "structure" && namebutton.current ? /* @__PURE__ */ jsxDEV(
      StructurePicker,
      {
        labels,
        structures: props.structures,
        place: contextName(labels, props.context),
        shown: { ...framework, competencycount: count },
        id: pickerid,
        anchor: namebutton.current,
        rtl,
        mac,
        pickerRef: picker,
        message: lastMessage,
        menuOf: (item) => itemsOf(menuActionsFor(contextOf(contextFor(null), item, framework.id))),
        onAct: (id, item) => OPENS.includes(id) ? runFromBar(id, "structure", item) : runAction(id, null, item),
        onShown: learn,
        onGone: leaveGone,
        onClose: () => setBarlayer(null),
        onChoose: (id) => {
          leaveBar("structure");
          places.show(id, { from: "structure" });
        },
        onNew: () => runFromBar("fwnew", "structure"),
        onImport: () => runFromBar("fwimport", "structure")
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 6691,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 6677,
    columnNumber: 9
  }), "barLayers");
  const tools = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-bartools", children: [
    /* @__PURE__ */ jsxDEV(
      LensButton,
      {
        labels,
        lens,
        measure,
        offered: offeredlenses,
        asked: question !== null || palette,
        rtl,
        mac,
        buttonRef: lensButton,
        onLens: changeLens,
        onMeasure: changeMeasure,
        simulate: simulateItem,
        onSimulate: toggleSimulation
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 6726,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV(
      CheckButton,
      {
        labels,
        findings: facts.findings,
        open: checker,
        buttonRef: checkButton,
        onToggle: () => checker ? closeChecker() : openChecker()
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 6729,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-tool-sep", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 6731,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: commandsbutton,
        type: "button",
        className: `${BAR_TIP} local-dimensions-hubv2-iconbtn local-dimensions-hubv2-bartool`,
        "data-dim-tip": `${labels.hubv2_commands} (${shortcutCaps(PALETTE_SHORTCUT, mac).join(mac ? "" : "+")})`,
        "aria-label": labels.hubv2_commands,
        "aria-haspopup": "dialog",
        "aria-keyshortcuts": ariaShortcut(PALETTE_SHORTCUT, mac),
        onClick: () => {
          setMenu(null);
          setPalette(true);
        },
        children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-terminal", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 6745,
          columnNumber: 17
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 6732,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: `${BAR_TIP} local-dimensions-hubv2-iconbtn local-dimensions-hubv2-bartool`,
        "data-dim-tip": `${labels.hubv2_keys} (?)`,
        "aria-label": labels.hubv2_keys,
        "aria-haspopup": "dialog",
        "aria-keyshortcuts": "?",
        onClick: () => {
          setMenu(null);
          runAction("shortcuts", null);
        },
        children: /* @__PURE__ */ jsxDEV("i", { className: iconClass(specOf("shortcuts")), "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 6759,
          columnNumber: 17
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 6747,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: `${BAR_TIP} local-dimensions-hubv2-iconbtn local-dimensions-hubv2-bartool`,
        "data-dim-tip": expanded ? labels.hubv2_restoreview : labels.hubv2_expandview,
        "aria-label": labels.hubv2_expandview,
        "aria-pressed": expanded,
        onClick: () => runAction(expanded ? "restoreview" : "expandview", null),
        children: /* @__PURE__ */ jsxDEV("i", { className: `fa ${expanded ? "fa-compress" : "fa-expand"}`, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 6769,
          columnNumber: 17
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 6761,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 6725,
    columnNumber: 9
  }), "tools");
  const offeredNow = /* @__PURE__ */ __name((id) => actionState(id, wholetree), "offeredNow");
  const viewOptions = /* @__PURE__ */ __name(() => {
    if (!stacked) {
      return null;
    }
    const viewfacts = {
      labels,
      lens,
      measure,
      simulate: simulateItem,
      findings: facts.findings,
      display: panes.outline ? display : null,
      arrangement: panes.map && count > 0 ? arrangement : null,
      several: picksNow() ? several.mode : null,
      stateOf: offeredNow,
      context: {
        name: contextName(labels, props.context),
        icon: props.context.type === "system" ? "fa-globe" : "fa-folder",
        locked: props.context.locked
      }
    };
    return /* @__PURE__ */ jsxDEV(
      BarMenu,
      {
        facts: viewfacts,
        offered: offeredlenses,
        open: barlayer === "view",
        rtl,
        mac,
        buttonRef: viewbutton,
        onOpen: (open) => {
          setMenu(null);
          setBarlayer(open ? "view" : null);
        },
        run: {
          lens: changeLens,
          measure: changeMeasure,
          display: toggleDisplay,
          /**
           * Open what an item names, or run its action.
           *
           * @param {string} id The item.
           * @returns {void}
           */
          action: /* @__PURE__ */ __name((id) => {
            if (id === "context") {
              setBarlayer("context");
            } else if (id === "commands") {
              setPalette(true);
            } else if (id === "several") {
              pickSeveral();
            } else if (id === "simulate") {
              toggleSimulation();
            } else {
              runAction(id, null);
            }
          }, "action")
        }
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 6801,
        columnNumber: 13
      }
    );
  }, "viewOptions");
  const linksWindow = /* @__PURE__ */ __name(() => links.layer ? /* @__PURE__ */ jsxDEV(
    LinksWindow,
    {
      labels,
      rtl,
      name: links.layer.name,
      session: links.layer.session,
      access: usage.state.access,
      courseoutcomes: props.courseoutcomes,
      moduleoutcomes: props.moduleoutcomes,
      onClose: links.close,
      onLostFocus: () => ruleHost.current?.back(links.layer?.id ?? ROOT)
    },
    links.layer.serial,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 6839,
      columnNumber: 9
    }
  ) : null, "linksWindow");
  const keysWindow = /* @__PURE__ */ __name(() => keylist ? /* @__PURE__ */ jsxDEV(
    ShortcutsWindow,
    {
      labels,
      viewer: { canmanage: framework.canmanage, mac, rtl, pointer: area.offered },
      onClose: () => setKeylist(null),
      onLostFocus: restoreFocus
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 6859,
      columnNumber: 9
    }
  ) : null, "keysWindow");
  const overlays = /* @__PURE__ */ __name(() => {
    const menuname = openMenuOf();
    const movednode = moveto;
    const offered = palette ? actionsFor(["node", "framework", "link", "workspace", "structures"], selectedcontext) : [];
    const onthis = /* @__PURE__ */ __name((view) => view.spec.scope === "node" || view.spec.scope === "framework", "onthis");
    const enabled = offered.filter((view) => view.state === "enabled");
    return /* @__PURE__ */ jsxDEV(Fragment, { children: [
      menu && menuname !== void 0 ? /* @__PURE__ */ jsxDEV(
        Menu,
        {
          label: menuName(menu.id, menuname),
          items: withDetails(labels, menuItems(menu.id), stacked),
          anchor: menu.anchor,
          at: menu.at,
          pane: menu.pane === "outline" ? listRef.current : canvasRef.current,
          rtl,
          mac,
          onRun: (id) => {
            if (id === TO_THE_DOCK) {
              focusDock();
              return;
            }
            closeMenu();
            if (id === SEE_DETAILS) {
              seeDetailsOf(menu.id);
              return;
            }
            runAction(id, menu.id === ROOT ? null : menu.id);
          },
          onClose: closeMenu
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 6888,
          columnNumber: 21
        }
      ) : null,
      barLayers(),
      panelSheet(),
      palette ? /* @__PURE__ */ jsxDEV(
        Palette,
        {
          labels,
          mac,
          frameworkid: framework.id,
          actionstitle: fill(labels.hubv2_palette_on, node ? node.shortname : framework.shortname),
          actions: enabled.filter(onthis).map(entryOf),
          commands: enabled.filter((view) => !onthis(view)).map(entryOf),
          onRun: (id, hit) => {
            setPalette(false);
            if (hit) {
              revealItem(hit);
            } else {
              runAction(id, selectedRef.current);
            }
          },
          onClose: () => setPalette(false),
          onLostFocus: restoreFocus
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 6915,
          columnNumber: 21
        }
      ) : null,
      keysWindow(),
      form ? /* @__PURE__ */ jsxDEV(
        FormWindow,
        {
          ...form,
          labels,
          onSaved: (answer, late) => {
            if (formRef.current === form) {
              showForm(null);
            }
            form.saved(answer, late);
          },
          onClose: () => showForm(null),
          onUnread: form.unread,
          onLostFocus: () => giveFocusBack({ kind: "layer" }, form.item)
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 6936,
          columnNumber: 21
        }
      ) : null,
      movednode ? /* @__PURE__ */ jsxDEV(
        MoveDialog,
        {
          labels,
          tree,
          subjects: movesubjects,
          frameworkid: framework.id,
          frameworkname: framework.shortname,
          rtl,
          pagesize,
          canpick: panes.map,
          loadBranch: (parent, more) => track("children", loadPage(parent, more)),
          read: readPlaces,
          question: question ? { place: question.ask.place, rules: question.rules } : null,
          onPick: () => {
            closeMoveDialog("picked");
            whenMoveGone().then(() => link.pick(movednode.id)).catch(notifyError);
          },
          onCommit: (place, agreed) => commitMove(movednode.id, place, agreed),
          onClose: () => {
            closeMoveDialog("unanswered");
            link.closed();
          },
          onLostFocus: () => giveFocusBack(
            { kind: "layer" },
            nearest(link.goesOnFrom(movednode.id))
          ),
          returnTo: link.searching === "button" ? "opener" : "item",
          onTarget: onMoveTarget
        },
        dialogueKey(question),
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 6952,
          columnNumber: 21
        }
      ) : null,
      bulksubjects.length > 0 ? /* @__PURE__ */ jsxDEV(
        MoveDialog,
        {
          labels,
          tree,
          subjects: bulksubjects,
          along: picked.ids.length - bulksubjects.length,
          outofsight: new Set(picked.ids.filter((id) => !isSeen(id))),
          frameworkid: framework.id,
          frameworkname: framework.shortname,
          rtl,
          pagesize,
          canpick: false,
          loadBranch: (parent, more) => track("children", loadPage(parent, more)),
          read: readPlaces,
          onPick: runs.close,
          onCommit: runs.move,
          onClose: runs.close,
          onLostFocus: restoreFocus,
          returnTo: "opener"
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 6987,
          columnNumber: 21
        }
      ) : null,
      usageWindow !== null && node ? /* @__PURE__ */ jsxDEV(
        UsageWindow,
        {
          labels,
          rtl,
          competency: node,
          kind: usageWindow,
          kinds: offeredKinds(usage.state.access),
          counts: {
            courses: usage.state.cells.courses?.list,
            activities: usage.state.cells.activities?.list,
            templates: usage.state.cells.templates?.list
          },
          withheld: withheldLines(usage.state.access),
          scoped: isScoped(usage.state.access),
          onCount: confirmCount,
          onAccess: usage.tell,
          onClose: () => setUsageWindow(null),
          onLostFocus: () => {
            const number = document.querySelector(`#${PANEL_ID} button[data-kind="${usageWindow}"]`);
            const place = number ?? side.refs.name.current;
            if (place) {
              place.focus();
            } else {
              restoreFocus();
            }
          }
        },
        node.id,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 7008,
          columnNumber: 21
        }
      ) : null,
      bulk?.kind === "appearance" ? /* @__PURE__ */ jsxDEV(
        AppearanceWindow,
        {
          labels,
          subjects: bulk.ids.flatMap((id) => tree.nodes[id] ? [{ node: tree.nodes[id], shown: isSeen(id) }] : []),
          one: bulk.one,
          options: props.appearance ?? { tag1: [], tag2: [], type: [] },
          onCommit: runs.dress,
          onClose: runs.close,
          onFullForm: () => {
            const whole = tree.nodes[bulk.ids[0]];
            runs.close();
            openForm(whole, null, FORM_SECTION);
          },
          onLostFocus: () => bulk.one ? giveFocusBack({ kind: "layer" }, itemKey(bulk.ids[0])) : restoreFocus()
        },
        bulk.serial,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 7038,
          columnNumber: 21
        }
      ) : null,
      deletion.layer ? /* @__PURE__ */ jsxDEV(
        DeletionQuestion,
        {
          labels,
          layer: deletion.layer,
          onAgain: deletion.again,
          onAgree: deletion.agree,
          onDismiss: deletion.dismiss,
          onLeaveFor: deletion.leaveFor,
          onLostFocus: restoreFocus
        },
        deletion.layer.serial,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 7055,
          columnNumber: 21
        }
      ) : null,
      addquestion.layer,
      rules.layer ? /* @__PURE__ */ jsxDEV(
        RuleWindow,
        {
          labels,
          name: rules.layer.name,
          modules: props.rulesmodules,
          scale: framework.scale.values,
          simulating,
          onRead: rules.read,
          onSave: rules.save,
          onClose: rules.close,
          onLostFocus: () => ruleHost.current?.back(rules.layer?.id ?? ROOT)
        },
        rules.layer.serial,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 7068,
          columnNumber: 21
        }
      ) : null,
      linksWindow(),
      bulk?.kind === "delete" ? /* @__PURE__ */ jsxDEV(
        DeleteDialog,
        {
          labels,
          names: bulk.ids.flatMap((id) => tree.nodes[id] ? [{ id, name: tree.nodes[id].shortname, shown: isSeen(id) }] : []),
          along: Math.max(0, picked.ids.length - bulk.ids.length),
          gone: bulk.gone,
          away: bulk.away,
          summary: bulk.summary,
          busy: bulk.busy,
          changed: bulk.changed,
          onCommit: runs.remove,
          onClose: runs.close,
          onLostFocus: restoreFocus
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 7083,
          columnNumber: 21
        }
      ) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 6886,
      columnNumber: 13
    });
  }, "overlays");
  const moveto = movedid !== null ? tree.nodes[movedid] : void 0;
  const movesubjects = useMemo(() => moveto ? [moveto] : [], [moveto]);
  useClosedOver(movedid !== null && !moveto, () => {
    closeMoveDialog("unanswered");
    link.closed();
  });
  const bulkmoving = bulk?.kind === "move";
  const bulksubjects = useMemo(
    () => bulkmoving ? topmost(tree, picked.ids).map((id) => tree.nodes[id]) : [],
    [bulkmoving, tree, picked]
  );
  const facts = insightFacts(index);
  const offeredlenses = offeredLenses({ current: lens, usagelevel: facts.usagelevel, canmanage: framework.canmanage });
  const wayToNetwork = /* @__PURE__ */ __name((asks) => asks && index !== null && index.pairs.length > 0 && actionState("arrangenetwork", contextFor(null)) === "enabled" ? seeNetwork : null, "wayToNetwork");
  const waySimulated = /* @__PURE__ */ __name((asks = true) => asks && actionState("simulate", contextFor(null)) === "enabled" ? () => runAction("simulate", null) : null, "waySimulated");
  const simulateItem = { on: simulating, usable: waySimulated() !== null };
  const toggleSimulation = /* @__PURE__ */ __name(() => runAction(link.marking() ? "simulatedone" : "simulate", null), "toggleSimulation");
  const legendprops = legend && {
    labels,
    view: legend,
    step,
    listed: filling.content.filling === "list",
    listRef: listButton,
    onList: filling.toggleList,
    onRetry: actions.retryInsights,
    lensRef: lensButton,
    onNetwork: wayToNetwork(lens === "relations"),
    onSimulate: waySimulated(lens === "rules")
  };
  const treeLegend = /* @__PURE__ */ __name(() => legendprops && !panes.map ? /* @__PURE__ */ jsxDEV(TreeLegend, { ...legendprops, folds: textroom.low || textroom.slim }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 7151,
    columnNumber: 11
  }) : null, "treeLegend");
  const wholetree = contextFor(null);
  const loadedids = Object.keys(tree.nodes).map(Number);
  const checkerPanel = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(
    Checker,
    {
      labels,
      state: insightsState,
      told: lens !== "none",
      view: filling.check,
      onTurn: turnCheck,
      frameworkname: framework.shortname,
      canmanage: framework.canmanage,
      touch: rowroom.coarse,
      nameOf: nameById,
      need,
      onFinding: (at) => {
        goToFinding(at, startWalk()).catch(notifyError);
      },
      onAgain: () => {
        loadInsights().catch(notifyError);
      },
      onClose: closeChecker,
      headingRef: fillingHeading
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 7160,
      columnNumber: 9
    }
  ), "checkerPanel");
  const picksPanel = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(
    PicksList,
    {
      labels,
      rows: treeOrder(tree).filter((id) => pickedset.has(id)).map((id) => ({ node: tree.nodes[id], children: tree.nodes[id].haschildren ? childrenOf(tree, id) : null, shown: isSeen(id) })),
      current: (node ?? framework).shortname,
      trail: filling.picktrail,
      usable: boxes,
      onName: (id, trail) => {
        filling.leavePicks(trail);
        revealListed(id);
      },
      onLetGo: several.letGo,
      onCurrent: () => filling.selected("chosen"),
      onHide: stacked ? null : actions.hide,
      onClose: stacked ? putDown : void 0,
      headingRef: fillingHeading,
      hideRef: side.refs.button
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 7188,
      columnNumber: 9
    }
  ), "picksPanel");
  const filled = /* @__PURE__ */ __name(() => {
    if (checker) {
      return { label: labels.hubv2_checker_title, content: checkerPanel() };
    }
    const { content, closeList } = filling;
    if (content.filling === "picks") {
      return { label: fillCount(labels, "hubv2_bulk_selected", picked.ids.length), content: picksPanel() };
    }
    if (content.filling !== "list" || legend === null || lens === "none") {
      return null;
    }
    return { label: legend.list?.title ?? legend.title, content: /* @__PURE__ */ jsxDEV(
      LensList,
      {
        labels,
        lens,
        state: insightsState,
        measure,
        view: legend,
        loaded: loadedids,
        trail: content.trail,
        nameOf: nameById,
        need,
        onName: (id, trail) => {
          filling.leave(trail);
          revealListed(id);
        },
        onRetry: actions.retryInsights,
        onClose: () => closeList(),
        headingRef: fillingHeading
      },
      `${lens} ${measure}`,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 7225,
        columnNumber: 13
      }
    ) };
  }, "filled");
  const wayBack = /* @__PURE__ */ __name(() => {
    switch (leftLast(filling.content)) {
      case "checker":
        return {
          words: facts.findings ? fillCount(labels, "hubv2_check_back", facts.findings) : labels.hubv2_check_back_none,
          onBack: backToFindings
        };
      case "picks":
        return {
          words: fillCount(labels, "hubv2_bulk_back", picked.ids.length),
          /**
           * Go back to them.
           *
           * @returns {void}
           */
          onBack: /* @__PURE__ */ __name(() => filling.back("picks"), "onBack")
        };
      case "list":
        return legend?.list ? {
          words: labels.hubv2_lens_list_back,
          count: legend.list.count,
          /**
           * Go back to it.
           *
           * @returns {void}
           */
          onBack: /* @__PURE__ */ __name(() => filling.back("list"), "onBack")
        } : null;
      default:
        return null;
    }
  }, "wayBack");
  const panel = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(
    Panel,
    {
      labels,
      framework,
      node,
      path: node ? ancestors(tree, node.id).map((id) => tree.nodes[id].shortname) : [],
      usage: usage.state,
      list: kept.list,
      folds: kept.folds,
      related,
      insights: insightsState,
      lenson: lens !== "none",
      actions,
      canhide: !stacked,
      onClose: stacked ? putDown : void 0,
      asrows: boxesAsRows(side.panel.shown),
      astable: listAsTable(side.panel.shown),
      nameRef: side.refs.name,
      hideRef: side.refs.button,
      summaryRef,
      filled: filled(),
      back: wayBack(),
      held: heldpanel,
      sections: sectionsFor(sectionsState, selected),
      onSimulate: waySimulated(),
      simulated: sim && { sim, nameOf: nameNow }
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 7291,
      columnNumber: 9
    }
  ), "panel");
  const panelSide = /* @__PURE__ */ __name(() => stacked ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
    side.drawn ? /* @__PURE__ */ jsxDEV(
      Splitter,
      {
        label: labels.hubv2_resizepanel,
        controls: PANEL_ID,
        side: "end",
        region: "panel-divider",
        width: side.panel.width,
        bounds: side.panel.bounds,
        rtl,
        onWidth: side.panel.resize,
        onReset: () => side.panel.resize(0, true),
        onToggle: () => side.hide("divider"),
        dividerRef: side.refs.divider
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 7327,
        columnNumber: 17
      }
    ) : null,
    side.drawn ? panel() : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-rail", children: /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: side.refs.rail,
        type: "button",
        "data-action": "show-panel",
        className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom",
        "aria-label": labels.hubv2_panel_show,
        "data-dim-tip": labels.hubv2_panel_show,
        onClick: () => side.show(true),
        children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-angles-left local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 7347,
          columnNumber: 25
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 7343,
        columnNumber: 21
      }
    ) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 7342,
      columnNumber: 17
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 7325,
    columnNumber: 9
  }), "panelSide");
  const panelSheet = /* @__PURE__ */ __name(() => side.drawn && sheet.open ? /* @__PURE__ */ jsxDEV(PanelSheet, { label: filled()?.label ?? (node ?? framework).shortname, sheet, onClose: putDown, children: panel() }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 7360,
    columnNumber: 9
  }) : null, "panelSheet");
  const peek = /* @__PURE__ */ __name(() => {
    if (!peeks) {
      return null;
    }
    const seen = framework.visible ? labels["tool_lp:visible"] : labels.hubv2_fw_hidden;
    return /* @__PURE__ */ jsxDEV(
      Peek,
      {
        labels,
        kind: node ? node.taxonomy : labels.central_browseframeworks_framework,
        idnumber: (node ?? framework).idnumber,
        name: (node ?? framework).shortname,
        line: node ? peekLine(labels, usage.state, node.coursecount) : { words: `${seen} \xB7 ${framework.contextname}` },
        back: wayBack(),
        onOpen: () => seeDetails(),
        onRoom: (height) => setCoverroom(peekRoom(height, low, panes.map))
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 7374,
        columnNumber: 13
      }
    );
  }, "peek");
  const lastMessage = /* @__PURE__ */ __name((onRoom) => {
    const { toast } = moves;
    return toast ? /* @__PURE__ */ jsxDEV(
      MoveToast,
      {
        labels,
        toast: { ...toast, undo: offersUndo(toast, simulating) },
        onUndo: () => {
          if (!toast.notice) {
            moves.undo();
            return;
          }
          moves.closeToast(false);
          toast.notice.back();
          toast.notice.undo?.();
        },
        onAgain: (lost) => {
          moves.again(lost);
          giveFocusBack({ kind: "layer" }, itemKey("ask" in lost ? lost.ask.id : lost.a));
        },
        onClose: () => {
          const place = focusPlace(document.activeElement, rootRef.current);
          moves.closeToast();
          if (toast.notice) {
            toast.notice.back();
          } else if (place === "toast" || place === "nothing") {
            restoreFocus();
          }
        },
        onTold: () => moves.closeToast(false),
        onRoom,
        onPressed: messagePressed
      },
      (toast.standing[0] ?? toast).serial,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 7396,
        columnNumber: 13
      }
    ) : null;
  }, "lastMessage");
  const message = /* @__PURE__ */ __name((pane) => {
    const { out, toast } = moves;
    if (panes.outline !== (pane === "outline") || toast && barlayer === "structure") {
      return null;
    }
    if (!toast) {
      const waits = relations.slowly || (panes.outline ? "" : out?.words ?? "");
      return waits === "" ? null : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--told", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-movetoast-text", children: waits }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 7449,
        columnNumber: 21
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 7448,
        columnNumber: 17
      });
    }
    return lastMessage((height) => {
      setMessageroom(height);
      if (height === 0) {
        setLanded(null);
      }
    });
  }, "message");
  const dragging = /* @__PURE__ */ __name(() => {
    const source = dragged ? tree.nodes[dragged.id] : void 0;
    const why = barred === "picks" ? labels.hubv2_drag_picked : moves.out?.words || labels.hubv2_moving;
    if (dragged && source) {
      return /* @__PURE__ */ jsxDEV(
        DragLayer,
        {
          labels,
          layerRef: dragLayer,
          place: drag.place,
          copy: {
            name: source.shortname,
            band: bandOf(source),
            children: source.haschildren ? childrenOf(tree, source.id) : 0
          },
          words: dropWords(labels, dragged.target, nameNow),
          refused: dragged.target.kind === "refused"
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 7470,
          columnNumber: 17
        }
      );
    }
    return barred === "picks" || barred && moves.working ? /* @__PURE__ */ jsxDEV(DragLayer, { labels, layerRef: dragLayer, place: drag.place, copy: null, words: why, refused: false }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 7480,
      columnNumber: 15
    }) : null;
  }, "dragging");
  const areaTool = /* @__PURE__ */ __name(() => multiselect && area.offered ? { on: area.on, usable: boxes } : null, "areaTool");
  const relateTool = /* @__PURE__ */ __name(() => framework.canmanage ? { on: pairing, usable: count > 0 } : null, "relateTool");
  const waysMenu = /* @__PURE__ */ __name(() => ({
    items: arrangeMenu({ labels, arrangement, stateOf: offeredNow }),
    asked: question !== null || palette,
    mac,
    /**
     * Run what was chosen.
     *
     * @param {string} id The action.
     * @returns {void}
     */
    onRun: /* @__PURE__ */ __name((id) => runAction(id, null), "onRun")
  }), "waysMenu");
  const treeLine = /* @__PURE__ */ __name(() => panes.map ? null : lines.atfoot, "treeLine");
  const undoMade = /* @__PURE__ */ __name((pair) => {
    relations.write(undoOf(made, pair, selectedRef.current)).catch(notifyError);
  }, "undoMade");
  const madelist = {
    rtl,
    canmanage: framework.canmanage,
    out: relations.out,
    onGo: lines.goTo,
    onUndo: undoMade,
    onPressed: messagePressed,
    names: {
      /**
       * How a competency of the list is known.
       *
       * @param {number} id The competency.
       * @returns {object} Its name as it was related, and its ID number.
       */
      of: /* @__PURE__ */ __name((id) => ({
        name: made.find(({ names: names2 }) => names2[id])?.names[id] ?? nameNow(id),
        idnumber: (tree.nodes[id] ?? link.known(id))?.idnumber ?? ""
      }), "of"),
      failed: false,
      /**
       * Nothing is read for them.
       *
       * @returns {void}
       */
      retry: /* @__PURE__ */ __name(() => void 0, "retry")
    }
  };
  const capsuleRoom = /* @__PURE__ */ __name((place, height) => {
    if (place !== "foot") {
      setLinkroom(height);
    } else {
      setCoverroom(height === 0 || stacked ? height : height + DOCK_STANDS);
    }
  }, "capsuleRoom");
  const simulatedList = /* @__PURE__ */ __name((simulated) => ({
    rtl,
    sim: simulated,
    nameOf: nameNow,
    onGo: lines.goTo,
    /**
     * A competency's parent.
     *
     * @param {number} id The competency.
     * @returns {number|null} The parent, null for a top-level one.
     */
    parentOf: /* @__PURE__ */ __name((id) => tree.nodes[id]?.parentid || null, "parentOf"),
    /**
     * How many of a competency's children are not loaded.
     *
     * @param {number} id The competency.
     * @returns {number} The number.
     */
    unreadOf: /* @__PURE__ */ __name((id) => unreadOf(tree, id), "unreadOf"),
    /**
     * Whether a competency's children are drawn anywhere, and what loads more of them after them.
     *
     * @param {number} id The competency.
     * @returns {boolean} Whether they are.
     */
    isOpen: /* @__PURE__ */ __name((id) => tree.branches[id]?.ids.some(isSeen) === true, "isOpen"),
    /**
     * Whether the person may change a competency's rule.
     *
     * @param {number} id The competency.
     * @returns {boolean} Whether they may.
     */
    mayset: /* @__PURE__ */ __name((id) => actionState("rule", contextFor(id)) === "enabled", "mayset"),
    /**
     * Mark one, as a press on it does.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    onMark: /* @__PURE__ */ __name((id) => {
      link.press(id, "outline");
    }, "onMark"),
    /**
     * Open the window of its rule.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    onRule: /* @__PURE__ */ __name((id) => runAction("rule", id), "onRule")
  }), "simulatedList");
  const simCapsule = /* @__PURE__ */ __name((place) => place !== linkview.place || !link.simulating || !simulation.drawn ? null : /* @__PURE__ */ jsxDEV(
    SimCapsule,
    {
      labels,
      place,
      mode: link.simulating,
      says: simulation.drawn.says,
      brief: simulation.drawn.brief,
      slim: textroom.slim,
      whole: simulation.drawn.whole,
      refused: link.refused,
      of: node?.haschildren && simulation.hasRule(node.id) ? node.shortname : null,
      waits: drawingwaits,
      low: lowmap || textroom.low,
      input,
      onClear: link.clearMarks,
      onDone: () => link.end(),
      list: simulatedList(simulation.drawn.sim),
      onRoom: (height) => capsuleRoom(place, height)
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 7623,
      columnNumber: 13
    }
  ), "simCapsule");
  const linkCapsule = /* @__PURE__ */ __name((place) => !pairing || place !== linkview.place ? simCapsule(place) : /* @__PURE__ */ jsxDEV(
    LinkCapsule,
    {
      labels,
      rtl,
      place,
      kind: link.kind ?? "relate",
      onKind: link.turn,
      stacked,
      name: link.name,
      refused: link.refused,
      note: linkNote({
        relates: !reparents,
        status: insightsState.status,
        known: index !== null,
        waits: drawingwaits,
        many: panes.map && !everyline,
        board
      }),
      low: lowmap,
      input,
      draws: pointed === "draw",
      again: link.again,
      made,
      list: madelist,
      child: reparents && link.chosen !== null ? {
        onRoot: actionState("moveroot", wholetree) === "enabled" ? () => runAction("moveroot", null) : null,
        onPlaces: link.search
      } : null,
      searching: link.searching !== null,
      search: link.searching === "button" ? linkSearch : null,
      onSearch: link.searching === "button" ? link.closed : link.search,
      onAgain: link.another,
      onRetry: actions.retryInsights,
      onNetwork: wayToNetwork(true),
      onDone: () => link.end(),
      onRoom: (height) => capsuleRoom(place, height)
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 7636,
      columnNumber: 9
    }
  ), "linkCapsule");
  const leaveBranch = /* @__PURE__ */ __name(() => alone.leave("card"), "leaveBranch");
  const closeBranchTold = /* @__PURE__ */ __name(() => {
    alone.close();
    mapStop.focusKey(mapStop.activeRef.current, false);
  }, "closeBranchTold");
  const backAgain = /* @__PURE__ */ __name(() => {
    if (reparents) {
      link.end();
    }
    alone.again();
  }, "backAgain");
  const networkState = /* @__PURE__ */ __name(() => network.stage === "off" || network.stage === "drawn" ? null : /* @__PURE__ */ jsxDEV(
    NetworkState,
    {
      labels,
      stage: network.stage,
      place: statePlace,
      words: nettold.state,
      onRetry: network.retry && (() => {
        alone.owed.current = STOP;
        network.retry?.();
      }),
      onRelate: framework.canmanage ? () => {
        arrangeMap(arranged.kept);
        actIn("map");
        link.begin();
      } : null
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 7701,
      columnNumber: 9
    }
  ), "networkState");
  const cardsBack = /* @__PURE__ */ __name(() => {
    const view = shapeLeft(framework.id, mapshape, mapStop.activeRef.current)?.view;
    const ended = alone.left?.id ?? null;
    const keys = /* @__PURE__ */ new Set([itemKey(selected ?? ROOT), ...ended === null ? [] : [competencyKey(ended)]]);
    return view ? [...keys].flatMap((key) => {
      const card = boxOf(key, view.zoom);
      return card ? [{
        x: card.x * view.zoom + view.x,
        y: card.y * view.zoom + view.y,
        width: Math.max(card.width * view.zoom, TOOLBAR_LEAST),
        height: card.height * view.zoom
      }] : [];
    }) : [];
  }, "cardsBack");
  const branchCapsule = /* @__PURE__ */ __name(() => {
    const { left } = alone;
    const isalone = mapview.only !== null;
    if (!isalone && left === null) {
      return null;
    }
    return /* @__PURE__ */ jsxDEV(
      BranchCapsule,
      {
        labels,
        alone: isalone ? {
          name: alone.name,
          note: left ? leftWords(labels, left).text : aloneNote(labels, { outside: alone.outside, lost: alone.lost ? alone.name : "", findings: branchfindings }),
          onRetry: alone.lost ? alone.retry : null,
          onLeave: leaveBranch
        } : null,
        left: left && {
          ...leftWords(labels, left),
          onBack: backAgain,
          onTold: alone.close,
          onClose: closeBranchTold
        },
        shuns: cardsBack,
        heads: heads.length > 0,
        beside: linkview.head,
        onRoom: setHeadroom
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 7741,
        columnNumber: 13
      }
    );
  }, "branchCapsule");
  const closeLinkSearch = /* @__PURE__ */ __name(() => {
    const { from } = connector;
    const held = document.activeElement?.closest(LINK_SEARCH);
    link.closed();
    if (link.searching === "line" && from !== null && held) {
      giveFocusBack({ kind: "layer" }, competencyKey(from));
    }
  }, "closeLinkSearch");
  const linkSearch = /* @__PURE__ */ __name((anchor) => /* @__PURE__ */ jsxDEV(
    LinkSearch,
    {
      labels,
      rtl,
      frameworkid: framework.id,
      anchor,
      chosen: link.chosen,
      name: link.name,
      related: (id) => partners.has(id),
      text: link.typed(),
      onText: link.type,
      onHit: link.hit,
      onClose: closeLinkSearch
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 7781,
      columnNumber: 9
    }
  ), "linkSearch");
  const linkLine = /* @__PURE__ */ __name(() => connector.from === null || !pairing ? null : /* @__PURE__ */ jsxDEV(
    ConnectorLayer,
    {
      labels,
      kind: link.kind ?? "relate",
      nameOf: nameNow,
      aim: connector.aim,
      rests: link.searching === "line",
      layerRef: connector.layer,
      place: connector.place,
      subscribe: viewfeed.subscribe,
      boxes: graph.boxes,
      children: reparents ? void 0 : linkSearch
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 7790,
      columnNumber: 9
    }
  ), "linkLine");
  const farTools = /* @__PURE__ */ __name(() => {
    const id = selected ?? ROOT;
    if (!hasFoot(id)) {
      return null;
    }
    const held = away ? toolsFor(id, "map", false) : null;
    const card = graph.nodes.find((one) => one.id === itemKey(id))?.data;
    const opens = away ? farOpens(labels, card?.kind === "competency" ? card : void 0, {
      step,
      coarse: rowroom.coarse,
      rtl,
      onrow,
      busy: linking || several.mode || picked.ids.length > 0
    }, toggleOnMap) : null;
    return (held || opens) && {
      name: (node ?? framework).shortname,
      tools: held,
      opens,
      menuopen: menuIn(menu, "map") === id,
      /**
       * Take a press on it.
       *
       * @param {string} action The action, or `menu`.
       * @param {object} event The click.
       * @returns {void}
       */
      onPress: /* @__PURE__ */ __name((action, event) => onTool(id, "map", action, event), "onPress")
    };
  }, "farTools");
  const areaLayer = /* @__PURE__ */ __name(() => touched === null ? null : /* @__PURE__ */ jsxDEV(AreaLayer, { layerRef: area.layer, place: area.place, count: touched.length }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 7828,
    columnNumber: 11
  }), "areaLayer");
  const listsPicks = /* @__PURE__ */ __name(() => filling.content.filling === "picks" && side.drawn, "listsPicks");
  const relatedcount = related.status === "ready" ? related.items.length : null;
  const sitebar = useSiteBar(linkview.stays, expanded, workspacewidth);
  const floats = useFloats(rootRef, stacked, workspacewidth, rtl);
  const widthstyle = {
    [WIDTH_PROPERTY]: `${side.outline.width}px`,
    [PANEL_WIDTH_PROPERTY]: `${side.panel.width}px`,
    [MESSAGE_PROPERTY]: `calc(0.5rem + ${coverroom}px)`,
    [FOOT_PROPERTY]: `${footroom}px`,
    [COVER_PROPERTY]: `${coverroom}px`,
    [SITE_PROPERTY]: `${sitebar}px`,
    [FLOATS_PROPERTY]: `${floats}px`,
    [LINK_PROPERTY]: linkview.lower
  };
  const states = [
    [linking, "local-dimensions-hubv2-linking"],
    [connector.held, "local-dimensions-hubv2-connecting"],
    [linking && lines.open !== null, "local-dimensions-hubv2-lineopen"],
    [picked.ids.length > 0, "local-dimensions-hubv2-haspicks"],
    [several.mode, "local-dimensions-hubv2-severalon"],
    [area.on, "local-dimensions-hubv2-areaon"],
    [touched !== null, "local-dimensions-hubv2-areadraws"],
    [side.stacked, "local-dimensions-hubv2-stacked"],
    [expanded, "local-dimensions-hubv2-expanded"],
    [editor !== null, "local-dimensions-hubv2-editing"]
  ];
  const rootclasses = [
    "local-dimensions-hubv2-layout",
    LAYOUT_CLASSES[layout],
    ...states.filter(([on]) => on).map(([, name]) => name)
  ];
  const isQuiet = /* @__PURE__ */ __name(() => network.on && selected !== null && mapdrawn.has(selected), "isQuiet");
  const workspace = /* @__PURE__ */ jsxDEV("div", { className: rootclasses.join(" "), style: widthstyle, ref: rootRef, onKeyDown: onRootKeyDown, children: [
    /* @__PURE__ */ jsxDEV(
      Bar,
      {
        labels,
        context: props.context,
        rtl,
        stacked,
        weight: `${layout} ${lens}`,
        buttons: barbuttons,
        layer: barlayer,
        onLayer: setBarlayer,
        onContext: places.goTo,
        search: { frameworkid: framework.id, onChoose: actions.reveal },
        structure: /* @__PURE__ */ jsxDEV(
          StructureButton,
          {
            labels,
            structure: { ...framework, count },
            canmanage: framework.canmanage,
            linking,
            layer: barlayer,
            pickerid,
            buttons: barbuttons,
            onPicker: () => toggleBar("structure"),
            onMenu: () => toggleBar("menu"),
            onEdit: () => runFromBar("fwedit", "structure")
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
            lineNumber: 7880,
            columnNumber: 21
          }
        ),
        views: /* @__PURE__ */ jsxDEV(
          ViewSwitch,
          {
            labels,
            layout,
            stacked,
            onView: views.switchTo,
            onAgain: (view) => showForPress(view === "outline" ? null : canvasRef.current, low, input.keys())
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
            lineNumber: 7893,
            columnNumber: 24
          }
        ),
        options: viewOptions(),
        children: tools()
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 7868,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV(
      ClassicGone,
      {
        labels,
        told: props.classicgone,
        canmanage: framework.canmanage,
        touch: rowroom.coarse,
        onClosed: () => namebutton.current?.focus()
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 7899,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-body", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-main", children: [
        linkCapsule("strip"),
        /* @__PURE__ */ jsxDEV(
          "div",
          {
            className: "local-dimensions-hubv2-panes",
            ref: panesBox,
            onPointerDownCapture: (event) => {
              pressedAt.current = { x: event.clientX, y: event.clientY };
              stops.current = { outline: outlineStop.activeRef.current, map: mapStop.activeRef.current };
            },
            onMouseDown: (event) => {
              if (event.shiftKey && picksNow() && !isTextField(event.target)) {
                event.preventDefault();
              }
            },
            children: [
              panes.outline ? /* @__PURE__ */ jsxDEV(
                Outline,
                {
                  labels,
                  framework,
                  count,
                  rows,
                  selected,
                  relatedcount,
                  active: outlineStop.active,
                  loading: branches.opening,
                  paging: branches.paging,
                  expanding,
                  notice,
                  rtl,
                  pagesize,
                  listRef,
                  actions: outlineActions,
                  display,
                  bare: stacked,
                  narrow: rowroom.narrow,
                  toolsFor: (row, hovered) => dragged ? null : toolsFor(row.id, "outline", hovered, rowTools(rowroom, row.level)),
                  menuOpen: menuIn(menu, "outline"),
                  editor: outlineEditor(),
                  mac,
                  marks,
                  findings: findingsmarked,
                  findingwords,
                  impact,
                  multiselect,
                  picked: pickedset,
                  inside,
                  link: linkLook,
                  out: moves.out,
                  dragged,
                  cue: cueFor(rows, dragged, moves.out),
                  message: message("outline"),
                  line: treeLine(),
                  legend: treeLegend(),
                  empty: emptiness.tree,
                  room: messageroom,
                  dock: stacked ? 0 : coverroom,
                  asked: question !== null,
                  landed
                },
                void 0,
                false,
                {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                  lineNumber: 7920,
                  columnNumber: 29
                }
              ) : null,
              layout === "both" && !stacked ? /* @__PURE__ */ jsxDEV(
                Splitter,
                {
                  label: labels.hubv2_resizeoutline,
                  controls: OUTLINE_ID,
                  side: "start",
                  width: side.outline.width,
                  bounds: side.outline.bounds,
                  rtl,
                  onWidth: side.outline.resize,
                  onReset: () => side.outline.resize(0, true)
                },
                void 0,
                false,
                {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                  lineNumber: 7967,
                  columnNumber: 29
                }
              ) : null,
              panes.map ? /* @__PURE__ */ jsxDEV(
                "div",
                {
                  className: canvasClass(lines.crowded, isQuiet()),
                  role: "region",
                  "aria-label": labels.hubv2_canvas,
                  "aria-describedby": heads.length > 0 ? COLUMNS_ID : void 0,
                  ref: canvasRef,
                  onKeyDown: (event) => walk(event, mapStop, NODE_SELECTOR, "map"),
                  onFocus: (event) => {
                    arrive("map");
                    mapStop.onFocus(event);
                    handed.came(mapStop.activeRef.current);
                    setStanding(event.target.matches(`${NODE_SELECTOR}:focus-visible`));
                  },
                  onBlur: (event) => {
                    mapStop.onBlur(event);
                    setStanding(false);
                  },
                  onClickCapture: (event) => {
                    const card = cardAt(event);
                    if (!card) {
                      if (lines.press(event)) {
                        event.preventDefault();
                        event.stopPropagation();
                      }
                      return;
                    }
                    lines.close();
                    if (takeLink(card.id, "map", event)) {
                      event.preventDefault();
                      event.stopPropagation();
                      return;
                    }
                    if (pickClick(card.id, "map", event)) {
                      event.preventDefault();
                      event.stopPropagation();
                      return;
                    }
                    notePress(card.id, event);
                    if (filling.content.filling === "picks" && card.id === (selectedRef.current ?? ROOT) && picksNow() && !ownsPress(event.target)) {
                      filling.selected("chosen");
                    }
                  },
                  onDoubleClick: (event) => {
                    const card = cardAt(event);
                    if (card) {
                      onDouble(card.id, event);
                    }
                  },
                  onContextMenu: (event) => {
                    const card = cardAt(event);
                    if (card) {
                      onContext(card.id, "map", card.element, event);
                    }
                  },
                  children: [
                    /* @__PURE__ */ jsxDEV(
                      ColumnHeads,
                      {
                        labels,
                        heads,
                        cardwidth: CARD.width,
                        read: readViewport,
                        subscribe: viewfeed.subscribe,
                        describedby: COLUMNS_ID,
                        canedit: headsLead(),
                        onEdit: editLevels
                      },
                      void 0,
                      false,
                      {
                        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                        lineNumber: 8039,
                        columnNumber: 33
                      }
                    ),
                    linkCapsule("map"),
                    branchCapsule(),
                    networkState(),
                    /* @__PURE__ */ jsxDEV(ToolsContext.Provider, { value: cardTools, children: /* @__PURE__ */ jsxDEV(CanvasContext.Provider, { value: canvasActions, children: /* @__PURE__ */ jsxDEV(
                      MapCanvas,
                      {
                        name: framework.shortname,
                        aria,
                        rtl,
                        step,
                        canvas: canvasRef,
                        graph,
                        glide,
                        lines,
                        stop: mapStop.active,
                        current: selected,
                        menu: mapMenu,
                        first: link.chosen,
                        linking,
                        standing,
                        read: readViewport,
                        publish: viewfeed.publish,
                        onNodesChange
                      },
                      void 0,
                      false,
                      {
                        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                        lineNumber: 8054,
                        columnNumber: 41
                      }
                    ) }, void 0, false, {
                      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                      lineNumber: 8053,
                      columnNumber: 37
                    }) }, void 0, false, {
                      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                      lineNumber: 8052,
                      columnNumber: 33
                    }),
                    areaLayer(),
                    linkLine(),
                    lines.onmap,
                    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-mapslot", children: [
                      /* @__PURE__ */ jsxDEV(
                        MapFoot,
                        {
                          labels,
                          rtl,
                          facts: {
                            stacked,
                            area: areaTool(),
                            arrange: { now: arrangement, usable: count > 0 },
                            relate: relateTool()
                          },
                          low,
                          arrange: waysMenu(),
                          read: readViewport,
                          subscribe: viewfeed.subscribe,
                          isWhole: framing.isWhole,
                          onRun: runMapTool,
                          far: farTools(),
                          minimap,
                          onMinimap: (shown) => keep({ minimap: shown }),
                          note: mapnote,
                          legend: legendprops,
                          folds: [simulating, lowmap].every(Boolean),
                          pressing: simulating,
                          onRoom: setFootroom,
                          line: lines.atfoot
                        },
                        void 0,
                        false,
                        {
                          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                          lineNumber: 8079,
                          columnNumber: 37
                        }
                      ),
                      message("map")
                    ] }, void 0, true, {
                      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                      lineNumber: 8078,
                      columnNumber: 33
                    })
                  ]
                },
                void 0,
                true,
                {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                  lineNumber: 7979,
                  columnNumber: 29
                }
              ) : null
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
            lineNumber: 7904,
            columnNumber: 21
          }
        ),
        /* @__PURE__ */ jsxDEV(
          Dock,
          {
            labels,
            count: picked.ids.length,
            hidden: picked.ids.filter((id) => !isSeen(id)).length,
            actions: actionsFor(["bulk"], selectedcontext),
            onRun: (id) => runAction(id, null),
            onClear: several.clear,
            listed: listsPicks(),
            panelid: PANEL_ID,
            onList: () => filling.togglePicks(listsPicks()),
            open: barlayer === "dock",
            onOpen: openDockMenu,
            more: dockmore,
            rtl,
            mac,
            stacked,
            mode: several.mode,
            onRoom: (height) => setCoverroom(height === 0 || stacked ? height : height + DOCK_STANDS)
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
            lineNumber: 8104,
            columnNumber: 21
          }
        ),
        peek(),
        linkCapsule("foot")
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 7902,
        columnNumber: 17
      }),
      panelSide()
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 7901,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", "aria-live": "polite", children: announcement }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 8129,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", role: "status", children: branches.said }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 8130,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", role: "status", children: boardwords }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 8131,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", role: "status", children: alone.said }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 8132,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", role: "status", children: relations.slowly }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 8133,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", role: "alert", children: branches.lost }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 8134,
      columnNumber: 13
    }),
    dragging(),
    overlays()
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 7867,
    columnNumber: 9
  });
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    workspace,
    expanded ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-gap" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 8143,
      columnNumber: 25
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 8140,
    columnNumber: 9
  });
}, "Workspace");
const Hub = /* @__PURE__ */ __name((props) => {
  const [labels, setLabels] = useState(null);
  const [lost, setLost] = useState(false);
  const [room, setRoom] = useState(0);
  const place = useRef(null);
  const noteFocus = useFrameFocus(place, stageOf(labels !== null, lost));
  useEffect(() => {
    if (place.current?.isConnected) {
      track("strings", loadLabels()).then((words) => {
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
  const { wayout, frame } = props;
  if (!labels) {
    return lost ? /* @__PURE__ */ jsxDEV(WordsLost, { wayout, frame }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 8180,
      columnNumber: 23
    }) : /* @__PURE__ */ jsxDEV(Skeleton, { wayout, frame, place }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 8180,
      columnNumber: 69
    });
  }
  return /* @__PURE__ */ jsxDEV(Boundary, { labels, wayout, frame, children: props.framework === null ? /* @__PURE__ */ jsxDEV(EmptyHub, { ...props, labels }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 8184,
    columnNumber: 41
  }) : /* @__PURE__ */ jsxDEV(ReactFlowProvider, { children: /* @__PURE__ */ jsxDEV(Workspace, { ...props, labels, room }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 8186,
    columnNumber: 21
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 8185,
    columnNumber: 17
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 8183,
    columnNumber: 9
  });
}, "Hub");
var Hub_default = Hub;
export {
  Hub_default as default
};
//# sourceMappingURL=Hub.dev.js.map
