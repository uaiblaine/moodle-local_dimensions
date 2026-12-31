var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where the page behind a dialogue stands, kept from a phone's keyboard: Safari moves the page for the field that was pressed,
 * though that is in a layer fixed to the window, and leaves it there once the keyboard is gone. The row a form was opened from was
 * then under the bar, or out of sight.
 *
 * What a person scrolls stays scrolled: a wheel, a finger that moves or a key is theirs. So does what moved the page before
 * anything was typed in, which no keyboard did.
 *
 * @module     local_dimensions/hubv2/pagekept
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const FIELD = 'input, textarea, select, [contenteditable="true"]';
const SCROLLS = /* @__PURE__ */ new Set(["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown", " "]);
const keepPage = /* @__PURE__ */ __name(() => {
  const [left, top] = [window.scrollX, window.scrollY];
  let [hand, typed, gone] = [false, false, false];
  const onPress = /* @__PURE__ */ __name(() => {
    hand = false;
  }, "onPress");
  const onHand = /* @__PURE__ */ __name(() => {
    hand = true;
  }, "onHand");
  const onKey = /* @__PURE__ */ __name((event) => {
    hand = hand || SCROLLS.has(event.key) && !(event.target instanceof Element && event.target.matches(FIELD));
  }, "onKey");
  const onFocus = /* @__PURE__ */ __name((event) => {
    typed = typed || event.target instanceof Element && event.target.matches(FIELD);
  }, "onFocus");
  const onScroll = /* @__PURE__ */ __name(() => {
    gone = gone || hand || !typed;
  }, "onScroll");
  document.addEventListener("pointerdown", onPress, true);
  document.addEventListener("touchmove", onHand, { capture: true, passive: true });
  document.addEventListener("wheel", onHand, { capture: true, passive: true });
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("focusin", onFocus);
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    document.removeEventListener("pointerdown", onPress, true);
    document.removeEventListener("touchmove", onHand, true);
    document.removeEventListener("wheel", onHand, true);
    document.removeEventListener("keydown", onKey, true);
    document.removeEventListener("focusin", onFocus);
    window.removeEventListener("scroll", onScroll);
    if (!gone && typed && (window.scrollX !== left || window.scrollY !== top)) {
      window.scrollTo({ left, top, behavior: "instant" });
    }
  };
}, "keepPage");
export {
  keepPage
};
//# sourceMappingURL=pagekept.dev.js.map
