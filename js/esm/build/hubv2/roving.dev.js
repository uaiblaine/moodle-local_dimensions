var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * One pane's roving tabindex: the item that carries tabindex 0, whether the focus is on one of the
 * pane's items, and moving the focus to an item once it is drawn.
 *
 * The stop moves at once and the focus with it when the item is already in the DOM, so a key
 * repeated faster than React renders still walks one item a press: the next press reads the stop
 * (activeRef), not the element the browser last focused. There is always one: for as long as the stop is an item that the pane
 * does not have, the one it is entered at carries it, and it is the stop again once nobody waits for the other.
 *
 * An item not drawn yet (a page just loaded,
 * a node React Flow places a frame later) is focused on the next frames, under Moodle's pending
 * counter so that Behat waits for it; not once the focus has gone elsewhere meanwhile, as to the toolbar of a line that
 * opened on the map. Where the stop goes after a change is selection.nextStop().
 *
 * The pane is brought to the item before that is looked for: a large map makes only the cards in sight, and one that is asked for
 * first would never come. Until it has come the focus is where it was, on an item that such a map has to keep (keepdrawn.ts).
 *
 * @module     local_dimensions/hubv2/roving
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FRAMEWORK_ID } from "./graph";
import { stayedPut } from "./focusreturn";
import { entryKey } from "./keynav";
import { notifyError } from "./amd";
import { track } from "./pending";
import { nextStop } from "./selection";
const FRAMES = 30;
const useRoving = /* @__PURE__ */ __name((options) => {
  const { order, tree, selected } = options;
  const [active, setActive] = useState(FRAMEWORK_ID);
  const activeRef = useRef(FRAMEWORK_ID);
  const inside = useRef(false);
  const own = useRef(false);
  const last = useRef(null);
  const leaves = useRef(null);
  const handed = useRef(null);
  const previous = useRef(order);
  const latest = useRef(options);
  latest.current = options;
  const frame = useRef(0);
  const settle = useRef(null);
  const entry = useRef(null);
  const makeActive = useCallback((key) => {
    if (activeRef.current !== key) {
      activeRef.current = key;
      setActive(key);
    }
  }, []);
  const standAt = useCallback((key) => {
    if (!inside.current) {
      entry.current = key;
      makeActive(key);
    }
  }, [makeActive]);
  const giveUp = useCallback(() => {
    window.cancelAnimationFrame(frame.current);
    settle.current?.();
    settle.current = null;
  }, []);
  const focusKey = useCallback((key, flag = true) => {
    makeActive(key);
    giveUp();
    let brought = false;
    const attempt = /* @__PURE__ */ __name(() => {
      if (activeRef.current !== key) {
        return true;
      }
      brought = brought || (latest.current.beforeFocus?.(key, flag) ?? true);
      const element = latest.current.find(key);
      if (!element) {
        return false;
      }
      own.current = true;
      element.focus({ preventScroll: true });
      own.current = false;
      return true;
    }, "attempt");
    if (attempt()) {
      return;
    }
    const had = document.activeElement;
    track("focus", new Promise((resolve) => {
      settle.current = resolve;
      let frames = 0;
      const retry = /* @__PURE__ */ __name(() => {
        if (!stayedPut(had, document.activeElement) || attempt() || ++frames >= FRAMES) {
          const { order: walk, tree: current, selected: chosen } = latest.current;
          if (!walk.some((item) => item.key === activeRef.current)) {
            makeActive(entryKey(current, walk, chosen));
          }
          resolve();
          return;
        }
        frame.current = window.requestAnimationFrame(retry);
      }, "retry");
      frame.current = window.requestAnimationFrame(retry);
    })).catch(notifyError);
  }, [makeActive, giveUp]);
  useEffect(() => {
    entry.current = null;
  }, [selected]);
  useEffect(() => {
    const before = previous.current;
    previous.current = order;
    if (!inside.current && order.some((item) => item.key === entry.current)) {
      return;
    }
    const stop = nextStop(before, order, tree, selected, activeRef.current, inside.current);
    if (stop.refocus) {
      const focused = document.activeElement;
      const container = latest.current.container.current;
      if (!focused || focused === document.body || container && container.contains(focused)) {
        leaves.current = handed.current?.to === last.current ? handed.current?.from ?? null : last.current;
        focusKey(stop.key, true);
        return;
      }
      inside.current = false;
    }
    makeActive(stop.key);
  }, [order, tree, selected, focusKey, makeActive]);
  useEffect(() => giveUp, [giveUp]);
  const onFocus = useCallback((event) => {
    const element = event.target.closest(latest.current.item);
    if (!element || !event.currentTarget.contains(element)) {
      return;
    }
    handed.current = own.current && leaves.current ? { from: leaves.current, to: element } : null;
    [last.current, leaves.current] = [element, null];
    entry.current = null;
    const came = !inside.current && !own.current && event.target === element;
    inside.current = true;
    const key = latest.current.keyOf(element);
    if (key !== void 0) {
      makeActive(key);
      if (came && element.matches(":focus-visible")) {
        latest.current.onEnter?.(key);
      }
    }
  }, [makeActive]);
  const onBlur = useCallback((event) => {
    const next = event.relatedTarget;
    if (next === null) {
      return;
    }
    if (event.currentTarget.contains(next) && next.closest(latest.current.item)) {
      return;
    }
    inside.current = false;
    const { tree: current, order: walk, selected: chosen } = latest.current;
    makeActive(entryKey(current, walk, chosen));
  }, [makeActive]);
  const carries = useMemo(
    () => order.some((item) => item.key === active) ? active : entryKey(tree, order, selected),
    [order, active, tree, selected]
  );
  return { active: carries, activeRef, inside, handed, focusKey, standAt, onFocus, onBlur };
}, "useRoving");
export {
  useRoving
};
//# sourceMappingURL=roving.dev.js.map
