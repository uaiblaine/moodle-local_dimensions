var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Whether somebody has the map in their hand: a button or a finger down on it, or the wheel turning over it.
 *
 * Heard on the map's own box, and not from React Flow, which says nothing of a drag of the overview map.
 *
 * @module     local_dimensions/hubv2/usehand
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef } from "react";
const LET_GO = 200;
const useHand = /* @__PURE__ */ __name((canvas, drawn, onRest) => {
  const held = useRef(false);
  const rest = useRef(onRest);
  rest.current = onRest;
  useEffect(() => {
    const box = canvas.current;
    if (!drawn || !box) {
      return void 0;
    }
    let pressed = false;
    let timer = 0;
    const letGo = /* @__PURE__ */ __name(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        held.current = false;
        rest.current();
      }, LET_GO);
    }, "letGo");
    const press = /* @__PURE__ */ __name(() => {
      window.clearTimeout(timer);
      pressed = true;
      held.current = true;
    }, "press");
    const release = /* @__PURE__ */ __name(() => {
      if (pressed) {
        pressed = false;
        letGo();
      }
    }, "release");
    const turn = /* @__PURE__ */ __name(() => {
      held.current = true;
      if (!pressed) {
        letGo();
      }
    }, "turn");
    const quiet = { capture: true, passive: true };
    box.addEventListener("pointerdown", press, quiet);
    box.addEventListener("wheel", turn, quiet);
    window.addEventListener("pointerup", release, quiet);
    window.addEventListener("pointercancel", release, quiet);
    return () => {
      window.clearTimeout(timer);
      held.current = false;
      box.removeEventListener("pointerdown", press, quiet);
      box.removeEventListener("wheel", turn, quiet);
      window.removeEventListener("pointerup", release, quiet);
      window.removeEventListener("pointercancel", release, quiet);
    };
  }, [canvas, drawn]);
  return useCallback(() => held.current, []);
}, "useHand");
export {
  useHand
};
//# sourceMappingURL=usehand.dev.js.map
