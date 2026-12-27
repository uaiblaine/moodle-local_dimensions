var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the ends of a line that is open are called.
 *
 * The structure's answer has the relations' ids alone, and a line to a closed branch may end at a competency the tree has not read.
 * Its name is asked for when its line is opened, and never for every line that is drawn. With the names a competency known to be
 * there is asked for as well: the reading service gives one answer for one that is gone and for a structure that may not be read
 * any more, and only the other's coming back tells the two apart.
 *
 * @module     local_dimensions/hubv2/uselinenames
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "./pending";
import { getNodes } from "./repository";
const BATCH = 50;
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
    const { facts: { known, witness }, read: had } = latest.current;
    const missing = [...new Set(asked.split(",").filter((id) => id !== "").map(Number))].filter((id) => known(id) === null && !had.has(id)).slice(0, BATCH);
    if (missing.length === 0) {
      return;
    }
    const seen = witness();
    track("names", getNodes(seen === null ? missing : [...missing, seen])).then((answers) => {
      const found = /* @__PURE__ */ new Map();
      missing.forEach((id, index) => {
        const node = answers[index].node;
        if (answers[index].found && node) {
          found.set(id, { name: node.shortname, idnumber: node.idnumber });
        }
      });
      setRead((now) => new Map([...now, ...found]));
      if (ticket !== ask.current || found.size === missing.length) {
        return null;
      }
      if (seen !== null && answers[missing.length].found) {
        latest.current.facts.onGone(missing.filter((id) => !found.has(id)));
      } else {
        setFailed(true);
      }
      return null;
    }).catch(() => {
      if (ticket === ask.current) {
        setFailed(true);
      }
    });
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
