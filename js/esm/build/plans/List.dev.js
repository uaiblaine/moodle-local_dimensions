var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The list of templates: one tree with one Tab stop, its rows under the context each lives in.
 *
 * A press, or Enter, opens a template and the focus stays; the keys, the menus, the toolbars and the double click do what
 * commands.ts offers and nothing else. Whatever opens something gives the focus to the row first: the window that comes gives it
 * back there, as the button that was pressed may be gone by then.
 *
 * What could not be read stands in the rows' place and is never none (EmptyPlans.tsx), until it was read: a press on its button
 * leads to the rows that come. The next page has a button of its own after the tree, which is no item of it.
 *
 * It decides nothing of what is asked: the store (useplans.ts), the stop (usestop.ts) and which menu is open are whoever draws
 * it's.
 *
 * @module     local_dimensions/plans/List
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { stayedPut } from "../hubv2/focusreturn";
import Menu from "../hubv2/Menu";
import { moreWords } from "../hubv2/morewords";
import { WHOLE_TOOLBAR } from "../hubv2/outlinewidth";
import { fill } from "../hubv2/strings";
import { useSlowly } from "../hubv2/useslowly";
import { EDITS, actionState, keyCommand, menuItems, templateItem } from "./commands";
import EmptyPlans, { useLost } from "./EmptyPlans";
import ListHead, { countWords } from "./ListHead";
import Row from "./Row";
import { PAGE, emptyOf, groupsOf, left, placeOf, sameAsked } from "./store";
const LIST_ID = "local-dimensions-plans-list";
const GREY = 7;
const MESSAGE_STANDS = 12;
const FOOT_PROPERTY = "--local-dimensions-hubv2-treefoot";
const COVER_PROPERTY = "--local-dimensions-hubv2-treecover";
const rowIds = /* @__PURE__ */ __name((state) => groupsOf(state).flatMap(({ rows }) => rows.map(({ id }) => id)), "rowIds");
const placeName = /* @__PURE__ */ __name((labels, { kind, name, path }, whole) => kind === "system" ? labels.managecompetencies_context_system : whole && path || name, "placeName");
const scopeName = /* @__PURE__ */ __name((labels, scope) => {
  if (scope.kind === "whole") {
    return labels.hubplans_wholesite;
  }
  return scope.context.type === "system" ? labels.managecompetencies_context_system : scope.context.name;
}, "scopeName");
const Grey = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-grey local-dimensions-sk", "aria-hidden": "true", "aria-busy": "true", children: Array.from({ length: GREY }, (_, index) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-greyrow", children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-plans-band" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
    lineNumber: 140,
    columnNumber: 17
  }),
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-text", children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-plans-greyname" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
      lineNumber: 142,
      columnNumber: 21
    }),
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-plans-greyfacts" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
      lineNumber: 143,
      columnNumber: 21
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
    lineNumber: 141,
    columnNumber: 17
  })
] }, index, true, {
  fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
  lineNumber: 139,
  columnNumber: 13
})) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
  lineNumber: 137,
  columnNumber: 5
}), "Grey");
const useFit = /* @__PURE__ */ __name((box) => {
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver === "undefined") {
      return void 0;
    }
    const observer = new ResizeObserver(() => setNarrow(element.offsetWidth > 0 && element.offsetWidth < WHOLE_TOOLBAR));
    observer.observe(element);
    return () => observer.disconnect();
  }, [box]);
  return { touch: window.matchMedia?.("(hover: none), (pointer: coarse)").matches ?? false, narrow };
}, "useFit");
const More = /* @__PURE__ */ __name(({ labels, list, onMore }) => {
  const remaining = left(list);
  if (remaining === 0) {
    return null;
  }
  const words = moreWords(labels, { remaining, failed: list.status === "morefailed", of: "" }, list.status === "more", PAGE);
  const busy = words.state === "busy";
  return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-more", "data-region": "plans-more", children: [
    words.state === "failed" ? /* @__PURE__ */ jsxDEV("p", { role: "alert", children: words.line }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
      lineNumber: 188,
      columnNumber: 41
    }) : null,
    /* @__PURE__ */ jsxDEV("button", { type: "button", className: "local-dimensions-hubv2-quiet", "aria-disabled": busy ? true : void 0, onClick: onMore, children: [
      busy ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
        lineNumber: 191,
        columnNumber: 25
      }) : null,
      busy ? words.line : words.action
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
      lineNumber: 190,
      columnNumber: 13
    }),
    words.state === "more" ? /* @__PURE__ */ jsxDEV("span", { children: words.line }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
      lineNumber: 194,
      columnNumber: 39
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
    lineNumber: 187,
    columnNumber: 9
  });
}, "More");
const useSame = /* @__PURE__ */ __name((run) => {
  const latest = useRef(run);
  latest.current = run;
  return useCallback((...args) => latest.current(...args), []);
}, "useSame");
const useRowWork = /* @__PURE__ */ __name(({ labels, state, plans, stop, menu, onMenu, onAct, onKey, rtl }, rows) => {
  const { detail } = state.detail;
  const act = /* @__PURE__ */ __name((action, id) => {
    const row = rows.find((one) => one.id === id);
    if (row && actionState(action, templateItem(row, detail)) === "enabled") {
      stop.focus(id);
      onAct(action, row);
    }
  }, "act");
  const openMenu = /* @__PURE__ */ __name((id, anchor, at) => {
    const row = rows.find((one) => one.id === id);
    if (!row || menuItems(labels, templateItem(row, detail)).length === 0) {
      return false;
    }
    stop.focus(id);
    onMenu({ kind: "row", id, anchor, at });
    return true;
  }, "openMenu");
  const rightClick = /* @__PURE__ */ __name((id, event) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (openMenu(id, event.currentTarget, { x: event.clientX - box.left, y: event.clientY - box.top })) {
      event.preventDefault();
    }
  }, "rightClick");
  const press = /* @__PURE__ */ __name((id, action, event) => {
    if (action !== "menu") {
      act(action, id);
    } else if (menu?.kind === "row" && menu.id === id) {
      onMenu(null);
      stop.focus(id);
    } else {
      openMenu(id, event.currentTarget);
    }
  }, "press");
  const keyDown = /* @__PURE__ */ __name((id, event) => {
    const command = event.target === event.currentTarget ? keyCommand(event, "list", rtl) : null;
    if (command === null) {
      stop.walk(event);
      return;
    }
    event.preventDefault();
    if (command === "select") {
      plans.select(id);
    } else if (command === "menu") {
      openMenu(id, event.currentTarget);
    } else if (command === "into" || command === "undo" || command === "keys") {
      onKey(command, id);
    } else if (command !== "held" && command !== "out") {
      act(command, id);
    }
  }, "keyDown");
  const doubleClick = /* @__PURE__ */ __name((id) => act(EDITS.list, id), "doubleClick");
  const same = {
    select: useSame(plans.select),
    doubleClick: useSame(doubleClick),
    rightClick: useSame(rightClick),
    press: useSame(press),
    keyDown: useSame(keyDown)
  };
  const actions = useMemo(() => same, Object.values(same));
  return { actions, act };
}, "useRowWork");
const useOwedFocus = /* @__PURE__ */ __name((list, rows, stop) => {
  const owed = useRef(null);
  useEffect(() => {
    const to = owed.current;
    if (to === null || list.status === "reading" || list.status === "more") {
      return;
    }
    owed.current = null;
    if (to === "stop") {
      stop.rescue();
    } else if (rows[to] && stayedPut(null, document.activeElement)) {
      stop.focus(rows[to].id);
    }
  }, [list, rows, stop]);
  return useCallback((to) => {
    owed.current = to;
  }, []);
}, "useOwedFocus");
const Tree = /* @__PURE__ */ __name(({ labels, state, stop, listRef, rtl, parts, count, fit, menuof, actions }) => {
  const { list, detail: { id: openid, detail } } = state;
  const named = useId();
  const { scope } = list.asked;
  const headed = scope.kind === "whole" || list.groups.some(({ contextid }) => contextid !== placeOf(scope));
  const places = new Map(list.groups.map((group) => [group.contextid, group]));
  const size = count + left(list);
  let at = 0;
  const draw = /* @__PURE__ */ __name((row, group) => {
    const lives = group === null && headed ? places.get(row.contextid) : void 0;
    at += 1;
    return /* @__PURE__ */ jsxDEV(
      Row,
      {
        labels,
        row,
        place: lives ? placeName(labels, lives, false) : "",
        open: row.id === openid,
        canread: detail?.template.id === row.id ? detail.template.canread : void 0,
        active: row.id === stop.active,
        at,
        of: size,
        ...fit,
        menuopen: menuof === row.id,
        rtl,
        actions
      },
      row.id,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
        lineNumber: 392,
        columnNumber: 13
      }
    );
  }, "draw");
  return /* @__PURE__ */ jsxDEV("div", { ref: listRef, role: "tree", "aria-label": labels.hubplans_list, onFocus: stop.onFocus, onBlur: stop.onBlur, children: parts.map(({ group, rows }, index) => {
    if (group === null || !headed) {
      return rows.map((row) => draw(row, group));
    }
    return /* @__PURE__ */ jsxDEV("div", { role: "group", "aria-labelledby": `${named}-${index}`, children: [
      /* @__PURE__ */ jsxDEV("div", { id: `${named}-${index}`, className: "local-dimensions-plans-place", children: [
        /* @__PURE__ */ jsxDEV("i", { className: `fa ${group.kind === "system" ? "fa-globe" : "fa-folder"}`, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
          lineNumber: 407,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV("bdi", { className: "local-dimensions-plans-placename", children: placeName(labels, group, true) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
          lineNumber: 408,
          columnNumber: 29
        }),
        " ",
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-placecount", children: group.count }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
          lineNumber: 409,
          columnNumber: 29
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
        lineNumber: 406,
        columnNumber: 25
      }),
      rows.map((row) => draw(row, group))
    ] }, group.contextid, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
      lineNumber: 405,
      columnNumber: 21
    });
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
    lineNumber: 399,
    columnNumber: 9
  });
}, "Tree");
const useSaid = /* @__PURE__ */ __name((labels, list, waits) => {
  const opened = useRef(list.asked);
  if (opened.current !== null && !sameAsked(list.asked, opened.current)) {
    opened.current = null;
  }
  if (waits !== "" || list.status !== "ready" || opened.current !== null) {
    return waits;
  }
  const { listed, hidden } = countWords(labels, list);
  return [listed, hidden].filter((words) => words !== "").join(", ");
}, "useSaid");
const RowMenu = /* @__PURE__ */ __name((props) => {
  const { labels, state, stop, listRef, menu, onMenu, row, act, rtl, mac } = props;
  const stranded = menu?.kind === "row" && row === void 0;
  useEffect(() => {
    if (stranded) {
      onMenu(null);
    }
  }, [stranded, onMenu]);
  return menu?.kind === "row" && row ? /* @__PURE__ */ jsxDEV(
    Menu,
    {
      label: fill(labels.hubv2_actionsof, row.shortname),
      name: "plans-row",
      anchor: menu.anchor,
      at: menu.at,
      items: menuItems(labels, templateItem(row, state.detail.detail)),
      pane: listRef.current?.parentElement ?? null,
      rtl,
      mac,
      onClose: (outside) => {
        onMenu(null);
        if (!outside) {
          stop.focus(row.id);
        }
      },
      onRun: (action) => {
        onMenu(null);
        act(action, row.id);
      }
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
      lineNumber: 456,
      columnNumber: 9
    }
  ) : null;
}, "RowMenu");
const List = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    state,
    plans,
    stop,
    listRef,
    menu,
    onMenu,
    onNew,
    onImport,
    onExport,
    message,
    room = 0,
    doing = "",
    rtl,
    mac
  } = props;
  const { list } = state;
  const { scope, has } = list.asked;
  const titleid = useId();
  const section = useRef(null);
  const optionsRef = useRef(null);
  const fit = useFit(section);
  const parts = useMemo(() => groupsOf(state), [state]);
  const rows = useMemo(() => parts.flatMap((part) => part.rows), [parts]);
  const { lost, again } = useLost(list.status);
  const empty = lost ? "failed" : emptyOf(list);
  const first = list.status === "reading" && rows.length === 0 && !lost;
  const waits = useSlowly(list.status === "reading" ? labels.hubplans_loading : "");
  const said = useSaid(labels, list, waits);
  const owe = useOwedFocus(list, rows, stop);
  const { actions, act } = useRowWork(props, rows);
  const open = menu?.kind === "row" ? rows.find(({ id }) => id === menu.id) : void 0;
  const owing = /* @__PURE__ */ __name((run) => () => {
    owe("stop");
    run();
  }, "owing");
  const covered = `calc(0.5rem + ${room === 0 ? 0 : room + MESSAGE_STANDS}px)`;
  return /* @__PURE__ */ jsxDEV(
    "section",
    {
      ref: section,
      id: LIST_ID,
      "data-region": "plans-list",
      className: "local-dimensions-hubv2-outline local-dimensions-plans-list",
      "aria-labelledby": titleid,
      style: { [FOOT_PROPERTY]: covered, [COVER_PROPERTY]: covered },
      children: [
        /* @__PURE__ */ jsxDEV("h3", { id: titleid, className: "visually-hidden", children: labels.hubplans_list }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
          lineNumber: 515,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(
          ListHead,
          {
            labels,
            list,
            plans,
            known: !first && !lost,
            slow: waits !== "" && !first && !lost,
            doing,
            open: menu?.kind === "options",
            onOpen: (on) => onMenu(on ? { kind: "options" } : null),
            onNew,
            onImport,
            onExport,
            optionsRef,
            rtl,
            mac
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
            lineNumber: 516,
            columnNumber: 13
          }
        ),
        /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", "aria-live": "polite", children: said }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
          lineNumber: 520,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-tree local-dimensions-plans-scroll", children: [
          first ? /* @__PURE__ */ jsxDEV(Grey, {}, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
            lineNumber: 522,
            columnNumber: 26
          }) : null,
          empty ? /* @__PURE__ */ jsxDEV(
            EmptyPlans,
            {
              labels,
              kind: empty,
              place: scopeName(labels, scope),
              cancreate: list.cancreate,
              busy: again,
              onNew,
              onImport,
              onAgain: owing(plans.again),
              onShowHidden: owing(() => plans.showHidden(true)),
              onWhole: scope.kind === "context" && has.length === 0 ? owing(() => plans.goTo({ kind: "whole" })) : void 0
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
              lineNumber: 524,
              columnNumber: 21
            }
          ) : null,
          rows.length > 0 && !lost ? /* @__PURE__ */ jsxDEV(
            Tree,
            {
              labels,
              state,
              stop,
              listRef,
              rtl,
              parts,
              count: rows.length,
              fit,
              menuof: open?.id,
              actions
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
              lineNumber: 532,
              columnNumber: 21
            }
          ) : null,
          lost ? null : /* @__PURE__ */ jsxDEV(More, { labels, list, onMore: () => {
            owe(rows.length);
            plans.more();
          } }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
            lineNumber: 536,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
          lineNumber: 521,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-treestand", children: /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-messageslot", children: message }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
          lineNumber: 543,
          columnNumber: 17
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
          lineNumber: 542,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(RowMenu, { ...props, row: open, act }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
          lineNumber: 545,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/List.tsx",
      lineNumber: 512,
      columnNumber: 9
    }
  );
}, "List");
var List_default = List;
export {
  LIST_ID,
  List_default as default,
  rowIds
};
//# sourceMappingURL=List.dev.js.map
