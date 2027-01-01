var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Whether the last thing pressed on the page was a key, for what is said of the keys to who uses them, as the browser's own
 * :focus-visible does for the ring. A key that only changes what another does is none, and neither is one typed in a field: a phone
 * has those too, and none of the others.
 *
 * Whoever shows it subscribes: the workspace itself is not drawn again for it.
 *
 * @module     local_dimensions/hubv2/uselastinput
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState, useSyncExternalStore } from "react";
import { CAPSULE } from "./focusreturn";
import { isTextField } from "./gestures";
const HELD = ["Shift", "Control", "Alt", "Meta"];
const GOES = ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Tab", "Enter", "Escape"];
const SHOWS = `${CAPSULE}, [data-region="link-search"], [data-region="made-list"], [data-region="sim-list"]`;
const useLastInput = /* @__PURE__ */ __name(() => {
  const [store] = useState(() => {
    let keys = false;
    const listeners = /* @__PURE__ */ new Set();
    return {
      /**
       * Whether it was a key.
       *
       * @returns {boolean} Whether it was.
       */
      keys: /* @__PURE__ */ __name(() => keys, "keys"),
      /**
       * Tell a listener of each change.
       *
       * @param {Function} listener The listener.
       * @returns {Function} Stops it.
       */
      subscribe: /* @__PURE__ */ __name((listener) => {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      }, "subscribe"),
      /**
       * Take what was pressed.
       *
       * @param {boolean} next Whether it was a key.
       * @returns {void}
       */
      take: /* @__PURE__ */ __name((next) => {
        if (next !== keys) {
          keys = next;
          listeners.forEach((listener) => listener());
        }
      }, "take")
    };
  });
  useEffect(() => {
    let pressing = false;
    const onKey = /* @__PURE__ */ __name((event) => {
      const typed = isTextField(event.target) && !GOES.includes(event.key);
      if (!HELD.includes(event.key) && !typed) {
        pressing = false;
        store.take(true);
      }
    }, "onKey");
    const onPointer = /* @__PURE__ */ __name((event) => {
      pressing = true;
      if (!event.target.closest?.(SHOWS)) {
        store.take(false);
      }
    }, "onPointer");
    const onClick = /* @__PURE__ */ __name((event) => {
      if (event.detail > 0 && pressing) {
        store.take(false);
      }
    }, "onClick");
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("click", onClick, true);
    };
  }, [store]);
  return store;
}, "useLastInput");
const useKeysLast = /* @__PURE__ */ __name((input) => useSyncExternalStore(input.subscribe, input.keys), "useKeysLast");
export {
  useKeysLast,
  useLastInput
};
//# sourceMappingURL=uselastinput.dev.js.map
