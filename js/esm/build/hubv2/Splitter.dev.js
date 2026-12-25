var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The divider between two panes: an APG Window Splitter, moved by the arrow keys, Home and End, or a drag; a double click
 * goes back to the first width. Enter hides the pane it sizes, where the pane can be hidden.
 *
 * The widths and the keys are panewidth.ts's; the width lives in the workspace, which hands it to the stylesheet. The
 * workspace does not draw a divider while its panes stand one under the other.
 *
 * @module     local_dimensions/hubv2/Splitter
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef } from "react";
import { dragWidth, keyWidth, upperBound } from "./panewidth";
const Splitter = /* @__PURE__ */ __name((props) => {
  const { label, controls, side, region, width, bounds, rtl, onWidth, onReset, onToggle, dividerRef } = props;
  const drag = useRef(null);
  const way = { side, rtl };
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    if (event.key === "Enter" && onToggle) {
      event.preventDefault();
      if (!event.repeat) {
        onToggle();
      }
      return;
    }
    const next = keyWidth(bounds(), way, event.key, width);
    if (next === null) {
      return;
    }
    event.preventDefault();
    onWidth(next, true);
  }, "onKeyDown");
  const onPointerDown = /* @__PURE__ */ __name((event) => {
    event.preventDefault();
    drag.current = { x: event.clientX, width, last: width };
    event.currentTarget.setPointerCapture(event.pointerId);
  }, "onPointerDown");
  const onPointerMove = /* @__PURE__ */ __name((event) => {
    const state = drag.current;
    if (!state) {
      return;
    }
    state.last = dragWidth(bounds(), way, state, event.clientX);
    onWidth(state.last, false);
  }, "onPointerMove");
  const onPointerEnd = /* @__PURE__ */ __name(() => {
    const state = drag.current;
    if (!state) {
      return;
    }
    drag.current = null;
    if (state.last !== state.width) {
      onWidth(state.last, true);
    }
  }, "onPointerEnd");
  const { minimum } = bounds();
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: dividerRef,
      className: "local-dimensions-hubv2-splitter",
      role: "separator",
      "data-region": region,
      "aria-orientation": "vertical",
      "aria-label": label,
      "aria-controls": controls,
      "aria-valuenow": width,
      "aria-valuemin": minimum,
      "aria-valuemax": upperBound(bounds()),
      tabIndex: 0,
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onLostPointerCapture: onPointerEnd,
      onDoubleClick: onReset,
      children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-splitter-grip", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Splitter.tsx",
        lineNumber: 156,
        columnNumber: 13
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Splitter.tsx",
      lineNumber: 136,
      columnNumber: 9
    }
  );
}, "Splitter");
var Splitter_default = Splitter;
export {
  Splitter_default as default
};
//# sourceMappingURL=Splitter.dev.js.map
