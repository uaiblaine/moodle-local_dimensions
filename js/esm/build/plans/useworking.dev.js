var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Whether anything that was asked for is being written still: what draws the tab anew waits for it, or nobody would be told how it
 * ended.
 *
 * @module     local_dimensions/plans/useworking
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useMemo, useRef, useState } from "react";
const useWorking = /* @__PURE__ */ __name(() => {
  const [count, setCount] = useState(0);
  const now = useRef(0);
  const ways = useMemo(() => {
    const step = /* @__PURE__ */ __name((step2) => {
      now.current += step2;
      setCount(now.current);
    }, "step");
    return {
      /**
       * Whether anything is being written.
       *
       * @returns {boolean} Whether it is.
       */
      busy: /* @__PURE__ */ __name(() => now.current > 0, "busy"),
      /**
       * Count a task.
       *
       * @param {Promise} task It.
       * @returns {Promise} It.
       */
      hold: /* @__PURE__ */ __name((task) => {
        step(1);
        return task.finally(() => step(-1));
      }, "hold")
    };
  }, []);
  return { working: count > 0, ...ways };
}, "useWorking");
export {
  useWorking
};
//# sourceMappingURL=useworking.dev.js.map
