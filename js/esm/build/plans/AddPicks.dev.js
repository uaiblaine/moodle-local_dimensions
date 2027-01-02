var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The chosen, in the place of the rows they were picked from: those an adding left out first, each with its reason, and then the
 * others, with the structure each is of. Each has a cross that lets go of it.
 *
 * @module     local_dimensions/plans/AddPicks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill } from "../hubv2/strings";
import { reasonWords } from "./addlists";
import { bandOf } from "./CompetencyRow";
const PickRow = /* @__PURE__ */ __name(({ labels, choice, reason, still, onLetGo }) => {
  const { id, shortname, idnumber, structurename, bgcolor } = choice;
  const band = bandOf(bgcolor);
  return /* @__PURE__ */ jsxDEV("li", { className: "local-dimensions-plans-addrow local-dimensions-plans-addpick", children: [
    /* @__PURE__ */ jsxDEV("span", { className: `${band.className} local-dimensions-plans-cband`, style: band.style, "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
      lineNumber: 56,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-addtext", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-addname", children: shortname }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
        lineNumber: 58,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-addfacts", children: [
        idnumber === "" ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV("bdi", { children: idnumber }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
            lineNumber: 60,
            columnNumber: 49
          }),
          " \xB7 "
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
          lineNumber: 60,
          columnNumber: 47
        }),
        /* @__PURE__ */ jsxDEV("bdi", { children: structurename }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
          lineNumber: 61,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
        lineNumber: 59,
        columnNumber: 17
      }),
      reason === "" ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-addreason", children: [
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
          lineNumber: 65,
          columnNumber: 25
        }),
        " ",
        reason
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
        lineNumber: 64,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
      lineNumber: 57,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "local-dimensions-hubv2-iconbtn",
        "data-control": "letgo",
        "aria-disabled": still || void 0,
        "aria-label": fill(labels.hubv2_bulk_unselect, shortname),
        title: fill(labels.hubv2_bulk_unselect, shortname),
        onClick: () => onLetGo(id),
        children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
          lineNumber: 72,
          columnNumber: 17
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
        lineNumber: 69,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
    lineNumber: 55,
    columnNumber: 9
  });
}, "PickRow");
const AddPicks = /* @__PURE__ */ __name(({ labels, id, name, picked, known, refused, still, onLetGo }) => /* @__PURE__ */ jsxDEV("ul", { id, "aria-label": name, className: "list-unstyled mb-0", children: [
  refused.map((one) => /* @__PURE__ */ jsxDEV(
    PickRow,
    {
      labels,
      choice: known[one.id],
      reason: reasonWords(labels, one.why),
      still,
      onLetGo
    },
    one.id,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
      lineNumber: 87,
      columnNumber: 13
    }
  )),
  picked.ids.map((one) => /* @__PURE__ */ jsxDEV(PickRow, { labels, choice: known[one], reason: "", still, onLetGo }, one, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
    lineNumber: 91,
    columnNumber: 13
  }))
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/plans/AddPicks.tsx",
  lineNumber: 85,
  columnNumber: 5
}), "AddPicks");
var AddPicks_default = AddPicks;
export {
  AddPicks_default as default
};
//# sourceMappingURL=AddPicks.dev.js.map
