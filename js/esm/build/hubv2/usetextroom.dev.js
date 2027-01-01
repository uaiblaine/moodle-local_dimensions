var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How much room the window leaves the page's text, by the size of that text: a browser's larger letters make a wide window narrow
 * and a tall one low, which no media query tells of a size that the page itself sets.
 *
 * @module     local_dimensions/hubv2/usetextroom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useLayoutEffect, useRef, useState } from "react";
const LOW = 30;
const SLIM = 17;
const measured = /* @__PURE__ */ __name(() => {
  const text = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
  return { low: window.innerHeight <= LOW * text, slim: window.innerWidth <= SLIM * text };
}, "measured");
const useTextRoom = /* @__PURE__ */ __name((on) => {
  const [room, setRoom] = useState({ low: false, slim: false });
  const measure = useRef(() => void 0);
  measure.current = () => {
    const { low, slim } = on ? measured() : { low: false, slim: false };
    if (low !== room.low || slim !== room.slim) {
      setRoom({ low, slim });
    }
  };
  useLayoutEffect(() => measure.current());
  useLayoutEffect(() => {
    if (!on) {
      return void 0;
    }
    const again = /* @__PURE__ */ __name(() => measure.current(), "again");
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, [on]);
  return room;
}, "useTextRoom");
export {
  useTextRoom
};
//# sourceMappingURL=usetextroom.dev.js.map
