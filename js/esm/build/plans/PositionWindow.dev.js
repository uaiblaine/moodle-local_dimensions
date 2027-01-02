var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * "Change position…": the place a competency is to have in the plan, chosen from a list of them all.
 *
 * Each place is named by who has it, and the number chosen is the number it gets. The list is the one that was drawn as the window
 * opened: what somebody changed since is for the server to settle, by the two neighbours of the place.
 *
 * @module     local_dimensions/plans/PositionWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId, useState } from "react";
import { fill } from "../hubv2/strings";
import Window from "../hubv2/Window";
import { spotAt } from "./order";
const PositionWindow = /* @__PURE__ */ __name(({ labels, competencies, id, onMove, onClose, onLostFocus }) => {
  const field = useId();
  const [places] = useState(competencies);
  const now = places.findIndex((one) => one.id === id);
  const [chosen, setChosen] = useState(now);
  const move = /* @__PURE__ */ __name(() => {
    const spot = spotAt(places.map((one) => one.id), id, chosen);
    onClose();
    if (spot) {
      onMove(spot);
    }
  }, "move");
  return /* @__PURE__ */ jsxDEV(
    Window,
    {
      labels,
      title: fill(labels.hubplans_position_title, places[now]?.shortname ?? ""),
      busy: false,
      fits: true,
      width: "small",
      onDismiss: onClose,
      onLostFocus,
      foot: /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: onClose, children: labels["core:cancel"] }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/PositionWindow.tsx",
          lineNumber: 73,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-primary", disabled: chosen === now, onClick: move, children: labels.hubplans_position_go }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/PositionWindow.tsx",
          lineNumber: 74,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/PositionWindow.tsx",
        lineNumber: 72,
        columnNumber: 17
      }),
      children: [
        /* @__PURE__ */ jsxDEV("label", { className: "local-dimensions-hubv2-dialog-label", htmlFor: field, children: labels.hubplans_position_field }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/PositionWindow.tsx",
          lineNumber: 79,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(
          "select",
          {
            id: field,
            className: "form-select w-100",
            value: chosen,
            onChange: (event) => setChosen(Number(event.target.value)),
            children: places.map((one, index) => /* @__PURE__ */ jsxDEV("option", { value: index, children: `${index + 1}. ${one.shortname}` }, one.id, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/PositionWindow.tsx",
              lineNumber: 82,
              columnNumber: 45
            }))
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/PositionWindow.tsx",
            lineNumber: 80,
            columnNumber: 13
          }
        )
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/PositionWindow.tsx",
      lineNumber: 70,
      columnNumber: 9
    }
  );
}, "PositionWindow");
var PositionWindow_default = PositionWindow;
export {
  PositionWindow_default as default
};
//# sourceMappingURL=PositionWindow.dev.js.map
