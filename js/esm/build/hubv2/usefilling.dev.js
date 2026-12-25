var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What fills the panel, the checker or a lens's list, and where the focus goes as they come and go (panelstate.ts decides the
 * rest).
 *
 * The focus is asked for with the change and given once it is drawn: what takes it, a heading or the name a list was left by,
 * is not there before.
 *
 * @module     local_dimensions/hubv2/usefilling
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PLAIN, afterSelection, withoutList } from "./panelstate";
const useFilling = /* @__PURE__ */ __name((places) => {
  const { heading, summary, listbutton, lensbutton } = places;
  const [content, setContent] = useState(PLAIN);
  const focus = useRef(null);
  const fromsummary = useRef(false);
  useLayoutEffect(() => {
    const place = focus.current;
    focus.current = null;
    if (place === "heading") {
      heading.current?.focus();
    } else if (place === "name") {
      const name = heading.current?.closest("section")?.querySelector(`[data-name="${content.trail?.name}"]`);
      (name ?? heading.current)?.focus();
    } else if (place === "opener") {
      ((fromsummary.current ? summary.current : null) ?? listbutton.current ?? lensbutton.current)?.focus();
    }
  }, [content, heading, summary, listbutton, lensbutton]);
  const open = useCallback((filling, options = {}) => {
    focus.current = options.quiet ? null : "heading";
    fromsummary.current = options.fromsummary === true;
    setContent({ filling, trail: null });
  }, []);
  const closeList = useCallback(() => {
    focus.current = "opener";
    setContent({ ...PLAIN });
  }, []);
  const leave = useCallback((trail) => setContent({ filling: "list", trail }), []);
  const back = useCallback(() => {
    focus.current = "name";
    setContent(({ trail }) => ({ filling: "list", trail }));
  }, []);
  const selected = useCallback((led) => setContent((current) => afterSelection(current, led)), []);
  const dropList = useCallback(() => setContent(withoutList), []);
  const clear = useCallback(() => setContent(PLAIN), []);
  const toggleList = useCallback(() => {
    if (content.filling === "list") {
      clear();
    } else if (content.filling === null && content.trail) {
      back();
    } else {
      open("list");
    }
  }, [content, clear, back, open]);
  return { content, open, toggleList, closeList, leave, back, selected, dropList, clear };
}, "useFilling");
const useEmptied = /* @__PURE__ */ __name(({ content, closeList, dropList }, emptied) => {
  useEffect(() => {
    if (!emptied) {
      return;
    }
    if (content.filling === "list" && document.activeElement?.closest('[data-region="lens"]')) {
      closeList();
    } else {
      dropList();
    }
  }, [emptied, content, closeList, dropList]);
}, "useEmptied");
export {
  useEmptied,
  useFilling
};
//# sourceMappingURL=usefilling.dev.js.map
