var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * A simulation over the workspace's tree: what follows from the marks, in the words that are drawn and in those that are heard.
 *
 * What a press says hangs on the press, and not on a text that changed: the mode asks for it as it marks (heard()), with the tree
 * and the rules as they are then. What changes under the marks with no press, a rule that is saved or a branch that is read, is
 * said here, and only when something else comes of it: a name that arrives is no news. Once whoever was pressed last is not in the
 * tree any more, gone or moved to where nobody looked, what is told is of the mark put last of those that are.
 *
 * A run is kept for as long as the marks, the tree, the rules and the scale are the same ones, so that a press works it out once:
 * the mode asks before the drawing does.
 *
 * It writes nothing, and nothing of it is stored.
 *
 * @module     local_dimensions/hubv2/usesimulation
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { simLooks } from "./simmarks";
import { follow, lookupIn, neverMet, simulate } from "./simulation";
import { briefOf, chainWords, drawnOf, heardOf, keptWords, plain, resultOf } from "./simwords";
const NO_MARKS = [];
const once = /* @__PURE__ */ __name((work) => {
  let kept = null;
  return () => {
    kept ??= { answer: work() };
    return kept.answer;
  };
}, "once");
const toldOf = /* @__PURE__ */ __name(({ last, marks }, at) => {
  if (!last || at(last.id)) {
    return last;
  }
  const id = [...marks].reverse().find((one) => at(one));
  return id === void 0 ? null : { id, on: true };
}, "toldOf");
const runner = /* @__PURE__ */ __name(() => {
  let last = null;
  return (source, marks) => {
    const { tree, index, values } = source;
    const same = last !== null && last.source.tree === tree && last.source.index === index && last.source.values === values;
    if (!last || !same || last.marks !== marks) {
      const at = last && same ? last.at : lookupIn(tree, index, values);
      const never = last && same ? last.never : once(() => neverMet(Object.keys(tree.nodes).map(Number), at));
      last = { source, at, marks, sim: simulate(marks, at), never };
    }
    return last;
  };
}, "runner");
const wayOf = /* @__PURE__ */ __name((from, steps, own) => [
  from,
  own?.state ?? "",
  ...steps.map(({ kind, id, marked, standing }) => `${id} ${kind} ${marked} ${standing?.state ?? ""}`)
].join("|"), "wayOf");
const useSimulation = /* @__PURE__ */ __name((labels, host) => {
  const { mode, tree, index, values, nameOf } = host;
  const [run] = useState(runner);
  const latest = useRef(host);
  latest.current = host;
  const now = mode && run({ tree, index, values }, mode.marks);
  const sim = now?.sim ?? null;
  const last = mode?.last ?? null;
  const told = now && mode && toldOf(mode, now.at);
  const steps = now && told ? follow(now.sim, told.id, now.at) : null;
  const way = steps && told && sim && wayOf(told.id, steps, sim.standingOf(told.id));
  const said = useRef({ last: null, way: null });
  useEffect(() => {
    const before = said.current;
    said.current = { last, way };
    if (last !== null && before.last === last && way !== null && before.way !== null && before.way !== way) {
      const source = latest.current;
      const { at, sim: then } = run(source, source.mode?.marks ?? NO_MARKS);
      const mark = source.mode && toldOf(source.mode, at);
      if (mark) {
        source.say(plain(chainWords(labels, resultOf(mark, then, follow(then, mark.id, at)), source.nameOf)));
      }
    }
  }, [labels, run, last, way]);
  const looks = useMemo(() => sim && simLooks(labels, sim), [labels, sim]);
  const acts = useMemo(() => ({
    /**
     * Whether the rules complete a competency.
     *
     * @param {number} id The competency.
     * @param {Array} marks The marks.
     * @returns {boolean} Whether they do.
     */
    completed: /* @__PURE__ */ __name((id, marks) => run(latest.current.now(), marks).sim.byrule.has(id), "completed"),
    /**
     * What is heard of the mode: what the last press led to, or that marks are back.
     *
     * @param {object} next The mode.
     * @returns {string} The words, '' for nothing.
     */
    heard: /* @__PURE__ */ __name((next) => {
      const { at, sim: then } = run(latest.current.now(), next.marks);
      return next.last ? heardOf(labels, resultOf(next.last, then, follow(then, next.last.id, at)), latest.current.nameOf) : plain(keptWords(labels, next.marks.length, then.marked.size));
    }, "heard"),
    /**
     * Whether a competency has a rule.
     *
     * @param {number} id The competency.
     * @returns {boolean} Whether it has.
     */
    hasRule: /* @__PURE__ */ __name((id) => !!run(latest.current.now(), latest.current.mode?.marks ?? NO_MARKS).at(id)?.rule, "hasRule")
  }), [labels, run]);
  const drawn = /* @__PURE__ */ __name(() => {
    if (!mode || !sim) {
      return null;
    }
    if (told && steps) {
      const result = resultOf(told, sim, steps);
      return {
        sim,
        says: drawnOf(labels, result, nameOf),
        brief: briefOf(labels, result, nameOf),
        whole: plain(chainWords(labels, result, nameOf))
      };
    }
    const kept = mode.marks.length > 0 ? keptWords(labels, mode.marks.length, sim.marked.size) : null;
    return { sim, says: kept && [kept], brief: kept, whole: kept ? plain(kept) : "" };
  }, "drawn");
  const never = now ? now.never().filter((id) => !now.sim.marked.has(id)).length : 0;
  return { ...acts, drawn: drawn(), never, sim, looks };
}, "useSimulation");
export {
  useSimulation
};
//# sourceMappingURL=usesimulation.dev.js.map
