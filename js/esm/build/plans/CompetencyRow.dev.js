var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * A competency of the open template: its place, its colour, its name, its ID number and, when it is of another structure than most
 * of the others, that structure's name.
 *
 * It is named by the competency alone and described by the line under its name; its place is told by the tree. Its toolbar is
 * the pointer's (Toolbar.tsx): it comes as the row is pointed at, stays on the one the panel describes, and never takes the
 * focus. For a finger every row has its menu's button, and nothing else.
 *
 * @module     local_dimensions/plans/CompetencyRow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useState } from "react";
import { isHexColour } from "../hubv2/html";
import { Toolbar } from "../hubv2/Toolbar";
import { rowTools } from "./commands";
const ID = "local-dimensions-plans-competency";
const mainStructure = /* @__PURE__ */ __name((competencies) => {
  const counts = /* @__PURE__ */ new Map();
  competencies.forEach(({ frameworkid }) => counts.set(frameworkid, (counts.get(frameworkid) ?? 0) + 1));
  return [...counts].reduce((most, one) => one[1] > most[1] ? one : most, [0, 0])[0];
}, "mainStructure");
const bandOf = /* @__PURE__ */ __name((colour) => isHexColour(colour) ? { className: "local-dimensions-hubv2-mark local-dimensions-hubv2-band", style: { backgroundColor: colour } } : { className: "local-dimensions-hubv2-mark", style: void 0 }, "bandOf");
const CompetencyRow = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    competency,
    item,
    foreign,
    selected,
    active,
    usable,
    menuopen,
    coarse,
    rtl,
    onPress,
    onDouble,
    onContext,
    onTool
  } = props;
  const { id, shortname, idnumber } = competency;
  const [hovered, setHovered] = useState(false);
  const structure = foreign ? competency.frameworkname : "";
  const described = idnumber !== "" || structure !== "";
  const band = bandOf(competency.bgcolor);
  const tools = rowTools(item);
  const tooled = usable && (coarse || hovered || selected || menuopen);
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      role: "treeitem",
      "data-key": id,
      tabIndex: active ? 0 : -1,
      "aria-level": 1,
      "aria-setsize": item.count,
      "aria-posinset": item.at + 1,
      "aria-selected": selected,
      "aria-labelledby": `${ID}-${id}-name`,
      "aria-describedby": described ? `${ID}-${id}-facts` : void 0,
      className: `local-dimensions-plans-crow${selected ? " local-dimensions-plans-crow--selected" : ""}`,
      onClick: (event) => {
        event.currentTarget.focus({ preventScroll: true });
        onPress(id);
      },
      onDoubleClick: () => onDouble(id),
      onContextMenu: (event) => onContext(id, event),
      onMouseEnter: () => setHovered(true),
      onMouseLeave: () => setHovered(false),
      children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-cplace", "aria-hidden": "true", children: item.at + 1 }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
          lineNumber: 115,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("span", { className: `${band.className} local-dimensions-plans-cband`, style: band.style, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
          lineNumber: 116,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-cwords", children: [
          /* @__PURE__ */ jsxDEV("span", { id: `${ID}-${id}-name`, className: "local-dimensions-plans-cname", title: shortname, children: shortname }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
            lineNumber: 118,
            columnNumber: 17
          }),
          described ? /* @__PURE__ */ jsxDEV(
            "span",
            {
              id: `${ID}-${id}-facts`,
              className: "local-dimensions-plans-cfacts",
              title: [idnumber, structure].filter((part) => part !== "").join(" \xB7 "),
              children: [
                idnumber === "" ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
                  /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
                    labels["core:idnumber"],
                    " "
                  ] }, void 0, true, {
                    fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
                    lineNumber: 123,
                    columnNumber: 31
                  }),
                  /* @__PURE__ */ jsxDEV("bdi", { children: idnumber }, void 0, false, {
                    fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
                    lineNumber: 123,
                    columnNumber: 98
                  })
                ] }, void 0, true, {
                  fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
                  lineNumber: 123,
                  columnNumber: 29
                }),
                idnumber !== "" && structure !== "" ? " \xB7 " : null,
                structure === "" ? null : /* @__PURE__ */ jsxDEV("bdi", { children: structure }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
                  lineNumber: 126,
                  columnNumber: 52
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
              lineNumber: 120,
              columnNumber: 21
            }
          ) : null
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
          lineNumber: 117,
          columnNumber: 13
        }),
        tooled ? /* @__PURE__ */ jsxDEV(
          Toolbar,
          {
            labels,
            name: shortname,
            tools: coarse ? { ...tools, actions: [] } : tools,
            row: true,
            tipbelow: item.at === 0,
            menuopen,
            rtl,
            onPress: (...press) => onTool(id, ...press)
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
            lineNumber: 131,
            columnNumber: 17
          }
        ) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
      lineNumber: 103,
      columnNumber: 9
    }
  );
}, "CompetencyRow");
var CompetencyRow_default = CompetencyRow;
export {
  bandOf,
  CompetencyRow_default as default,
  mainStructure
};
//# sourceMappingURL=CompetencyRow.dev.js.map
