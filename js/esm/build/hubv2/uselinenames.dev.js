var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the ends of a line that is open are called.
 *
 * The structure's answer has the relations' ids alone, and a line to a closed branch may end at a competency the tree has not read.
 * Its name is asked for when its line is opened, and never for every line that is drawn; every one that is shown is asked for,
 * however many a list has come to (lineends.ts).
 *
 * @module     local_dimensions/hubv2/uselinenames
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { notifyError } from "./amd";
import { readEnds } from "./lineends";
import { track } from "./pending";
import { getNodes } from "./repository";
const useLineNames = /* @__PURE__ */ __name((ids, facts) => {
  const [read, setRead] = useState(/* @__PURE__ */ new Map());
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  const latest = useRef({ facts, read });
  latest.current = { facts, read };
  const ask = useRef(0);
  const asked = ids.join();
  useEffect(() => {
    const ticket = ++ask.current;
    setFailed(false);
    const { facts: { frameworkid, known, witness }, read: had } = latest.current;
    const missing = [...new Set(asked.split(",").filter((id) => id !== "").map(Number))].filter((id) => known(id) === null && !had.has(id));
    if (missing.length === 0) {
      return;
    }
    track("names", readEnds(missing, witness(), (batch) => getNodes(frameworkid, batch))).then(({ found, gone, unread }) => {
      setRead((now) => new Map([...now, ...[...found].map(([id, { node }]) => [id, { name: node?.shortname ?? "", idnumber: node?.idnumber ?? "" }])]));
      if (ticket !== ask.current) {
        return null;
      }
      if (gone.length > 0) {
        latest.current.facts.onGone(gone);
      } else {
        setFailed(unread);
      }
      return null;
    }).catch(notifyError);
  }, [asked, turn]);
  return {
    of: useCallback((id) => latest.current.facts.known(id) ?? read.get(id) ?? null, [read]),
    failed,
    /**
     * Ask again.
     *
     * @returns {void}
     */
    retry: /* @__PURE__ */ __name(() => setTurn((now) => now + 1), "retry")
  };
}, "useLineNames");
export {
  useLineNames
};
//# sourceMappingURL=uselinenames.dev.js.map
