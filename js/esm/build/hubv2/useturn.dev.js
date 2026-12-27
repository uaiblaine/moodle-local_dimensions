var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Gives the focus on as the workspace turns narrow or wide, or as a view waits no longer for what was typed in the one before it,
 * and closes what lost its button (turn.ts has the table).
 *
 * What had the focus is noted as the workspace is drawn, before what goes is taken from the page: the browser says nothing of a
 * focus that a drawing takes away. Where it stood is noted with it: a button may go alone from a pane that stays, and once it is
 * out of the page nothing tells whose it was. What a row's toolbar has room for is measured after the width, and followed as well.
 * A press on another view leaves the focus on the press, so nothing is asked of it here.
 *
 * @module     local_dimensions/hubv2/useturn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useLayoutEffect, useRef } from "react";
import { afterTurn, layerAfterTurn, menuAfterTurn, spotOf } from "./turn";
const drawn = /* @__PURE__ */ __name((element) => element.isConnected && element.checkVisibility?.() !== false, "drawn");
const hadNow = /* @__PURE__ */ __name(() => {
  const element = document.activeElement;
  const item = element?.closest("[data-key], .react-flow__node");
  return { element, spot: spotOf(element), item: item?.dataset.key ?? item?.dataset.id ?? null };
}, "hadNow");
const useTurn = /* @__PURE__ */ __name((options) => {
  const { stacked, layout, room } = options;
  const latest = useRef(options);
  latest.current = options;
  const had = useRef(null);
  had.current = hadNow();
  const before = useRef(stacked);
  useLayoutEffect(() => {
    const { barlayer, onLayer, menu, closeMenu, focus } = latest.current;
    const turned = before.current !== stacked;
    before.current = stacked;
    const menued = menuAfterTurn(menu());
    if (menued !== null) {
      closeMenu();
    }
    const layered = turned ? layerAfterTurn(barlayer, stacked) : "stays";
    if (layered !== "stays") {
      onLayer(null);
    }
    const active = document.activeElement;
    const { element: gone = null, spot = "other", item = null } = had.current ?? {};
    if (menued !== null) {
      focus("item", menued);
    } else if (layered !== "stays" && layered !== null) {
      focus(layered, null);
    } else if ((active === null || active === document.body || !drawn(active)) && gone && gone !== document.body) {
      if (drawn(gone)) {
        gone.focus({ preventScroll: true });
        return;
      }
      const target = afterTurn(spot, stacked);
      if (target !== null) {
        focus(target, item);
      }
    }
  }, [stacked, layout, room]);
}, "useTurn");
export {
  useTurn
};
//# sourceMappingURL=useturn.dev.js.map
