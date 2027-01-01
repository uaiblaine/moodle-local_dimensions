var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Brings the page to the map in a low window, once somebody has pressed for it: the view of the map, or another arrangement.
 *
 * What stands over the workspace takes all of such a window, a phone's that lies down, and a finger on the map moves the map and
 * not the page: who asked for the map would have a strip of it, and hardly anything beside it to scroll the page by. Not as the
 * page opens, which nobody asked for, and not for a key, whose button would leave the window with the focus on it: the page goes to
 * the map then as the focus does.
 *
 * @module     local_dimensions/hubv2/useshownmap
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { showPane } from "./scroller";
const showForKey = /* @__PURE__ */ __name((canvas, low, keys) => {
  if (canvas && low && keys) {
    showPane(canvas);
  }
}, "showForKey");
const showForPress = /* @__PURE__ */ __name((canvas, low, keys) => {
  if (canvas && low && !keys) {
    showPane(canvas);
  }
}, "showForPress");
const useShownMap = /* @__PURE__ */ __name((canvas, shows, low, keys) => {
  const shown = useRef(shows);
  const latest = useRef({ low, keys });
  latest.current = { low, keys };
  useEffect(() => {
    const came = shown.current !== shows;
    shown.current = shows;
    if (came && shows !== null && canvas.current && latest.current.low && !latest.current.keys()) {
      showPane(canvas.current);
    }
  }, [canvas, shows]);
}, "useShownMap");
export {
  showForKey,
  showForPress,
  useShownMap
};
//# sourceMappingURL=useshownmap.dev.js.map
