var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What takes the workspace's place when it cannot be drawn: the page's frame (Skeleton.tsx), whose bar has the way out, with what
 * happened and the button that has the workspace again.
 *
 * WordsLost stands for words that did not come: core keeps a string that failed for as long as the page lives, so the button loads
 * the page. Boundary takes an error of the drawing, at any time, where React would leave an empty box with the page's own context
 * line covered: its button draws the tab again. Both mark the tab, and the page's script then brings that line back at once, with
 * "Refresh"; without the mark it would come twenty seconds later, as a second message.
 *
 * @module     local_dimensions/hubv2/Boundary
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Component, createRef, useEffect, useRef } from "react";
import { load, notifyError } from "./amd";
import { loadPageAgain } from "./deeplink";
import Fallen from "./Fallen";
import { track } from "./pending";
import Skeleton from "./Skeleton";
import { TAB_REGION } from "./tabregion";
const endWait = /* @__PURE__ */ __name((within, onLine = () => void 0) => {
  const region = within?.closest(TAB_REGION);
  if (region) {
    region.dataset.stalled = "1";
    load("local_dimensions/central/context").then((page) => {
      page.follow();
      onLine();
      return null;
    }).catch(notifyError);
  }
}, "endWait");
const keepInSight = /* @__PURE__ */ __name((button) => {
  if (button && document.activeElement === button) {
    button.scrollIntoView({ block: "nearest" });
  }
}, "keepInSight");
const WordsLost = /* @__PURE__ */ __name(({ wayout, frame }) => {
  const place = useRef(null);
  const button = useRef(null);
  useEffect(() => endWait(place.current, () => keepInSight(button.current)), []);
  return /* @__PURE__ */ jsxDEV(Skeleton, { wayout, frame, place, children: /* @__PURE__ */ jsxDEV(Fallen, { title: wayout.lost, button: wayout.reload, buttonRef: button, onPress: loadPageAgain }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
    lineNumber: 88,
    columnNumber: 13
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
    lineNumber: 87,
    columnNumber: 9
  });
}, "WordsLost");
class Boundary extends Component {
  static {
    __name(this, "Boundary");
  }
  state = { broken: false, busy: false };
  /** Where it is on the page, which React still has as it takes the error, and the button that draws the tab again. */
  place = createRef();
  button = createRef();
  /**
   * Draw the words from now on.
   *
   * @returns {object} The state.
   */
  static getDerivedStateFromError() {
    return { broken: true };
  }
  /**
   * What has the focus before the drawing that breaks takes the workspace away.
   *
   * @returns {Element|null} It.
   */
  getSnapshotBeforeUpdate() {
    return document.activeElement;
  }
  /**
   * Give the focus on when what had it went with the workspace, in one of its windows too; somebody elsewhere on the page keeps
   * it.
   *
   * @param {object} props The props before.
   * @param {object} state The state before.
   * @param {Element|null} had What had the focus.
   * @returns {void}
   */
  componentDidUpdate(props, state, had) {
    if (this.state.broken && !state.broken && had && !had.isConnected) {
      this.button.current?.focus({ preventScroll: true });
    }
  }
  /**
   * Mark the tab, and have the page bring its context line back.
   *
   * @returns {void}
   */
  componentDidCatch() {
    endWait(this.place.current, () => keepInSight(this.button.current));
  }
  /**
   * Draw the tab again, once at a time. The button turns meanwhile, so the page puts no cover with a ring of its own over it.
   *
   * @returns {void}
   */
  refresh = /* @__PURE__ */ __name(() => {
    const pane = this.place.current?.closest("[data-tab-content]");
    if (!pane) {
      return;
    }
    this.setState({ busy: true });
    track("refresh", load("local_dimensions/central/tabs").then((tabs) => tabs.reloadPane(pane, null, { uncovered: true }))).catch(notifyError).finally(() => this.setState({ busy: false }));
  }, "refresh");
  /**
   * Draw what it holds, or the words.
   *
   * @returns {ReactNode} It.
   */
  render() {
    const { labels, wayout, frame, children } = this.props;
    return /* @__PURE__ */ jsxDEV("div", { ref: this.place, className: "local-dimensions-hubv2-root", children: this.state.broken ? /* @__PURE__ */ jsxDEV(Skeleton, { wayout, frame, children: /* @__PURE__ */ jsxDEV(
      Fallen,
      {
        title: labels.hubv2_broken,
        text: labels.hubv2_broken_safe,
        button: wayout.refresh,
        busy: this.state.busy,
        buttonRef: this.button,
        onPress: this.refresh
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
        lineNumber: 172,
        columnNumber: 25
      },
      this
    ) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
      lineNumber: 171,
      columnNumber: 21
    }, this) : children }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Boundary.tsx",
      lineNumber: 169,
      columnNumber: 13
    }, this);
  }
}
export {
  Boundary,
  WordsLost
};
//# sourceMappingURL=Boundary.dev.js.map
