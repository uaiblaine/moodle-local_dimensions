var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The imports whose window was closed while they went on.
 *
 * An import is one request, which ends with the page or with the server's answer, whatever the person looks at meanwhile: the tab
 * may be drawn again over another structure, so this is the page's and not a workspace's.
 *
 * Core never settles some requests. One is taken for lost after OUT_FOR, and said to be: its line would stay up for good.
 *
 * @module     local_dimensions/hubv2/importing
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useSyncExternalStore } from "react";
const OUT_FOR = 6e5;
let out = 0;
const listeners = /* @__PURE__ */ new Set();
const count = /* @__PURE__ */ __name((by) => {
  out += by;
  listeners.forEach((listener) => listener());
}, "count");
const leaveImport = /* @__PURE__ */ __name((lost) => {
  let over = false;
  let timer = 0;
  const end = /* @__PURE__ */ __name(() => {
    if (!over) {
      over = true;
      window.clearTimeout(timer);
      count(-1);
    }
  }, "end");
  timer = window.setTimeout(() => {
    end();
    lost();
  }, OUT_FOR);
  count(1);
  return end;
}, "leaveImport");
const subscribe = /* @__PURE__ */ __name((listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}, "subscribe");
const useImporting = /* @__PURE__ */ __name(() => useSyncExternalStore(subscribe, () => out > 0), "useImporting");
export {
  OUT_FOR,
  leaveImport,
  useImporting
};
//# sourceMappingURL=importing.dev.js.map
