var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * "Position" in "Move to": the place under the chosen parent, as a list of places or, over a hundred siblings, as a number.
 *
 * A number says nothing of where it is, so the line under it names what stands before that place, and is said as it changes; it
 * also says when a number was brought back to the ends of the branch. Enter in the field moves nothing.
 *
 * Several have the end as a choice of its own, first in the list. What their place costs is said under the field.
 *
 * @module     local_dimensions/hubv2/PositionField
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId } from "react";
import { END } from "./placeoptions";
import { fill, fillObject } from "./strings";
const optionWords = /* @__PURE__ */ __name((labels, option) => option.follows === null ? labels.hubv2_moveto_first : fillObject(labels.hubv2_moveto_after, { position: String(option.number), name: option.follows }), "optionWords");
const lineOf = /* @__PURE__ */ __name((labels, places) => {
  const { corrected, follows } = places;
  const parts = [];
  if (corrected !== null) {
    parts.push(corrected === 1 ? labels.hubv2_moveto_firstposition : fill(labels.hubv2_moveto_lastposition, String(corrected)));
  }
  if (follows !== void 0) {
    parts.push(follows === null ? labels.hubv2_moveto_followsnone : fill(labels.hubv2_moveto_follows, follows));
  }
  return parts.join(" ");
}, "lineOf");
const PositionField = /* @__PURE__ */ __name((props) => {
  const { labels, places, cost = "" } = props;
  const { control } = places;
  const id = useId();
  const isnumber = control?.kind === "number";
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("label", { className: "local-dimensions-hubv2-dialog-label", htmlFor: `${id}-position`, children: labels.hubv2_moveto_position }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PositionField.tsx",
      lineNumber: 80,
      columnNumber: 13
    }),
    isnumber ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-placerow", children: [
      /* @__PURE__ */ jsxDEV(
        "input",
        {
          id: `${id}-position`,
          type: "number",
          className: "form-control form-control-sm local-dimensions-hubv2-placenumber",
          min: 1,
          max: control.max,
          value: places.typed,
          "aria-describedby": `${id}-of ${id}-line${cost === "" ? "" : ` ${id}-cost`}`,
          onChange: (event) => places.type(event.target.value),
          onBlur: places.leave,
          onKeyDown: (event) => {
            if (event.key === "Enter") {
              event.preventDefault();
            }
          }
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/PositionField.tsx",
          lineNumber: 83,
          columnNumber: 21
        }
      ),
      /* @__PURE__ */ jsxDEV("span", { id: `${id}-of`, className: "local-dimensions-hubv2-placeof", children: fill(labels.hubv2_moveto_of, String(control.max)) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/PositionField.tsx",
        lineNumber: 99,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PositionField.tsx",
      lineNumber: 82,
      columnNumber: 17
    }) : /* @__PURE__ */ jsxDEV(
      "select",
      {
        id: `${id}-position`,
        className: "form-select form-select-sm",
        disabled: control?.kind !== "list",
        "aria-busy": places.reading ? true : void 0,
        "aria-describedby": cost === "" ? void 0 : `${id}-cost`,
        value: control?.kind === "list" ? places.number : "",
        onChange: (event) => places.pick(Number(event.target.value)),
        children: [
          control?.kind === "list" && control.chosen === END ? /* @__PURE__ */ jsxDEV("option", { value: END, children: labels.hubv2_moveto_end }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PositionField.tsx",
            lineNumber: 114,
            columnNumber: 27
          }) : null,
          control?.kind === "list" ? control.options.map((option) => /* @__PURE__ */ jsxDEV("option", { value: option.number, children: optionWords(labels, option) }, option.number, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PositionField.tsx",
            lineNumber: 117,
            columnNumber: 29
          })) : /* @__PURE__ */ jsxDEV("option", { value: "", children: places.reading ? "" : labels.hubv2_moveto_end }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PositionField.tsx",
            lineNumber: 119,
            columnNumber: 27
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/PositionField.tsx",
        lineNumber: 104,
        columnNumber: 17
      }
    ),
    isnumber ? /* @__PURE__ */ jsxDEV("p", { id: `${id}-line`, className: "local-dimensions-hubv2-placeline", "aria-live": "polite", children: lineOf(labels, places) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PositionField.tsx",
      lineNumber: 123,
      columnNumber: 17
    }) : null,
    /* @__PURE__ */ jsxDEV("p", { id: `${id}-cost`, className: "local-dimensions-hubv2-placeline", role: "status", children: cost }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PositionField.tsx",
      lineNumber: 125,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/PositionField.tsx",
    lineNumber: 79,
    columnNumber: 9
  });
}, "PositionField");
var PositionField_default = PositionField;
export {
  PositionField_default as default
};
//# sourceMappingURL=PositionField.dev.js.map
