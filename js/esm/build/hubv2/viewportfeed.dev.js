var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Who hears the map's view: React Flow tells each move once, and any number of parts of the workspace listen.
 *
 * And the zoom as the stylesheet takes it (--local-dimensions-hubv2-zoom), by which it divides what must keep its width on the
 * screen however far the map is: a card's focus ring and the current card's edge.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/viewportfeed
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const viewportFeed = /* @__PURE__ */ __name(() => {
  const listeners = /* @__PURE__ */ new Set();
  return {
    /**
     * Tell every listener.
     *
     * @param {object} viewport The view.
     * @returns {void}
     */
    publish: /* @__PURE__ */ __name((viewport) => listeners.forEach((listener) => listener(viewport)), "publish"),
    /**
     * Listen.
     *
     * @param {Function} listener What takes the view.
     * @returns {Function} What stops it.
     */
    subscribe: /* @__PURE__ */ __name((listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }, "subscribe")
  };
}, "viewportFeed");
const ZOOM_STEPS = [1, 0.75, 0.5, 0.4, 0.34, 0.25, 0.2];
const HAIR = 1e-4;
const zoomValue = /* @__PURE__ */ __name((zoom) => String(ZOOM_STEPS.find((step) => step <= zoom + HAIR) ?? ZOOM_STEPS[ZOOM_STEPS.length - 1]), "zoomValue");
export {
  HAIR,
  ZOOM_STEPS,
  viewportFeed,
  zoomValue
};
//# sourceMappingURL=viewportfeed.dev.js.map
