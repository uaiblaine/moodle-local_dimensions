var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * A press on an item of a pane while a press links two (uselinkmode.ts), for a hand that does not stay still: let go of on the item
 * it began on, or anywhere before QUICK has passed, it is a press on that item however far it went. Two presses are the way of
 * linking for whom a drag is hard.
 *
 * On the map one that leaves its card draws a line (useconnector.ts), and never before: a hand that trembles on a card would have
 * it flicker, and whoever was chosen let go of for a moment.
 *
 * It keeps the map where it is, which would go with the pointer from a card; a finger moves the map as ever, and its press is the
 * click the browser makes of it. A press that did not travel is that click too, so there is one way in for a mouse, a finger and
 * what presses for somebody.
 *
 * @module     local_dimensions/hubv2/uselinkpress
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { ownsPress, withinReach } from "./gestures";
import { hearPresses } from "./mappress";
import { QUICK } from "./usetreedrag";
const isIn = /* @__PURE__ */ __name(({ x, y }, element, round) => {
  const { left, right, top, bottom } = element.getBoundingClientRect();
  return x >= left - round && x <= right + round && y >= top - round && y <= bottom + round;
}, "isIn");
const useLinkPress = /* @__PURE__ */ __name((pane, on, items) => {
  const latest = useRef(items);
  latest.current = items;
  useEffect(() => {
    const box = pane.current;
    if (!on || !box) {
      return void 0;
    }
    let [left, draws] = [false, false];
    let stood = { left: 0, top: 0 };
    const isHome = /* @__PURE__ */ __name((pointer, item) => isIn(pointer, item, latest.current.round?.() ?? 0), "isHome");
    const stop = /* @__PURE__ */ __name(() => {
      const was = draws;
      [left, draws] = [false, false];
      return was;
    }, "stop");
    return hearPresses(box, {
      item: latest.current.item,
      /**
       * Take one on an item, by the main button of a mouse or a pen; what has a press of its own keeps it.
       *
       * @param {object} event The pointer event.
       * @param {object} press The press.
       * @returns {boolean} Whether it is one.
       */
      takes: /* @__PURE__ */ __name(({ pointerType, button, ctrlKey, metaKey }, { item, target }) => {
        stood = item?.getBoundingClientRect() ?? stood;
        return pointerType !== "touch" && button === 0 && !ctrlKey && !metaKey && item !== null && latest.current.idOf(item) !== null && !ownsPress(target);
      }, "takes"),
      /**
       * Have the items at their places as the pointer sets out from one, or it would go from under it.
       *
       * @param {object} press The press.
       * @returns {void}
       */
      begins: /* @__PURE__ */ __name(({ item }) => {
        if (item) {
          latest.current.lands?.(item);
        }
      }, "begins"),
      /**
       * Draw a line once the pointer is off the item.
       *
       * @param {object} pointer The pointer.
       * @param {object} press The press.
       * @returns {void}
       */
      follows: /* @__PURE__ */ __name((pointer, { item }) => {
        const { line, idOf, lands } = latest.current;
        if (!line || item === null) {
          return;
        }
        if (!left && !isHome(pointer, item)) {
          lands?.(item);
          const now = item.getBoundingClientRect();
          left = true;
          draws = line.begin(idOf(item), pointer, !withinReach(
            { x: stood.left, y: stood.top },
            { x: now.left, y: now.top }
          ));
        }
        if (draws) {
          line.follow(pointer);
        }
      }, "follows"),
      /**
       * Press the item, when the press was meant for it, or end the line.
       *
       * @param {object} press The press.
       * @param {object} up Where and when it was let go of, and whether it travelled.
       * @returns {boolean} Whether its click is kept from everybody.
       */
      ends: /* @__PURE__ */ __name(({ item, at }, up) => {
        if (!up.travelled || item === null) {
          return false;
        }
        const { line, idOf } = latest.current;
        const id = idOf(item);
        const drawn = stop();
        if (drawn && up.at - at >= QUICK && line?.strayed(up.pointer)) {
          line.drop();
        } else if (id !== null && (up.at - at < QUICK || isHome(up.pointer, item))) {
          if (drawn) {
            line?.drop();
          }
          latest.current.press(id, { ...up.pointer, at: up.at });
        } else if (drawn) {
          line?.end(up.pointer);
        }
        return true;
      }, "ends"),
      /**
       * Give the line up.
       *
       * @returns {void}
       */
      drops: /* @__PURE__ */ __name(() => {
        if (stop()) {
          latest.current.line?.drop();
        }
      }, "drops")
    }).release;
  }, [pane, on]);
}, "useLinkPress");
export {
  useLinkPress
};
//# sourceMappingURL=uselinkpress.dev.js.map
