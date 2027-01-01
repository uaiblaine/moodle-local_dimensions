var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What follows by the competencies' rules once somebody is proficient in some of them.
 *
 * A mark says that a person rated somebody proficient there. Core looks at the direct parent of each competency that becomes
 * proficient, and only a rule that completes it with a value that is proficient makes the parent one in its turn. The simulation is
 * of somebody nobody has rated but where the marks are: a rule completes nobody who is rated, though it still leaves an evidence
 * or asks for a review there.
 *
 * The cases are tests/fixtures/core_simulation_cases.json, run through core by core_simulation_facts_test.php and through
 * simulate() by Jest. Where the two differ core is right.
 *
 * It is the least that follows, so the order of the marks says nothing. A run costs the marks and, once each, the lists of the
 * parents they touch.
 *
 * Nothing is stored and nobody is asked: it is worked out from what the workspace has. Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/simulation
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { ruleAt } from "./completion";
import { givenBy, valuesOf } from "./scalefacts";
import { ROOT, ancestors, childrenOf } from "./tree";
const EVERY = { points: null, required: false };
const beginCount = /* @__PURE__ */ __name((item, rule) => {
  const listed = new Map(rule.listed.map(({ id, points, required }) => [id, { points, required }]));
  const parts = rule.type === "points" ? new Map([...listed].filter(([, { points, required }]) => (points ?? 0) > 0 || required)) : null;
  const lacking = [...parts?.values() ?? []].filter(({ required }) => required).length;
  return { item, rule, parts, children: 0, points: 0, lacking };
}, "beginCount");
const partIn = /* @__PURE__ */ __name(({ parts }, child) => parts ? parts.get(child) ?? null : EVERY, "partIn");
const isNever = /* @__PURE__ */ __name(({ item, rule, parts }) => rule.outcome !== "none" && (rule.never || rule.type === "all" && item.children === 0 || parts?.size === 0), "isNever");
const judge = /* @__PURE__ */ __name((count, ismarked) => {
  const { item, rule, parts, children, points, lacking } = count;
  const isall = rule.type === "all";
  if (rule.outcome === "none") {
    return { state: "nothing", unknown: null };
  }
  if (isNever(count)) {
    return { state: "never", unknown: null };
  }
  if (!isall && !parts) {
    return { state: "unjudged", unknown: "rule" };
  }
  if (isall && item.children === null) {
    return { state: "unjudged", unknown: "children" };
  }
  if (isall ? children < (item.children ?? 0) : lacking > 0 || points < rule.needed) {
    return { state: "waits", unknown: null };
  }
  if (rule.outcome !== "complete" || ismarked) {
    return { state: rule.outcome === "recommend" ? "review" : "evidence", unknown: null };
  }
  if (item.gives.kind === "unknown") {
    return { state: "unjudged", unknown: "scale" };
  }
  return { state: item.gives.kind === "weak" ? "weak" : "completes", unknown: null };
}, "judge");
const ENDS = ["weak", "review", "evidence", "nothing", "unjudged"];
const inChains = /* @__PURE__ */ __name((parents, at) => {
  const wanted = new Set(parents);
  const nearest = /* @__PURE__ */ new Map();
  const above = /* @__PURE__ */ __name((id) => {
    const passed = [];
    let from = id;
    while (!nearest.has(from)) {
      passed.push(from);
      const parent = at(from)?.parent ?? null;
      if (parent === null || wanted.has(parent)) {
        nearest.set(from, parent ?? ROOT);
      } else {
        from = parent;
      }
    }
    const found = nearest.get(from) ?? ROOT;
    passed.forEach((one) => {
      nearest.set(one, found);
    });
    return found;
  }, "above");
  const below = /* @__PURE__ */ new Map();
  parents.forEach((id) => {
    const parent = above(id);
    const chain = below.get(parent);
    if (chain) {
      chain.push(id);
    } else {
      below.set(parent, [id]);
    }
  });
  const ordered = [];
  const open = [...below.get(ROOT) ?? []];
  for (let id = open.pop(); id !== void 0; id = open.pop()) {
    ordered.push(id);
    open.push(...below.get(id) ?? []);
  }
  return ordered.reverse();
}, "inChains");
const simulate = /* @__PURE__ */ __name((marks, at) => {
  const counts = /* @__PURE__ */ new Map();
  const standings = /* @__PURE__ */ new Map();
  const marked = new Set(marks.filter((id) => at(id) !== null));
  const done = new Set(marked);
  const byrule = /* @__PURE__ */ new Set();
  const touched = /* @__PURE__ */ new Set();
  const countOf = /* @__PURE__ */ __name((id) => {
    if (id === null) {
      return null;
    }
    let count = counts.get(id);
    if (count === void 0) {
      const item = at(id);
      count = item?.rule ? beginCount(item, item.rule) : null;
      counts.set(id, count);
    }
    return count;
  }, "countOf");
  const climb = /* @__PURE__ */ __name((id) => {
    const parent = at(id)?.parent ?? null;
    const count = countOf(parent);
    const part = count && partIn(count, id);
    if (parent === null || !count || !part) {
      return null;
    }
    count.children += 1;
    count.points += part.points ?? 0;
    count.lacking -= Number(part.required);
    touched.add(parent);
    if (done.has(parent) || judge(count, false).state !== "completes") {
      return null;
    }
    byrule.add(parent);
    done.add(parent);
    return parent;
  }, "climb");
  marked.forEach((mark) => {
    let from = mark;
    while (from !== null) {
      from = climb(from);
    }
  });
  const stand = /* @__PURE__ */ __name((id) => {
    const count = countOf(id);
    if (!count) {
      return null;
    }
    const { item: { gives, children }, rule, parts } = count;
    const ismarked = marked.has(id);
    const judged = judge(count, ismarked);
    return {
      ...judged,
      outcome: rule.outcome,
      marked: ismarked,
      stops: !ismarked && ENDS.includes(judged.state),
      of: parts ? "points" : "children",
      have: parts ? count.points : count.children,
      need: parts ? rule.needed : children ?? 0,
      missing: [...parts ?? []].filter(([child, { required }]) => required && !done.has(child)).map(([child]) => child),
      value: !ismarked && rule.outcome === "complete" && gives.kind === "weak" ? gives.value : ""
    };
  }, "stand");
  return {
    marked,
    byrule,
    touched: inChains([...touched], at),
    /**
     * Whether somebody is proficient there.
     *
     * @param {number} id The competency.
     * @returns {boolean} Whether they are.
     */
    isDone: /* @__PURE__ */ __name((id) => done.has(id), "isDone"),
    /**
     * How far a competency's rule is, worked out the first time it is asked for.
     *
     * @param {number} id The competency.
     * @returns {object|null} The standing.
     */
    standingOf: /* @__PURE__ */ __name((id) => {
      if (!standings.has(id)) {
        standings.set(id, stand(id));
      }
      return standings.get(id) ?? null;
    }, "standingOf"),
    /**
     * What a competency gives in its parent's rule.
     *
     * @param {number} id The competency.
     * @returns {object|null} Its part.
     */
    partOf: /* @__PURE__ */ __name((id) => {
      const count = countOf(at(id)?.parent ?? null);
      return count && partIn(count, id);
    }, "partOf")
  };
}, "simulate");
const neverMet = /* @__PURE__ */ __name((ids, at) => ids.filter((id) => {
  const item = at(id);
  return !!item?.rule && isNever(beginCount(item, item.rule));
}), "neverMet");
const follow = /* @__PURE__ */ __name((sim, id, at) => {
  const steps = [];
  let from = id;
  while (from !== null) {
    const parent = at(from)?.parent ?? null;
    if (parent === null) {
      steps.push({ kind: "top", id: null, marked: false, standing: null, goes: false });
      break;
    }
    const standing = sim.standingOf(parent);
    const counted = sim.partOf(from) ? "rule" : "uncounted";
    const kind = standing ? counted : "norule";
    const marked = sim.marked.has(parent);
    const goes = marked || kind === "rule" && sim.isDone(parent);
    steps.push({ kind, id: parent, marked, standing, goes });
    from = goes ? parent : null;
  }
  return steps;
}, "follow");
const lookupIn = /* @__PURE__ */ __name((tree, index, framework) => {
  const read = /* @__PURE__ */ new Map();
  return (id) => {
    let item = read.get(id);
    if (item === void 0) {
      const node = tree.nodes[id];
      item = node ? {
        parent: node.parentid === ROOT ? null : node.parentid,
        children: tree.branches[id]?.stale ? null : childrenOf(tree, id),
        rule: ruleAt(node, index),
        gives: givenBy(valuesOf(node, framework))
      } : null;
      read.set(id, item);
    }
    return item;
  };
}, "lookupIn");
const keepMarks = /* @__PURE__ */ __name((marks, gone, before) => {
  const lost = new Set(gone);
  const kept = marks.filter((id) => !lost.has(id) && !ancestors(before, id).some((above) => lost.has(above)));
  return kept.length === marks.length ? marks : kept;
}, "keepMarks");
export {
  follow,
  keepMarks,
  lookupIn,
  neverMet,
  simulate
};
//# sourceMappingURL=simulation.dev.js.map
