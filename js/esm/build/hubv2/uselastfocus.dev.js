var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Which card of the map had the focus last, once it has gone elsewhere too. A dialogue, the commands or the list of the keys give
 * it back to the element that had it as they opened: had a large map let go of that meanwhile, the selected card would have it, and
 * the next key would act on another competency.
 *
 * It is the one the focus is on still while the Tab stop waits for another card to be made: a key held meanwhile is heard there.
 *
 * @module     local_dimensions/hubv2/uselastfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
import { CARD_NODE } from "./usefingers";
const useLastFocus = /* @__PURE__ */ __name((canvas) => {
  const [last, setLast] = useState(null);
  useEffect(() => {
    const box = canvas.current;
    const note = /* @__PURE__ */ __name(({ target }) => {
      const key = target.closest(CARD_NODE)?.dataset.id;
      if (key !== void 0) {
        setLast(key);
      }
    }, "note");
    box?.addEventListener("focusin", note);
    return () => box?.removeEventListener("focusin", note);
  }, [canvas]);
  return last;
}, "useLastFocus");
export {
  useLastFocus
};
//# sourceMappingURL=uselastfocus.dev.js.map
