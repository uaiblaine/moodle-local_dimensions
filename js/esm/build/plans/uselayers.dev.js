var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What is open over the workspace and its own: a list of the bar, a menu, the list of the keys, the window of where a competency is
 * used, or the one of its position. One of them at a time: what opens closes the one before, and what closes closes itself alone,
 * since another may have been opened by the same press.
 *
 * A width that changes takes the menus and the lists of the bar away with what they hang from.
 *
 * The questions (PlaceQuestion.tsx, usequestion.ts) and a narrow page's sheet are layers besides these, each its own.
 *
 * @module     local_dimensions/plans/uselayers
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useMemo, useRef, useState } from "react";
const useLayers = /* @__PURE__ */ __name((stacked, others) => {
  const [layer, setLayer] = useState(null);
  const now = useRef(null);
  const ways = useMemo(() => {
    const put = /* @__PURE__ */ __name((next) => {
      now.current = next;
      setLayer(next);
    }, "put");
    return {
      /**
       * Open one.
       *
       * @param {object} next It.
       * @returns {void}
       */
      open: /* @__PURE__ */ __name((next) => {
        others.current();
        put(next);
      }, "open"),
      /**
       * Close one.
       *
       * @param {string} kind Of which kind, any when not said.
       * @returns {void}
       */
      close: /* @__PURE__ */ __name((kind) => {
        if (now.current !== null && (kind === void 0 || now.current.kind === kind)) {
          put(null);
        }
      }, "close"),
      /**
       * Whether one is open.
       *
       * @returns {boolean} Whether it is.
       */
      isOpen: /* @__PURE__ */ __name(() => now.current !== null, "isOpen")
    };
  }, [others]);
  const was = useRef(stacked);
  useEffect(() => {
    if (was.current !== stacked) {
      was.current = stacked;
      ["bar", "list", "work"].forEach(ways.close);
    }
  }, [stacked, ways]);
  return useMemo(() => ({ layer, ...ways }), [layer, ways]);
}, "useLayers");
export {
  useLayers
};
//# sourceMappingURL=uselayers.dev.js.map
