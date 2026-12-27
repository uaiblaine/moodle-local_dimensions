var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The structures of the context, in a popover of the bar: which one to show, what can be done to each, and what is not about
 * one of them.
 *
 * Down enters the list; Enter in the field takes its first row: one that answers the text typed, and not a text before it.
 * Pressed while the answer is on its way, it waits for it. On a row Alt+Enter edits the structure and Shift+F10 opens its
 * menu, as on an item of the tree; so does a right click, at the pointer.
 *
 * Hiding a structure keeps it in the list and the focus on its button, so that the next press undoes it. What opens something
 * closes the list first (the caller's onAct()). It opens again with the text that was typed, selected, and at the row visited
 * last: somebody who works through several of them goes on from there. The rows are read again each time.
 *
 * @module     local_dimensions/hubv2/StructurePicker
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { shortcutAction, specOf } from "./commands";
import { useHeldFocus } from "./heldfocus";
import Menu from "./Menu";
import { enterGrid } from "./pickgrid";
import PickList from "./PickList";
import Popover from "./Popover";
import { useImporting } from "./importing";
import { fill, fillCount } from "./strings";
import { PAGE, left, rowCount, unlistedMatches } from "./structurelist";
import { useStructureList } from "./usestructurelist";
const LIST_WIDTH = 460;
const LIST_ROOM = 240;
const COVERED_PROPERTY = "--local-dimensions-hubv2-popcovered";
const MENU = "menu";
let kept = null;
const forgetPicker = /* @__PURE__ */ __name(() => {
  kept = null;
}, "forgetPicker");
const Foot = /* @__PURE__ */ __name(({ labels, structures, importing, hidden, withhidden, onHidden, onNew, onImport }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  hidden === null && structures.cancreate ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-poproom" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
    lineNumber: 136,
    columnNumber: 52
  }) : null,
  hidden !== null && hidden > 0 ? /* @__PURE__ */ jsxDEV("label", { className: "local-dimensions-hubv2-popitem", children: [
    /* @__PURE__ */ jsxDEV(
      "input",
      {
        type: "checkbox",
        className: "local-dimensions-hubv2-popbox",
        checked: withhidden,
        onChange: (event) => onHidden(event.target.checked)
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
        lineNumber: 139,
        columnNumber: 17
      }
    ),
    labels.managecompetencies_showhiddenframeworks,
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-popnote", children: hidden }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
      lineNumber: 142,
      columnNumber: 17
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
    lineNumber: 138,
    columnNumber: 13
  }) : null,
  importing ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-popline local-dimensions-hubv2-importing", role: "status", children: [
    /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
      lineNumber: 147,
      columnNumber: 17
    }),
    labels.central_frameworks_importing
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
    lineNumber: 146,
    columnNumber: 13
  }) : null,
  structures.cancreate ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-popline", children: [
    /* @__PURE__ */ jsxDEV("button", { type: "button", className: "local-dimensions-hubv2-quiet", onClick: onNew, children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-plus", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
        lineNumber: 153,
        columnNumber: 21
      }),
      labels.central_frameworks_new
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
      lineNumber: 152,
      columnNumber: 17
    }),
    /* @__PURE__ */ jsxDEV("button", { type: "button", className: "local-dimensions-hubv2-quiet", onClick: onImport, children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-upload", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
        lineNumber: 156,
        columnNumber: 21
      }),
      labels.hubv2_structures_import
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
      lineNumber: 155,
      columnNumber: 17
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
    lineNumber: 151,
    columnNumber: 13
  }) : null,
  structures.canscalespage ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-popline", children: /* @__PURE__ */ jsxDEV("a", { className: "local-dimensions-hubv2-quiet", href: structures.scalesurl, children: [
    /* @__PURE__ */ jsxDEV("i", { className: "fa fa-scale-balanced", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
      lineNumber: 163,
      columnNumber: 21
    }),
    labels.hubv2_structures_scales
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
    lineNumber: 162,
    columnNumber: 17
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
    lineNumber: 161,
    columnNumber: 13
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
  lineNumber: 134,
  columnNumber: 5
}), "Foot");
const footOf = /* @__PURE__ */ __name((props) => {
  const { structures, hidden, importing } = props;
  return importing || structures.cancreate || structures.canscalespage || (hidden ?? 0) > 0 ? /* @__PURE__ */ jsxDEV(Foot, { ...props }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
    lineNumber: 178,
    columnNumber: 97
  }) : null;
}, "footOf");
const UnderRows = /* @__PURE__ */ __name(({ labels, place, failed, loading, none, unlisted, onRetry, onHidden }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  failed ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-popline", role: "alert", children: [
    labels.hubv2_fw_failed,
    /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm", onClick: onRetry, children: labels.hubv2_insights_retry }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
      lineNumber: 206,
      columnNumber: 17
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
    lineNumber: 204,
    columnNumber: 13
  }) : null,
  loading ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-popline", role: "status", children: labels.hubv2_fw_loading }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
    lineNumber: 209,
    columnNumber: 20
  }) : null,
  none ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-popline", children: fill(labels.hubv2_fw_none, place) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
    lineNumber: 210,
    columnNumber: 17
  }) : null,
  unlisted > 0 ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-popline", children: [
    fillCount(labels, "hubv2_fw_hiddenmatch", unlisted),
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "btn btn-link btn-sm",
        "aria-label": labels.managecompetencies_showhiddenframeworks,
        onClick: onHidden,
        children: labels["core:show"]
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
        lineNumber: 214,
        columnNumber: 17
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
    lineNumber: 212,
    columnNumber: 13
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
  lineNumber: 202,
  columnNumber: 5
}), "UnderRows");
const StructurePicker = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    structures,
    place,
    shown,
    id,
    anchor,
    rtl,
    mac,
    pickerRef,
    message,
    onClose,
    onChoose,
    menuOf,
    onAct,
    onShown,
    onGone,
    onNew,
    onImport
  } = props;
  const { contextid } = structures;
  const [before] = useState(() => kept?.contextid === contextid ? kept : { contextid, text: "", row: "" });
  const field = useRef(null);
  const list = useRef(null);
  const [menu, setMenu] = useState(null);
  const importing = useImporting();
  const [covered, setCovered] = useState(0);
  const entered = useRef(null);
  const back = useRef(before.row);
  const grown = useRef(null);
  const { text, withhidden, list: found, answered, reading, failed, ...read } = useStructureList({ structures, currentid: shown.id, text: before.text, onShown, onGone });
  const query = text.trim();
  const items = found?.items ?? (query === "" ? [shown] : []);
  const rows = items.map((item) => ({
    key: String(item.id),
    name: item.shortname,
    note: "",
    hidden: !item.visible,
    hiddentip: labels.hubv2_fw_hiddentip,
    current: item.id === shown.id,
    item,
    under: [item.idnumber, fillCount(labels, "hubv2_competencies", item.competencycount)].filter(Boolean)
  }));
  const remaining = found ? left(found) : 0;
  const unlisted = found && answered ? unlistedMatches(found) : 0;
  const said = found && answered && query !== "" ? [
    fillCount(labels, "hubv2_fw_count", rowCount(found)),
    ...unlisted > 0 ? [fillCount(labels, "hubv2_fw_hiddenmatch", unlisted)] : []
  ].join(". ") : "";
  const heldfocus = useHeldFocus(() => field.current);
  const keep = /* @__PURE__ */ __name((what) => {
    kept = { contextid, text, row: "", ...kept?.contextid === contextid ? kept : null, ...what };
  }, "keep");
  useImperativeHandle(pickerRef, () => ({
    changed: read.changed,
    readAgain: read.again,
    /**
     * Give a row's button the focus.
     *
     * @param {number} wanted The structure.
     * @returns {boolean} Whether its row is there.
     */
    focusRow: /* @__PURE__ */ __name((wanted) => list.current?.focusTool(String(wanted), "fwhide") ?? false, "focusRow")
  }));
  useEffect(() => {
    if (document.activeElement === field.current) {
      field.current?.select();
    }
  }, []);
  const wasimporting = useRef(importing);
  useEffect(() => {
    if (wasimporting.current && !importing) {
      read.again();
    }
    wasimporting.current = importing;
  }, [importing]);
  useEffect(() => {
    const active = document.activeElement;
    if (covered > 0 && active?.closest('[role="grid"]') && active.matches(":focus-visible")) {
      active.scrollIntoView({ block: "nearest" });
    }
  }, [covered]);
  useEffect(() => {
    if (found && back.current !== "") {
      list.current?.stopAt(back.current);
    }
  }, [found !== null]);
  const choose = /* @__PURE__ */ __name((row) => {
    keep({ row: row.key });
    if (row.current) {
      anchor.focus();
      onClose();
    } else {
      onChoose(row.item.id);
    }
  }, "choose");
  useEffect(() => {
    if (failed) {
      entered.current = null;
    } else if (answered && entered.current === query) {
      entered.current = null;
      if (rows.length > 0) {
        choose(rows[0]);
      }
    }
  }, [answered, failed, query]);
  useLayoutEffect(() => {
    const at = grown.current;
    if (at === null || reading) {
      return;
    }
    grown.current = null;
    if (rows.length > at && (list.current?.isOnMore() ?? false)) {
      list.current?.enter(rows[at].key);
    }
  });
  const onFieldKey = /* @__PURE__ */ __name((event) => {
    if (enterGrid(rows.length, event)) {
      event.preventDefault();
      list.current?.enter(back.current);
      back.current = "";
    } else if (event.key === "Enter" && !event.altKey) {
      event.preventDefault();
      if (answered && rows.length > 0) {
        choose(rows[0]);
      } else if (!answered) {
        entered.current = query;
      }
    }
  }, "onFieldKey");
  const act = /* @__PURE__ */ __name((action, row) => {
    if (!menuOf(row.item).some((entry) => entry.id === action)) {
      return false;
    }
    keep({ row: row.key });
    onAct(action, row.item);
    return true;
  }, "act");
  const openMenu = /* @__PURE__ */ __name((row, from, at) => {
    if (menuOf(row.item).length === 0) {
      return false;
    }
    setMenu({ row: row.key, item: row.item, anchor: from, at });
    return true;
  }, "openMenu");
  const toolsOf = /* @__PURE__ */ __name((row) => {
    const offered = menuOf(row.item).map((entry) => entry.id);
    if (offered.length === 0) {
      return [];
    }
    const quick = ["fwedit", offered.includes("fwshow") ? "fwshow" : "fwhide"].map(specOf);
    return [
      // One button in two states: it keeps the focus as its row changes.
      ...quick.map((spec) => ({ id: spec.id === "fwshow" ? "fwhide" : spec.id, label: labels[spec.label], icon: spec.icon })),
      { id: MENU, label: labels.hubv2_moreactions, icon: "fa-ellipsis-vertical", expanded: menu?.row === row.key }
    ];
  }, "toolsOf");
  const onTool = /* @__PURE__ */ __name((row, tool, button) => {
    if (tool === MENU) {
      if (menu?.anchor === button) {
        setMenu(null);
      } else {
        openMenu(row, button);
      }
    } else if (tool === "fwhide") {
      act(row.item.visible ? "fwhide" : "fwshow", row);
    } else {
      act("fwedit", row);
    }
  }, "onTool");
  const onRowKey = /* @__PURE__ */ __name((row, event, cell) => {
    const command = shortcutAction(event, "map");
    if (command === "edit") {
      act("fwedit", row);
      return true;
    }
    return command === "menu" && openMenu(row, cell);
  }, "onRowKey");
  const onRowContext = /* @__PURE__ */ __name((row, event) => {
    const element = event.currentTarget;
    const from = event.target.closest("button") ?? element.querySelector("button");
    const box = from?.getBoundingClientRect();
    if (from && box && openMenu(row, from, { x: event.clientX - box.left, y: event.clientY - box.top })) {
      event.preventDefault();
    }
  }, "onRowContext");
  const head = /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-popsearch", children: [
    /* @__PURE__ */ jsxDEV("i", { className: "fa fa-magnifying-glass", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
      lineNumber: 483,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      "input",
      {
        ref: field,
        type: "search",
        autoComplete: "off",
        value: text,
        "aria-label": labels.hubv2_fw_search,
        placeholder: labels.hubv2_fw_search,
        onKeyDown: onFieldKey,
        onChange: (event) => {
          entered.current = null;
          back.current = "";
          keep({ text: event.target.value, row: "" });
          read.search(event.target.value);
        }
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
        lineNumber: 484,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
    lineNumber: 482,
    columnNumber: 9
  });
  return /* @__PURE__ */ jsxDEV(
    Popover,
    {
      label: labels.central_frameworks_tab,
      region: "structure-picker",
      id,
      anchor,
      width: LIST_WIDTH,
      listroom: LIST_ROOM,
      initialFocus: field,
      rtl,
      head,
      onClose,
      foot: footOf({
        labels,
        structures,
        importing,
        hidden: found?.hidden ?? null,
        withhidden: withhidden === true,
        onHidden: read.showHidden,
        onNew,
        onImport
      }),
      children: [
        /* @__PURE__ */ jsxDEV("div", { ...heldfocus, style: { [COVERED_PROPERTY]: `${covered}px` }, children: [
          /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", "aria-live": "polite", children: said }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
            lineNumber: 499,
            columnNumber: 17
          }),
          rows.length > 0 ? /* @__PURE__ */ jsxDEV(
            PickList,
            {
              labels,
              label: labels.central_frameworks_tab,
              rows,
              busy: reading,
              rtl,
              listRef: list,
              onChoose: choose,
              onLeave: () => field.current?.focus(),
              toolsOf,
              onTool,
              onRowKey,
              onRowContext,
              onVisit: (row) => keep({ row: row.key }),
              rowcount: found ? rowCount(found) : rows.length,
              more: remaining > 0 ? {
                label: fill(labels.hubv2_showmore, String(Math.min(PAGE, remaining))),
                /**
                 * Ask for the next rows.
                 *
                 * @returns {void}
                 */
                onMore: /* @__PURE__ */ __name(() => {
                  grown.current = rows.length;
                  read.more();
                }, "onMore")
              } : null
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
              lineNumber: 501,
              columnNumber: 21
            }
          ) : null,
          /* @__PURE__ */ jsxDEV(
            UnderRows,
            {
              labels,
              place,
              failed,
              unlisted,
              loading: reading && (found === null || rows.length === 0),
              none: answered && rows.length === 0,
              onRetry: () => {
                field.current?.focus();
                read.again();
              },
              onHidden: () => {
                field.current?.focus();
                read.showHidden(true);
              }
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
              lineNumber: 518,
              columnNumber: 17
            }
          ),
          message?.(setCovered)
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
          lineNumber: 498,
          columnNumber: 13
        }),
        menu ? /* @__PURE__ */ jsxDEV(
          Menu,
          {
            label: fill(labels.hubv2_actionsof, menu.item.shortname),
            items: menuOf(menu.item),
            anchor: menu.anchor,
            at: menu.at,
            pane: null,
            rtl,
            mac,
            onRun: (action) => {
              menu.anchor.focus();
              setMenu(null);
              act(action, { key: menu.row, item: menu.item });
            },
            onClose: (outside) => {
              setMenu(null);
              if (!outside) {
                menu.anchor.focus();
              }
            }
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
            lineNumber: 530,
            columnNumber: 17
          }
        ) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/StructurePicker.tsx",
      lineNumber: 494,
      columnNumber: 9
    }
  );
}, "StructurePicker");
var StructurePicker_default = StructurePicker;
export {
  StructurePicker_default as default,
  forgetPicker
};
//# sourceMappingURL=StructurePicker.dev.js.map
