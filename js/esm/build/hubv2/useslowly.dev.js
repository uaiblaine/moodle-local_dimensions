var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What is worth saying of a wait: its words, once it has lasted a while. An answer that comes at once is not announced, or whoever
 * listens would hear of every branch that opens.
 *
 * @module     local_dimensions/hubv2/useslowly
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
const SLOW = 500;
const useSlowly = /* @__PURE__ */ __name((words) => {
  const [said, setSaid] = useState("");
  useEffect(() => {
    if (words === "") {
      return void 0;
    }
    const timer = window.setTimeout(() => setSaid(words), SLOW);
    return () => {
      window.clearTimeout(timer);
      setSaid("");
    };
  }, [words]);
  return said === words ? said : "";
}, "useSlowly");
export {
  SLOW,
  useSlowly
};
//# sourceMappingURL=useslowly.dev.js.map
