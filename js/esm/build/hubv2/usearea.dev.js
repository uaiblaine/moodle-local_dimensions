var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Picking by area on the map: the tool that turns it on, and the rectangle while it is drawn (areapick.ts decides what it means).
 *
 * The press is heard on the map's box before React Flow hears it: what pans the map is stopped, and the click that ends a
 * rectangle reaches nobody, so nothing is selected by it. A press that did not travel is what it always is, but on the empty map
 * with the tool on, where it does nothing: a rectangle that failed must not change what the panel describes.
 *
 * The rectangle is placed past React, since it follows the pointer; what it touches is told only when that changes.
 *
 * @module     local_dimensions/hubv2/usearea
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { caught, heldTo, rectOf, startsArea, travelled } from "./areapick";
import { ownsPress } from "./gestures";
import { pageSight } from "./scroller";
import { swallowClick } from "./usetreedrag";
const PANE = ".react-flow__renderer";
const CARD_NODE = ".react-flow__node";
const POINTS = "(any-pointer: fine)";
const usePointer = /* @__PURE__ */ __name(() => {
  const [fine, setFine] = useState(() => window.matchMedia(POINTS).matches);
  useEffect(() => {
    const query = window.matchMedia(POINTS);
    const take = /* @__PURE__ */ __name(() => setFine(query.matches), "take");
    query.addEventListener("change", take);
    return () => query.removeEventListener("change", take);
  }, []);
  return fine;
}, "usePointer");
const useArea = /* @__PURE__ */ __name((map, drawn, host) => {
  const offered = usePointer();
  const [wanted, setWanted] = useState(false);
  const [touched, setTouched] = useState(null);
  const on = wanted && drawn && offered;
  const onRef = useRef(on);
  onRef.current = on;
  const latest = useRef(host);
  latest.current = host;
  const layer = useRef(null);
  const press = useRef(null);
  const corner = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (!drawn || !offered) {
      setWanted(false);
    }
  }, [drawn, offered]);
  const place = useCallback(() => {
    const [element, box] = [layer.current, map.current?.getBoundingClientRect()];
    if (element && box && press.current) {
      const rect = rectOf(press.current.from, corner.current);
      element.style.left = `${rect.x - box.left}px`;
      element.style.top = `${rect.y - box.top}px`;
      element.style.width = `${rect.width}px`;
      element.style.height = `${rect.height}px`;
    }
  }, [map]);
  useEffect(() => {
    const box = map.current;
    if (!drawn || !box) {
      return void 0;
    }
    let ids = [];
    const aim = /* @__PURE__ */ __name((pointer, from) => {
      const [room, sight] = [box.getBoundingClientRect(), pageSight(box)];
      corner.current = heldTo(pointer, {
        left: room.left,
        right: room.right,
        top: Math.max(room.top, sight.top),
        bottom: Math.min(room.bottom, sight.bottom)
      });
      const origin = box.querySelector(".react-flow")?.getBoundingClientRect() ?? room;
      const rect = rectOf(from, corner.current);
      const next = caught(
        { ...rect, x: rect.x - origin.left, y: rect.y - origin.top },
        latest.current.positions(),
        latest.current.viewport()
      );
      place();
      if (next.join() !== ids.join()) {
        ids = next;
        setTouched(next);
      }
    }, "aim");
    const clear = /* @__PURE__ */ __name(() => {
      const held = press.current;
      ids = [];
      setTouched(null);
      if (held && box.hasPointerCapture?.(held.pointerid)) {
        box.releasePointerCapture(held.pointerid);
      }
    }, "clear");
    const spend = /* @__PURE__ */ __name(() => {
      if (press.current) {
        press.current.phase = "spent";
        clear();
      }
    }, "spend");
    const onMove = /* @__PURE__ */ __name((event) => {
      const held = press.current;
      const pointer = { x: event.clientX, y: event.clientY };
      if (!held || held.pointerid !== event.pointerId || held.phase === "spent") {
        return;
      }
      if (held.phase === "pressed" && travelled(held.from, pointer)) {
        held.phase = "drawing";
        box.setPointerCapture?.(event.pointerId);
        setTouched([]);
      }
      if (held.phase === "drawing") {
        aim(pointer, held.from);
      }
    }, "onMove");
    const onUp = /* @__PURE__ */ __name((event) => {
      const held = press.current;
      if (!held || held.pointerid !== event.pointerId) {
        return;
      }
      const { phase, oncard } = held;
      if (phase === "drawing") {
        aim({ x: event.clientX, y: event.clientY }, held.from);
      }
      const picked = ids;
      held.phase = "spent";
      clear();
      stop();
      if (phase !== "pressed" || onRef.current && !oncard) {
        swallowClick();
      }
      if (phase === "drawing" && picked.length > 0) {
        latest.current.pick(picked);
      }
    }, "onUp");
    const onLost = /* @__PURE__ */ __name((event) => {
      if (press.current?.pointerid !== event.pointerId) {
        return;
      }
      spend();
      if (event.type === "pointercancel") {
        stop();
      }
    }, "onLost");
    const onKey = /* @__PURE__ */ __name((event) => {
      if (press.current?.phase === "drawing" && event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        spend();
      }
    }, "onKey");
    const heard = [
      ["pointermove", onMove],
      ["pointerup", onUp],
      ["pointercancel", onLost],
      ["lostpointercapture", onLost],
      ["keydown", onKey]
    ];
    const stop = /* @__PURE__ */ __name(() => {
      press.current = null;
      heard.forEach(([type, listener]) => document.removeEventListener(type, listener, true));
    }, "stop");
    const onDown = /* @__PURE__ */ __name((event) => {
      const target = event.target;
      if (press.current || !startsArea({
        pointer: event.pointerType,
        button: event.button,
        shift: event.shiftKey,
        other: event.ctrlKey || event.metaKey || event.altKey,
        tool: onRef.current,
        may: latest.current.may(),
        onmap: target.closest(PANE) !== null && !ownsPress(target)
      })) {
        return;
      }
      press.current = {
        pointerid: event.pointerId,
        from: { x: event.clientX, y: event.clientY },
        oncard: target.closest(CARD_NODE) !== null,
        phase: "pressed"
      };
      heard.forEach(([type, listener]) => document.addEventListener(type, listener, true));
    }, "onDown");
    const onPan = /* @__PURE__ */ __name((event) => {
      if (!press.current) {
        return;
      }
      event.stopPropagation();
      if (event.type === "mousedown" && (!press.current.oncard || event.shiftKey)) {
        event.preventDefault();
      }
    }, "onPan");
    box.addEventListener("pointerdown", onDown, true);
    box.addEventListener("mousedown", onPan, true);
    box.addEventListener("touchstart", onPan, { capture: true, passive: true });
    return () => {
      stop();
      setTouched(null);
      box.removeEventListener("pointerdown", onDown, true);
      box.removeEventListener("mousedown", onPan, true);
      box.removeEventListener("touchstart", onPan, true);
    };
  }, [map, drawn, place]);
  const active = useCallback(() => onRef.current || press.current?.phase === "drawing", []);
  return { offered, on, touched, turn: setWanted, active, layer, place };
}, "useArea");
export {
  useArea
};
//# sourceMappingURL=usearea.dev.js.map
