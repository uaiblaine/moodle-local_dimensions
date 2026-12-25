var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where a key goes in a toolbar with one Tab stop (the APG toolbar): Left and Right to the next button, as the page is written
 * and round the ends, Home and End to the first and the last. Every other key is the button's or the page's.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/toolbarkeys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const toolbarKey = /* @__PURE__ */ __name((count, active, key, rtl) => {
  if (count === 0 || key.altKey || key.ctrlKey || key.metaKey || key.shiftKey) {
    return null;
  }
  const next = rtl ? "ArrowLeft" : "ArrowRight";
  const previous = rtl ? "ArrowRight" : "ArrowLeft";
  const places = {
    [next]: (active + 1) % count,
    [previous]: (active - 1 + count) % count,
    Home: 0,
    End: count - 1
  };
  return places[key.key] ?? null;
}, "toolbarKey");
export {
  toolbarKey
};
//# sourceMappingURL=toolbarkeys.dev.js.map
