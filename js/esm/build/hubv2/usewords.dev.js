var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Whether the words of the map's tools have room beside their icons (the Design System's canvas toolbar): they go together, once
 * the toolbar with them is wider than the map.
 *
 * It is the toolbar that is measured, with its words in it, since how wide those are is the language's, the arrangement's and the
 * size of text the person reads with. That is before it is painted, so nobody sees it over the map's edge. Where they had no
 * room, how much they take is kept in the text's own measure, and they are tried again as soon as there is as much.
 *
 * @module     local_dimensions/hubv2/usewords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
const TOOLS = ".local-dimensions-hubv2-maptools";
const textSize = /* @__PURE__ */ __name(() => parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16, "textSize");
const overflowOf = /* @__PURE__ */ __name((tools) => {
  const boxes = [...tools.children].map((child) => child.getBoundingClientRect());
  const { paddingLeft, paddingRight } = window.getComputedStyle(tools);
  return Math.max(...boxes.map(({ right }) => right)) - Math.min(...boxes.map(({ left }) => left)) + (parseFloat(paddingLeft) || 0) + (parseFloat(paddingRight) || 0) - tools.clientWidth;
}, "overflowOf");
const useWords = /* @__PURE__ */ __name((foot, low, words) => {
  const [fits, setFits] = useState(true);
  const needs = useRef({ words, room: 0 });
  const measure = /* @__PURE__ */ __name(() => {
    const tools = foot.current?.querySelector(TOOLS);
    const room = foot.current?.parentElement?.clientWidth ?? 0;
    if (low || !tools || room === 0) {
      return;
    }
    if (needs.current.words !== words) {
      needs.current = { words, room: 0 };
    }
    const over = overflowOf(tools);
    if (fits && over > 1) {
      needs.current.room = (room + over) / textSize();
      setFits(false);
    } else if (!fits && room / textSize() >= needs.current.room) {
      setFits(true);
    }
  }, "measure");
  const latest = useRef(measure);
  latest.current = measure;
  const held = useRef("");
  useLayoutEffect(() => {
    const tools = foot.current?.querySelector(TOOLS);
    const holds = [words, low, fits, tools?.children.length, tools?.textContent].join("\n");
    if (held.current !== holds) {
      held.current = holds;
      latest.current();
    }
  });
  useEffect(() => {
    const [box, tools] = [foot.current?.parentElement, foot.current?.querySelector(TOOLS)];
    if (!box || !tools) {
      return void 0;
    }
    const observer = new ResizeObserver(() => latest.current());
    [box, tools, ...tools.children].forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [foot, words, low]);
  return !low && fits;
}, "useWords");
export {
  useWords
};
//# sourceMappingURL=usewords.dev.js.map
