var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Which pane the person last acted in, and which one the selected item's toolbar is pinned in.
 *
 * The first is where the focus goes when what had it is gone, and where a finding is shown. The tree, the map and the dock follow
 * each other in the Tab order, so Tab crosses the map on its way from the tree to the dock: a pane that Tab brings the focus to has
 * the toolbar, but was not acted in until a key or a press does something there.
 *
 * @module     local_dimensions/hubv2/uselastpane
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef, useState } from "react";
const PASSING = ["Tab", "Shift", "Control", "Alt", "AltGraph", "Meta"];
const useLastPane = /* @__PURE__ */ __name(() => {
  const last = useRef(null);
  const [acted, setActed] = useState(null);
  const tabbing = useRef(false);
  useEffect(() => {
    const onDown = /* @__PURE__ */ __name((event) => {
      tabbing.current = event.key === "Tab";
    }, "onDown");
    const onUp = /* @__PURE__ */ __name(() => {
      tabbing.current = false;
    }, "onUp");
    document.addEventListener("keydown", onDown, true);
    document.addEventListener("keyup", onUp, true);
    document.addEventListener("pointerdown", onUp, true);
    return () => {
      document.removeEventListener("keydown", onDown, true);
      document.removeEventListener("keyup", onUp, true);
      document.removeEventListener("pointerdown", onUp, true);
    };
  }, []);
  const act = useCallback((pane) => {
    last.current = pane;
    setActed(pane);
  }, []);
  const arrive = useCallback((pane) => {
    if (tabbing.current) {
      setActed(pane);
    } else {
      act(pane);
    }
  }, [act]);
  const press = useCallback((pane, key) => {
    if (!PASSING.includes(key)) {
      last.current = pane;
    }
  }, []);
  return { last, acted, act, arrive, press };
}, "useLastPane");
export {
  useLastPane
};
//# sourceMappingURL=uselastpane.dev.js.map
