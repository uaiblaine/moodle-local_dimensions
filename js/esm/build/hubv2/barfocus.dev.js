var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where the focus goes in the bar once the tab is drawn again: to the button that asked for it.
 *
 * Another structure or another context reloads the tab, and the bar with the button that was pressed goes. What asks for the
 * reload notes the button here, and the next workspace on the page takes the note, whatever it shows: another structure, or
 * none (EmptyHub.tsx). A reload that fails leaves the bar where it was and empties the note, or a later one would take it.
 *
 * What the reload keeps of the tree is carry.ts's.
 *
 * @module     local_dimensions/hubv2/barfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
import { focusIsFree } from "./carry";
let noted = null;
const noteFocus = /* @__PURE__ */ __name((place) => {
  noted = place;
}, "noteFocus");
const takeFocus = /* @__PURE__ */ __name(() => {
  const place = noted;
  noted = null;
  return place;
}, "takeFocus");
const placeInBar = /* @__PURE__ */ __name((buttons) => Object.keys(buttons).find((place) => buttons[place].current !== null && buttons[place].current === document.activeElement) ?? null, "placeInBar");
const useBarFocus = /* @__PURE__ */ __name((root, target) => {
  const [asked] = useState(() => ({ place: takeFocus(), done: false }));
  useEffect(() => {
    const { place, done } = asked;
    asked.done = true;
    if (!done && place !== null && focusIsFree(document.activeElement, root.current)) {
      target(place)?.focus({ preventScroll: true });
    }
  }, [asked, root]);
  return asked.place !== null;
}, "useBarFocus");
export {
  noteFocus,
  placeInBar,
  takeFocus,
  useBarFocus
};
//# sourceMappingURL=barfocus.dev.js.map
