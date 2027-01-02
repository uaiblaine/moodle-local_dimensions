var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * A template in the list: its colour, its name, and a line of facts, with its toolbar at the end.
 *
 * A row is named by its template alone and described by its facts, a hidden one's label among them. Each fact is drawn whole or not
 * at all: as the room ends the first ones go and the date goes last, and only the name is cut, which is whole in its tooltip, as
 * the line of facts is. The toolbar is the pointer's (hubv2/Toolbar.tsx): on the row under it and on the open one; where nothing
 * hovers each row has the button of its menu.
 *
 * @module     local_dimensions/plans/Row
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { memo, useId, useState } from "react";
import { isHexColour } from "../hubv2/html";
import { fillCount } from "../hubv2/strings";
import { Toolbar } from "../hubv2/Toolbar";
import { useSlowly } from "../hubv2/useslowly";
import { menuItems, rowTools } from "./commands";
import { rowDate } from "./dates";
const isLate = /* @__PURE__ */ __name(({ past, activeplans }) => past && activeplans > 0, "isLate");
const factsOf = /* @__PURE__ */ __name((labels, row, place) => {
  const facts = [
    { key: "place", text: place },
    { key: "competencies", text: fillCount(labels, "hubv2_competencies", row.competencycount) },
    { key: "active", text: row.activeplans > 0 ? fillCount(labels, "hubplans_active", row.activeplans) : "" },
    { key: "date", text: rowDate(labels, row), late: isLate(row) }
  ];
  return facts.filter(({ text }) => text !== "");
}, "factsOf");
const Band = /* @__PURE__ */ __name(({ colour }) => isHexColour(colour) ? /* @__PURE__ */ jsxDEV(
  "span",
  {
    className: "local-dimensions-plans-band local-dimensions-hubv2-band",
    style: { backgroundColor: colour },
    "aria-hidden": "true"
  },
  void 0,
  false,
  {
    fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
    lineNumber: 107,
    columnNumber: 7
  }
) : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-band", "aria-hidden": "true" }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
  lineNumber: 109,
  columnNumber: 7
}), "Band");
const Row = /* @__PURE__ */ __name((props) => {
  const { labels, row, place, open, canread, active, at, of, touch, narrow, menuopen, rtl, actions } = props;
  const { id, shortname, visible, canmanage, busy, bgcolor } = row;
  const [hovered, setHovered] = useState(false);
  const named = useId();
  const slow = useSlowly(busy ? shortname : "") !== "";
  const item = { kind: "template", visible, canmanage, canread };
  const shown = (touch || hovered || open || menuopen) && menuItems(labels, item).length > 0;
  const tools = rowTools(item);
  const facts = factsOf(labels, row, place);
  const said = [...visible ? [] : [labels.hubplans_hidden], ...facts.map(({ text }) => text)].join(", ");
  const classes = [
    "local-dimensions-hubv2-orow local-dimensions-plans-row",
    ...open ? ["local-dimensions-plans-row-open"] : [],
    ...shown ? ["local-dimensions-hubv2-orow-tooled"] : []
  ];
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      role: "treeitem",
      "data-key": id,
      className: classes.join(" "),
      tabIndex: active ? 0 : -1,
      "aria-level": 1,
      "aria-posinset": at,
      "aria-setsize": of,
      "aria-selected": open,
      "aria-busy": busy ? true : void 0,
      "aria-labelledby": `${named}-name`,
      "aria-describedby": `${named}-facts`,
      onClick: () => actions.select(id),
      onDoubleClick: () => actions.doubleClick(id),
      onContextMenu: (event) => actions.rightClick(id, event),
      onKeyDown: (event) => actions.keyDown(id, event),
      onMouseEnter: () => setHovered(true),
      onMouseLeave: () => setHovered(false),
      children: [
        /* @__PURE__ */ jsxDEV(Band, { colour: bgcolor }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
          lineNumber: 150,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-text", children: [
          /* @__PURE__ */ jsxDEV("span", { id: `${named}-name`, className: "local-dimensions-plans-name", title: shortname, children: shortname }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
            lineNumber: 152,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-line", title: said, "aria-hidden": "true", children: [
            visible ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status", children: [
              /* @__PURE__ */ jsxDEV("i", { className: "fa fa-eye-slash" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
                lineNumber: 156,
                columnNumber: 29
              }),
              labels.hubplans_hidden
            ] }, void 0, true, {
              fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
              lineNumber: 155,
              columnNumber: 25
            }),
            isLate(row) ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-clock local-dimensions-plans-late" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
              lineNumber: 160,
              columnNumber: 36
            }) : null,
            slow ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
              lineNumber: 161,
              columnNumber: 29
            }) : null,
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-facts", children: [...facts].reverse().map(({ key, text, late }) => /* @__PURE__ */ jsxDEV("span", { className: late ? "local-dimensions-plans-fact local-dimensions-plans-fact-late" : "local-dimensions-plans-fact", children: /* @__PURE__ */ jsxDEV("bdi", { children: text }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
              lineNumber: 167,
              columnNumber: 33
            }) }, key, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
              lineNumber: 165,
              columnNumber: 29
            })) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
              lineNumber: 163,
              columnNumber: 21
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
            lineNumber: 153,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
          lineNumber: 151,
          columnNumber: 13
        }),
        shown ? /* @__PURE__ */ jsxDEV(
          Toolbar,
          {
            labels,
            name: shortname,
            tools: touch || narrow ? { ...tools, actions: [] } : tools,
            row: true,
            tipbelow: at === 1,
            menuopen,
            rtl,
            onPress: (action, event) => actions.press(id, action, event)
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
            lineNumber: 174,
            columnNumber: 17
          }
        ) : null,
        /* @__PURE__ */ jsxDEV("span", { id: `${named}-facts`, className: "visually-hidden", children: said }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
          lineNumber: 178,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Row.tsx",
      lineNumber: 131,
      columnNumber: 9
    }
  );
}, "Row");
var Row_default = memo(Row);
export {
  Band,
  Row_default as default,
  factsOf
};
//# sourceMappingURL=Row.dev.js.map
