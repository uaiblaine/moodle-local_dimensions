var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
/**
 * What the page says once the person has stopped waiting for something: held back until no window is open and the tab is not being
 * drawn again.
 *
 * Said before, it would be said in vain. A message goes to the last region there is for one, which is the window's, and goes with
 * the window; one in the workspace would stand behind the window, in what nothing reaches; and a tab that is drawn again takes its
 * workspace's message with it. They are told in the order they came in.
 *
 * @module     local_dimensions/hubv2/untold
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { isAnyOpen, onLastClosed } from "./dialogstack";
const due = [];
let drawing = null;
const isDrawing = /* @__PURE__ */ __name(() => drawing !== null && (drawing.begun || drawing.asked()), "isDrawing");
const settle = /* @__PURE__ */ __name(() => {
  while (due.length > 0 && !isAnyOpen() && !isDrawing()) {
    due.shift()?.();
  }
}, "settle");
onLastClosed(settle);
const tellOnceFree = /* @__PURE__ */ __name((tell) => {
  due.push(tell);
  settle();
}, "tellOnceFree");
const announceDrawing = /* @__PURE__ */ __name((asked) => {
  const mine = { begun: false, asked };
  drawing = mine;
  return {
    /**
     * It is being drawn.
     *
     * @returns {void}
     */
    begin: /* @__PURE__ */ __name(() => {
      mine.begun = true;
    }, "begin"),
    /**
     * It is over.
     *
     * @returns {void}
     */
    end: /* @__PURE__ */ __name(() => {
      if (drawing === mine) {
        drawing = null;
      }
      settle();
    }, "end")
  };
}, "announceDrawing");
export {
  announceDrawing,
  tellOnceFree
};
//# sourceMappingURL=untold.dev.js.map
