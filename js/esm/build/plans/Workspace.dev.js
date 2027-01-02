var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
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
import { useMemo, useRef, useState } from "react";
import { notifyError } from "../hubv2/amd";
import Bar from "../hubv2/Bar";
import { isMac } from "../hubv2/commands";
import MoveToast from "../hubv2/MoveToast";
import { takeStoredWidth } from "../hubv2/outlinewidth";
import { coreDialogueOpen, oldDialogueOpen } from "../hubv2/overlay";
import { PLAIN } from "../hubv2/panelstate";
import { boxesAsRows, isStacked, listAsTable } from "../hubv2/panelwidth";
import Splitter from "../hubv2/Splitter";
import { useAnnouncer } from "../hubv2/useannouncer";
import { usePanes } from "../hubv2/usepanes";
import { useQuestion } from "../hubv2/usequestion";
import { useSecondClick } from "../hubv2/usesecondclick";
import { useKeptView, useStackedRoom } from "../hubv2/useview";
import BarTools from "./BarTools";
import EmptyPlans, { standsAlone, useLost } from "./EmptyPlans";
import Foot from "./Foot";
import List, { LIST_ID, rowIds } from "./List";
import Overlays from "./Overlays";
import Panel, { PANEL_ID, Rail } from "./Panel";
import { panelActionsOf } from "./panelactions";
import { usePlaceQuestion } from "./PlaceQuestion";
import PlanSearch from "./PlanSearch";
import { orderOf } from "./RowDrag";
import { drawnDetail } from "./store";
import { useActs } from "./useacts";
import { useAdding } from "./useadding";
import { useChanges } from "./usechanges";
import { useCourses } from "./usecourses";
import { useExport } from "./useexport";
import { useFirstSight } from "./usefirstsight";
import { useFocusHome } from "./usefocushome";
import { useLayers } from "./uselayers";
import { useLinksWindow } from "./uselinkswindow";
import { useLook } from "./uselook";
import { useNarrow } from "./usenarrow";
import { useNotice } from "./usenotice";
import { useOpened } from "./useopened";
import { useOrder } from "./useorder";
import { usePlace } from "./useplace";
import { usePlans } from "./useplans";
import { useRowsBy } from "./userowsby";
import { useStop } from "./usestop";
import { useTabKeys } from "./usetabkeys";
import { useUnderPage } from "./useunderpage";
import { useUses } from "./useuses";
import { useVisibility } from "./usevisibility";
import { useWindows } from "./usewindows";
import { useWorking } from "./useworking";
import { useWorkStop } from "./useworkstop";
import { useWrites } from "./usewrites";
import Work from "./Work";
const PANEL_FROM = 1180;
const takeListWidth = /* @__PURE__ */ __name(() => takeStoredWidth("local_dimensions_plans_master_width"), "takeListWidth");
const nothing = /* @__PURE__ */ __name(() => void 0, "nothing");
const named = /* @__PURE__ */ __name((rows) => (id) => rows.find((row) => row.id === id)?.shortname ?? "", "named");
const toldIn = /* @__PURE__ */ __name((drawn) => ({
  canedit: drawn?.detail.competencies.some(({ canedit }) => canedit) ?? false,
  courses: drawn?.detail.courseaccess ?? "none"
}), "toldIn");
const Workspace = /* @__PURE__ */ __name((props) => {
  const { labels, context, sitecontextid, managessite, start, linkgone, rtl } = props;
  const root = useRef(null);
  const listRef = useRef(null);
  const panesRef = useRef(null);
  const workRef = useRef(null);
  const name = useRef(null);
  const empty = useRef(null);
  const contextbutton = useRef(null);
  const toolsbutton = useRef(null);
  const footbutton = useRef(null);
  const none = useRef(null);
  const buttons = { context: contextbutton, structure: none, menu: none, commands: none, view: toolsbutton };
  const width = useStackedRoom(root, props.room);
  const stacked = isStacked(width);
  const [mac, coarse] = useMemo(() => [isMac(), window.matchMedia?.("(pointer: coarse)").matches ?? false], []);
  const { view: kept, keep } = useKeptView();
  const { expanded, folds, list: kind } = kept;
  const { words, announce: say } = useAnnouncer();
  const notice = useNotice(say);
  const place = usePlace({ context, sitecontextid, start });
  const plans = usePlans({ labels, start, linkgone, notice, onKept: place.keep });
  const { state } = plans;
  const { list: { asked, cancreate, rows }, detail: { id: open } } = state;
  const { scope } = asked;
  const drawn = drawnDetail(state);
  const { lost, again } = useLost(state.list.status);
  const alone = standsAlone(state, lost);
  const ids = useMemo(() => rowIds(state), [state]);
  const list = useStop({ ids, selected: open, pane: listRef, nameOf: named(rows) });
  useFirstSight({ list: listRef, open, rows: rows.length });
  const narrow = useNarrow({ stacked, open, list, root, name });
  const panes = usePanes({
    saved: props.panes,
    section: "plans",
    takeStored: takeListWidth,
    hidesbelow: PANEL_FROM,
    layout: "both",
    workspace: width,
    sheet: narrow.sheet,
    content: PLAIN,
    panes: panesRef,
    fallback: name,
    onHide: nothing
  });
  const uses = useUses(props.usageaccess, state, panes.describes);
  const courses = useCourses({ labels, plans, uses, say });
  const [by, setBy] = useRowsBy();
  const { keys, competencies: work } = useWorkStop(state, workRef, by, courses);
  const toHome = /* @__PURE__ */ __name(() => {
    if (narrow.turned) {
      name.current?.focus();
    } else if (list.active === null || !list.focus(list.active)) {
      (name.current ?? empty.current ?? contextbutton.current)?.focus();
    }
  }, "toHome");
  const toRow = /* @__PURE__ */ __name((id) => {
    if (!list.focus(id)) {
      toHome();
    }
  }, "toRow");
  const toCompetency = /* @__PURE__ */ __name((id) => {
    if ((id === null || !work.focus(id)) && (keys.active === null || !keys.focus(keys.active))) {
      toHome();
    }
  }, "toCompetency");
  const held = useFocusHome({
    alone,
    words: empty,
    /**
     * Give the focus on from what is gone.
     *
     * @param {string} region Where that was.
     * @returns {void}
     */
    place: /* @__PURE__ */ __name((region) => {
      if (region === "panel") {
        (panes.refs.name.current ?? panes.refs.rail.current ?? footbutton.current ?? name.current)?.focus();
      } else if (region === "template" && name.current) {
        name.current.focus();
      } else if (region !== "plans-list" || alone) {
        toHome();
      }
    }, "place"),
    /**
     * Note which of the two a page made narrow is to show.
     *
     * @param {string} region Where the focus is.
     * @returns {void}
     */
    onRegion: /* @__PURE__ */ __name((region) => {
      if (region === "plans-list") {
        narrow.actIn("list");
      } else if (region === "template" || region === "panel") {
        narrow.actIn("template");
      }
    }, "onRegion")
  });
  const question = useRef(nothing);
  const layers = useLayers(stacked, question);
  const { layer } = layers;
  const loss = useQuestion(labels, () => toCompetency(null));
  const covered = /* @__PURE__ */ __name(() => layers.isOpen() || where.open || loss.open() || links.open() || adding.open() || narrow.sheet || coreDialogueOpen() || oldDialogueOpen(), "covered");
  const { working, busy, hold } = useWorking();
  const setVisible = useVisibility({ labels, plans, notice, back: toRow, hold });
  const writes = useWrites({ labels, plans, notice, list, hold });
  const order = useOrder({ labels, plans, notice, stop: work, back: toCompetency, ask: loss.ask, hold });
  const windows = useWindows({ labels, plans, notice });
  const links = useLinksWindow({ labels, plans, notice, courses });
  const adding = useAdding({ labels, plans, notice, order, stop: work, back: toCompetency, hold });
  const exports = useExport({ labels, plans, notice, windows, say });
  const acts = useActs({
    plans,
    windows,
    exports,
    writes,
    order,
    setVisible,
    onFilter: narrow.toList,
    /**
     * Open the window of a competency's position.
     *
     * @param {object} of Which one's.
     * @returns {void}
     */
    onPosition: /* @__PURE__ */ __name((of) => layers.open({ kind: "position", ...of }), "onPosition"),
    onLinks: links.show,
    onAdd: adding.show
  });
  useChanges({ labels, plans, notice, list, competencies: work });
  const opened = useOpened({ labels, plans, list, competencies: work, name, say, onChosen: narrow.toTemplate });
  const where = usePlaceQuestion({
    labels,
    scope,
    sitecontextid: managessite ? sitecontextid : null,
    offershidden: context.offershidden,
    rtl,
    /**
     * Make a template there, or import some.
     *
     * @param {string} what Which.
     * @param {number} contextid Where.
     * @returns {void}
     */
    onPlace: /* @__PURE__ */ __name((what, contextid) => {
      const token = plans.token();
      windows.open(what, (page) => what === "new" ? page.openTemplate({ contextid, token }) : page.importTemplates({ contextid })).catch(notifyError);
    }, "onPlace"),
    /**
     * Say that there is no place.
     *
     * @returns {void}
     */
    onNowhere: /* @__PURE__ */ __name(() => notice.tell({ text: labels.hubplans_new_nowhere, failed: true }), "onNowhere"),
    onAsk: layers.close
  });
  question.current = where.close;
  const actOnOpen = /* @__PURE__ */ __name((action) => {
    if (drawn && !drawn.waiting) {
      acts.template(action, drawn.detail.template);
    }
  }, "actOnOpen");
  const showKeys = /* @__PURE__ */ __name(() => layers.open({ kind: "keys" }), "showKeys");
  const onKeyDown = useTabKeys({ root, covered, undo: notice.undo, keys: showKeys });
  useUnderPage({
    root,
    expanded,
    covered,
    toast: notice.toast,
    /**
     * Give the page back.
     *
     * @returns {void}
     */
    leave: /* @__PURE__ */ __name(() => keep({ expanded: false }), "leave"),
    /**
     * Whether anything would be lost.
     *
     * @returns {boolean} Whether it would.
     */
    busy: /* @__PURE__ */ __name(() => layers.isOpen() || where.open || loss.open() || links.open() || links.busy() || adding.open() || narrow.sheet || busy(), "busy")
  }, [layer, where.open, loss.layer, links.layer, links.working, adding.layer === null, narrow.sheet, working]);
  const refresh = /* @__PURE__ */ __name(() => {
    plans.refresh();
    courses.forget();
  }, "refresh");
  const expand = /* @__PURE__ */ __name(() => keep({ expanded: !expanded }), "expand");
  const toWhole = /* @__PURE__ */ __name(() => plans.goTo({ kind: "whole" }), "toWhole");
  const pressed = useSecondClick();
  const [messageroom, setMessageroom] = useState(0);
  const [footroom, setFootroom] = useState(0);
  const look = useLook({
    root,
    width,
    rtl,
    stacked,
    expanded,
    turned: narrow.turned,
    whole: scope.kind === "whole",
    panes,
    footroom
  });
  const message = notice.toast ? (
    // The same box for as long as something that went wrong stands in it.
    /* @__PURE__ */ jsxDEV(
      MoveToast,
      {
        labels,
        toast: notice.toast,
        onUndo: notice.press,
        onAgain: nothing,
        onClose: notice.close,
        onTold: notice.told,
        onRoom: setMessageroom,
        onPressed: pressed
      },
      (notice.toast.standing[0] ?? notice.toast).serial,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
        lineNumber: 377,
        columnNumber: 9
      }
    )
  ) : null;
  const standing = /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-treestand", children: /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-messageslot", children: message }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
    lineNumber: 383,
    columnNumber: 13
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
    lineNumber: 382,
    columnNumber: 9
  });
  const onNew = /* @__PURE__ */ __name((button) => where.ask("new", button), "onNew");
  const onImport = /* @__PURE__ */ __name((button) => where.ask("import", button), "onImport");
  const viewer = {
    ...toldIn(drawn),
    canmanage: cancreate || rows.some(({ canmanage }) => canmanage),
    mac,
    rtl,
    pointer: !coarse
  };
  const panelActions = panelActionsOf({ template: actOnOpen, uses, panes, folds, keep, layers, plans });
  const select = /* @__PURE__ */ __name((id) => {
    plans.select(id);
    narrow.toTemplate(id);
  }, "select");
  const panel = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(
    Panel,
    {
      labels,
      state,
      usage: uses.state,
      list: kind,
      folds,
      canhide: !stacked,
      onClose: stacked ? () => narrow.setSheet(false) : void 0,
      asrows: boxesAsRows(panes.panel.shown),
      astable: listAsTable(panes.panel.shown),
      nameRef: panes.refs.name,
      hideRef: panes.refs.button,
      actions: panelActions
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
      lineNumber: 421,
      columnNumber: 9
    }
  ), "panel");
  const side = /* @__PURE__ */ __name(() => panes.drawn ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      Splitter,
      {
        label: labels.hubv2_resizepanel,
        controls: PANEL_ID,
        side: "end",
        region: "panel-divider",
        rtl,
        width: panes.panel.width,
        bounds: panes.panel.bounds,
        onWidth: panes.panel.resize,
        onReset: () => panes.panel.resize(0, true),
        onToggle: () => panes.hide("divider"),
        dividerRef: panes.refs.divider
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
        lineNumber: 434,
        columnNumber: 13
      }
    ),
    panel()
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
    lineNumber: 433,
    columnNumber: 9
  }) : /* @__PURE__ */ jsxDEV(Rail, { labels, buttonRef: panes.refs.rail, onShow: () => panes.show(true) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
    lineNumber: 440,
    columnNumber: 9
  }), "side");
  const listPane = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(
    List,
    {
      labels,
      state,
      stop: list,
      listRef,
      rtl,
      mac,
      message,
      room: messageroom,
      doing: exports.reading ? labels.hubplans_reading : "",
      onNew,
      onImport,
      onExport: exports.all,
      plans: { ...plans, select },
      menu: layer?.kind === "list" ? layer.menu : null,
      onMenu: (menu) => menu ? layers.open({ kind: "list", menu }) : layers.close("list"),
      onAct: acts.template,
      onKey: (key, id) => {
        if (key === "into") {
          opened.enter(id);
        } else if (key === "undo") {
          notice.undo();
        } else {
          showKeys();
        }
      }
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
      lineNumber: 448,
      columnNumber: 9
    }
  ), "listPane");
  const openMenu = /* @__PURE__ */ __name((menu) => layers.open({ kind: "work", menu }), "openMenu");
  const notinplan = /* @__PURE__ */ __name(() => notice.tell({ text: labels.hubplans_move_inplan }), "notinplan");
  const openCourses = /* @__PURE__ */ __name((id) => {
    plans.describe(id);
    layers.open({ kind: "usage", of: "courses" });
  }, "openCourses");
  const out = /* @__PURE__ */ __name(() => {
    narrow.toList();
    if (!stacked) {
      toRow(open);
    }
  }, "out");
  const workPane = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(
    Work,
    {
      labels,
      state,
      plans,
      stop: keys,
      pane: workRef,
      name,
      menu: layer?.kind === "work" ? layer.menu : null,
      stacked,
      coarse,
      rtl,
      by,
      onBy: setBy,
      courses,
      actions: { template: actOnOpen, competency: acts.competency, menu: openMenu, out, uses: openCourses, notinplan },
      order: orderOf({ plans, order, working, covered, say }),
      onGoing: pressed
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
      lineNumber: 507,
      columnNumber: 9
    }
  ), "workPane");
  const search = /* @__PURE__ */ __name((fieldRef, done) => /* @__PURE__ */ jsxDEV(
    PlanSearch,
    {
      labels,
      asked,
      fieldRef,
      done,
      onTemplate: opened.show,
      onCompetency: plans.filterBy,
      onShowHidden: () => plans.showHidden(true)
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
      lineNumber: 522,
      columnNumber: 9
    }
  ), "search");
  return /* @__PURE__ */ jsxDEV("div", { ref: root, ...look, ...held, onKeyDown, children: [
    /* @__PURE__ */ jsxDEV(
      Bar,
      {
        labels,
        context: scope.kind === "whole" ? context : scope.context,
        rtl,
        stacked: false,
        buttons,
        weight: `${stacked} ${scope.kind}`,
        layer: layer?.kind === "bar" ? layer.bar : null,
        onLayer: (bar) => bar ? layers.open({ kind: "bar", bar }) : layers.close("bar"),
        onContext: (choice) => {
          const next = place.scopeOf(choice);
          if (next) {
            plans.goTo(next);
          }
        },
        noun: "templates",
        whole: scope.kind === "locked" ? void 0 : { label: labels.hubplans_wholesite, current: scope.kind === "whole", onChoose: toWhole },
        searchslot: { label: labels.hubplans_search, draw: search },
        children: /* @__PURE__ */ jsxDEV(
          BarTools,
          {
            labels,
            stacked,
            expanded,
            buttonRef: toolsbutton,
            rtl,
            mac,
            open: layer?.kind === "bar" && layer.bar === "view",
            onOpen: (on) => on ? layers.open({ kind: "bar", bar: "view" }) : layers.close("bar"),
            run: { refresh, keys: showKeys, expand }
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
            lineNumber: 540,
            columnNumber: 17
          }
        )
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
        lineNumber: 528,
        columnNumber: 13
      }
    ),
    alone ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV(
        EmptyPlans,
        {
          labels,
          kind: lost ? "failed" : "site",
          place: "",
          cancreate,
          busy: again,
          corepage: props.wayout.url,
          titleRef: empty,
          onAgain: plans.again,
          onNew,
          onImport
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
          lineNumber: 547,
          columnNumber: 21
        }
      ),
      standing
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
      lineNumber: 546,
      columnNumber: 17
    }) : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-body", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-main", children: [
        /* @__PURE__ */ jsxDEV("div", { ref: panesRef, className: "local-dimensions-hubv2-panes", children: [
          narrow.turned ? null : listPane(),
          stacked ? null : /* @__PURE__ */ jsxDEV(
            Splitter,
            {
              label: labels.hubplans_resizelist,
              controls: LIST_ID,
              side: "start",
              rtl,
              width: panes.outline.width,
              bounds: panes.outline.bounds,
              onWidth: panes.outline.resize,
              onReset: () => panes.outline.resize(0, true)
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
              lineNumber: 558,
              columnNumber: 33
            }
          ),
          stacked && !narrow.turned ? null : workPane()
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
          lineNumber: 555,
          columnNumber: 25
        }),
        narrow.turned ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
          standing,
          /* @__PURE__ */ jsxDEV(
            Foot,
            {
              labels,
              state,
              openRef: footbutton,
              onRoom: setFootroom,
              menuopen: layer?.kind === "work" && layer.menu.kind === "competency",
              onOpen: () => narrow.setSheet(true),
              onMenu: openMenu,
              onRemove: (id) => acts.competency("remove", id)
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
              lineNumber: 567,
              columnNumber: 33
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
          lineNumber: 565,
          columnNumber: 29
        }) : null
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
        lineNumber: 554,
        columnNumber: 21
      }),
      stacked ? null : side()
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
      lineNumber: 553,
      columnNumber: 17
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", "aria-live": "polite", children: words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
      lineNumber: 577,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      Overlays,
      {
        labels,
        state,
        layers,
        viewer,
        notice,
        stop: work,
        order,
        by,
        uses,
        courses,
        links,
        adding,
        outcomes: props,
        back: toCompetency,
        actions: { template: actOnOpen, competency: acts.competency },
        sheet: narrow.sheet ? panel() : null,
        onSheetClose: () => narrow.setSheet(false),
        onSheetReturn: () => (footbutton.current ?? panes.refs.name.current ?? name.current)?.focus(),
        panelname: panes.refs.name,
        toHome,
        questions: /* @__PURE__ */ jsxDEV(Fragment, { children: [
          where.layer,
          loss.layer
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
          lineNumber: 583,
          columnNumber: 72
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
        lineNumber: 578,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
    lineNumber: 527,
    columnNumber: 9
  });
}, "Workspace");
var Workspace_default = Workspace;
export {
  Workspace_default as default
};
//# sourceMappingURL=Workspace.dev.js.map
