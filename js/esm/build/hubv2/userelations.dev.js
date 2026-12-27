var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The one place that relates two competencies, or undoes it (relations.ts says what became of it).
 *
 * A write goes in the moves' lane (usemoves.ts), so what was done last has one order, whatever it was: a relation waits for the
 * move that is out, and a move for it. One pair is written once at a time: pressed again while it is out, nothing happens.
 *
 * Nothing is read after it but what it may have changed: the list it came with is the truth about the first of the two, and the
 * workspace puts it where the relations are shown.
 *
 * @module     local_dimensions/hubv2/userelations
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef, useState } from "react";
import { notifyError } from "./amd";
import { pairName } from "./relationlines";
import { readRelation, relationWords, runRelation, withNames } from "./relations";
import { getNodes, relatedTo, writeRelation } from "./repository";
const DEPS = { write: writeRelation, list: relatedTo, nodes: getNodes };
const useRelations = /* @__PURE__ */ __name((labels, moves, host) => {
  const [out, setOut] = useState(/* @__PURE__ */ new Set());
  const held = useRef(out);
  const hold = /* @__PURE__ */ __name((pair, on) => {
    const next = new Set(held.current);
    if (on) {
      next.add(pair);
    } else {
      next.delete(pair);
    }
    held.current = next;
    setOut(next);
  }, "hold");
  const carry = /* @__PURE__ */ __name(async (ask, work, writes) => {
    const pair = pairName(ask.a, ask.b);
    if (held.current.has(pair)) {
      return;
    }
    hold(pair, true);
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
    hold(pair, false);
    if (told === null && writes) {
      await carry(ask, () => readRelation(ask, DEPS), false);
    }
  }, "carry");
  return {
    out,
    /**
     * Relate two, or undo it.
     *
     * @param {object} ask What is asked.
     * @returns {Promise} Resolves once it is told.
     */
    write: /* @__PURE__ */ __name((ask) => {
      const named = withNames(ask, host.current.nameOf);
      return carry(named, () => runRelation(named, DEPS), true);
    }, "write"),
    /**
     * Read again what nobody answered.
     *
     * @param {object} ask What was asked.
     * @returns {Promise} Resolves once it is told.
     */
    again: /* @__PURE__ */ __name((ask) => carry(ask, () => readRelation(ask, DEPS), false), "again")
  };
}, "useRelations");
export {
  useRelations
};
//# sourceMappingURL=userelations.dev.js.map
