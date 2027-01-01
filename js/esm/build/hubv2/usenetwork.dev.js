var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the network reads by itself: the competencies on it that the tree has not.
 *
 * They are kept here and never in the tree, which would be told a parent it does not have by a competency without its branch.
 * Whoever wants to know of one asks the tree first, whose own is the freshest.
 *
 * Each is asked for once, and what becomes of it is told apart: nobody asked yet, it is being read, the reading was lost, and
 * it is not there any more. The service has one answer for a competency that is gone and for a structure that may not be read
 * any more, so with them one is asked for that is known to be there: where nothing comes back, nothing is known, and that is
 * lost and not gone. What was lost is asked for again when somebody says so.
 *
 * What was read is of one structure, and so is what is on its way: an answer that comes after another was opened is let go.
 *
 * @module     local_dimensions/hubv2/usenetwork
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { notifyError } from "./amd";
import { track } from "./pending";
import { getNodes } from "./repository";
const UNREAD = { status: "unread" };
const useNetwork = /* @__PURE__ */ __name((facts) => {
  const { active, frameworkid, ids, has } = facts;
  const latest = useRef(facts);
  latest.current = facts;
  const [shown, setShown] = useState({ frameworkid, visit: 0, reads: /* @__PURE__ */ new Map() });
  const kept = useRef(shown);
  const [turn, setTurn] = useState(0);
  const absent = ids.filter((id) => !has(id));
  const wanted = absent.join();
  useEffect(() => {
    if (kept.current.frameworkid !== frameworkid) {
      kept.current = { frameworkid, visit: kept.current.visit + 1, reads: /* @__PURE__ */ new Map() };
      setShown(kept.current);
    }
    const { visit, reads: reads2 } = kept.current;
    const asked = wanted.split(",").filter((id) => id !== "").map(Number).filter((id) => !reads2.has(id));
    if (!active || asked.length === 0) {
      return;
    }
    const note = /* @__PURE__ */ __name((knownOf) => {
      if (kept.current.visit === visit) {
        kept.current = { ...kept.current, reads: new Map([
          ...kept.current.reads,
          ...asked.map((id, index) => [id, knownOf(index)])
        ]) };
        setShown(kept.current);
      }
    }, "note");
    note(() => ({ status: "reading" }));
    const witness = latest.current.witness();
    track("network", getNodes(frameworkid, witness === null ? asked : [...asked, witness])).then((answers) => {
      const isReadable = answers.some(({ found }) => found);
      note((index) => {
        const { node, pathids } = answers[index];
        return node ? { status: "read", node, pathids: pathids ?? [] } : { status: isReadable ? "none" : "lost" };
      });
      return null;
    }, () => note(() => ({ status: "lost" }))).catch(notifyError);
  }, [active, frameworkid, wanted, turn]);
  const { reads } = shown;
  const isAny = /* @__PURE__ */ __name((status) => absent.some((id) => reads.get(id)?.status === status), "isAny");
  return {
    of: useCallback((id) => reads.get(id) ?? UNREAD, [reads]),
    reading: isAny("reading"),
    lost: isAny("lost"),
    retry: useCallback(() => {
      kept.current = { ...kept.current, reads: new Map([...kept.current.reads].filter(([, { status }]) => status !== "lost")) };
      setShown(kept.current);
      setTurn((now) => now + 1);
    }, [])
  };
}, "useNetwork");
export {
  useNetwork
};
//# sourceMappingURL=usenetwork.dev.js.map
