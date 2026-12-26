var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the workspace says to assistive technology, through its one live region.
 *
 * A live region is read when its text changes: the same words twice, as when the same field is set again on the same competencies,
 * would be heard once. They are taken away first then, and come back in the next frame.
 *
 * @module     local_dimensions/hubv2/useannouncer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef, useState } from "react";
const useAnnouncer = /* @__PURE__ */ __name(() => {
  const [words, setWords] = useState("");
  const last = useRef("");
  const frame = useRef(0);
  const announce = useCallback((message) => {
    window.cancelAnimationFrame(frame.current);
    if (message !== "" && message === last.current) {
      setWords("");
      frame.current = window.requestAnimationFrame(() => setWords(message));
      return;
    }
    last.current = message;
    setWords(message);
  }, []);
  useEffect(() => () => window.cancelAnimationFrame(frame.current), []);
  return { words, announce };
}, "useAnnouncer");
export {
  useAnnouncer
};
//# sourceMappingURL=useannouncer.dev.js.map
