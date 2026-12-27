var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Gives the focus on as the workspace turns narrow or wide, or as a view waits no longer for what was typed in the one before it,
 * and closes what lost its button (turn.ts has the table).
 *
 * What had the focus is noted as the workspace is drawn, before what goes is taken from the page: the browser says nothing of a
 * focus that a drawing takes away. A press on another view leaves the focus on the press, so nothing is asked of it here.
 *
 * @module     local_dimensions/hubv2/useturn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useLayoutEffect, useRef } from "react";
import { afterTurn, layerAfterTurn, spotOf } from "./turn";
const useTurn = /* @__PURE__ */ __name((options) => {
  const { stacked, layout } = options;
  const latest = useRef(options);
  latest.current = options;
  const had = useRef(null);
  had.current = document.activeElement;
  const before = useRef(stacked);
  useLayoutEffect(() => {
    const { barlayer, onLayer, closeMenu, focus } = latest.current;
    const turned = before.current !== stacked;
    before.current = stacked;
    const menued = closeMenu();
    const layered = turned ? layerAfterTurn(barlayer, stacked) : "stays";
    if (layered !== "stays") {
      onLayer(null);
    }
    const active = document.activeElement;
    const gone = had.current;
    if (menued !== null) {
      focus("item", menued);
    } else if (layered !== "stays" && layered !== null) {
      focus(layered, null);
    } else if ((active === null || active === document.body) && gone && gone !== document.body) {
      if (gone.isConnected) {
        gone.focus({ preventScroll: true });
        return;
      }
      const target = afterTurn(spotOf(gone), stacked);
      const item = gone.closest("[data-key], .react-flow__node");
      if (target !== null) {
        focus(target, item?.dataset.key ?? item?.dataset.id ?? null);
      }
    }
  }, [stacked, layout]);
}, "useTurn");
export {
  useTurn
};
//# sourceMappingURL=useturn.dev.js.map
