var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Asks where the selected competency is used, and holds the answers (usage.ts).
 *
 * The courses and the plan templates are asked for at once, in one request. The activities wait until the selection has
 * rested: the server opens each of their courses, and somebody running through the tree with the arrows looks at none of
 * them. A failure is said in the panel, in its place, and never as an error of the page.
 *
 * Nothing is asked for while the panel is hidden or the checker fills it, as nothing else shows it: what the selection
 * wants is noted, and asked for once, when it can be seen. The requests leave from an effect, so that a selection that
 * itself closes the checker is already known to have done so.
 *
 * @module     local_dimensions/hubv2/useusage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { track } from "./pending";
import { readUsage } from "./repository";
import { FEW, failedKinds, offeredKinds, startUsage, usageReducer } from "./usage";
const REST_MS = 250;
const useUsage = /* @__PURE__ */ __name((access, shown) => {
  const [state, send] = useReducer(usageReducer, access, startUsage);
  const latest = useRef(state);
  latest.current = state;
  const asked = useRef(0);
  const wanted = useRef(null);
  const resting = useRef(null);
  const endRest = useCallback(() => {
    const rest = resting.current;
    resting.current = null;
    rest?.end();
    return rest?.wanted ?? null;
  }, []);
  const ask = useCallback(({ ask: ticket, competencyid, kinds }) => {
    if (kinds.length === 0) {
      return;
    }
    track("usage", readUsage(kinds.map((kind) => ({ competencyid, kind, limitnum: FEW }))).then((answers) => {
      answers.forEach((answer, position) => send({ type: "answer", ask: ticket, kind: kinds[position], answer, origin: window.location.origin }));
      return null;
    })).catch(() => null);
  }, []);
  const askAll = useCallback((all) => {
    ask({ ...all, kinds: all.kinds.filter((kind) => kind !== "activities") });
    if (!all.kinds.includes("activities")) {
      return;
    }
    const activities = { ...all, kinds: ["activities"] };
    track("usage", new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        resting.current = null;
        ask(activities);
        resolve();
      }, REST_MS);
      resting.current = {
        wanted: activities,
        /**
         * End the rest.
         *
         * @returns {void}
         */
        end: /* @__PURE__ */ __name(() => {
          window.clearTimeout(timer);
          resolve();
        }, "end")
      };
    })).catch(() => null);
  }, [ask]);
  useEffect(() => {
    if (!shown) {
      wanted.current = endRest() ?? wanted.current;
      return;
    }
    const now = wanted.current;
    wanted.current = null;
    if (now) {
      askAll(now);
    }
  }, [shown, state.ask, askAll, endRest]);
  const read = useCallback((competencyid) => {
    const ticket = ++asked.current;
    endRest();
    wanted.current = { ask: ticket, competencyid, kinds: offeredKinds(latest.current.access) };
    send({ type: "select", ask: ticket, competencyid });
  }, [endRest]);
  const retry = useCallback(() => {
    const { competencyid } = latest.current;
    const kinds = failedKinds(latest.current);
    if (competencyid !== null && kinds.length > 0) {
      send({ type: "retry", ask: asked.current });
      askAll({ ask: asked.current, competencyid, kinds });
    }
  }, [askAll]);
  const tell = useCallback((kind, word) => send({ type: "access", kind, access: word }), []);
  const clear = useCallback(() => {
    endRest();
    wanted.current = null;
    send({ type: "clear", ask: ++asked.current });
  }, [endRest]);
  useEffect(() => () => {
    endRest();
  }, [endRest]);
  return useMemo(() => ({ state, read, retry, tell, clear }), [state, read, retry, tell, clear]);
}, "useUsage");
export {
  REST_MS,
  useUsage
};
//# sourceMappingURL=useusage.dev.js.map
