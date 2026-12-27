var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The dialogues that are open, in the order they opened, and the page they hold still.
 *
 * One over another is drawn beside it, never inside it: React hands the keys of what is drawn elsewhere to the component it is
 * written in, so an Escape or a Tab of the one over would be the other's too. Only the last one opened can be used: those under it
 * are made inert, which keeps the pointer, the focus and a screen reader out of them.
 *
 * The page is held for as long as one that holds a form is open, whichever closes first, and is let go of with the last of them.
 *
 * Dialog.tsx opens and closes them here, and nothing else does; untold.ts hears of the last one closed.
 *
 * @module     local_dimensions/hubv2/dialogstack
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const HELD = "local-dimensions-hubv2-held";
const SCROLLBAR = "--local-dimensions-hubv2-scrollbar";
let open = [];
const listeners = /* @__PURE__ */ new Set();
let held = [];
const stilled = /* @__PURE__ */ new Set();
const arrange = /* @__PURE__ */ __name(() => {
  open.forEach((veil, index) => veil.toggleAttribute("inert", index < open.length - 1));
}, "arrange");
const hold = /* @__PURE__ */ __name((page) => {
  const { body, documentElement } = document;
  if (held.length === 0) {
    body.style.setProperty(SCROLLBAR, `${Math.max(0, window.innerWidth - documentElement.clientWidth)}px`);
    body.classList.add(HELD);
  }
  held.push(page);
  if (page && !page.hasAttribute("inert")) {
    page.setAttribute("inert", "");
    stilled.add(page);
  }
}, "hold");
const release = /* @__PURE__ */ __name((page) => {
  held.splice(held.indexOf(page), 1);
  if (page && !held.includes(page) && stilled.delete(page)) {
    page.removeAttribute("inert");
  }
  if (held.length === 0) {
    document.body.classList.remove(HELD);
    document.body.style.removeProperty(SCROLLBAR);
  }
}, "release");
const enter = /* @__PURE__ */ __name((veil, page) => {
  open.push(veil);
  arrange();
  if (page !== void 0) {
    hold(page);
  }
  return () => {
    open = open.filter((other) => other !== veil);
    veil.removeAttribute("inert");
    arrange();
    if (page !== void 0) {
      release(page);
    }
    if (open.length === 0) {
      listeners.forEach((listener) => listener());
    }
  };
}, "enter");
const isAnyOpen = /* @__PURE__ */ __name(() => open.length > 0, "isAnyOpen");
const onLastClosed = /* @__PURE__ */ __name((listener) => {
  listeners.add(listener);
}, "onLastClosed");
export {
  enter,
  isAnyOpen,
  onLastClosed
};
//# sourceMappingURL=dialogstack.dev.js.map
