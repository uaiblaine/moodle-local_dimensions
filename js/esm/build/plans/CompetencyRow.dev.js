var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * A competency of the open template: its place, its colour, its name, its ID number and, when it is of another structure than most
 * of the others, that structure's name; and at its end its courses (courses.ts).
 *
 * It is named by the competency alone and described by the line under its name and by what its end says; its place is told by the
 * tree. Its toolbar is
 * the pointer's (Toolbar.tsx): it comes as the row is pointed at, stays on the one the panel describes, and never takes the
 * focus. For a finger every row has its menu's button, and nothing else, but on a narrow page, whose foot has it.
 *
 * The end is a button of the same kind and always there, so nothing of it moves as the toolbar comes: a number opens the courses
 * under the row, and where there is none it opens the window that links some.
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
import { fill, fillCount } from "../hubv2/strings";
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
    lineNumber: 114,
    columnNumber: 9
  }),
  grips ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-grip-vertical local-dimensions-plans-cgrip" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
    lineNumber: 115,
    columnNumber: 18
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
  lineNumber: 113,
  columnNumber: 5
}), "Numbered");
const End = /* @__PURE__ */ __name(({ labels, competency: { id, shortname }, end, open, onEnd }) => {
  if (end === null) {
    return null;
  }
  const some = end.kind === "some";
  const alert = !some && end.alert;
  return /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      tabIndex: -1,
      "data-action": some ? "courses" : "link-courses",
      "aria-expanded": some ? open : void 0,
      "aria-haspopup": some ? void 0 : "dialog",
      className: `local-dimensions-plans-cend${alert ? " local-dimensions-plans-cend--alert" : ""}`,
      onClick: (event) => {
        event.stopPropagation();
        onEnd(id, event);
      },
      onDoubleClick: (event) => event.stopPropagation(),
      children: [
        alert ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
          lineNumber: 140,
          columnNumber: 22
        }) : null,
        /* @__PURE__ */ jsxDEV("span", { id: `${ID}-${id}-courses`, children: some ? fillCount(labels, "hubplans_coursecount", end.count) : labels[end.words] }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
          lineNumber: 141,
          columnNumber: 13
        }),
        some ? /* @__PURE__ */ jsxDEV("i", { className: `fa fa-chevron-${open ? "up" : "down"}`, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
          lineNumber: 144,
          columnNumber: 21
        }) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
            ". ",
            fill(labels.hubplans_nocourse_of, shortname)
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
            lineNumber: 146,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("i", { className: "fa-regular fa-window-maximize", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
            lineNumber: 147,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
          lineNumber: 145,
          columnNumber: 17
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
      lineNumber: 132,
      columnNumber: 9
    }
  );
}, "End");
const describedBy = /* @__PURE__ */ __name((id, facts, end) => [...facts ? [`${ID}-${id}-facts`] : [], ...end ? [`${ID}-${id}-courses`] : []].join(" ") || void 0, "describedBy");
const looksOf = /* @__PURE__ */ __name(({ selected, open, grips, dragging, inhand }) => [
  "local-dimensions-plans-crow",
  ...selected ? ["local-dimensions-plans-crow--selected"] : [],
  ...open ? ["local-dimensions-plans-crow--open"] : [],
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
    stacked,
    rtl,
    grips,
    dragging,
    end,
    open,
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
  const facts = idnumber !== "" || structure !== "";
  const band = bandOf(competency.bgcolor);
  const tools = rowTools(item);
  const tooled = usable && !dragging && (coarse ? !stacked : hovered || selected || menuopen);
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
      "aria-describedby": describedBy(id, facts, end),
      "aria-expanded": end?.kind === "some" ? open : void 0,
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
          lineNumber: 214,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("span", { className: `${band.className} local-dimensions-plans-cband`, style: band.style, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
          lineNumber: 215,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-cwords", children: [
          /* @__PURE__ */ jsxDEV("span", { id: `${ID}-${id}-name`, className: "local-dimensions-plans-cname", title: shortname, children: shortname }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
            lineNumber: 217,
            columnNumber: 17
          }),
          facts ? /* @__PURE__ */ jsxDEV(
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
                    lineNumber: 222,
                    columnNumber: 31
                  }),
                  /* @__PURE__ */ jsxDEV("bdi", { children: idnumber }, void 0, false, {
                    fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
                    lineNumber: 222,
                    columnNumber: 98
                  })
                ] }, void 0, true, {
                  fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
                  lineNumber: 222,
                  columnNumber: 29
                }),
                idnumber !== "" && structure !== "" ? " \xB7 " : null,
                structure === "" ? null : /* @__PURE__ */ jsxDEV("bdi", { children: structure }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
                  lineNumber: 225,
                  columnNumber: 52
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
              lineNumber: 219,
              columnNumber: 21
            }
          ) : null
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
          lineNumber: 216,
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
            lineNumber: 230,
            columnNumber: 17
          }
        ) : null,
        /* @__PURE__ */ jsxDEV(End, { ...props }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
          lineNumber: 233,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/CompetencyRow.tsx",
      lineNumber: 200,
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
