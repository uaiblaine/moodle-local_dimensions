var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The list in a popover of the bar: rows under a search, each with a name, what stands under it and what can be done to it.
 *
 * A grid, whose keys (pickgrid.ts) a screen reader hands to the page: one Tab stop, the cell last visited; Down and Up walk the
 * rows in one column, the sideways ones the buttons of a row. While there are more to read, the last row brings them.
 *
 * What had the focus may go with a reading: the row that takes its place has it then.
 *
 * @module     local_dimensions/hubv2/PickList
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Fragment, useImperativeHandle, useRef, useState } from "react";
import { useHeldFocus } from "./heldfocus";
import { gridStep } from "./pickgrid";
const MORE = "+more";
const ROW_CLASSES = {
  plain: "local-dimensions-hubv2-poprow",
  current: "local-dimensions-hubv2-poprow local-dimensions-hubv2-poprow-current"
};
const TITLE_CLASSES = {
  plain: "local-dimensions-hubv2-poptitle",
  hidden: "local-dimensions-hubv2-poptitle local-dimensions-hubv2-poptitle-hidden"
};
const PickList = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    label,
    rows,
    busy,
    rtl,
    listRef,
    onChoose,
    onLeave,
    toolsOf,
    onTool,
    onRowKey,
    onRowContext,
    onVisit,
    rowcount,
    more
  } = props;
  const [stop, setStop] = useState({ key: "", column: 0 });
  const box = useRef(null);
  const visited = useRef(0);
  const tools = rows.map((row) => toolsOf?.(row) ?? []);
  const keys = [...rows.map((row) => row.key), ...more ? [MORE] : []];
  const widths = [...tools.map((list) => list.length + 1), ...more ? [1] : []];
  const active = Math.max(0, keys.indexOf(stop.key));
  const column = keys[active] === stop.key && stop.column < widths[active] ? stop.column : 0;
  const cellAt = /* @__PURE__ */ __name((row, place) => box.current?.querySelectorAll('[role="row"]')[row]?.querySelectorAll("button")[place], "cellAt");
  useImperativeHandle(listRef, () => ({
    /**
     * Give a row's name the focus.
     *
     * @param {string|undefined} key The row; the first one when it is not said, or gone.
     * @returns {void}
     */
    enter: /* @__PURE__ */ __name((key) => cellAt(Math.max(0, keys.indexOf(key ?? "")), 0)?.focus(), "enter"),
    /**
     * Give one of a row's buttons the focus.
     *
     * @param {string} key The row.
     * @param {string} tool The button.
     * @returns {boolean} Whether the row is there.
     */
    focusTool: /* @__PURE__ */ __name((key, tool) => {
      const row = keys.indexOf(key);
      const place = row < 0 ? -1 : (tools[row] ?? []).findIndex((item) => item.id === tool);
      cellAt(row, place + 1)?.focus();
      return row >= 0;
    }, "focusTool"),
    /**
     * Bring a row in sight, where Tab then enters the list.
     *
     * @param {string} key The row.
     * @returns {void}
     */
    stopAt: /* @__PURE__ */ __name((key) => {
      const row = keys.indexOf(key);
      if (row >= 0) {
        setStop({ key, column: 0 });
        cellAt(row, 0)?.scrollIntoView?.({ block: "nearest" });
      }
    }, "stopAt"),
    /**
     * Whether the focus is on what brings more.
     *
     * @returns {boolean} Whether it is.
     */
    isOnMore: /* @__PURE__ */ __name(() => cellAt(rows.length, 0) === document.activeElement, "isOnMore")
  }));
  const heldfocus = useHeldFocus(() => cellAt(Math.min(visited.current, keys.length - 1), 0));
  const visit = /* @__PURE__ */ __name((row, place) => {
    visited.current = row;
    setStop({ key: keys[row], column: place });
    if (rows[row]) {
      onVisit?.(rows[row]);
    }
  }, "visit");
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (rows[active] && onRowKey?.(rows[active], event, event.target)) {
      event.preventDefault();
      return;
    }
    const step = gridStep(widths, { row: active, column }, event, rtl);
    if (!step) {
      return;
    }
    event.preventDefault();
    if (step.to === "cell") {
      cellAt(step.cell.row, step.cell.column)?.focus();
    } else {
      onLeave?.();
    }
  }, "onKeyDown");
  const walked = /* @__PURE__ */ __name((row, place) => ({
    tabIndex: row === active && place === column ? 0 : -1,
    /**
     * Come to the cell.
     *
     * @returns {void}
     */
    onFocus: /* @__PURE__ */ __name(() => visit(row, place), "onFocus")
  }), "walked");
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: box,
      role: "grid",
      "aria-label": label,
      "aria-busy": busy,
      "aria-rowcount": rowcount,
      onKeyDown,
      ...heldfocus,
      children: [
        rows.map((row, index) => /* @__PURE__ */ jsxDEV(
          "div",
          {
            role: "row",
            className: row.current ? ROW_CLASSES.current : ROW_CLASSES.plain,
            "aria-rowindex": rowcount === void 0 ? void 0 : index + 1,
            onContextMenu: onRowContext ? (event) => onRowContext(row, event) : void 0,
            children: [
              /* @__PURE__ */ jsxDEV("div", { role: "gridcell", className: "local-dimensions-hubv2-popcell", children: /* @__PURE__ */ jsxDEV(
                "button",
                {
                  type: "button",
                  className: "local-dimensions-hubv2-popname",
                  "aria-current": row.current ? "true" : void 0,
                  ...walked(index, 0),
                  onClick: () => onChoose(row),
                  children: [
                    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-poptick", "aria-hidden": "true", children: row.current ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-check" }, void 0, false, {
                      fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                      lineNumber: 254,
                      columnNumber: 48
                    }) : null }, void 0, false, {
                      fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                      lineNumber: 253,
                      columnNumber: 29
                    }),
                    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-poptext", children: [
                      /* @__PURE__ */ jsxDEV("span", { className: row.hidden ? TITLE_CLASSES.hidden : TITLE_CLASSES.plain, title: row.name, children: row.name }, void 0, false, {
                        fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                        lineNumber: 259,
                        columnNumber: 33
                      }),
                      row.under.length > 0 || row.hidden ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-popunder", children: [
                        row.hidden ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status", title: row.hiddentip, children: [
                          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-eye-slash", "aria-hidden": "true" }, void 0, false, {
                            fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                            lineNumber: 266,
                            columnNumber: 49
                          }),
                          labels.hubv2_fw_hidden
                        ] }, void 0, true, {
                          fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                          lineNumber: 265,
                          columnNumber: 45
                        }) : null,
                        row.under.map((part, at) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
                          at > 0 ? " " : null,
                          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-popfact", children: part }, void 0, false, {
                            fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                            lineNumber: 272,
                            columnNumber: 49
                          })
                        ] }, part, true, {
                          fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                          lineNumber: 270,
                          columnNumber: 45
                        }))
                      ] }, void 0, true, {
                        fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                        lineNumber: 263,
                        columnNumber: 37
                      }) : null
                    ] }, void 0, true, {
                      fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                      lineNumber: 256,
                      columnNumber: 29
                    }),
                    row.note ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-popnote", children: row.note }, void 0, false, {
                      fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                      lineNumber: 278,
                      columnNumber: 41
                    }) : null
                  ]
                },
                void 0,
                true,
                {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                  lineNumber: 246,
                  columnNumber: 25
                }
              ) }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                lineNumber: 245,
                columnNumber: 21
              }),
              tools[index].map((tool, place) => /* @__PURE__ */ jsxDEV("div", { role: "gridcell", className: "local-dimensions-hubv2-poptoolcell", children: /* @__PURE__ */ jsxDEV(
                "button",
                {
                  type: "button",
                  className: "local-dimensions-hubv2-iconbtn local-dimensions-hubv2-poptool",
                  "aria-label": `${tool.label}: ${row.name}`,
                  "aria-haspopup": tool.expanded === void 0 ? void 0 : "menu",
                  "aria-expanded": tool.expanded,
                  ...walked(index, place + 1),
                  onClick: (event) => onTool?.(row, tool.id, event.currentTarget),
                  children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-popface", title: tool.label, "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: `fa ${tool.icon}` }, void 0, false, {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                    lineNumber: 294,
                    columnNumber: 37
                  }) }, void 0, false, {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                    lineNumber: 293,
                    columnNumber: 33
                  })
                },
                void 0,
                false,
                {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                  lineNumber: 283,
                  columnNumber: 29
                }
              ) }, tool.id, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
                lineNumber: 282,
                columnNumber: 25
              }))
            ]
          },
          row.key,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
            lineNumber: 242,
            columnNumber: 17
          }
        )),
        more ? /* @__PURE__ */ jsxDEV("div", { role: "row", "aria-rowindex": rows.length + 1, className: ROW_CLASSES.plain, children: /* @__PURE__ */ jsxDEV("div", { role: "gridcell", className: "local-dimensions-hubv2-popcell", children: /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "local-dimensions-hubv2-popmore",
            ...walked(rows.length, 0),
            onClick: more.onMore,
            children: more.label
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
            lineNumber: 304,
            columnNumber: 25
          }
        ) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
          lineNumber: 303,
          columnNumber: 21
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
          lineNumber: 302,
          columnNumber: 17
        }) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PickList.tsx",
      lineNumber: 239,
      columnNumber: 9
    }
  );
}, "PickList");
var PickList_default = PickList;
export {
  PickList_default as default
};
//# sourceMappingURL=PickList.dev.js.map
