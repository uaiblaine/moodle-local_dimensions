var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Says a lens once it is on, whatever turned it on: the menu, the palette, the framework's summary.
 *
 * Once for each lens, or measure of the usage one, and never for the lens the page opened with. While the answer is on its way
 * nothing is said, and an answer read again later is not news.
 *
 * @module     local_dimensions/hubv2/uselenssaid
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { legendSaid } from "./legendview";
const choiceOf = /* @__PURE__ */ __name((lens, measure) => lens === "usage" ? `${lens} ${measure}` : lens, "choiceOf");
const useLensSaid = /* @__PURE__ */ __name((labels, lens, measure, view, say, muted = false) => {
  const choice = choiceOf(lens, measure);
  const said = useRef(choice);
  const latest = useRef(say);
  latest.current = say;
  useEffect(() => {
    if (muted) {
      said.current = choice;
      return;
    }
    if (choice === said.current || view && view.status !== "ready") {
      return;
    }
    said.current = choice;
    latest.current(legendSaid(labels, lens, view));
  }, [labels, choice, lens, view, muted]);
}, "useLensSaid");
export {
  useLensSaid
};
//# sourceMappingURL=uselenssaid.dev.js.map
