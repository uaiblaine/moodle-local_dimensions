var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Gives the focus back when the layer that had it goes and takes it along.
 *
 * Over a window that holds a form of core's, core draws dialogues of its own on the page's body. Most return the focus
 * as they close; the one that configures a competency's scale (tool_lp/dialogue) is destroyed with the focus inside, and
 * it falls on the page's body, where no key reaches the window. So each layer's last focused element is remembered, and
 * when the last of them all is gone the focus goes to the latest that is still there: the layer under it, or the window.
 *
 * Only then. An element that lost the focus and is still there lost it to a press, and nothing is pulled back.
 *
 * @module     local_dimensions/hubv2/layerfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const layerOf = /* @__PURE__ */ __name((element) => {
  let layer = element;
  while (layer.parentNode && layer.parentNode !== document.body) {
    layer = layer.parentNode;
  }
  return layer;
}, "layerOf");
const stands = /* @__PURE__ */ __name((element) => element.isConnected && (element.checkVisibility?.() ?? true), "stands");
const nextInTrail = /* @__PURE__ */ __name((trail) => {
  const last = trail[trail.length - 1];
  if (!last || stands(last)) {
    return void 0;
  }
  return [...trail].reverse().find(stands) ?? null;
}, "nextInTrail");
const watchFocus = /* @__PURE__ */ __name((home) => {
  let trail = [];
  let frame = 0;
  const note = /* @__PURE__ */ __name((element) => {
    if (element instanceof HTMLElement && element !== document.body) {
      const layer = layerOf(element);
      trail = [...trail.filter((entry) => entry.layer !== layer && entry.layer.isConnected), { layer, element }];
    }
  }, "note");
  const recover = /* @__PURE__ */ __name(() => {
    if (document.activeElement !== null && document.activeElement !== document.body) {
      return;
    }
    const target = nextInTrail(trail.map(({ element }) => element));
    if (target !== void 0) {
      (target ?? home())?.focus({ preventScroll: true });
    }
  }, "recover");
  const onFocus = /* @__PURE__ */ __name((event) => note(event.target), "onFocus");
  const observer = new MutationObserver(() => {
    if (document.activeElement === null || document.activeElement === document.body) {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(recover);
    }
  });
  note(document.activeElement);
  document.addEventListener("focusin", onFocus);
  observer.observe(document.body, { childList: true, subtree: true });
  return () => {
    document.removeEventListener("focusin", onFocus);
    observer.disconnect();
    window.cancelAnimationFrame(frame);
  };
}, "watchFocus");
export {
  nextInTrail,
  stands,
  watchFocus
};
//# sourceMappingURL=layerfocus.dev.js.map
