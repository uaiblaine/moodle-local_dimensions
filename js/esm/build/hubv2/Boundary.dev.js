var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What the workspace is drawn in before it is there, and when it cannot be.
 *
 * Frame has the workspace's edge, its bar's room and its height, so nothing moves as the bar arrives; the page draws the same
 * one until the script runs (templates/central/structure.mustache). Each has the same link in its bar, to core's own page of the
 * structures, and says the same while it waits: the way out is there from the first paint until the workspace is. The address
 * and the words are the page's, since the workspace's own words may be what never comes.
 *
 * Boundary takes an error of the drawing, at any time: React would leave an empty box, with the page's own context line covered.
 * It marks the tab, and the page's script then brings that line back, with "Refresh".
 *
 * @module     local_dimensions/hubv2/Boundary
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Component, createRef } from "react";
import { load, notifyError } from "./amd";
const Frame = /* @__PURE__ */ __name(({ wayout, busy = false, place, children }) => /* @__PURE__ */ jsxDEV("div", { ref: place, className: "local-dimensions-hubv2-layout local-dimensions-hubv2-frame", children: [
  /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framebar", children: /* @__PURE__ */ jsxDEV("a", { className: "local-dimensions-hubv2-frameway", href: wayout.url, children: wayout.label }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
    lineNumber: 56,
    columnNumber: 13
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
    lineNumber: 55,
    columnNumber: 9
  }),
  busy ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-frameline", children: wayout.waiting }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
    lineNumber: 58,
    columnNumber: 17
  }) : null,
  children
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
  lineNumber: 54,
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
    return /* @__PURE__ */ jsxDEV("div", { ref: this.place, className: "local-dimensions-hubv2-root", children: this.state.broken ? /* @__PURE__ */ jsxDEV(Frame, { wayout: this.props.wayout, children: /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-broken", role: "alert", children: this.props.words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
      lineNumber: 111,
      columnNumber: 29
    }, this) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
      lineNumber: 110,
      columnNumber: 25
    }, this) : this.props.children }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
      lineNumber: 107,
      columnNumber: 13
    }, this);
  }
}
export {
  Boundary,
  Frame
};
//# sourceMappingURL=Boundary.dev.js.map
