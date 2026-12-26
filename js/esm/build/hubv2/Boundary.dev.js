var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What the workspace is drawn in before it is there, and when it cannot be.
 *
 * Frame has the workspace's edge, its bar's room and its height, so nothing moves as the bar arrives; the page draws the same
 * one until the script runs (templates/central/structure.mustache). Boundary takes an error of the drawing, at any time: React
 * would leave an empty box, with the page's own context line covered and no way out. It marks the tab, and the page's script
 * then brings that line back, with "Refresh" and the way to the hub's other view.
 *
 * @module     local_dimensions/hubv2/Boundary
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Component, createRef } from "react";
import { load, notifyError } from "./amd";
const Frame = /* @__PURE__ */ __name(({ busy = false, children }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-layout local-dimensions-hubv2-frame", "aria-busy": busy ? true : void 0, children: [
  /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framebar" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
    lineNumber: 41,
    columnNumber: 9
  }),
  children
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
  lineNumber: 40,
  columnNumber: 5
}), "Frame");
class Boundary extends Component {
  static {
    __name(this, "Boundary");
  }
  state = { broken: false };
  /** Where it is on the page, which React still has as it takes the error. */
  place = createRef();
  /**
   * Draw the words from now on.
   *
   * @returns {object} The state.
   */
  static getDerivedStateFromError() {
    return { broken: true };
  }
  /**
   * Mark the tab, and have the page bring its context line back.
   *
   * @returns {void}
   */
  componentDidCatch() {
    const region = this.place.current?.closest('[data-region="structure"]');
    if (region) {
      region.dataset.stalled = "1";
      load("local_dimensions/central/context").then((page) => page.follow()).catch(notifyError);
    }
  }
  /**
   * Draw what it holds, or the words.
   *
   * @returns {ReactNode} It.
   */
  render() {
    return /* @__PURE__ */ jsxDEV("div", { ref: this.place, className: "local-dimensions-hubv2-root", children: this.state.broken ? /* @__PURE__ */ jsxDEV(Frame, { children: /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-broken", role: "alert", children: this.props.words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
      lineNumber: 91,
      columnNumber: 30
    }, this) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
      lineNumber: 91,
      columnNumber: 23
    }, this) : this.props.children }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
      lineNumber: 89,
      columnNumber: 13
    }, this);
  }
}
export {
  Boundary,
  Frame
};
//# sourceMappingURL=Boundary.dev.js.map
