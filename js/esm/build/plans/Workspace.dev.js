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
import { PLAIN, toggleFold } from "../hubv2/panelstate";
import { boxesAsRows, isStacked, listAsTable } from "../hubv2/panelwidth";
import ShortcutsWindow from "../hubv2/ShortcutsWindow";
import Splitter from "../hubv2/Splitter";
import { isScoped, offeredKinds, withheldLines } from "../hubv2/usage";
import UsageWindow from "../hubv2/UsageWindow";
import { useAnnouncer } from "../hubv2/useannouncer";
import { usePanes } from "../hubv2/usepanes";
import { useSecondClick } from "../hubv2/usesecondclick";
import { useKeptView, useStackedRoom } from "../hubv2/useview";
import BarTools from "./BarTools";
import EmptyPlans, { standsAlone, useLost } from "./EmptyPlans";
import Foot, { PlanSheet } from "./Foot";
import { WHERE, keyGroups } from "./keys";
import List, { LIST_ID, rowIds } from "./List";
import Panel, { PANEL_ID, Rail } from "./Panel";
import { usePlaceQuestion } from "./PlaceQuestion";
import PlanSearch from "./PlanSearch";
import { orderOf } from "./RowDrag";
import { drawnDetail } from "./store";
import { useActs } from "./useacts";
import { useChanges } from "./usechanges";
import { useExport } from "./useexport";
import { useFirstSight } from "./usefirstsight";
import { useFocusHome } from "./usefocushome";
import { useLayers } from "./uselayers";
import { useLook } from "./uselook";
import { useNarrow } from "./usenarrow";
import { useNotice } from "./usenotice";
import { useOpened } from "./useopened";
import { usePlace } from "./useplace";
import { usePlans } from "./useplans";
import { useStop } from "./usestop";
import { useTabKeys } from "./usetabkeys";
import { useUnderPage } from "./useunderpage";
import { useUses } from "./useuses";
import { useVisibility } from "./usevisibility";
import { useWindows } from "./usewindows";
import { useWorking } from "./useworking";
import { useWrites } from "./usewrites";
import Work from "./Work";
import WorkMenu from "./WorkMenu";
const PANEL_FROM = 1180;
const takeListWidth = /* @__PURE__ */ __name(() => takeStoredWidth("local_dimensions_plans_master_width"), "takeListWidth");
const NOTHING = [];
const nothing = /* @__PURE__ */ __name(() => void 0, "nothing");
const named = /* @__PURE__ */ __name((rows) => (id) => rows.find((row) => row.id === id)?.shortname ?? "", "named");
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
  const competencies = drawn?.detail.competencies ?? NOTHING;
  const competency = competencies.find(({ id }) => id === state.competency);
  const { lost, again } = useLost(state.list.status);
  const alone = standsAlone(state, lost);
  const ids = useMemo(() => rowIds(state), [state]);
  const list = useStop({ ids, selected: open, pane: listRef, nameOf: named(rows) });
  const work = useStop({
    ids: useMemo(() => competencies.map(({ id }) => id), [competencies]),
    selected: state.competency,
    pane: workRef,
    nameOf: named(competencies)
  });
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
  const covered = /* @__PURE__ */ __name(() => layers.isOpen() || where.open || narrow.sheet || coreDialogueOpen() || oldDialogueOpen(), "covered");
  const { working, busy, hold } = useWorking();
  const setVisible = useVisibility({ labels, plans, notice, back: toRow, hold });
  const writes = useWrites({ labels, plans, notice, list, say, hold });
  const windows = useWindows({ labels, plans, notice });
  const exports = useExport({ labels, plans, notice, windows, say });
  const acts = useActs({ plans, windows, exports, writes, setVisible, onFilter: narrow.toList });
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
    busy: /* @__PURE__ */ __name(() => layers.isOpen() || where.open || narrow.sheet || busy(), "busy")
  }, [layer, where.open, narrow.sheet, working]);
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
        lineNumber: 333,
        columnNumber: 9
      }
    )
  ) : null;
  const standing = /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-treestand", children: /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-messageslot", children: message }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
    lineNumber: 339,
    columnNumber: 13
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
    lineNumber: 338,
    columnNumber: 9
  });
  const onNew = /* @__PURE__ */ __name((button) => where.ask("new", button), "onNew");
  const onImport = /* @__PURE__ */ __name((button) => where.ask("import", button), "onImport");
  const viewer = {
    canmanage: cancreate || rows.some(({ canmanage }) => canmanage),
    canedit: competencies.some(({ canedit }) => canedit),
    mac,
    rtl,
    pointer: !coarse
  };
  const panelActions = {
    template: actOnOpen,
    retryUsage: uses.retry,
    /**
     * Hide the panel.
     *
     * @returns {void}
     */
    hide: /* @__PURE__ */ __name(() => panes.hide("button"), "hide"),
    /**
     * Open a section, or fold it.
     *
     * @param {string} key The section.
     * @returns {void}
     */
    fold: /* @__PURE__ */ __name((key) => keep({ folds: toggleFold(folds, key) }), "fold"),
    /**
     * Open a list of uses, or close it.
     *
     * @param {string|null} next Of which kind, null to close it.
     * @returns {void}
     */
    list: /* @__PURE__ */ __name((next) => keep({ list: next }), "list"),
    /**
     * Open the window of the uses.
     *
     * @param {string} of On which kind.
     * @returns {void}
     */
    window: /* @__PURE__ */ __name((of) => layers.open({ kind: "usage", of }), "window"),
    /**
     * Describe the template again.
     *
     * @returns {void}
     */
    about: /* @__PURE__ */ __name(() => plans.describe(null), "about")
  };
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
      lineNumber: 414,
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
        lineNumber: 427,
        columnNumber: 13
      }
    ),
    panel()
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
    lineNumber: 426,
    columnNumber: 9
  }) : /* @__PURE__ */ jsxDEV(Rail, { labels, buttonRef: panes.refs.rail, onShow: () => panes.show(true) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
    lineNumber: 433,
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
      lineNumber: 441,
      columnNumber: 9
    }
  ), "listPane");
  const openMenu = /* @__PURE__ */ __name((menu) => layers.open({ kind: "work", menu }), "openMenu");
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
      stop: work,
      pane: workRef,
      name,
      menu: layer?.kind === "work" ? layer.menu : null,
      stacked,
      coarse,
      rtl,
      actions: { template: actOnOpen, competency: acts.competency, menu: openMenu, out },
      order: orderOf({ plans, writes, working, covered, say })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
      lineNumber: 484,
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
      lineNumber: 498,
      columnNumber: 9
    }
  ), "search");
  const overlays = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      WorkMenu,
      {
        labels,
        state,
        menu: layer?.kind === "work" ? layer.menu : null,
        stop: work,
        rtl,
        mac,
        actions: { template: actOnOpen, competency: acts.competency },
        onClose: () => layers.close("work")
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
        lineNumber: 509,
        columnNumber: 13
      }
    ),
    where.layer,
    narrow.sheet ? /* @__PURE__ */ jsxDEV(
      PlanSheet,
      {
        labels,
        state,
        nameRef: panes.refs.name,
        onClose: () => narrow.setSheet(false),
        onReturn: () => (footbutton.current ?? panes.refs.name.current ?? name.current)?.focus(),
        children: panel()
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
        lineNumber: 513,
        columnNumber: 17
      }
    ) : null,
    layer?.kind === "keys" ? /* @__PURE__ */ jsxDEV(
      ShortcutsWindow,
      {
        labels,
        viewer,
        groups: keyGroups(viewer),
        where: WHERE,
        onClose: () => layers.close("keys"),
        onLostFocus: toHome
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
        lineNumber: 517,
        columnNumber: 17
      }
    ) : null,
    layer?.kind === "usage" && competency ? /* @__PURE__ */ jsxDEV(
      UsageWindow,
      {
        labels,
        rtl,
        competency,
        kind: layer.of,
        kinds: offeredKinds(uses.state.access),
        withheld: withheldLines(uses.state.access),
        scoped: isScoped(uses.state.access),
        counts: Object.fromEntries(offeredKinds(uses.state.access).map((one) => [one, uses.state.cells[one]?.list ?? null])),
        onCount: uses.confirm,
        onAccess: uses.tell,
        onClose: () => layers.close("usage"),
        onLostFocus: () => panes.refs.name.current?.focus()
      },
      competency.id,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
        lineNumber: 521,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
    lineNumber: 508,
    columnNumber: 9
  }), "overlays");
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
            run: { refresh: plans.refresh, keys: showKeys, expand }
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
            lineNumber: 546,
            columnNumber: 17
          }
        )
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
        lineNumber: 534,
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
          lineNumber: 553,
          columnNumber: 21
        }
      ),
      standing
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
      lineNumber: 552,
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
              lineNumber: 564,
              columnNumber: 33
            }
          ),
          stacked && !narrow.turned ? null : workPane()
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
          lineNumber: 561,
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
              onMenu: openMenu
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
              lineNumber: 573,
              columnNumber: 33
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
          lineNumber: 571,
          columnNumber: 29
        }) : null
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
        lineNumber: 560,
        columnNumber: 21
      }),
      stacked ? null : side()
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
      lineNumber: 559,
      columnNumber: 17
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", "aria-live": "polite", children: words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
      lineNumber: 582,
      columnNumber: 13
    }),
    overlays()
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Workspace.tsx",
    lineNumber: 533,
    columnNumber: 9
  });
}, "Workspace");
var Workspace_default = Workspace;
export {
  Workspace_default as default
};
//# sourceMappingURL=Workspace.dev.js.map
