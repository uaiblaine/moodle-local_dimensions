var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The one place that relates two competencies, or undoes it (relations.ts says what became of it).
 *
 * A write goes in the moves' lane (usemoves.ts), so what was done last has one order, whatever it was: a relation waits for the
 * move that is out, and a move for it. One pair is written once at a time: pressed again while it is out, nothing happens.
 *
 * One that takes long is said to be on its way (useslowly.ts), by the names of the two: the first chosen is let go of as it is
 * asked for, and nothing else would tell that it was.
 *
 * Nothing is read after it but what it may have changed: the list it came with is the truth about the first of the two, and the
 * workspace puts it where the relations are shown.
 *
 * @module     local_dimensions/hubv2/userelations
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useMemo, useRef, useState } from "react";
import { notifyError } from "./amd";
import { pairName } from "./relationlines";
import { readRelation, relationWait, relationWords, runRelation, withNames } from "./relations";
import { getNodes, relatedTo, writeRelation } from "./repository";
import { useSlowly } from "./useslowly";
const useRelations = /* @__PURE__ */ __name((labels, frameworkid, moves, host) => {
  const deps = useMemo(() => ({
    write: writeRelation,
    list: relatedTo,
    /**
     * Read the two again.
     *
     * @param {Array} ids The competencies.
     * @returns {Promise} Resolves with the answers in the same order.
     */
    nodes: /* @__PURE__ */ __name((ids) => getNodes(frameworkid, ids), "nodes")
  }), [frameworkid]);
  const [waits, setWaits] = useState(/* @__PURE__ */ new Map());
  const held = useRef(waits);
  const out = useMemo(() => new Set(waits.keys()), [waits]);
  const slowly = useSlowly([...waits.values()].at(-1) ?? "");
  const hold = /* @__PURE__ */ __name((pair, words) => {
    const next = new Map(held.current);
    next.delete(pair);
    if (words !== null) {
      next.set(pair, words);
    }
    held.current = next;
    setWaits(next);
  }, "hold");
  const carry = /* @__PURE__ */ __name(async (ask, work, writes) => {
    const pair = pairName(ask.a, ask.b);
    if (held.current.has(pair)) {
      return;
    }
    hold(pair, relationWait(labels, withNames(ask, host.current.nameOf), writes));
    const told = await moves.run(async ({ live }) => {
      if (writes) {
        moves.wrote([], ask);
      }
      const stamp = moves.stamp();
      const end = await work();
      if (!live()) {
        return false;
      }
      const at = host.current;
      if ("after" in end) {
        at.put(ask.a, end.after, ask.b);
      }
      at.ended?.(ask, end);
      const words = relationWords(labels, ask, end, at.nameOf);
      moves.related(words, writes ? stamp : null, {
        undo: "undo" in end && end.undo && !ask.undoing ? { a: ask.a, b: ask.b, made: ask.on, names: ask.names } : null,
        lost: end.kind === "unknown" ? ask : null
      });
      if (end.kind === "gone") {
        at.drop(end.gone);
      }
      return true;
    }).catch((error) => {
      notifyError(error);
      return true;
    });
    hold(pair, null);
    if (told === null && writes) {
      await carry(ask, () => readRelation(ask, deps), false);
    }
  }, "carry");
  return {
    out,
    slowly,
    /**
     * Relate two, or undo it.
     *
     * @param {object} ask What is asked.
     * @returns {Promise} Resolves once it is told.
     */
    write: /* @__PURE__ */ __name((ask) => {
      const named = withNames(ask, host.current.nameOf);
      return carry(named, () => runRelation(named, deps), true);
    }, "write"),
    /**
     * Read again what nobody answered.
     *
     * @param {object} ask What was asked.
     * @returns {Promise} Resolves once it is told.
     */
    again: /* @__PURE__ */ __name((ask) => carry(ask, () => readRelation(ask, deps), false), "again")
  };
}, "useRelations");
export {
  useRelations
};
//# sourceMappingURL=userelations.dev.js.map
