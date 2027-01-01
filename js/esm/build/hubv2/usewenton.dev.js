var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
/**
 * Whoever waits for something that will take the focus, and goes elsewhere meanwhile: it is theirs no more from then on, however
 * long it takes and wherever the focus is by the time it comes. What they type is for where they are, and on a card its letters
 * are commands.
 *
 * A layer that closes as the wait begins gives the focus back first: who waits is where they are once that is drawn.
 *
 * @module     local_dimensions/hubv2/usewenton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
const useWentOn = /* @__PURE__ */ __name((waits, went) => {
  const latest = useRef({ waits, went });
  latest.current = { waits, went };
  const from = useRef(null);
  useEffect(() => {
    const onFocus = /* @__PURE__ */ __name(({ target }) => {
      if (from.current && target !== from.current.had && latest.current.waits()) {
        from.current = null;
        latest.current.went();
      }
    }, "onFocus");
    document.addEventListener("focusin", onFocus);
    return () => document.removeEventListener("focusin", onFocus);
  }, []);
  useEffect(() => {
    from.current = waits() ? from.current ?? { had: document.activeElement } : null;
  });
}, "useWentOn");
export {
  useWentOn
};
//# sourceMappingURL=usewenton.dev.js.map
