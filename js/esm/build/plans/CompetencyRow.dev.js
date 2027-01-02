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
 * Whoever orders the competencies takes the row by any part of it that is no control (RowDrag.tsx). The grip that stands for its
 * number under the pointer is the sign of it, and no handle.
 *
 * @module     local_dimensions/plans/CompetencyRow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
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
const Numbered = /* @__PURE__ */ __name(({ place, grips }) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-cplace", "aria-hidden": "true", children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-cnumber", children: place }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
    lineNumber: 102,
    columnNumber: 9
  }),
  grips ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-grip-vertical local-dimensions-plans-cgrip" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
    lineNumber: 103,
    columnNumber: 18
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
  lineNumber: 101,
  columnNumber: 5
}), "Numbered");
const looksOf = /* @__PURE__ */ __name(({ selected, grips, dragging, inhand }) => [
  "local-dimensions-plans-crow",
  ...selected ? ["local-dimensions-plans-crow--selected"] : [],
  ...grips && !dragging ? ["local-dimensions-plans-crow--grips"] : [],
  ...inhand ? ["local-dimensions-plans-crow--inhand"] : []
].join(" "), "looksOf");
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
    grips,
    dragging,
    onGrab,
    onPress,
    onDouble,
    onContext,
    onTool
  } = props;
  const { id, shortname, idnumber } = competency;
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    if (dragging) {
      setHovered(false);
    }
  }, [dragging]);
  const structure = foreign ? competency.frameworkname : "";
  const described = idnumber !== "" || structure !== "";
  const band = bandOf(competency.bgcolor);
  const tools = rowTools(item);
  const tooled = usable && !dragging && (coarse || hovered || selected || menuopen);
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
      className: looksOf(props),
      onPointerDown: grips ? (event) => onGrab(id, event) : void 0,
      onClick: (event) => {
        event.currentTarget.focus({ preventScroll: true });
        onPress(id);
      },
      onDoubleClick: () => onDouble(id),
      onContextMenu: (event) => onContext(id, event),
      onMouseEnter: () => setHovered(true),
      onMouseLeave: () => setHovered(false),
      children: [
        /* @__PURE__ */ jsxDEV(Numbered, { place: item.at + 1, grips }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
          lineNumber: 154,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("span", { className: `${band.className} local-dimensions-plans-cband`, style: band.style, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
          lineNumber: 155,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-cwords", children: [
          /* @__PURE__ */ jsxDEV("span", { id: `${ID}-${id}-name`, className: "local-dimensions-plans-cname", title: shortname, children: shortname }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
            lineNumber: 157,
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
                    lineNumber: 162,
                    columnNumber: 31
                  }),
                  /* @__PURE__ */ jsxDEV("bdi", { children: idnumber }, void 0, false, {
                    fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
                    lineNumber: 162,
                    columnNumber: 98
                  })
                ] }, void 0, true, {
                  fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
                  lineNumber: 162,
                  columnNumber: 29
                }),
                idnumber !== "" && structure !== "" ? " \xB7 " : null,
                structure === "" ? null : /* @__PURE__ */ jsxDEV("bdi", { children: structure }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
                  lineNumber: 165,
                  columnNumber: 52
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
              lineNumber: 159,
              columnNumber: 21
            }
          ) : null
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
          lineNumber: 156,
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
            lineNumber: 170,
            columnNumber: 17
          }
        ) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
      lineNumber: 141,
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
