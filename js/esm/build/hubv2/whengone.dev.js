var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What waits for a layer to be out of the page.
 *
 * A dialogue gives the focus back as it goes (Dialog.tsx). What follows its closing, another dialogue, an editor, a row that leaves
 * the tree, has to come after that, or the focus would be given back to what it was taken from, or to what is no longer there.
 *
 * @module     local_dimensions/hubv2/whengone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
const useWhenGone = /* @__PURE__ */ __name((layer) => {
  const waiting = useRef([]);
  useEffect(() => {
    if (layer === null) {
      waiting.current.splice(0).forEach((go) => go());
    }
  }, [layer]);
  useEffect(() => () => waiting.current.splice(0).forEach((go) => go()), []);
  return () => new Promise((resolve) => {
    waiting.current.push(resolve);
  });
}, "useWhenGone");
const useClosedOver = /* @__PURE__ */ __name((missing, close) => {
  const latest = useRef(close);
  latest.current = close;
  useEffect(() => {
    if (missing) {
      latest.current();
    }
  }, [missing]);
}, "useClosedOver");
export {
  useClosedOver,
  useWhenGone
};
//# sourceMappingURL=whengone.dev.js.map
