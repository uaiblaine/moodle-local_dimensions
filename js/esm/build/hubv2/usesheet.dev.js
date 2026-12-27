var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Whether the panel's sheet is up, on a workspace too narrow for the panel at its side, and where the focus goes as it rises and
 * as it goes down.
 *
 * A press asks for it, never a selection: the peek, "See the details" in an item's menu, or whatever fills the panel. It goes down
 * by the person, or because something in it led to a competency, or because what filled it is over, or with the width that had
 * asked for it.
 *
 * What it leads to may still have to be read. It goes down as the competency is selected and not as it is pressed, so that the
 * focus is never on nothing meanwhile; and a person who puts it down before that, or opens it again, has gone elsewhere: the answer
 * takes them nowhere (`onAway`).
 *
 * @module     local_dimensions/hubv2/usesheet
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
const DOWN = { open: false, how: "name", item: null };
const OPENERS = { list: "legend", checker: "view", picks: "stop" };
const landing = /* @__PURE__ */ __name((state, why, over) => {
  switch (why) {
    case "down":
      return state.item === null ? { to: "foot" } : { to: "item", key: state.item };
    case "ended":
      return { to: over === null ? "foot" : OPENERS[over] };
    case "led":
      return { to: "item", key: null };
    default:
      return null;
  }
}, "landing");
let told = false;
const tellsWay = /* @__PURE__ */ __name(() => {
  const first = !told;
  told = true;
  return first;
}, "tellsWay");
const forgetWay = /* @__PURE__ */ __name(() => {
  told = false;
}, "forgetWay");
const useSheet = /* @__PURE__ */ __name((stacked, host) => {
  const [state, setState] = useState(DOWN);
  const now = useRef(DOWN);
  const landed = useRef(null);
  const narrow = useRef(stacked);
  narrow.current = stacked;
  const box = useRef(null);
  const put = useCallback((next) => {
    now.current = next;
    setState(next);
  }, []);
  const raise = useCallback((how, item = null) => {
    if (!narrow.current) {
      return;
    }
    host.current?.onAway();
    landed.current = null;
    put({ open: true, how, item });
  }, [host, put]);
  const lower = useCallback((why, over = null, itself = false) => {
    if (!now.current.open) {
      return;
    }
    if (why === "down" || why === "ended" && !itself) {
      host.current?.onAway();
    }
    landed.current = landing(now.current, why, over);
    put(DOWN);
  }, [host, put]);
  useEffect(() => {
    if (!stacked) {
      lower("turned");
    }
  }, [stacked, lower]);
  const first = useMemo(() => ({
    /**
     * What takes the focus as it rises, asked as it does. What was given it with the change keeps it.
     *
     * @returns {HTMLElement|null} The element.
     */
    get current() {
      const active = document.activeElement;
      if (active instanceof HTMLElement && box.current?.contains(active)) {
        return active;
      }
      const { how } = now.current;
      const places = host.current;
      const asked = { name: places?.name, filled: places?.heading, summary: places?.summary }[how]?.();
      return asked ?? places?.name() ?? places?.heading() ?? null;
    }
  }), [host]);
  const back = useCallback(() => {
    const place = landed.current;
    landed.current = null;
    if (place !== null) {
      host.current?.land(place);
    }
  }, [host]);
  const open = state.open && stacked;
  return { open, layer: open ? state : null, raise, lower, first, back, box };
}, "useSheet");
export {
  DOWN,
  forgetWay,
  landing,
  tellsWay,
  useSheet
};
//# sourceMappingURL=usesheet.dev.js.map
