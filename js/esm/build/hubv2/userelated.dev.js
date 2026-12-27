var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the current competency is related to: its own list, for the panel and the map's lines.
 *
 * Only what was asked last counts, whether that is a later selection or what a write brought with it: a list that was read before a
 * relation was made, and comes after it, would take the relation away again. The service reads without the session's lock, so on a
 * site that has such sessions it does not wait for the write.
 *
 * @module     local_dimensions/hubv2/userelated
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useRef, useState } from "react";
import { notifyError } from "./amd";
import { track } from "./pending";
import { relatedTo } from "./repository";
const WAITING = { status: "loading", items: [] };
const useRelated = /* @__PURE__ */ __name((told) => {
  const [state, setState] = useState(WAITING);
  const latest = useRef(told);
  latest.current = told;
  const last = useRef(0);
  const read = useCallback((id) => {
    const ticket = ++last.current;
    track("related", relatedTo(id)).then((items) => ({ status: "ready", items }), () => ({ status: "failed", items: [] })).then((answer) => {
      if (ticket === last.current) {
        setState(answer);
        if (answer.status === "ready") {
          latest.current?.(id, answer.items);
        }
      }
      return null;
    }).catch(notifyError);
  }, []);
  const put = useCallback((items) => {
    last.current++;
    setState({ status: "ready", items });
  }, []);
  const clear = useCallback(() => {
    last.current++;
    setState(WAITING);
  }, []);
  return { state, read, put, clear };
}, "useRelated");
export {
  useRelated
};
//# sourceMappingURL=userelated.dev.js.map
