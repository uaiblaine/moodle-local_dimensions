var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where the focus goes when what had it in the workspace is gone: a button that went with its own press, the message as it was
 * closed, the panel's part of a competency once the template is described. Left alone it would be on the page's body, where no key
 * is heard.
 *
 * Each region of the workspace has a place of its own for it. Which one it was in is noted while it is there: out of the page
 * nothing is around it. The rows of the two lists look after themselves before this does (usestop.ts), and so does the middle.
 *
 * @module     local_dimensions/plans/usefocushome
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { stayedPut } from "../hubv2/focusreturn";
import { useHeldFocus } from "../hubv2/heldfocus";
const REGIONS = '[data-region="move-toast"], [data-region="panel"], [data-region="peek"], [data-region="template"], [data-region="plans-list"]';
const useFocusHome = /* @__PURE__ */ __name(({ place, onRegion, alone, words }) => {
  const region = useRef("");
  const held = useHeldFocus(() => {
    place(region.current);
    return null;
  });
  const was = useRef(alone);
  useEffect(() => {
    if (alone && !was.current && stayedPut(null, document.activeElement)) {
      words.current?.focus();
    }
    was.current = alone;
  }, [alone, words]);
  return {
    ...held,
    /**
     * Note what has the focus, and where that is.
     *
     * @param {object} event The focus event.
     * @returns {void}
     */
    onFocus: /* @__PURE__ */ __name((event) => {
      region.current = event.target.closest(REGIONS)?.dataset.region ?? "";
      onRegion(region.current);
      held.onFocus(event);
    }, "onFocus")
  };
}, "useFocusHome");
export {
  useFocusHome
};
//# sourceMappingURL=usefocushome.dev.js.map
