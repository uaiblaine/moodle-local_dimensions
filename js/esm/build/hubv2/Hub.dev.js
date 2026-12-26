var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The workspace of the hub's Competencies tab: a framework's tree as an outline (Outline.tsx, an ARIA
 * tree) and as a map of nodes (React Flow), side by side or one at a time, with a detail panel.
 *
 * The entry of the bundle (js/esm/bundle.json), mounted by templates/central/structure.mustache in the
 * Outline, Map and Both views with the props classes/output/hub_map.php builds. One bar (Bar.tsx) has the context, the
 * structure, the search, the views and the tools; with no structure to show, EmptyHub.tsx has the context alone. Another
 * structure or another context draws the tab again (useplace.ts). A move between the three layouts does not: the bar asks the
 * tab's script, which writes the view down and tells the workspace (selection.LAYOUT_EVENT), so the store survives it.
 *
 * One store, two projections: the Workspace below holds the tree (nodes, loaded pages, opened
 * branches), the selection and the move mode; the outline and the map draw it and send every pick,
 * key and command back here, so a selection, a move, a search or an "Expand all" made in one shows in
 * the other. Each pane keeps only its own Tab stop (roving.ts), and both walk the tree with the same
 * keys (keynav.ts).
 *
 * The tree is lazy: the first page of roots arrives as props, each branch is loaded when it is first
 * opened (local_dimensions_browse_structure), and a node is refreshed from the server after every
 * change. Nothing is persisted: the map's layout is recomputed from the tree on every change
 * (layout.ts), and nodes cannot be dragged. Every action reuses the hub's own dialogues and core's
 * competency services, called as the list view (amd/src/central/structure.js) calls them. The selected
 * competency is kept in the address (deeplink.ts), and a competency the link named is revealed at
 * mount when the server found it in this framework (props.reveal).
 *
 * Commands, not gestures: every action is in the action registry (commands.ts) and runs through one
 * function here (runAction), whether an item's toolbar (Toolbar.tsx, on hover and on the selected item), its
 * menu (Menu.tsx, the toolbar's "More", a right click or Shift+F10), the command palette (Palette.tsx, Ctrl+K
 * while the focus is in the workspace), a double click or a key on an item (Alt+Enter edits, as the double click
 * does; Alt+Up and Alt+Down reorder; F2, Ctrl+Enter and Ctrl+Shift+Enter open the outline's inline
 * editor, Editor.tsx) asked for it. A competency moves by picking its new parent in a pane, by dragging its row in the
 * outline (usetreedrag.ts, DragLayer.tsx) or through "Move to" (MoveDialog.tsx), which reaches every place the drag does and
 * is its way by keyboard; every way ends in moves.move() (usemoves.ts), which reads
 * everything again, writes in one line with whatever else changes an order, draws the tree once from what it read afterwards
 * and offers to undo it (MoveToast.tsx, Ctrl+Z, the palette). What opens something or writes waits for a move that is out.
 *
 * The framework is the tree's root: selected (nothing else is), the panel shows it. Its own actions (usestructures.tsx) are
 * reached from the root's toolbar, its menu, the menu in the bar, its row in the structures' list and the palette. An edit
 * reloads the tab's pane, so everything the server says of it is fresh; the opened branches and the selection survive the reload
 * (carry.ts), and what was pressed in the bar has the focus again (barfocus.ts). Hiding and showing it change it where it
 * stands. Above the map's columns, the taxonomy term of each level (ColumnHeads.tsx).
 *
 * Beside the one competency the panel shows, a manager picks several for the bulk dock (multiselect.ts): Space on an
 * item, Shift+Up and Shift+Down from the anchor, Ctrl+A (Cmd+A) for the item's level, a box on each row and card,
 * Ctrl+click (Cmd+click) on a card; Escape releases them. The picks survive opening and closing branches and lose the
 * competencies that leave the tree. The dock (Dock.tsx) sits after the panes and acts on them through the registry's
 * `bulk` scope: "Set appearance…" (BulkDialogs.tsx, one all-or-nothing call of
 * local_dimensions_set_competencies_appearance), "Move under…" ("Move to" with every topmost pick, then core's
 * set_parent_competency once per competency, in the tree's order, stopping at the first refusal) and "Delete…" (core's
 * refusal reasons first, then core's delete for the competencies it allows). Each then reads the touched branches and
 * the insights again, says the outcome in the polite region, or in the message when something went wrong, and keeps picked only
 * what failed.
 *
 * The panel at the side reads (Panel.tsx). A divider of its own sizes it (panelwidth.ts) and Enter on it, or the panel's
 * button, hides it behind a rail; both the widths and that are the viewer's, kept with the hub's other display choices
 * (amd/src/central/preferences.js). The widths drawn are always derived from the ones chosen and the room there is, so a
 * small window never changes a choice. Where the workspace itself is too narrow the panes stand one under the other, and
 * there is neither divider nor rail. "Expand the workspace" lays it over the whole page for the visit, and
 * Escape gives the page back once nothing else has a use for the key (useexpanded.ts). Where a competency is used opens
 * from the panel's numbers in a window of its own (UsageWindow.tsx) when there are more than a few.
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
  contextOf,
  isMac,
  menuActionsFor,
  shortcutAction,
  shortcutCaps,
  specOf,
  waitsForMoves
} from "./commands";
import Bar from "./Bar";
import { BAR_TIP } from "./barfit";
import { placeInBar, useBarFocus } from "./barfocus";
import { Boundary, Frame } from "./Boundary";
import { AppearanceDialog, DeleteDialog } from "./BulkDialogs";
import {
  APPEARANCE_FIELDS,
  appearanceOutcome,
  deleteEach,
  deleteOutcome,
  deletionSummary,
  moveOutcome,
  movePlan,
  topmost
} from "./bulk";
import Dock from "./Dock";
import Editor from "./Editor";
import EmptyHub from "./EmptyHub";
import FormWindow from "./FormWindow";
import { codeTitle, findingCounts, orderFindings, stepFinding } from "./findings";
import { NO_IMPACT, deleteImpact, moveImpact, sameImpact } from "./impact";
import { IDLE, indexInsights, insightFacts, latest, lensOf, offeredLenses } from "./insights";
import { lensLegend, listsNothing } from "./legendview";
import Legend from "./Legend";
import LensButton from "./LensButton";
import { countsChild, drawnSet, lensMarks, pairsOnMap } from "./lenses";
import LensList from "./LensList";
import { CheckButton, Checker } from "./LensPanel";
import MapFoot from "./MapFoot";
import { ZOOM } from "./toolgroups";
import { focusPlace, focusReturn, mayTakeFocus } from "./focusreturn";
import { useHeldFocus } from "./heldfocus";
import { suggestIdnumber } from "./idnumber";
import DragLayer, { dropWords } from "./DragLayer";
import { cueOf } from "./droptarget";
import { isSecondPress, isTextField, ownsPress, pressAfter } from "./gestures";
import { goTo } from "./goto";
import { itemTools, toolbarHome } from "./itemtools";
import Menu from "./Menu";
import MoveDialog from "./MoveDialog";
import Palette from "./Palette";
import { carryOf, focusIsFree, useCarried } from "./carry";
import ColumnHeads from "./ColumnHeads";
import { contextName } from "./ContextPicker";
import { columnHeads, deepestLevel } from "./columns";
import { Background, BackgroundVariant, ReactFlow, ReactFlowProvider, useReactFlow } from "../../vendor/xyflow/xyflow.js";
import { load, notifyError } from "./amd";
import { CARD, FRAMEWORK_ID, buildGraph, competencyKey, competencyOf, moreKey, parentKey } from "./graph";
import { EXPAND_ALL_BOUND, collapseAll, expandStep } from "./expandall";
import { branchTarget, entryKey, isTypeAheadKey, keyAction, navOrder, nodeName, panTarget, typeAhead } from "./keynav";
import Outline, { OUTLINE_ID, bandOf } from "./Outline";
import { DISPLAY_MEMBERS, displayFrom, editorSlot, outlineRows } from "./outlinerows";
import { useRoving } from "./roving";
import { NONE, extend, keepOnly, pickGesture, pickLevel, prune, toggle as togglePicked } from "./multiselect";
import { LAYOUT_EVENT, activation, isLayout, panesOf } from "./selection";
import Splitter from "./Splitter";
import { UNMEASURED, WHOLE_TOOLBAR, rowTools } from "./outlinewidth";
import { rememberLens, rememberSelection } from "./deeplink";
import { blockedBody, confirmBody } from "./deletion";
import { escapeHtml } from "./html";
import { motionDuration } from "./motion";
import { createdWords, ruleNotes } from "./move";
import { isRefusal, moveAsk } from "./moves";
import { PAGE_MAX, atTheEnd } from "./movesteps";
import MoveToast from "./MoveToast";
import { CanvasContext, CompetencyNode, FrameworkNode, MoreNode } from "./Nodes";
import Panel, { PANEL_ID } from "./Panel";
import { toggleFold } from "./panelstate";
import { coreDialogueOpen, oldDialogueOpen } from "./overlay";
import { boxesAsRows, listAsTable } from "./panelwidth";
import { followModeLink } from "./modelink";
import { track } from "./pending";
import {
  allChildren,
  browse,
  countCompetencies,
  createCompetency,
  deleteCheck,
  deleteChecks,
  deleteCompetency,
  getNode,
  getNodes,
  insights as readInsights,
  listStructures,
  readForMove,
  relatedTo,
  renameCompetency,
  sendMoves,
  setAppearance,
  updateRule
} from "./repository";
import { sectionsFor } from "./sections";
import StructureButton from "./StructureButton";
import { shownIn } from "./structurelist";
import StructurePicker from "./StructurePicker";
import { fill, fillCount, fillObject, loadLabels } from "./strings";
import {
  ROOT,
  ancestors,
  branchHas,
  childrenOf,
  createTree,
  expandPath,
  forgetBranch,
  hasBranch,
  insertChildren,
  isExpanded,
  isWithin,
  missingBranches,
  removeNode,
  replaceNode,
  setExpanded,
  settleMove
} from "./tree";
import { isScoped, offeredKinds, toldTotal, withheldLines } from "./usage";
import UsageWindow from "./UsageWindow";
import { useExpanded, useExpandedVisit } from "./useexpanded";
import { useEmptied, useFilling } from "./usefilling";
import { measureMap, useFraming } from "./useframing";
import { useLensSaid } from "./uselenssaid";
import { useMoves } from "./usemoves";
import { usePanes } from "./usepanes";
import { usePlaces } from "./useplace";
import { useRedraw } from "./useredraw";
import { useSections } from "./usesections";
import { useStructures, useWrites } from "./usestructures";
import { useTreeDrag } from "./usetreedrag";
import { useUsage } from "./useusage";
import { useZoom } from "./usezoom";
import ViewSwitch from "./ViewSwitch";
import { viewportFeed } from "./viewportfeed";
const cueFor = /* @__PURE__ */ __name((rows, dragged, out) => {
  if (dragged) {
    return dragged.target.kind === "place" ? dragged.target : null;
  }
  return out && out.place ? cueOf(rows, out.place) : null;
}, "cueFor");
const FORM_CLASS = "local_dimensions\\form\\competency_dynamic_form";
const MODAL_HIDDEN = "modal:hidden.localdimensionshubv2";
const NODE_TYPES = { framework: FrameworkNode, competency: CompetencyNode, more: MoreNode };
const ZOOM_KEYS = ["Control", "Meta"];
const TOOLBAR_ROOM = 32;
const COLUMNS_ID = "local-dimensions-hubv2-columns";
const NODE_SELECTOR = ".react-flow__node";
const ROW_SELECTOR = '[role="treeitem"]';
const TYPE_AHEAD_PAUSE = 500;
const PAGE_KEYS = ["palette", "nextfinding", "prevfinding", "undomove"];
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
  const key = element?.dataset.id ?? "";
  const id = key === FRAMEWORK_ID ? ROOT : competencyOf(key);
  return element && id !== null ? { id, element } : null;
}, "cardAt");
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
const INSIGHTS_DELAY = 800;
const NAME_BATCH = 50;
const OPENS = ["fwedit", "fwlevels", "fwscale", "addtop", "fwdelete"];
const NO_MARKS = /* @__PURE__ */ new Map();
const NO_FINDINGS = /* @__PURE__ */ new Map();
const Workspace = /* @__PURE__ */ __name((props) => {
  const { labels, pagesize, rtl } = props;
  const flow = useReactFlow();
  const [learnt, setLearnt] = useState({});
  const framework = useMemo(() => ({ ...props.framework, ...learnt }), [props.framework, learnt]);
  const [layout, setLayout] = useState(isLayout(props.layout) ? props.layout : "map");
  const panes = panesOf(layout);
  const panesRef = useRef(panes);
  panesRef.current = panes;
  const [tree, setTree] = useState(() => createTree(props.roots));
  const treeRef = useRef(tree);
  const [selected, setSelected] = useState(null);
  const selectedRef = useRef(null);
  const [related, setRelated] = useState({ status: "loading", items: [] });
  const relatedAsk = useRef(0);
  const [moving, setMoving] = useState(null);
  const movingRef = useRef(null);
  const [count, setCount] = useState(framework.competencycount);
  const [announcement, setAnnouncement] = useState("");
  const [measured, setMeasured] = useState({});
  const centreOn = useRef(null);
  const centreQuietly = useRef(false);
  const centreStill = useRef(false);
  const [landed, setLanded] = useState(null);
  const [messageroom, setMessageroom] = useState(0);
  const [dockroom, setDockroom] = useState(0);
  const [footroom, setFootroom] = useState(0);
  const removing = useRef(null);
  const asking = useRef(null);
  const [loadingBranches, setLoadingBranches] = useState([]);
  const opening = useRef(/* @__PURE__ */ new Set());
  const paging = useRef(/* @__PURE__ */ new Set());
  const [expanding, setExpanding] = useState(false);
  const expandRun = useRef(0);
  const [notice, setNotice] = useState("");
  const [usageWindow, setUsageWindow] = useState(null);
  const [rowroom, setRowroom] = useState(UNMEASURED);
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
  const [barlayer, setBarlayer] = useState(null);
  const namebutton = useRef(null);
  const menubutton = useRef(null);
  const contextbutton = useRef(null);
  const commandsbutton = useRef(null);
  const [barbuttons] = useState(() => ({ structure: namebutton, menu: menubutton, context: contextbutton, commands: commandsbutton }));
  const pickerid = useId();
  const picker = useRef(null);
  const [moveDialog, setMoveDialog] = useState(null);
  const [form, setForm] = useState(null);
  const formRef = useRef(null);
  const [editor, setEditor] = useState(null);
  const editorRef = useRef(null);
  editorRef.current = editor;
  const editorSerial = useRef(0);
  const [display, setDisplay] = useState(() => displayFrom({}));
  const rootRef = useRef(null);
  const summaryRef = useRef(null);
  const mac = useMemo(isMac, []);
  const lastPane = useRef(null);
  const [acted, setActed] = useState(null);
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
  const [insightsState, setInsights] = useState(IDLE);
  const insightsStatus = useRef("idle");
  const indexRef = useRef(null);
  const insightsAsk = useMemo(latest, []);
  const readInsightsAgain = useRef(() => Promise.resolve());
  const [names, setNames] = useState({});
  const naming = useRef(/* @__PURE__ */ new Set());
  const namedPaths = useRef({});
  const [findingAt, setFindingAt] = useState(null);
  const findingAtRef = useRef(null);
  const checkButton = useRef(null);
  const lensButton = useRef(null);
  const listButton = useRef(null);
  const fillingHeading = useRef(null);
  const filling = useFilling({ heading: fillingHeading, summary: summaryRef, listbutton: listButton, lensbutton: lensButton });
  const { selected: endFilling } = filling;
  const checker = filling.content.filling === "checker";
  const side = usePanes({
    saved: props.panes,
    layout,
    content: filling.content,
    moving: moving !== null,
    root: rootRef,
    panes: panesBox,
    fallback: fillingHeading,
    onHide: filling.clear
  });
  const heldpanel = useHeldFocus((gone) => gone.closest(".local-dimensions-hubv2-movesec") ? null : side.refs.rail.current ?? side.refs.name.current ?? fillingHeading.current);
  const heldexpand = useHeldFocus(() => commandsbutton.current);
  const { measure, minimap, expanded } = side.view;
  const usage = useUsage(props.usageaccess, side.describes);
  const { read: readUses, clear: clearUses } = usage;
  const { state: sectionsState, read: loadSections, clear: clearSections } = useSections(props.sections === true, side.describes);
  const usageRef = useRef(usage.state);
  usageRef.current = usage.state;
  const relating = useRef(null);
  const [impact, setImpactState] = useState(NO_IMPACT);
  const multiselect = framework.canmanage;
  const [picked, setPicked] = useState(NONE);
  const pickedRef = useRef(picked);
  pickedRef.current = picked;
  const [bulk, setBulk] = useState(null);
  const bulkRef = useRef(bulk);
  bulkRef.current = bulk;
  const movesHost = useRef(null);
  const moves = useMoves(labels, framework.id, mac, movesHost);
  const { question, wrote, busy } = moves;
  const movedid = movedIdOf(question, moveDialog);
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
  const layers = [editor, moveDialog, question, bulk, usageWindow, barlayer];
  layersRef.current = [...layers, dragged].some((layer) => layer !== null);
  const { failure } = moves;
  useRedraw({
    /**
     * Whether something is open, or a write out.
     *
     * @returns {boolean} Whether it is.
     */
    busy: /* @__PURE__ */ __name(() => formRef.current !== null || layersRef.current || busy() || writes.busy(), "busy"),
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
  }, [form, ...layers, dragged, moves.working, writes.working]);
  const places = usePlaces(rootRef, barbuttons, labels);
  const frombar = useBarFocus(rootRef, (place) => barbuttons[place].current ?? namebutton.current);
  const commit = useCallback((update) => {
    treeRef.current = update(treeRef.current);
    setTree(treeRef.current);
  }, []);
  const loadPage = useCallback((parent, append) => {
    const loaded = append ? treeRef.current.branches[parent]?.ids.length ?? 0 : 0;
    return browse(framework.id, parent, loaded, pagesize).then((page) => commit((current) => insertChildren(current, parent, page, append)));
  }, [commit, framework.id, pagesize]);
  const reloadBranch = useCallback(async (parent, atleast = 1) => {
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
    commit((current) => insertChildren(current, parent, { items: items.slice(0, Math.max(wanted, pagesize)), total }));
  }, [commit, framework.id, pagesize]);
  const refreshParent = useCallback(async (parent) => {
    if (parent === ROOT) {
      return;
    }
    const answer = await getNode(parent);
    if (answer.found && answer.node) {
      const fresh = answer.node;
      commit((current) => replaceNode(current, fresh));
    }
  }, [commit]);
  const ensureVisible = useCallback(async (id, pathids) => {
    const chain = [ROOT, ...pathids];
    for (let index2 = 0; index2 < chain.length; index2++) {
      const parent = chain[index2];
      const child = index2 + 1 < chain.length ? chain[index2 + 1] : id;
      if (!hasBranch(treeRef.current, parent)) {
        await loadPage(parent, false);
      }
      while (!branchHas(treeRef.current, parent, child)) {
        const branch = treeRef.current.branches[parent];
        if (!branch || branch.ids.length >= branch.total) {
          break;
        }
        await loadPage(parent, true);
      }
    }
    commit((current) => expandPath(current, pathids));
  }, [commit, loadPage]);
  const loadRelated = useCallback((id) => {
    const ask = ++relatedAsk.current;
    track("related", relatedTo(id)).then((items) => ({ status: "ready", items }), () => ({ status: "failed", items: [] })).then((answer) => {
      if (ask === relatedAsk.current) {
        setRelated(answer);
      }
      return null;
    }).catch(notifyError);
  }, []);
  const loadSelection = useCallback((id) => {
    readUses(id);
    loadRelated(id);
  }, [readUses, loadRelated]);
  const choose = useCallback((id, led = false) => {
    if (id !== selectedRef.current) {
      setUsageWindow(null);
    }
    selectedRef.current = id;
    setSelected(id);
    endFilling(led);
    rememberSelection(id);
    setRelated({ status: "loading", items: [] });
    if (id === null) {
      relatedAsk.current++;
      clearUses();
      clearSections();
      return;
    }
    loadSelection(id);
    loadSections(id, false);
  }, [clearUses, clearSections, endFilling, loadSelection, loadSections]);
  const reveal = useCallback((id, pathids, led = false) => goTo(id, pathids, {
    open: ensureVisible,
    /**
     * Whether the tree has it now.
     *
     * @param {number} asked The competency.
     * @returns {boolean} Whether it does.
     */
    has: /* @__PURE__ */ __name((asked) => !!treeRef.current.nodes[asked], "has"),
    /**
     * Select it and centre the map on it.
     *
     * @param {number} found The competency.
     * @returns {void}
     */
    select: /* @__PURE__ */ __name((found) => {
      centreOn.current = competencyKey(found);
      choose(found, led);
    }, "select"),
    /**
     * Say that it is gone, where everybody sees and hears it, and read again what named it.
     *
     * @returns {void}
     */
    gone: /* @__PURE__ */ __name(() => {
      load("local_dimensions/central/toast").then((toast) => toast.add(labels.hubv2_reveal_gone, { type: "warning" })).catch(notifyError);
      if (insightsStatus.current !== "idle") {
        readInsightsAgain.current().catch(notifyError);
      }
    }, "gone")
  }), [choose, ensureVisible, labels]);
  const relocate = useCallback(async (id, oldparent, answer) => {
    const fresh = answer.node;
    commit((current) => forgetBranch(current, id));
    await reloadBranch(oldparent);
    await refreshParent(oldparent);
    if (hasBranch(treeRef.current, fresh.parentid)) {
      await reloadBranch(fresh.parentid);
    }
    await refreshParent(fresh.parentid);
    await reveal(id, answer.pathids ?? []);
  }, [commit, refreshParent, reloadBranch, reveal]);
  const refreshNode = useCallback(async (id) => {
    const answer = await getNode(id);
    const known = treeRef.current.nodes[id];
    if (!answer.found || !answer.node) {
      commit((current) => removeNode(current, id));
      if (selectedRef.current === id) {
        choose(null);
      }
      return;
    }
    if (known && known.parentid !== answer.node.parentid) {
      await relocate(id, known.parentid, answer);
      return;
    }
    const fresh = answer.node;
    commit((current) => replaceNode(current, fresh));
    if (selectedRef.current === id) {
      loadSelection(id);
    }
  }, [choose, commit, loadSelection, relocate]);
  const refreshNumbers = useCallback((id) => {
    track("refresh", getNode(id)).then((answer) => {
      const fresh = answer.found ? answer.node : void 0;
      if (fresh && treeRef.current.nodes[id]?.parentid === fresh.parentid) {
        commit((current) => replaceNode(current, fresh));
      }
      return null;
    }).catch(notifyError);
  }, [commit]);
  const openBranch = useCallback((id, onmap = false) => {
    if (isExpanded(treeRef.current, id) || opening.current.has(id)) {
      return;
    }
    if (onmap && panesRef.current.map) {
      settleReveal();
      revealing.current = id;
      track("reveal", new Promise((resolve) => {
        revealed.current = resolve;
      })).catch(notifyError);
    }
    if (hasBranch(treeRef.current, id)) {
      commit((current) => setExpanded(current, id, true));
      return;
    }
    opening.current.add(id);
    setLoadingBranches((current) => [...current, id]);
    track("children", loadPage(id, false).then(() => commit((current) => setExpanded(current, id, true)))).finally(() => {
      opening.current.delete(id);
      setLoadingBranches((current) => current.filter((other) => other !== id));
      if (revealing.current === id && !isExpanded(treeRef.current, id)) {
        settleReveal();
      }
    }).catch(notifyError);
  }, [commit, loadPage]);
  const closeBranch = useCallback((id) => {
    commit((current) => setExpanded(current, id, false));
  }, [commit]);
  const toggle = useCallback((id, onmap = false) => {
    if (isExpanded(treeRef.current, id)) {
      closeBranch(id);
    } else {
      openBranch(id, onmap);
    }
  }, [closeBranch, openBranch]);
  const toggleOnMap = useCallback((id) => toggle(id, true), [toggle]);
  const nextPage = useCallback((parent) => {
    if (paging.current.has(parent)) {
      return Promise.resolve(null);
    }
    paging.current.add(parent);
    const before = treeRef.current.branches[parent]?.ids.length ?? 0;
    return track("children", loadPage(parent, true)).then(() => treeRef.current.branches[parent]?.ids[before] ?? null).finally(() => paging.current.delete(parent));
  }, [loadPage]);
  const loadMore = useCallback((parent) => {
    nextPage(parent).catch(notifyError);
  }, [nextPage]);
  const announce = /* @__PURE__ */ __name((message2) => setAnnouncement(message2), "announce");
  const endMove = useCallback((cancelled) => {
    movingRef.current = null;
    setMoving(null);
    if (cancelled) {
      setAnnouncement(labels.hubv2_movecancelled);
    }
  }, [labels]);
  const loadInsights = useCallback(() => {
    const ticket = insightsAsk.begin();
    insightsStatus.current = "loading";
    setInsights((current) => ({ status: "loading", index: current.index }));
    return track("insights", readInsights(framework.id)).then((answer) => {
      if (!insightsAsk.current(ticket)) {
        return void 0;
      }
      const index2 = indexInsights(answer);
      indexRef.current = index2;
      insightsStatus.current = "ready";
      setInsights({ status: "ready", index: index2 });
      findingAtRef.current = null;
      setFindingAt(null);
      return void 0;
    }, () => {
      if (insightsAsk.current(ticket)) {
        insightsStatus.current = "failed";
        setInsights((current) => ({ status: "failed", index: current.index }));
      }
      return void 0;
    });
  }, [framework.id, insightsAsk]);
  readInsightsAgain.current = loadInsights;
  const ensureInsights = useCallback(() => {
    const status = insightsStatus.current;
    return status === "idle" || status === "failed" ? loadInsights() : Promise.resolve();
  }, [loadInsights]);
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
      track("names", getNodes(batch)).then((answers) => {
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
  }, []);
  const setImpact = useCallback((next) => {
    setImpactState((current) => sameImpact(current, next) ? current : next);
  }, []);
  const onMoveTarget = useCallback((target) => {
    const source = movedRef.current !== null ? treeRef.current.nodes[movedRef.current] : void 0;
    setImpact(source && target !== null ? moveImpact(source.parentid, target) : NO_IMPACT);
  }, [setImpact]);
  const boxOf = /* @__PURE__ */ __name((key) => {
    const position = graphRef.current?.positions[key];
    if (!position) {
      return null;
    }
    const room = framework.canmanage ? TOOLBAR_ROOM / flow.getZoom() : 0;
    return { x: position.x, y: position.y - room, width: CARD.width, height: CARD.height + room };
  }, "boxOf");
  const panTo = /* @__PURE__ */ __name((key) => {
    const box = boxOf(key);
    const canvas = measureMap(canvasRef.current);
    const target = box && canvas ? panTarget(box, flow.getViewport(), canvas.view, canvas.obstacles) : null;
    if (target) {
      flow.setCenter(target.x, target.y, { zoom: flow.getZoom(), duration: motionDuration(200) }).catch(() => null);
    }
  }, "panTo");
  const order = useMemo(() => navOrder(tree), [tree]);
  const mapStop = useRoving({
    order,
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
     * @returns {void}
     */
    beforeFocus: /* @__PURE__ */ __name((key, pan) => {
      if (pan) {
        panTo(key);
      }
    }, "beforeFocus"),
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
    moves.move(moveAsk(treeRef.current, id, place, agreed)).catch(notifyError);
  }, "moveTo");
  const commitMove = /* @__PURE__ */ __name((id, place, agreed) => {
    const asked = question?.ask;
    closeMoveDialog();
    if (asked && asked.place === place) {
      moves.move({ ...asked, agreed }).catch(notifyError);
    } else {
      moveTo(id, place, agreed);
    }
  }, "commitMove");
  const closeMoveDialog = /* @__PURE__ */ __name(() => {
    setMoveDialog(null);
    moves.closeQuestion();
    setImpact(NO_IMPACT);
  }, "closeMoveDialog");
  const pickParent = /* @__PURE__ */ __name((target) => {
    const source = movingRef.current !== null ? treeRef.current.nodes[movingRef.current] : void 0;
    if (!source) {
      endMove(false);
      return;
    }
    if (target !== ROOT && isWithin(treeRef.current, target, source.id)) {
      announce(labels.hubv2_moveinvalid);
      return;
    }
    if (target === source.parentid) {
      endMove(true);
      return;
    }
    endMove(false);
    moveTo(source.id, atTheEnd(target));
  }, "pickParent");
  const activate = /* @__PURE__ */ __name((id, from) => {
    actIn(from);
    const action = activation(movingRef.current, id);
    if (action.type === "pick") {
      pickParent(action.parent);
      return;
    }
    choose(action.id);
    if (from === "outline" && panesRef.current.map) {
      panTo(action.id === null ? FRAMEWORK_ID : competencyKey(action.id));
    }
  }, "activate");
  const onNodesChange = /* @__PURE__ */ __name((changes) => {
    const sizes = {};
    changes.getByType("dimensions").forEach((change) => {
      if (change.dimensions) {
        sizes[change.id] = change.dimensions;
      }
    });
    if (Object.keys(sizes).length > 0) {
      setMeasured((current) => ({ ...current, ...sizes }));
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
    if (unselected && movingRef.current === null) {
      choose(null);
    }
  }, "onNodesChange");
  const nameNow = /* @__PURE__ */ __name((id) => treeRef.current.nodes[id]?.shortname ?? names[id] ?? "", "nameNow");
  const land = /* @__PURE__ */ __name(async (placed, joined) => {
    const { id } = placed.node;
    centreOn.current = competencyKey(id);
    centreQuietly.current = !mayTakeFocus(document.activeElement, rootRef.current);
    centreStill.current = !joined;
    commit((current) => settleMove(current, placed));
    if (missingBranches(treeRef.current, placed.pathids).length > 0 || !treeRef.current.nodes[id] || placed.pathids.some((above) => !treeRef.current.nodes[above])) {
      await ensureVisible(id, placed.pathids);
    }
    if (selectedRef.current !== id) {
      choose(id);
    }
    setLanded((current) => ({ key: competencyKey(id), serial: (current?.serial ?? 0) + 1 }));
  }, "land");
  const dropGone = /* @__PURE__ */ __name((id) => {
    track("refresh", (async () => {
      let at = id;
      while (at !== ROOT) {
        const above = treeRef.current.nodes[at]?.parentid ?? ROOT;
        await refreshNode(at);
        if (treeRef.current.nodes[at]) {
          break;
        }
        at = above;
      }
      if (selectedRef.current !== null && !treeRef.current.nodes[selectedRef.current]) {
        choose(null);
      }
      if (hasBranch(treeRef.current, at)) {
        await reloadBranch(at);
      }
      setCount(await countCompetencies(framework.id));
      settled("delete");
    })()).catch(notifyError);
  }, "dropGone");
  const mayAddUnder = /* @__PURE__ */ __name(async (parent) => parent === ROOT || (await load("local_dimensions/central/rule_reset")).confirmAdd(parent, () => dropGone(parent)), "mayAddUnder");
  const showCreated = /* @__PURE__ */ __name((asked, id) => {
    track("refresh", (async () => {
      const answer = id ? await getNode(id) : { found: false };
      const parentid = answer.node?.parentid ?? asked;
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
  const openForm = /* @__PURE__ */ __name((node2, parent) => {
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
  const storeRule = /* @__PURE__ */ __name(async (node2, config) => {
    wrote();
    await track("refresh", (async () => {
      try {
        await updateRule(node2.id, config);
      } catch (error) {
        if (!isRefusal(error)) {
          await refreshNode(node2.id).catch(() => null);
        }
        throw error;
      }
      await refreshNode(node2.id);
    })());
    announce(labels["core:changessaved"]);
    settled("rule");
  }, "storeRule");
  const editRule = /* @__PURE__ */ __name((node2) => {
    (async () => {
      const children = await track("rule", allChildren(framework.id, node2.id, pagesize));
      const module = await load("local_dimensions/central/rule_config");
      const config = await module.show({
        id: node2.id,
        ruletype: node2.ruletype ?? "",
        ruleoutcome: node2.ruleoutcome,
        ruleconfig: node2.ruleconfig ?? ""
      }, children, props.rulesmodules);
      if (config) {
        await storeRule(node2, config);
      }
    })().catch(notifyError);
  }, "editRule");
  const openLinks = /* @__PURE__ */ __name((node2) => {
    const onClose = /* @__PURE__ */ __name(() => {
      track("refresh", refreshNode(node2.id)).then(() => settled("links")).catch(notifyError);
    }, "onClose");
    load("local_dimensions/central/competency_links").then((module) => module.open({
      competencyid: node2.id,
      competencyname: node2.shortname,
      courseoutcomes: props.courseoutcomes,
      moduleoutcomes: props.moduleoutcomes,
      onClose
    })).catch(notifyError);
  }, "openLinks");
  const openRelated = /* @__PURE__ */ __name((node2) => {
    relating.current = node2.id;
    load("local_dimensions/central/related_competencies").then((module) => module.open({ competencyid: node2.id, competencyname: node2.shortname, frameworkid: framework.id })).catch(notifyError);
  }, "openRelated");
  const startMove = /* @__PURE__ */ __name((node2) => {
    movingRef.current = node2.id;
    setMoving(node2.id);
    announce(fill(labels.hubv2_movepick, node2.shortname));
    focusItem(competencyKey(node2.id));
  }, "startMove");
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
  const remove = /* @__PURE__ */ __name((node2) => {
    askOnce(async () => {
      const notification = await load("core/notification");
      const dialogue = await load("local_dimensions/central/question");
      removing.current = node2.id;
      const showBlocked = /* @__PURE__ */ __name(async (check2) => {
        removing.current = null;
        await notification.alert(labels.hubv2_delete_blocked_title, blockedBody(labels, node2.shortname, check2));
      }, "showBlocked");
      const check = await track("refresh", deleteCheck(node2.id)).catch((error) => {
        removing.current = null;
        throw error;
      });
      if (!check.candelete) {
        await showBlocked(check);
        return;
      }
      setImpact(deleteImpact(treeRef.current, node2.id));
      const confirmed = await dialogue.askDelete(labels.hubv2_delete, confirmBody(labels, node2.shortname, check)).catch((error) => {
        removing.current = null;
        throw error;
      }).finally(() => setImpact(NO_IMPACT));
      if (!confirmed) {
        removing.current = null;
        return;
      }
      wrote();
      await track("refresh", (async () => {
        const done = await deleteCompetency(node2.id).catch((error) => {
          removing.current = null;
          if (isRefusal(error)) {
            throw error;
          }
          return null;
        });
        if (done === null) {
          const words = await afterSilence(fill(labels.hubv2_delete_unknown, node2.shortname), () => rereadDeleted([node2.parentid]));
          settled("delete");
          moves.tell({ text: words, said: words, failed: true });
          return;
        }
        if (done === false) {
          const again = await deleteCheck(node2.id).catch(() => null);
          if (again && !again.candelete) {
            await showBlocked(again);
          } else {
            removing.current = null;
            await notification.alert(
              null,
              fill(labels["tool_lp:competencycannotbedeleted"], escapeHtml(node2.shortname))
            );
          }
          return;
        }
        commit((current) => removeNode(current, node2.id));
        choose(null);
        await reloadBranch(node2.parentid);
        await refreshParent(node2.parentid);
        setCount(await countCompetencies(framework.id));
        settled("delete");
      })());
    }).catch(notifyError);
  }, "remove");
  const updatePicked = /* @__PURE__ */ __name((update) => {
    pickedRef.current = update(pickedRef.current);
    setPicked(pickedRef.current);
  }, "updatePicked");
  const pick = /* @__PURE__ */ __name((id) => {
    if (!multiselect || movingRef.current !== null || !treeRef.current.nodes[id]) {
      return;
    }
    updatePicked((current) => togglePicked(current, id));
  }, "pick");
  const clearPicked = /* @__PURE__ */ __name(() => {
    updatePicked(() => NONE);
    announce(labels.hubv2_bulk_cleared);
  }, "clearPicked");
  const checkDeletion = /* @__PURE__ */ __name(() => {
    const ids = topmost(treeRef.current, pickedRef.current.ids);
    setBulk({ kind: "delete", ids, summary: null });
    track("bulk", deleteChecks(ids)).then((checks) => {
      const summary = deletionSummary(labels, ids.map((id, index2) => ({
        id,
        name: treeRef.current.nodes[id]?.shortname ?? "",
        check: checks[index2] ?? null
      })));
      setBulk((current) => current && current.kind === "delete" && current.ids === ids ? { ...current, summary } : current);
      setImpact(new Set(summary.allowed));
      return null;
    }).catch((error) => {
      setBulk(null);
      notifyError(error);
    });
  }, "checkDeletion");
  const closeBulk = /* @__PURE__ */ __name(() => {
    setBulk(null);
    setImpact(NO_IMPACT);
  }, "closeBulk");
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
      if (selectedRef.current !== null && !treeRef.current.nodes[selectedRef.current]) {
        choose(null);
      }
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
  const commitAppearance = /* @__PURE__ */ __name(async (fields) => {
    const ids = pickedRef.current.ids;
    const asked = bulkRef.current;
    wrote();
    try {
      const answer = await track("bulk", setAppearance(framework.id, ids, fields));
      const names2 = APPEARANCE_FIELDS;
      commit((current) => answer.competencies.reduce((next, item) => {
        const known = next.nodes[item.id];
        if (!known) {
          return next;
        }
        const fresh = { ...known };
        item.fields.filter((field) => names2.includes(field.name)).forEach((field) => {
          fresh[field.name] = field.value;
        });
        return replaceNode(next, fresh);
      }, current));
      setBulk(null);
      updatePicked(() => NONE);
      announce(appearanceOutcome(labels, answer.changed.length));
      settled("bulkappearance");
      return null;
    } catch (error) {
      const reread = /* @__PURE__ */ __name(async () => {
        const fresh = (await getNodes(ids)).flatMap((answer) => answer.node ?? []);
        commit((current) => fresh.reduce((next, node2) => next.nodes[node2.id] ? replaceNode(next, node2) : next, current));
      }, "reread");
      const words = isRefusal(error) ? messageOf(error) : await afterSilence(labels.hubv2_bulk_appearance_unknown, reread);
      return answerIn(bulkRef.current === asked, words);
    }
  }, "commitAppearance");
  const stopWords = /* @__PURE__ */ __name((id, outcome, target) => {
    const elsewhere = fill(labels.hubv2_move_elsewhere, nameNow(id));
    switch (outcome.kind) {
      case "moved":
      case "same":
        return null;
      case "partly":
        return outcome.at.parent === target ? null : outcome.reason || elsewhere;
      case "ask":
        return ruleNotes(labels, outcome.rules).join(" ");
      case "inside":
        return labels.hubv2_moveinvalid;
      case "gone":
        return fill(labels.hubv2_move_gone, nameNow(outcome.what === "parent" ? target : id));
      case "lost":
        return fill(labels.hubv2_move_lost, nameNow(id));
      case "not":
      case "unknown":
        return outcome.reason;
      default:
        return elsewhere;
    }
  }, "stopWords");
  const bulkMove = /* @__PURE__ */ __name((target, agreed) => {
    closeBulk();
    const plan = movePlan(treeRef.current, pickedRef.current.ids, target);
    wrote(plan.move);
    moves.run(async ({ fly, live, mark }) => {
      const result = { moved: 0, skipped: plan.skipped.length, refused: null, left: 0 };
      let stopped = null;
      let lost = null;
      for (let index2 = 0; index2 < plan.move.length && stopped === null; index2++) {
        const id = plan.move[index2];
        const name = nameNow(id);
        announce(fillObject(labels.hubv2_bulk_move_progress, {
          position: String(index2 + 1),
          total: String(plan.move.length)
        }));
        mark(id, atTheEnd(target));
        const outcome = await fly(moveAsk(treeRef.current, id, atTheEnd(target), agreed));
        if (!live()) {
          return;
        }
        const reason = stopWords(id, outcome, target);
        if ("placed" in outcome && outcome.placed) {
          const { placed } = outcome;
          commit((current) => settleMove(current, placed));
        } else if (outcome.kind === "gone" && outcome.remove.length > 0) {
          dropGone(outcome.remove[0]);
        }
        if (reason === null) {
          result.moved++;
        } else {
          stopped = index2;
          lost = outcome.kind === "unknown" ? outcome.flight : null;
          result.refused = { name, reason: lost ? null : reason };
          result.left = plan.move.length - index2 - 1;
        }
      }
      if (selectedRef.current !== null && !treeRef.current.nodes[selectedRef.current]) {
        choose(null);
      }
      const kept = stopped === null ? [] : plan.move.slice(stopped);
      updatePicked((current) => stopped === null ? NONE : keepOnly(current, kept));
      if (result.moved > 0) {
        settled("bulkmove");
      }
      const words = moveOutcome(labels, result);
      if (result.refused) {
        moves.tell({ text: words, said: words, failed: true }, lost);
      } else {
        announce(words);
      }
    }).catch(notifyError);
  }, "bulkMove");
  const bulkDelete = /* @__PURE__ */ __name((summary) => {
    closeBulk();
    wrote();
    track("bulk", (async () => {
      const { nodes: nodes2 } = treeRef.current;
      const { deleted, refused, lost, left } = await deleteEach(summary.allowed, (id) => deleteCompetency(id), (id) => commit((current) => removeNode(current, id)));
      const tried = lost === null ? deleted : [...deleted, lost];
      const parents = [...new Set(tried.map((id) => nodes2[id]?.parentid ?? ROOT))];
      const names2 = [...summary.refused.map((item) => item.name), ...refused.map((id) => nodes2[id]?.shortname ?? "")];
      const told = deleteOutcome(labels, {
        deleted: deleted.length,
        kept: names2,
        lost: lost === null ? null : nodes2[lost]?.shortname ?? "",
        left: left.length
      });
      const words = await afterSilence(told, () => rereadDeleted(parents));
      const kept = [...summary.refused.map((item) => item.id), ...refused, ...lost === null ? [] : [lost], ...left].filter((id) => treeRef.current.nodes[id]);
      updatePicked((current) => kept.length === 0 ? NONE : keepOnly(current, kept));
      if (tried.length > 0) {
        settled("bulkdelete");
      }
      if (refused.length > 0 || lost !== null || words !== told) {
        moves.tell({ text: words, said: words, failed: true });
      } else {
        announce(words);
      }
    })()).catch(notifyError);
  }, "bulkDelete");
  const runBulkAction = /* @__PURE__ */ __name((id) => {
    setMenu(null);
    if (id === "bulkappearance" || id === "bulkmove") {
      setBulk({ kind: id === "bulkappearance" ? "appearance" : "move" });
    } else if (id === "bulkdelete") {
      checkDeletion();
    }
  }, "runBulkAction");
  const revealItem = /* @__PURE__ */ __name((item) => {
    track("reveal", reveal(item.id, item.pathids)).catch(notifyError);
  }, "revealItem");
  const revealId = /* @__PURE__ */ __name((id) => {
    if (id === ROOT) {
      choose(null, true);
      focusItem(FRAMEWORK_ID);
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
    return track("reveal", path.then((pathids) => reveal(id, pathids, true)));
  }, "revealId");
  const revealListed = /* @__PURE__ */ __name((id) => {
    revealId(id).catch(notifyError);
  }, "revealListed");
  const revealFinding = /* @__PURE__ */ __name(async (position, ordered) => {
    const check = ordered[position];
    if (!check) {
      return;
    }
    findingAtRef.current = position;
    setFindingAt(position);
    if (!await revealId(check.competencyid)) {
      return;
    }
    const name = check.competencyid === ROOT ? framework.shortname : treeRef.current.nodes[check.competencyid]?.shortname ?? "";
    announce(fillObject(labels.hubv2_checker_position, {
      position: String(position + 1),
      total: String(ordered.length),
      title: codeTitle(labels, check.code),
      name
    }));
  }, "revealFinding");
  const openChecker = /* @__PURE__ */ __name(() => {
    setMenu(null);
    filling.open("checker");
    ensureInsights().catch(notifyError);
  }, "openChecker");
  const closeChecker = /* @__PURE__ */ __name(() => {
    filling.clear();
    checkButton.current?.focus();
  }, "closeChecker");
  const stepToFinding = /* @__PURE__ */ __name((forward) => {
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
      const ordered = orderFindings(index2.answer.checks);
      const next = stepFinding(ordered.length, findingAtRef.current, forward);
      if (next === null) {
        announce(labels.hubv2_checker_none);
        return;
      }
      await revealFinding(next, ordered);
    })()).catch(notifyError);
  }, "stepToFinding");
  const changeLens = /* @__PURE__ */ __name((next) => {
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
    side.keep({ measure: next });
    if (lensRef.current !== "usage") {
      changeLens("usage");
    }
  }, "changeMeasure");
  const leadToLens = /* @__PURE__ */ __name((next) => {
    changeLens(next);
    filling.open("list", { fromsummary: true });
  }, "leadToLens");
  const runOn = /* @__PURE__ */ __name((action, id) => {
    const run = /* @__PURE__ */ __name(() => {
      runAction(action, id);
    }, "run");
    if (treeRef.current.nodes[id]) {
      run();
      return;
    }
    revealId(id).then((found) => found ? run() : void 0).catch(notifyError);
  }, "runOn");
  const loadMoreAndFocus = /* @__PURE__ */ __name((parent, stop) => {
    nextPage(parent).then((first) => {
      if (first !== null) {
        stop.focusKey(competencyKey(first));
      }
      return null;
    }).catch(notifyError);
  }, "loadMoreAndFocus");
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
    track("expandall", (async () => {
      let capped = false;
      for (let round = 0; round < 100 && run === expandRun.current; round++) {
        const step = expandStep(treeRef.current, EXPAND_ALL_BOUND, pagesize);
        capped = step.capped;
        for (let index2 = 0; index2 < step.load.length && run === expandRun.current; index2 += EXPAND_ALL_PARALLEL) {
          const batch = step.load.slice(index2, index2 + EXPAND_ALL_PARALLEL).filter((id) => !hasBranch(treeRef.current, id));
          await Promise.all(batch.map((id) => loadPage(id, false)));
        }
        if (run !== expandRun.current) {
          return;
        }
        const ids = [...step.open, ...step.load];
        commit((current) => ids.reduce((next, id) => setExpanded(next, id, true), current));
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
      }
    }).catch(notifyError);
  }, "expandAll");
  const collapseEverything = /* @__PURE__ */ __name(() => {
    expandRun.current++;
    setExpanding(false);
    setNotice("");
    commit(collapseAll);
  }, "collapseEverything");
  const contextFor = /* @__PURE__ */ __name((id) => {
    const current = treeRef.current;
    const target = id !== null && id !== ROOT ? current.nodes[id] ?? null : null;
    const siblings = target ? current.branches[target.parentid] : void 0;
    const index2 = target && siblings ? siblings.ids.indexOf(target.id) : -1;
    return {
      node: target,
      frameworkcanmanage: framework.canmanage,
      moving: movingRef.current !== null ? current.nodes[movingRef.current] ?? null : null,
      first: index2 <= 0,
      last: !siblings || index2 < 0 || index2 === siblings.ids.length - 1 && siblings.ids.length >= siblings.total,
      layout: layoutRef.current,
      expanded: side.view.expanded,
      stacked: side.stacked,
      empty: countRef.current === 0,
      expanding: expandingRef.current,
      frameworkvisible: framework.visible,
      cancreate: props.structures.cancreate,
      lens: lensRef.current,
      usagelevel: indexRef.current ? indexRef.current.answer.usagelevel : null,
      findings: indexRef.current ? indexRef.current.answer.checks.length : null,
      picked: pickedRef.current.ids.length,
      undoable: moves.undoable()
    };
  }, "contextFor");
  const switchView = /* @__PURE__ */ __name((next) => {
    track("view", load("local_dimensions/central/structure")).then((tab) => isLayout(next) ? tab.showView(next) : places.toList(() => tab.showView(next))).catch((error) => {
      if (isLayout(next)) {
        setLayout(next);
        return null;
      }
      return notifyError(error);
    });
  }, "switchView");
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
      (from ?? placeInBar(barbuttons)) === null ? lastPane.current : null
    ), "keep")
  }), "showAgain");
  const showSummary = /* @__PURE__ */ __name(() => {
    choose(null);
    side.show(false);
    window.requestAnimationFrame(() => summaryRef.current?.focus());
  }, "showSummary");
  const reach = /* @__PURE__ */ __name((id) => ensureVisible(id, ancestors(treeRef.current, id)), "reach");
  const startCreate = /* @__PURE__ */ __name((parent, after) => {
    askOnce(async () => {
      if (!await mayAddUnder(parent)) {
        return;
      }
      await track("editor", openCreate(parent, after));
    }).catch(notifyError);
  }, "startCreate");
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
    setEditor({ mode: "create", parent, after, serial: editorSerial.current });
  }, "openCreate");
  const startRename = /* @__PURE__ */ __name((id) => {
    track("editor", reach(id).then(() => setEditor({ mode: "rename", id }))).catch(notifyError);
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
    const asked = editorRef.current;
    const made = { id: null };
    try {
      const told = await track("editor", moves.run(async ({ fly, live }) => {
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
      if (made.id === null) {
        const words = await createdOrNot(parent, name);
        return answerIn(editorRef.current === asked, words);
      }
      if (told === null) {
        await moves.whenQuiet();
        await countCompetencies(framework.id).then(setCount).catch(notifyError);
      }
      editorSerial.current++;
      const next = treeRef.current.nodes[made.id]?.parentid === parent ? made.id : after;
      setEditor({ mode: "create", parent, after: next, serial: editorSerial.current });
      return null;
    } catch (error) {
      const words = made.id === null && !isRefusal(error) ? await createdOrNot(parent, name) : messageOf(error);
      return answerIn(editorRef.current === asked, words);
    }
  }, "saveCreate");
  const saveRename = /* @__PURE__ */ __name(async (id, name) => {
    const asked = editorRef.current;
    const before = nameNow(id);
    try {
      await moves.whenQuiet();
      wrote();
      await track("editor", renameCompetency(id, name));
    } catch (error) {
      const words = isRefusal(error) ? messageOf(error) : await afterSilence(fill(labels.hubv2_editor_renameunknown, before), () => refreshNode(id));
      return answerIn(editorRef.current === asked, words);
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
        startMove(target);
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
      case "relate":
        openRelated(target);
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
          setLearnt((known) => ({ ...known, visible }));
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
       * @param {Function|null} undo What undoes it.
       * @returns {void}
       */
      notify: /* @__PURE__ */ __name((id, words, undo) => moves.notify(words, {
        undo,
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
      }), "notify")
    }
  });
  const runWorkspaceAction = /* @__PURE__ */ __name((id) => {
    const view = VIEW_ACTIONS[id];
    if (view) {
      switchView(view);
      return;
    }
    const chosen = LENS_ACTIONS[id];
    if (chosen) {
      changeLens(chosen);
      return;
    }
    switch (id) {
      case "expandview":
      case "restoreview":
        side.keep({ expanded: id === "expandview" });
        break;
      case "check":
        openChecker();
        break;
      case "nextfinding":
      case "prevfinding":
        stepToFinding(id === "nextfinding");
        break;
      case "moveroot":
        pickParent(ROOT);
        break;
      case "movecancel": {
        const item = movingRef.current;
        const from = document.activeElement;
        endMove(true);
        if (item !== null && (from === document.body || from?.closest(`#${PANEL_ID}`))) {
          giveFocusBack({ kind: "layer" }, competencyKey(item));
        }
        break;
      }
      case "expandall":
        expandAll();
        break;
      case "collapseall":
        collapseEverything();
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
      moves.afterwards(() => runAction(id, targetid, item));
      return;
    }
    const scope = specOf(id).scope;
    if (scope === "node" && context.node) {
      runNodeAction(id, context.node);
    } else if (scope === "framework" || scope === "structures") {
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
    if (target.pane === "outline") {
      outlineStop.focusKey(key);
    } else {
      mapStop.focusKey(key, false);
    }
  }, "giveFocusBack");
  const actIn = /* @__PURE__ */ __name((pane) => {
    lastPane.current = pane;
    setActed(pane);
    setHover(null);
  }, "actIn");
  const hoverItem = /* @__PURE__ */ __name((id, pane, on) => {
    if (!on) {
      setHover(null);
    } else if (id === (selectedRef.current ?? ROOT)) {
      setHover({ id, pane });
    }
  }, "hoverItem");
  const pressOf = /* @__PURE__ */ __name((id, event) => ({ id, x: event.clientX, y: event.clientY, at: event.timeStamp, moving: movingRef.current !== null }), "pressOf");
  const notePress = /* @__PURE__ */ __name((id, event) => {
    if (!ownsPress(event.target)) {
      pressed.current = pressAfter(pressed.current, pressOf(id, event));
    }
  }, "notePress");
  const editItem = /* @__PURE__ */ __name((id) => id === ROOT ? runAction("fwedit", null) : runAction("edit", id), "editItem");
  const doubled = /* @__PURE__ */ __name((id) => {
    const moved = pressed.current?.moving ?? false;
    pressed.current = null;
    if (!moved) {
      editItem(id);
    }
  }, "doubled");
  const onDouble = /* @__PURE__ */ __name((id, event) => {
    if (!ownsPress(event.target) && !event.ctrlKey && !event.metaKey) {
      doubled(id);
    }
  }, "onDouble");
  const onContext = /* @__PURE__ */ __name((id, pane, item, event) => {
    if (isTextField(event.target) || menuActions(id).length === 0) {
      return;
    }
    event.preventDefault();
    const box = item.getBoundingClientRect();
    setMenu({ id, pane, anchor: item, at: { x: event.clientX - box.left, y: event.clientY - box.top } });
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
  const rootCommand = /* @__PURE__ */ __name((command, element, from) => {
    const allowed = framework.canmanage && movingRef.current === null && layoutRef.current !== "map";
    if (command === "quickchild" && from === "outline" && allowed) {
      moves.afterwards(() => startCreate(ROOT, null));
      return true;
    }
    if (command === "edit" && actionState("fwedit", contextFor(null)) === "enabled") {
      editItem(ROOT);
      return true;
    }
    if (command === "menu" && menuActions(ROOT).length > 0) {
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
    if (command === "menu") {
      if (menuActions(id).length === 0) {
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
  const barMenuButton = /* @__PURE__ */ __name(() => [menubutton.current, lensButton.current].find((button) => button?.getAttribute("aria-expanded") === "true") ?? null, "barMenuButton");
  const onRootKeyDown = /* @__PURE__ */ __name((event) => {
    if (formRef.current) {
      return;
    }
    if (event.key === "Escape" && pickedRef.current.ids.length > 0 && menu === null && !palette && movedid === null && bulk === null && usageWindow === null && editorRef.current === null && movingRef.current === null) {
      event.preventDefault();
      clearPicked();
      return;
    }
    const command = shortcutAction(event, "map");
    if (palette || movedid !== null || bulk !== null || usageWindow !== null) {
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
  const restoreFocus = /* @__PURE__ */ __name(() => {
    giveFocusBack({ kind: "layer" }, entryKey(treeRef.current, navOrder(treeRef.current), selectedRef.current));
  }, "restoreFocus");
  const taken = /* @__PURE__ */ __name(() => formRef.current !== null || asking.current !== null, "taken");
  const overlaid = /* @__PURE__ */ __name(() => formRef.current !== null || layers.some((layer) => layer !== null) || palette || coreDialogueOpen(), "overlaid");
  const layered = /* @__PURE__ */ __name(() => overlaid() || movingRef.current !== null, "layered");
  const covered = /* @__PURE__ */ __name(() => taken() || layered(), "covered");
  useExpandedVisit(rootRef);
  useExpanded(rootRef, expanded, {
    /**
     * What an Escape could be for now. What has the focus outside the workspace has the key too.
     *
     * @returns {object} The uses.
     */
    uses: /* @__PURE__ */ __name(() => {
      const active = document.activeElement;
      return {
        layer: overlaid() || menu !== null || drag.active() || oldDialogueOpen() || active !== null && active !== document.body && rootRef.current?.contains(active) !== true,
        field: active !== null && isTextField(active),
        move: movingRef.current !== null,
        picks: pickedRef.current.ids.length > 0
      };
    }, "uses"),
    /**
     * Give the page back. The focus stays where it is.
     *
     * @returns {void}
     */
    leave: /* @__PURE__ */ __name(() => side.keep({ expanded: false }), "leave")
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
    focus: /* @__PURE__ */ __name((id) => giveFocusBack({ kind: "layer" }, entryKey(treeRef.current, navOrder(treeRef.current), id)), "focus"),
    /**
     * Where the focus is.
     *
     * @returns {string} The place.
     */
    focusPlace: /* @__PURE__ */ __name(() => focusPlace(document.activeElement, rootRef.current), "focusPlace"),
    /**
     * Whether anything is open over the workspace, or a row is being dragged. What is only on its way there has no use for
     * a key yet, and is told to whoever presses one (taken()).
     *
     * @returns {boolean} Whether something is.
     */
    layerOpen: /* @__PURE__ */ __name(() => layered() || menu !== null || drag.active(), "layerOpen"),
    taken,
    /**
     * Close what may be opened while a move is read: the palette, a menu, the usage window.
     *
     * @returns {void}
     */
    clear: /* @__PURE__ */ __name(() => {
      setPalette(false);
      setMenu(null);
      setUsageWindow(null);
      setBarlayer(null);
    }, "clear"),
    /**
     * Read again what a new parent changes: the rules, and what the panel says beside them.
     *
     * @returns {void}
     */
    changed: /* @__PURE__ */ __name(() => rereadAfter("moveto"), "changed")
  };
  const toggleDisplay = /* @__PURE__ */ __name((option) => {
    const next = { ...display, [option]: !display[option] };
    setDisplay(next);
    load("local_dimensions/central/preferences").then((preferences) => {
      preferences.saveDisplay({ structure: { [DISPLAY_MEMBERS[option]]: next[option] } });
      return null;
    }).catch(notifyError);
  }, "toggleDisplay");
  const pickKey = /* @__PURE__ */ __name((event, stop) => {
    if (!multiselect || movingRef.current !== null) {
      return false;
    }
    const key = stop.activeRef.current;
    const id = competencyOf(key);
    const gesture = pickGesture(event);
    if (gesture === "toggle" && id !== null) {
      pick(id);
      return true;
    }
    if (gesture === "up" || gesture === "down") {
      extendTo(stop, key, id, gesture === "down");
      return true;
    }
    if (gesture === "level") {
      updatePicked((current) => pickLevel(current, navOrder(treeRef.current), key));
      return true;
    }
    return false;
  }, "pickKey");
  const extendTo = /* @__PURE__ */ __name((stop, key, from, down) => {
    const order2 = navOrder(treeRef.current);
    const index2 = order2.findIndex((item) => item.key === key);
    const next = index2 < 0 ? void 0 : order2[index2 + (down ? 1 : -1)];
    if (!next) {
      return;
    }
    stop.focusKey(next.key);
    const to = competencyOf(next.key);
    if (to !== null) {
      updatePicked((current) => extend(current, order2, from, to));
    }
  }, "extendTo");
  const ownKey = /* @__PURE__ */ __name((event, element, stop) => {
    if (element !== event.target && (event.key === "Enter" || event.key === " ")) {
      return true;
    }
    if (pickKey(event, stop)) {
      event.preventDefault();
      return true;
    }
    return false;
  }, "ownKey");
  const walk = /* @__PURE__ */ __name((event, stop, selector, from) => {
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
    const action = keyAction(navOrder(treeRef.current), stop.activeRef.current, event, rtl);
    if (!action) {
      if (from === "outline" && isTypeAheadKey(event) && typeTo(event.key, event.timeStamp)) {
        event.preventDefault();
      }
      return;
    }
    event.preventDefault();
    switch (action.type) {
      case "focus":
        stop.focusKey(action.key);
        break;
      case "expand":
        openBranch(action.id, from === "map");
        break;
      case "collapse":
        closeBranch(action.id);
        break;
      case "select":
        activate(action.id, from);
        break;
      case "loadmore":
        loadMoreAndFocus(action.parent, stop);
        break;
      default:
        break;
    }
  }, "walk");
  const actions = {
    /**
     * Run one of the move's actions.
     *
     * @param {string} id The action.
     * @returns {void}
     */
    run: /* @__PURE__ */ __name((id) => runAction(id, selectedRef.current), "run"),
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
    fold: /* @__PURE__ */ __name((key) => side.keep({ folds: toggleFold(side.view.folds, key) }), "fold"),
    /**
     * Open a kind's list under the numbers, or close it.
     *
     * @param {string|null} kind The kind, null to close.
     * @returns {void}
     */
    list: /* @__PURE__ */ __name((kind) => side.keep({ list: kind }), "list"),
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
    }, "retryInsights")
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
    const known = usedid === null ? void 0 : treeRef.current.nodes[usedid];
    if (known && coursestold !== null && known.coursecount !== coursestold) {
      refreshNumbers(known.id);
    }
  }, [usedid, coursestold, refreshNumbers]);
  useEffect(() => {
    if (!panes.outline) {
      setEditor(null);
    }
  }, [panes.outline]);
  useEffect(() => {
    const onShow = /* @__PURE__ */ __name((event) => {
      if (event.persisted) {
        asking.current = null;
        removing.current = null;
      }
    }, "onShow");
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);
  useEffect(() => {
    if (moving === null) {
      return void 0;
    }
    const onKey = /* @__PURE__ */ __name((event) => {
      if (event.key === "Escape") {
        endMove(true);
      }
    }, "onKey");
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [moving, endMove]);
  useEffect(() => {
    let off = /* @__PURE__ */ __name(() => void 0, "off");
    load("jquery").then(($) => {
      const onHidden = /* @__PURE__ */ __name(() => {
        if (selectedRef.current !== null && selectedRef.current !== removing.current) {
          loadSelection(selectedRef.current);
        }
        if (relating.current !== null) {
          relating.current = null;
          settled("relate");
        }
      }, "onHidden");
      $(document).on(MODAL_HIDDEN, onHidden);
      off = /* @__PURE__ */ __name(() => {
        $(document).off(MODAL_HIDDEN);
      }, "off");
      return null;
    }).catch(notifyError);
    return () => off();
  }, [loadSelection, settled]);
  const moreLabel = useCallback((remaining) => fill(labels.hubv2_loadmore, String(Math.min(remaining, pagesize))), [labels, pagesize]);
  const nameOf = useCallback((info) => nodeName(labels, info), [labels]);
  const frameworkName = useCallback((total) => `${framework.shortname}, ${fillCount(labels, "hubv2_competencies", total)}`, [framework.shortname, labels]);
  useEffect(() => {
    if (lensRef.current !== "none") {
      ensureInsights().catch(notifyError);
      return void 0;
    }
    const timer = window.setTimeout(() => {
      ensureInsights().catch(notifyError);
    }, INSIGHTS_DELAY);
    return () => window.clearTimeout(timer);
  }, [ensureInsights]);
  useEffect(() => () => insightsAsk.drop(), [insightsAsk]);
  const index = insightsState.index;
  const drawn = useMemo(() => drawnSet(tree), [tree]);
  const mappairs = useMemo(
    () => index && lens === "relations" ? pairsOnMap(index.answer.pairs, drawn) : null,
    [index, lens, drawn]
  );
  const nameById = /* @__PURE__ */ __name((id) => {
    if (id === ROOT) {
      return framework.shortname;
    }
    return tree.nodes[id]?.shortname ?? names[id] ?? null;
  }, "nameById");
  const marks = useMemo(() => index ? lensMarks(lens, [...drawn], {
    labels,
    index,
    measure,
    elsewhere: mappairs ? mappairs.elsewhere : /* @__PURE__ */ new Map(),
    /**
     * The name of the parent a child's points belong to.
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
  }) : NO_MARKS, [index, lens, drawn, labels, measure, mappairs, tree, names]);
  const legend = useMemo(() => lensLegend(labels, lens, insightsState, measure), [labels, lens, insightsState, measure]);
  useLensSaid(labels, lens, measure, legend, announce);
  useEmptied(filling, listsNothing(index, legend));
  const findingsmarked = useMemo(
    () => checker && index ? findingCounts(index.answer.checks) : NO_FINDINGS,
    [checker, index]
  );
  const findingwords = useCallback((total) => fillCount(labels, "hubv2_findings", total), [labels]);
  const decor = useMemo(() => ({
    marks,
    findings: findingsmarked,
    findingwords,
    impact,
    relations: lens !== "relations" && index ? (id) => index.relations.get(id) ?? 0 : void 0,
    counts: lens === "rules" && index ? (parent, child) => countsChild(index, parent, child) : void 0,
    pairs: mappairs ? mappairs.edges : void 0
  }), [marks, findingsmarked, findingwords, impact, lens, index, mappairs]);
  const relatedwords = useCallback((total) => fillCount(labels, "hubv2_outline_related", total), [labels]);
  const relatedids = useMemo(() => related.items.map((item) => item.id), [related]);
  const pickedset = useMemo(() => new Set(picked.ids), [picked]);
  const graph = useMemo(() => buildGraph({
    tree,
    framework: { ...framework, competencycount: count },
    selected,
    related: relatedids,
    moving,
    labels: {
      roledescription: labels.hubv2_noderole,
      more: moreLabel,
      name: nameOf,
      framework: frameworkName,
      picked: labels.hubv2_bulk_picked,
      related: relatedwords
    },
    rtl,
    decor,
    picked: pickedset
  }), [
    tree,
    framework,
    count,
    selected,
    relatedids,
    moving,
    labels,
    moreLabel,
    nameOf,
    frameworkName,
    relatedwords,
    rtl,
    decor,
    pickedset
  ]);
  useEffect(() => {
    updatePicked((current) => prune(current, tree));
  }, [tree]);
  const graphRef = useRef(graph);
  graphRef.current = graph;
  const nodes = useMemo(() => graph.nodes.map((node2) => {
    const sized = measured[node2.id] ? { ...node2, measured: measured[node2.id] } : node2;
    return node2.id === mapStop.active ? { ...sized, domAttributes: { ...sized.domAttributes, tabIndex: 0 } } : sized;
  }), [graph, measured, mapStop.active]);
  const linked = useRef(false);
  useEffect(() => {
    const target = props.reveal;
    if (linked.current || !target) {
      return;
    }
    linked.current = true;
    track("reveal", ensureVisible(target.id, target.pathids).then(() => {
      if (treeRef.current.nodes[target.id]) {
        centreOn.current = competencyKey(target.id);
        choose(target.id);
      }
      return void 0;
    })).catch(notifyError);
  }, [props.reveal, ensureVisible, choose]);
  const carried = useCarried(framework.id);
  useEffect(() => {
    const carry = carried.current;
    carried.current = null;
    if (!carry) {
      return;
    }
    track("restore", (async () => {
      const roots = treeRef.current.branches[ROOT]?.ids.length ?? 0;
      if ((carry.loaded[ROOT] ?? 0) > roots) {
        await reloadBranch(ROOT, carry.loaded[ROOT]);
      }
      for (const { id, pathids } of carry.expanded) {
        await ensureVisible(id, pathids);
        if (!treeRef.current.nodes[id]) {
          continue;
        }
        await reloadBranch(id, carry.loaded[id] ?? 1);
        commit((current) => setExpanded(current, id, true));
      }
      const picked2 = carry.selected;
      if (picked2) {
        await ensureVisible(picked2.id, picked2.pathids);
        if (treeRef.current.nodes[picked2.id]) {
          centreOn.current = competencyKey(picked2.id);
          centreQuietly.current = carry.pane !== null || frombar;
          choose(picked2.id);
        }
      }
      if (carry.pane && focusIsFree(document.activeElement, rootRef.current)) {
        giveFocusBack({ kind: "item", pane: carry.pane }, itemKey(ROOT));
      }
    })()).catch(notifyError);
  }, [carried, choose, commit, ensureVisible, reloadBranch, frombar]);
  useEffect(() => {
    const key = centreOn.current;
    const position = key ? graph.positions[key] : void 0;
    if (!key || !position) {
      return;
    }
    centreOn.current = null;
    if (panesRef.current.map) {
      if (centreStill.current) {
        panTo(key);
      } else {
        const zoom = Math.max(flow.getZoom(), 0.8);
        flow.setCenter(position.x + CARD.width / 2, position.y + CARD.height / 2, { zoom, duration: motionDuration(300) }).catch(() => null);
      }
    }
    if (!centreQuietly.current) {
      focusItem(key, false);
    }
    centreQuietly.current = false;
    centreStill.current = false;
  }, [graph, flow]);
  useEffect(() => {
    const onLayout = /* @__PURE__ */ __name((event) => {
      const next = event.detail?.layout;
      if (isLayout(next)) {
        setLayout(next);
      }
    }, "onLayout");
    document.addEventListener(LAYOUT_EVENT, onLayout);
    return () => document.removeEventListener(LAYOUT_EVENT, onLayout);
  }, []);
  useEffect(() => {
    const list = listRef.current;
    if (!list) {
      return void 0;
    }
    const observer = new ResizeObserver(() => setRowroom({
      width: list.clientWidth,
      narrow: list.offsetWidth < WHOLE_TOOLBAR,
      coarse: window.matchMedia("(pointer: coarse)").matches
    }));
    observer.observe(list);
    return () => observer.disconnect();
  }, [layout]);
  useEffect(() => {
    const id = revealing.current;
    if (id === null || !isExpanded(treeRef.current, id)) {
      return;
    }
    const parent = graph.positions[competencyKey(id)];
    const canvas = measureMap(canvasRef.current);
    const done = revealed.current;
    revealing.current = null;
    revealed.current = null;
    const keys = [...(treeRef.current.branches[id]?.ids ?? []).map(competencyKey), moreKey(id)];
    const children = keys.flatMap((key) => graph.positions[key] ? [{ ...graph.positions[key], ...CARD }] : []);
    const target = parent && canvas ? branchTarget({ ...parent, ...CARD }, children, flow.getViewport(), canvas.view, canvas.obstacles, rtl) : null;
    if (!target) {
      done?.();
      return;
    }
    flow.setCenter(target.x, target.y, { zoom: flow.getZoom(), duration: motionDuration(200) }).catch(() => null).finally(() => done?.());
  }, [graph, flow, rtl]);
  const selectedcontext = contextFor(selected);
  const home = toolbarHome(acted, menu ?? hover, selected ?? ROOT, panes);
  const toolsFor = /* @__PURE__ */ __name((id, pane, hovered, room = "all") => {
    const context = contextFor(id);
    if (id !== ROOT && !context.node || moves.holds(id)) {
      return null;
    }
    const open = menuIn(menu, pane) === id;
    return itemTools(context, { pane, selected: id === (selected ?? ROOT), hovered: hovered || open, home, room });
  }, "toolsFor");
  const latestTools = useRef({ toolsFor, onTool, hoverItem });
  latestTools.current = { toolsFor, onTool, hoverItem };
  const mapToolsFor = useCallback(
    (id, hovered) => latestTools.current.toolsFor(id, "map", hovered),
    [tree, framework, selected, moving, picked, home, menu, layout, count, moves.out]
  );
  const onMapTool = useCallback((id, action, event) => latestTools.current.onTool(id, "map", action, event), []);
  const onMapHover = useCallback((id, on) => latestTools.current.hoverItem(id, "map", on), []);
  const [viewfeed] = useState(viewportFeed);
  const readViewport = useCallback(() => flow.getViewport(), [flow]);
  useZoom(canvasRef, panes.map, readViewport, viewfeed.subscribe);
  const stands = useMemo(() => ({ legend, minimap }), [legend, minimap]);
  const fitMap = useFraming({
    flow,
    canvas: canvasRef,
    foot: footroom,
    dock: dockroom,
    shows: stands,
    settled: legend?.status !== "reading",
    /**
     * The box of the card that is the map's Tab stop.
     *
     * @returns {object|null} The box.
     */
    current: /* @__PURE__ */ __name(() => boxOf(mapStop.activeRef.current), "current"),
    onView: viewfeed.publish
  });
  const runMapTool = /* @__PURE__ */ __name((id) => {
    switch (id) {
      case "zoomin":
        flow.zoomIn({ duration: motionDuration(150) }).catch(() => null);
        break;
      case "zoomout":
        flow.zoomOut({ duration: motionDuration(150) }).catch(() => null);
        break;
      case "percent":
        flow.zoomTo(1, { duration: motionDuration(200) }).catch(() => null);
        break;
      case "fit":
        fitMap();
        break;
      case "expandall":
      case "collapseall":
        runAction(id, null);
        break;
      default:
        break;
    }
  }, "runMapTool");
  const levels = useMemo(() => deepestLevel(tree), [tree]);
  const heads = useMemo(
    () => columnHeads(levels, framework.taxonomies, framework.taxonomyfallback, rtl),
    [levels, framework.taxonomies, framework.taxonomyfallback, rtl]
  );
  const editLevels = /* @__PURE__ */ __name(() => runAction("fwlevels", null), "editLevels");
  const pickRef = useRef(pick);
  pickRef.current = pick;
  const pickOnMap = useCallback((id) => pickRef.current(id), []);
  const mapMenu = menuIn(menu, "map");
  const canvasActions = useMemo(
    () => ({
      labels,
      pagesize,
      rtl,
      toggle: toggleOnMap,
      loadMore,
      toolsFor: mapToolsFor,
      menuOpen: mapMenu,
      press: onMapTool,
      hover: onMapHover,
      multiselect,
      pick: pickOnMap
    }),
    [labels, pagesize, rtl, toggleOnMap, loadMore, mapToolsFor, mapMenu, onMapTool, onMapHover, multiselect, pickOnMap]
  );
  const outlineActions = {
    /**
     * Select the competency of a row; a "load more" row selects nothing.
     *
     * @param {object} row The row.
     * @param {object} event The click.
     * @returns {void}
     */
    activate: /* @__PURE__ */ __name((row, event) => {
      if (row.kind !== "more") {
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
     * Add a top-level competency.
     *
     * @returns {void}
     */
    add: /* @__PURE__ */ __name(() => runAction("addtop", null), "add"),
    /**
     * Walk the outline with the tree's keys.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    onKeyDown: /* @__PURE__ */ __name((event) => walk(event, outlineStop, ROW_SELECTOR, "outline"), "onKeyDown"),
    /**
     * Note the outline as the pane that last had the focus, then follow its Tab stop.
     *
     * @param {object} event The focus event.
     * @returns {void}
     */
    onFocus: /* @__PURE__ */ __name((event) => {
      actIn("outline");
      outlineStop.onFocus(event);
    }, "onFocus"),
    onBlur: outlineStop.onBlur,
    toggleDisplay,
    pick
  };
  const outlineHints = /* @__PURE__ */ __name(() => {
    const hints = [];
    if (multiselect && !rowroom.coarse) {
      hints.push({ gesture: labels.hubv2_hint_drag, label: labels.hubv2_move });
    }
    if (framework.canmanage) {
      const keys = [
        [{ key: "F10", shift: true }, labels.hubv2_hint_actions],
        [{ key: "F2" }, labels.hubv2_cmd_rename],
        [{ key: "Enter", mod: true }, labels.hubv2_cmd_quicksibling],
        [{ key: "Enter", mod: true, shift: true }, labels.hubv2_cmd_quickchild],
        [{ key: "\u2191\u2193", alt: true }, labels.hubv2_hint_reorder]
      ];
      keys.forEach(([shortcut, label]) => hints.push({ shortcut, label }));
    }
    hints.push({ shortcut: PALETTE_SHORTCUT, label: labels.hubv2_commands });
    if (insightsState.index && insightsState.index.answer.checks.length > 0) {
      hints.push({ shortcut: { key: "F8" }, label: labels.hubv2_cmd_nextfinding });
    }
    return hints;
  }, "outlineHints");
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
            lineNumber: 4348,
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
        const taken2 = Object.values(tree.nodes).map((known) => known.idnumber);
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
            lineNumber: 4363,
            columnNumber: 21
          }
        ) };
      }
    }
    return null;
  }, "outlineEditor");
  const entryOf = /* @__PURE__ */ __name((view) => ({ id: view.spec.id, label: labels[view.spec.label], icon: view.spec.icon, shortcut: view.spec.shortcut }), "entryOf");
  const menuItems = /* @__PURE__ */ __name((id) => itemsOf(menuActions(id)), "menuItems");
  const itemsOf = /* @__PURE__ */ __name((views) => views.map((view, index2, all) => ({
    id: view.spec.id,
    label: labels[view.spec.label],
    icon: view.spec.icon,
    shortcut: view.spec.shortcut,
    disabled: view.state === "disabled",
    danger: view.spec.danger,
    separator: index2 > 0 && all[index2 - 1].spec.group !== view.spec.group
  })), "itemsOf");
  const silent = /* @__PURE__ */ __name(() => "", "silent");
  const aria = useMemo(() => ({
    // Both, because the library shows keyboardDisabled's text when its own keyboard is off
    // (nodesFocusable false); every node's aria-describedby points at it.
    "node.a11yDescription.default": labels.hubv2_a11y_node,
    "node.a11yDescription.keyboardDisabled": labels.hubv2_a11y_node,
    // Spoken when a node is moved by the arrow keys, which a node that cannot be dragged never is.
    "node.a11yDescription.ariaLiveMessage": silent,
    "minimap.ariaLabel": labels.hubv2_minimap,
    "handle.ariaLabel": labels.hubv2_a11y_handle
  }), [labels]);
  const node = selected !== null ? tree.nodes[selected] ?? null : null;
  const nameOfItem = /* @__PURE__ */ __name((id) => id === ROOT ? framework.shortname : tree.nodes[id]?.shortname, "nameOfItem");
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
        lineNumber: 4460,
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
        classic: props.classic,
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
        onImport: () => runFromBar("fwimport", "structure"),
        onMode: followModeLink
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 4472,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 4458,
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
        onMeasure: changeMeasure
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 4509,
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
        lineNumber: 4511,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-tool-sep", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 4513,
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
          lineNumber: 4527,
          columnNumber: 17
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 4514,
        columnNumber: 13
      }
    ),
    expanded || !side.stacked ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: `${BAR_TIP} local-dimensions-hubv2-iconbtn local-dimensions-hubv2-bartool`,
        "data-dim-tip": expanded ? labels.hubv2_restoreview : labels.hubv2_expandview,
        "aria-label": labels.hubv2_expandview,
        "aria-pressed": expanded,
        onClick: () => runAction(expanded ? "restoreview" : "expandview", null),
        ...heldexpand,
        children: /* @__PURE__ */ jsxDEV("i", { className: `fa ${expanded ? "fa-compress" : "fa-expand"}`, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 4539,
          columnNumber: 21
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 4530,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 4508,
    columnNumber: 9
  }), "tools");
  const overlays = /* @__PURE__ */ __name(() => {
    const menuname = menu ? nameOfItem(menu.id) : void 0;
    const movednode = moveto;
    const offered = palette ? actionsFor(["node", "framework", "move", "workspace", "structures"], selectedcontext) : [];
    const onthis = /* @__PURE__ */ __name((view) => view.spec.scope === "node" || view.spec.scope === "framework", "onthis");
    const enabled = offered.filter((view) => view.state === "enabled");
    return /* @__PURE__ */ jsxDEV(Fragment, { children: [
      menu && menuname !== void 0 ? /* @__PURE__ */ jsxDEV(
        Menu,
        {
          label: fill(labels.hubv2_actionsof, menuname),
          items: menuItems(menu.id),
          anchor: menu.anchor,
          at: menu.at,
          pane: menu.pane === "outline" ? listRef.current : canvasRef.current,
          rtl,
          mac,
          onRun: (id) => {
            closeMenu();
            runAction(id, menu.id === ROOT ? null : menu.id);
          },
          onClose: closeMenu
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 4566,
          columnNumber: 21
        }
      ) : null,
      barLayers(),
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
          lineNumber: 4584,
          columnNumber: 21
        }
      ) : null,
      form ? /* @__PURE__ */ jsxDEV(
        FormWindow,
        {
          labels,
          title: form.title,
          formclass: form.formclass,
          args: form.args,
          section: form.section,
          links: form.links,
          onSaved: (answer) => {
            if (formRef.current === form) {
              showForm(null);
            }
            form.saved(answer);
          },
          onClose: () => showForm(null),
          onUnread: form.unread,
          onLostFocus: () => giveFocusBack({ kind: "layer" }, form.item)
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 4604,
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
            closeMoveDialog();
            startMove(movednode);
          },
          onCommit: (place, agreed) => commitMove(movednode.id, place, agreed),
          onClose: closeMoveDialog,
          onLostFocus: () => giveFocusBack(
            { kind: "layer" },
            entryKey(treeRef.current, navOrder(treeRef.current), movednode.id)
          ),
          onTarget: onMoveTarget
        },
        question ? `ask-${question.rules.map((rule) => rule.id).join("-")}` : "menu",
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 4624,
          columnNumber: 21
        }
      ) : null,
      bulksubjects.length > 0 ? /* @__PURE__ */ jsxDEV(
        MoveDialog,
        {
          labels,
          tree,
          subjects: bulksubjects,
          frameworkid: framework.id,
          frameworkname: framework.shortname,
          rtl,
          pagesize,
          canpick: false,
          loadBranch: (parent, more) => track("children", loadPage(parent, more)),
          read: readPlaces,
          onPick: closeBulk,
          onCommit: (place, agreed) => bulkMove(place.parent, agreed),
          onClose: closeBulk,
          onLostFocus: restoreFocus,
          returnTo: "opener"
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 4652,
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
            (number ?? side.refs.name.current)?.focus();
          }
        },
        node.id,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 4671,
          columnNumber: 21
        }
      ) : null,
      bulk !== null && bulk.kind === "appearance" ? /* @__PURE__ */ jsxDEV(
        AppearanceDialog,
        {
          labels,
          names: picked.ids.map((id) => tree.nodes[id]?.shortname ?? ""),
          options: props.appearance ?? { tag1: [], tag2: [], type: [] },
          onCommit: commitAppearance,
          onClose: closeBulk,
          onLostFocus: restoreFocus
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 4695,
          columnNumber: 21
        }
      ) : null,
      bulk !== null && bulk.kind === "delete" ? /* @__PURE__ */ jsxDEV(
        DeleteDialog,
        {
          labels,
          names: bulk.ids.map((id) => tree.nodes[id]?.shortname ?? ""),
          summary: bulk.summary,
          onCommit: () => {
            if (bulk.summary) {
              bulkDelete(bulk.summary);
            }
          },
          onClose: closeBulk,
          onLostFocus: restoreFocus
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 4705,
          columnNumber: 21
        }
      ) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 4564,
      columnNumber: 13
    });
  }, "overlays");
  const movingnode = moving !== null ? tree.nodes[moving] ?? null : null;
  const moveto = movedid !== null ? tree.nodes[movedid] : void 0;
  const movesubjects = useMemo(() => moveto ? [moveto] : [], [moveto]);
  const bulkmoving = bulk !== null && bulk.kind === "move";
  const bulksubjects = useMemo(
    () => bulkmoving ? topmost(tree, picked.ids).map((id) => tree.nodes[id]) : [],
    [bulkmoving, tree, picked]
  );
  const facts = insightFacts(index);
  const offeredlenses = offeredLenses({ current: lens, usagelevel: facts.usagelevel, canmanage: framework.canmanage });
  const legendprops = legend && {
    labels,
    view: legend,
    listed: filling.content.filling === "list",
    listRef: listButton,
    onList: filling.toggleList,
    onRetry: actions.retryInsights,
    lensRef: lensButton
  };
  const treeLegend = /* @__PURE__ */ __name(() => legendprops && !panes.map ? /* @__PURE__ */ jsxDEV(Legend, { ...legendprops, place: "tree" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 4743,
    columnNumber: 70
  }) : null, "treeLegend");
  const wholetree = contextFor(null);
  const orderedfindings = orderFindings(facts.checks);
  const loadedids = Object.keys(tree.nodes).map(Number);
  const fallbackState = /* @__PURE__ */ __name(() => framework.canmanage && moving === null ? "enabled" : "hidden", "fallbackState");
  const checkerPanel = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(
    Checker,
    {
      labels,
      state: insightsState,
      findings: orderedfindings,
      current: findingAt,
      frameworkname: framework.shortname,
      canmanage: framework.canmanage,
      nameOf: nameById,
      need,
      actionFor: (action, id) => tree.nodes[id] ? actionState(action, contextFor(id)) : fallbackState(),
      onReveal: (position) => {
        revealFinding(position, orderedfindings).catch(notifyError);
      },
      onFix: runOn,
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
      lineNumber: 4761,
      columnNumber: 9
    }
  ), "checkerPanel");
  const filled = /* @__PURE__ */ __name(() => {
    if (checker) {
      return { label: labels.hubv2_checker_title, content: checkerPanel() };
    }
    const { content, closeList } = filling;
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
        onClose: closeList,
        headingRef: fillingHeading
      },
      `${lens} ${measure}`,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 4797,
        columnNumber: 13
      }
    ) };
  }, "filled");
  const wayBack = /* @__PURE__ */ __name(() => filling.content.trail && legend?.list ? { count: legend.list.count, onBack: filling.back } : null, "wayBack");
  const panelSide = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Fragment, { children: [
    side.drawn && !side.stacked ? /* @__PURE__ */ jsxDEV(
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
        lineNumber: 4835,
        columnNumber: 17
      }
    ) : null,
    side.drawn ? /* @__PURE__ */ jsxDEV(
      Panel,
      {
        labels,
        framework,
        node,
        path: node ? ancestors(tree, node.id).map((id) => tree.nodes[id].shortname) : [],
        usage: usage.state,
        list: side.view.list,
        folds: side.view.folds,
        related,
        insights: insightsState,
        moving: movingnode,
        moveactions: actionsFor(["move"], selectedcontext),
        actions,
        canhide: !side.stacked && moving === null,
        asrows: boxesAsRows(side.panel.shown),
        astable: listAsTable(side.panel.shown),
        nameRef: side.refs.name,
        hideRef: side.refs.button,
        summaryRef,
        filled: filled(),
        back: wayBack(),
        held: heldpanel,
        sections: sectionsFor(sectionsState, selected)
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 4850,
        columnNumber: 17
      }
    ) : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-rail", children: /* @__PURE__ */ jsxDEV(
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
          lineNumber: 4880,
          columnNumber: 25
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 4876,
        columnNumber: 21
      }
    ) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 4875,
      columnNumber: 17
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 4833,
    columnNumber: 9
  }), "panelSide");
  const lastMessage = /* @__PURE__ */ __name((onRoom) => {
    const { toast } = moves;
    return toast ? /* @__PURE__ */ jsxDEV(
      MoveToast,
      {
        labels,
        toast,
        onUndo: () => {
          if (!toast.notice) {
            moves.undo();
            return;
          }
          moves.closeToast();
          toast.notice.back();
          toast.notice.undo?.();
        },
        onAgain: () => {
          if (toast.flight) {
            moves.again(toast.flight);
            giveFocusBack({ kind: "layer" }, itemKey(toast.flight.ask.id));
          }
        },
        onClose: (hadfocus) => {
          const place = focusPlace(document.activeElement, rootRef.current);
          moves.closeToast();
          if (hadfocus && toast.notice) {
            toast.notice.back();
          } else if (hadfocus && (place === "toast" || place === "nothing")) {
            restoreFocus();
          }
        },
        onRoom
      },
      toast.serial,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 4896,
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
      return !panes.outline && out && out.words !== "" ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-movetoast", "aria-hidden": "true", children: out.words }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 4943,
        columnNumber: 19
      }) : null;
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
          lineNumber: 4962,
          columnNumber: 17
        }
      );
    }
    return barred === "picks" || barred && moves.working ? /* @__PURE__ */ jsxDEV(DragLayer, { labels, layerRef: dragLayer, place: drag.place, copy: null, words: why, refused: false }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 4972,
      columnNumber: 15
    }) : null;
  }, "dragging");
  const relatedcount = related.status === "ready" ? related.items.length : null;
  const widthstyle = {
    [WIDTH_PROPERTY]: `${side.outline.width}px`,
    [PANEL_WIDTH_PROPERTY]: `${side.panel.width}px`,
    [MESSAGE_PROPERTY]: `calc(0.5rem + ${dockroom}px)`,
    [FOOT_PROPERTY]: `${footroom}px`
  };
  const states = [
    [moving !== null, "local-dimensions-hubv2-picking"],
    [picked.ids.length > 0, "local-dimensions-hubv2-haspicks"],
    [side.stacked, "local-dimensions-hubv2-stacked"],
    [expanded, "local-dimensions-hubv2-expanded"]
  ];
  const rootclasses = [
    "local-dimensions-hubv2-layout",
    LAYOUT_CLASSES[layout],
    ...states.filter(([on]) => on).map(([, name]) => name)
  ];
  const workspace = /* @__PURE__ */ jsxDEV("div", { className: rootclasses.join(" "), style: widthstyle, ref: rootRef, onKeyDown: onRootKeyDown, children: [
    /* @__PURE__ */ jsxDEV(
      Bar,
      {
        labels,
        context: props.context,
        rtl,
        stacked: side.stacked,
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
            moving: moving !== null,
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
            lineNumber: 5002,
            columnNumber: 21
          }
        ),
        children: [
          /* @__PURE__ */ jsxDEV(ViewSwitch, { labels, layout, classic: props.classic, onView: switchView }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
            lineNumber: 5016,
            columnNumber: 17
          }),
          tools()
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 4990,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-body", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-main", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-panes", ref: panesBox, children: [
          panes.outline ? /* @__PURE__ */ jsxDEV(
            Outline,
            {
              labels,
              framework,
              count,
              rows,
              selected,
              moving,
              relatedcount,
              active: outlineStop.active,
              loading: loadingBranches,
              expanding,
              notice,
              rtl,
              pagesize,
              listRef,
              actions: outlineActions,
              display,
              narrow: rowroom.narrow,
              toolsFor: (row, hovered) => dragged ? null : toolsFor(row.id, "outline", hovered, rowTools(rowroom, row.level)),
              menuOpen: menuIn(menu, "outline"),
              editor: outlineEditor(),
              hints: outlineHints(),
              mac,
              marks,
              findings: findingsmarked,
              findingwords,
              impact,
              multiselect,
              picked: pickedset,
              out: moves.out,
              dragged,
              cue: cueFor(rows, dragged, moves.out),
              message: message("outline"),
              legend: treeLegend(),
              room: messageroom,
              asked: question !== null,
              landed
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
              lineNumber: 5023,
              columnNumber: 29
            }
          ) : null,
          layout === "both" && !side.stacked ? /* @__PURE__ */ jsxDEV(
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
              lineNumber: 5064,
              columnNumber: 29
            }
          ) : null,
          panes.map ? /* @__PURE__ */ jsxDEV(
            "div",
            {
              className: "local-dimensions-hubv2-canvas",
              role: "region",
              "aria-label": labels.hubv2_canvas,
              "aria-describedby": heads.length > 0 ? COLUMNS_ID : void 0,
              ref: canvasRef,
              onKeyDown: (event) => walk(event, mapStop, NODE_SELECTOR, "map"),
              onFocus: (event) => {
                actIn("map");
                mapStop.onFocus(event);
              },
              onBlur: mapStop.onBlur,
              onClickCapture: (event) => {
                const card = cardAt(event);
                if (!card) {
                  return;
                }
                if (multiselect && card.id !== ROOT && (event.ctrlKey || event.metaKey)) {
                  event.preventDefault();
                  event.stopPropagation();
                  pick(card.id);
                  return;
                }
                notePress(card.id, event);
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
                    canedit: actionState("fwlevels", contextFor(null)) === "enabled",
                    onEdit: editLevels
                  },
                  void 0,
                  false,
                  {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                    lineNumber: 5115,
                    columnNumber: 33
                  }
                ),
                /* @__PURE__ */ jsxDEV(CanvasContext.Provider, { value: canvasActions, children: /* @__PURE__ */ jsxDEV(
                  ReactFlow,
                  {
                    nodes,
                    edges: graph.edges,
                    nodeTypes: NODE_TYPES,
                    onNodesChange,
                    onMove: (event, viewport) => viewfeed.publish(viewport),
                    nodesFocusable: false,
                    nodesDraggable: false,
                    nodesConnectable: false,
                    edgesFocusable: false,
                    elevateEdgesOnSelect: false,
                    selectNodesOnDrag: false,
                    deleteKeyCode: null,
                    selectionKeyCode: null,
                    multiSelectionKeyCode: null,
                    zoomOnDoubleClick: false,
                    zoomOnScroll: false,
                    zoomOnPinch: true,
                    preventScrolling: false,
                    zoomActivationKeyCode: ZOOM_KEYS,
                    minZoom: ZOOM.min,
                    maxZoom: ZOOM.max,
                    ariaLabelConfig: aria,
                    "aria-label": framework.shortname,
                    proOptions: { hideAttribution: true },
                    children: /* @__PURE__ */ jsxDEV(
                      Background,
                      {
                        variant: BackgroundVariant.Dots,
                        gap: 18,
                        size: 1,
                        className: "local-dimensions-hubv2-dots"
                      },
                      void 0,
                      false,
                      {
                        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                        lineNumber: 5156,
                        columnNumber: 41
                      }
                    )
                  },
                  void 0,
                  false,
                  {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                    lineNumber: 5126,
                    columnNumber: 37
                  }
                ) }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                  lineNumber: 5125,
                  columnNumber: 33
                }),
                /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-mapslot", children: [
                  /* @__PURE__ */ jsxDEV(
                    MapFoot,
                    {
                      labels,
                      rtl,
                      facts: {
                        alone: !panes.outline,
                        expand: actionState("expandall", wholetree),
                        collapse: actionState("collapseall", wholetree)
                      },
                      read: readViewport,
                      subscribe: viewfeed.subscribe,
                      onRun: runMapTool,
                      minimap,
                      onMinimap: (shown) => side.keep({ minimap: shown }),
                      legend: legendprops,
                      onRoom: setFootroom
                    },
                    void 0,
                    false,
                    {
                      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                      lineNumber: 5161,
                      columnNumber: 37
                    }
                  ),
                  message("map")
                ] }, void 0, true, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
                  lineNumber: 5160,
                  columnNumber: 33
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
              lineNumber: 5076,
              columnNumber: 29
            }
          ) : null
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
          lineNumber: 5021,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV(
          Dock,
          {
            labels,
            count: picked.ids.length,
            hidden: picked.ids.filter((id) => !drawn.has(id)).length,
            actions: actionsFor(["bulk"], selectedcontext),
            onRun: (id) => runAction(id, null),
            onClear: clearPicked,
            onRoom: (height) => setDockroom(height === 0 ? 0 : height + DOCK_STANDS)
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
            lineNumber: 5179,
            columnNumber: 21
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
        lineNumber: 5020,
        columnNumber: 17
      }),
      panelSide()
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 5019,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", "aria-live": "polite", children: announcement }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 5191,
      columnNumber: 13
    }),
    dragging(),
    overlays()
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 4989,
    columnNumber: 9
  });
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    workspace,
    expanded ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-gap" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 5200,
      columnNumber: 25
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 5197,
    columnNumber: 9
  });
}, "Workspace");
const Hub = /* @__PURE__ */ __name((props) => {
  const [labels, setLabels] = useState(null);
  useEffect(() => {
    track("strings", loadLabels()).then(setLabels).catch(notifyError);
  }, []);
  if (!labels) {
    return /* @__PURE__ */ jsxDEV(Frame, { busy: true }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
      lineNumber: 5217,
      columnNumber: 16
    });
  }
  return /* @__PURE__ */ jsxDEV(Boundary, { words: labels.hubv2_broken, children: props.framework === null ? /* @__PURE__ */ jsxDEV(EmptyHub, { ...props, labels }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 5221,
    columnNumber: 41
  }) : /* @__PURE__ */ jsxDEV(ReactFlowProvider, { children: /* @__PURE__ */ jsxDEV(Workspace, { ...props, labels }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 5223,
    columnNumber: 21
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 5222,
    columnNumber: 17
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Hub.tsx",
    lineNumber: 5220,
    columnNumber: 9
  });
}, "Hub");
var Hub_default = Hub;
export {
  Hub_default as default
};
//# sourceMappingURL=Hub.dev.js.map
