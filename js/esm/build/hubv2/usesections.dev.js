var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * When the sections other plugins add to a selection are asked for (sections.ts), and what is shown until they answer.
 *
 * They stand in the panel alone, so nothing is asked for while the panel is hidden or the checker fills it: the last
 * selection is noted and asked for once, when it can be seen, as useusage.ts does. Only the newest request's answer or
 * failure is kept. A failure is said in the panel's own quiet line, never as an error of the page.
 *
 * @module     local_dimensions/hubv2/usesections
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { track } from "./pending";
import { panelSections } from "./repository";
import { NO_SECTIONS, readSections, sectionsReducer } from "./sections";
const useSections = /* @__PURE__ */ __name((listens, shown) => {
  const [state, send] = useReducer(sectionsReducer, NO_SECTIONS);
  const asked = useRef(0);
  const wanted = useRef(null);
  useEffect(() => {
    const now = wanted.current;
    if (!shown || !now) {
      return;
    }
    wanted.current = null;
    const { ask, competencyid } = now;
    track("sections", panelSections(competencyid)).then((answer) => {
      send({ type: "answer", ask, sections: readSections(answer, window.location.origin) });
      return null;
    }).catch(() => send({ type: "fail", ask }));
  }, [shown, state.ask]);
  const clear = useCallback(() => {
    wanted.current = null;
    send({ type: "clear", ask: ++asked.current });
  }, []);
  const read = useCallback((competencyid, keep) => {
    if (!listens) {
      clear();
      return;
    }
    const ask = ++asked.current;
    wanted.current = { ask, competencyid };
    send({ type: "ask", ask, competencyid, keep });
  }, [listens, clear]);
  return useMemo(() => ({ state, read, clear }), [state, read, clear]);
}, "useSections");
export {
  useSections
};
//# sourceMappingURL=usesections.dev.js.map
