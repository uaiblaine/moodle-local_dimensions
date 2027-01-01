var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Picking by area on the map: the tool that turns it on, and the rectangle while it is drawn (areapick.ts decides what it means).
 *
 * The press is heard before React Flow hears it (mappress.ts), and the click that ends a rectangle reaches nobody, so nothing is
 * selected by it. A press that did not travel is what it always is, but on the empty map with the tool on, where it does nothing: a
 * rectangle that failed must not change what the panel describes.
 *
 * One that is drawn as the cards take other places is given up: what is under it is no longer what the person drew it round.
 *
 * The rectangle is placed past React, since it follows the pointer; what it touches is told only when that changes.
 *
 * @module     local_dimensions/hubv2/usearea
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { caught, heldTo, rectOf, startsArea } from "./areapick";
import { ownsPress } from "./gestures";
import { hearPresses } from "./mappress";
import { pageSight } from "./scroller";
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
  const { laid } = host;
  const latest = useRef(host);
  latest.current = host;
  const layer = useRef(null);
  const presses = useRef(null);
  const from = useRef({ x: 0, y: 0 });
  const corner = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (!drawn || !offered) {
      setWanted(false);
    }
  }, [drawn, offered]);
  const place = useCallback(() => {
    const [element, box] = [layer.current, map.current?.getBoundingClientRect()];
    if (element && box) {
      const rect = rectOf(from.current, corner.current);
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
    const aim = /* @__PURE__ */ __name((pointer) => {
      const [room, sight] = [box.getBoundingClientRect(), pageSight(box)];
      corner.current = heldTo(pointer, {
        left: room.left,
        right: room.right,
        top: Math.max(room.top, sight.top),
        bottom: Math.min(room.bottom, sight.bottom)
      });
      const origin = box.querySelector(".react-flow")?.getBoundingClientRect() ?? room;
      const rect = rectOf(from.current, corner.current);
      const next = caught(
        { ...rect, x: rect.x - origin.left, y: rect.y - origin.top },
        latest.current.boxes(),
        latest.current.viewport()
      );
      place();
      if (next.join() !== ids.join()) {
        ids = next;
        setTouched(next);
      }
    }, "aim");
    const clear = /* @__PURE__ */ __name(() => {
      ids = [];
      setTouched(null);
    }, "clear");
    const heard = hearPresses(box, {
      item: CARD_NODE,
      /**
       * Whether a press may begin a rectangle.
       *
       * @param {object} event The pointer event.
       * @param {object} press The press.
       * @returns {boolean} Whether it may.
       */
      takes: /* @__PURE__ */ __name((event, press) => {
        from.current = press.from;
        return startsArea({
          pointer: event.pointerType,
          button: event.button,
          shift: event.shiftKey,
          other: event.ctrlKey || event.metaKey || event.altKey,
          tool: onRef.current,
          may: latest.current.may(),
          onmap: press.target.closest(PANE) !== null && !ownsPress(press.target)
        });
      }, "takes"),
      /**
       * Draw one that touches nothing yet.
       *
       * @param {object} press The press.
       * @returns {void}
       */
      begins: /* @__PURE__ */ __name(({ item }) => {
        latest.current.lands?.(item?.dataset.id ?? null);
        setTouched([]);
      }, "begins"),
      follows: aim,
      /**
       * Pick what it touches. Nothing else hears of it, nor of a press on the empty map with the tool on.
       *
       * @param {object} press The press.
       * @param {object} up Where it was let go of, and whether it travelled.
       * @returns {boolean} Whether its click is kept from everybody.
       */
      ends: /* @__PURE__ */ __name((press, up) => {
        if (!up.travelled) {
          return onRef.current && press.item === null;
        }
        aim(up.pointer);
        const picked = ids;
        clear();
        if (picked.length > 0) {
          latest.current.pick(picked);
        }
        return true;
      }, "ends"),
      drops: clear
    });
    presses.current = heard;
    return heard.release;
  }, [map, drawn, laid, place]);
  const active = useCallback(() => onRef.current || presses.current?.drawing() === true, []);
  return { offered, on, touched, turn: setWanted, active, layer, place };
}, "useArea");
export {
  useArea
};
//# sourceMappingURL=usearea.dev.js.map
