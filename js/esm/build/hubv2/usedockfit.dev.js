var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Whether the bulk dock's actions have room on one line.
 *
 * No width is written anywhere, since the words of two languages differ: what the whole row takes is measured while it is drawn,
 * before it is painted, and kept to know when there is room for it again.
 *
 * @module     local_dimensions/hubv2/usedockfit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useLayoutEffect, useRef, useState } from "react";
const useDockFit = /* @__PURE__ */ __name((row, asked = true) => {
  const [narrow, setNarrow] = useState(false);
  const whole = useRef(0);
  useLayoutEffect(() => {
    const element = row.current;
    const box = element?.parentElement;
    if (!asked || !element || !box) {
      return void 0;
    }
    const fit = /* @__PURE__ */ __name(() => {
      const [style, around] = [window.getComputedStyle(element), window.getComputedStyle(box)];
      if (!narrow) {
        const buttons = [...element.children];
        whole.current = buttons.reduce((sum, button) => sum + button.offsetWidth, 0) + (parseFloat(style.columnGap) || 0) * Math.max(0, buttons.length - 1);
      }
      const room = box.clientWidth - (parseFloat(around.paddingLeft) || 0) - (parseFloat(around.paddingRight) || 0);
      setNarrow(whole.current > room);
    }, "fit");
    fit();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
    observer?.observe(box);
    return () => observer?.disconnect();
  }, [row, narrow, asked]);
  return narrow;
}, "useDockFit");
export {
  useDockFit
};
//# sourceMappingURL=usedockfit.dev.js.map
