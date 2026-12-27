var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The imports whose window was closed while they went on.
 *
 * An import is one request, which ends with the page or with the server's answer, whatever the person looks at meanwhile: the tab
 * may be drawn again over another structure, so this is the page's and not a workspace's.
 *
 * What it made is told by the workspace that is on the page as it ends, which knows what it shows, and by the page when none is.
 *
 * Core never settles some requests. One is taken for lost after OUT_FOR, and said to be: its line would stay up for good.
 *
 * @module     local_dimensions/hubv2/importing
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useSyncExternalStore } from "react";
import { tellOnceFree } from "./untold";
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
const tellers = /* @__PURE__ */ new Set();
const tellImported = /* @__PURE__ */ __name((made, elsewhere) => tellOnceFree(() => {
  const teller = [...tellers].filter(({ here }) => here()).pop();
  if (teller) {
    teller.tell(made);
  } else {
    elsewhere();
  }
}), "tellImported");
const useImported = /* @__PURE__ */ __name((teller) => {
  const latest = useRef(teller);
  latest.current = teller;
  useEffect(() => {
    const mine = {
      /**
       * Whether this workspace is on the page.
       *
       * @returns {boolean} Whether it is.
       */
      here: /* @__PURE__ */ __name(() => latest.current.here(), "here"),
      /**
       * Tell of one.
       *
       * @param {object} made What it made.
       * @returns {void}
       */
      tell: /* @__PURE__ */ __name((made) => latest.current.tell(made), "tell")
    };
    tellers.add(mine);
    return () => {
      tellers.delete(mine);
    };
  }, []);
}, "useImported");
export {
  OUT_FOR,
  leaveImport,
  tellImported,
  useImported,
  useImporting
};
//# sourceMappingURL=importing.dev.js.map
