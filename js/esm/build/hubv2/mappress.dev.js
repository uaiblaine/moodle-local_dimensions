var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * A press on a pane that may become more than a click, heard before whoever else hears it: a rectangle over the map (usearea.ts),
 * or the press that relates two items (uselinkpress.ts).
 *
 * It is heard on the pane's box as it goes down, before React Flow and before React; what pans the map is stopped, and the click
 * that ends one that travelled can be kept from everybody. One that did not travel is what it always is: the click is its own. The
 * pointer is followed from the document, as the tree's drag does, and not by a capture: that can end with the button still down
 * (under ChromeDriver it does, between two moves), and what was begun with it.
 *
 * @module     local_dimensions/hubv2/mappress
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { withinReach } from "./gestures";
import { swallowClick } from "./usetreedrag";
const hearPresses = /* @__PURE__ */ __name((box, host) => {
  let press = null;
  let pointerid = 0;
  let phase = "pressed";
  const spend = /* @__PURE__ */ __name(() => {
    if (press) {
      phase = "spent";
      host.drops?.();
    }
  }, "spend");
  const onMove = /* @__PURE__ */ __name((event) => {
    const pointer = { x: event.clientX, y: event.clientY };
    if (!press || pointerid !== event.pointerId || phase === "spent") {
      return;
    }
    if (phase === "pressed" && !withinReach(press.from, pointer)) {
      phase = "drawing";
      host.begins?.(press);
    }
    if (phase === "drawing") {
      host.follows?.(pointer, press);
    }
  }, "onMove");
  const onUp = /* @__PURE__ */ __name((event) => {
    if (!press || pointerid !== event.pointerId) {
      return;
    }
    const [held, was] = [press, phase];
    stop();
    const up = { pointer: { x: event.clientX, y: event.clientY }, at: event.timeStamp, travelled: was === "drawing" };
    if (was === "spent" || host.ends(held, up)) {
      swallowClick();
    }
  }, "onUp");
  const onCancel = /* @__PURE__ */ __name((event) => {
    if (press && pointerid === event.pointerId) {
      spend();
      stop();
    }
  }, "onCancel");
  const onKey = /* @__PURE__ */ __name((event) => {
    if (press && phase === "drawing" && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      spend();
    }
  }, "onKey");
  const heard = [
    ["pointermove", onMove],
    ["pointerup", onUp],
    ["pointercancel", onCancel],
    ["keydown", onKey]
  ];
  const stop = /* @__PURE__ */ __name(() => {
    press = null;
    phase = "pressed";
    heard.forEach(([type, listener]) => document.removeEventListener(type, listener, true));
  }, "stop");
  const onDown = /* @__PURE__ */ __name((event) => {
    const target = event.target;
    const next = {
      from: { x: event.clientX, y: event.clientY },
      at: event.timeStamp,
      target,
      item: target.closest(host.item)
    };
    if (press || !host.takes(event, next)) {
      return;
    }
    press = next;
    pointerid = event.pointerId;
    heard.forEach(([type, listener]) => document.addEventListener(type, listener, true));
  }, "onDown");
  const onPan = /* @__PURE__ */ __name((event) => {
    if (!press) {
      return;
    }
    event.stopPropagation();
    if (event.type === "mousedown" && (press.item === null || event.shiftKey)) {
      event.preventDefault();
    }
  }, "onPan");
  box.addEventListener("pointerdown", onDown, true);
  box.addEventListener("mousedown", onPan, true);
  box.addEventListener("touchstart", onPan, { capture: true, passive: true });
  return {
    /**
     * Whether a press went further than a click does and was not given up.
     *
     * @returns {boolean} Whether one did.
     */
    drawing: /* @__PURE__ */ __name(() => press !== null && phase === "drawing", "drawing"),
    /**
     * Stop hearing them, and give up what was begun.
     *
     * @returns {void}
     */
    release: /* @__PURE__ */ __name(() => {
      stop();
      host.drops?.();
      box.removeEventListener("pointerdown", onDown, true);
      box.removeEventListener("mousedown", onPan, true);
      box.removeEventListener("touchstart", onPan, true);
    }, "release")
  };
}, "hearPresses");
export {
  hearPresses
};
//# sourceMappingURL=mappress.dev.js.map
