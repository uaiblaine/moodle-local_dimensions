var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What a competency's rule says of its children, as core stores it and as a person changes it.
 *
 * The three fields core keeps go together: the rule's class, what it does when it is met, and for the points rule the points each
 * child gives and how many are needed. Core refuses numbers that are none and points nobody can reach, in one sentence that names
 * no field: what it would refuse is told here, field by field. What it takes without a word is a list with a child missing, so the
 * list is always made of every child, and compared with the children there are.
 *
 * A number is judged from the text that was typed: only an empty one is 0. What was typed for one rule is kept while another is
 * chosen, and never sent with it.
 *
 * tests/fixtures/core_rule_cases.json holds what core takes, run against core by core_rule_facts_test.php and against faults() by
 * Jest.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/rulefacts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const POINTS = "core_competency\\competency_rule_points";
const OUTCOME = { none: 0, evidence: 1, complete: 2, recommend: 3 };
const NO_RULE = { ruletype: null, ruleoutcome: OUTCOME.none, ruleconfig: null };
const whole = /* @__PURE__ */ __name((value) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.trunc(number) : 0;
}, "whole");
const readRule = /* @__PURE__ */ __name(({ ruletype, ruleoutcome, ruleconfig }) => {
  const name = (ruletype ?? "").split("\\").pop() ?? "";
  const type = name.replace(/^competency_rule_(?=(?:all|points)$)/, "");
  let read = null;
  try {
    read = type === "points" ? JSON.parse(ruleconfig || "null") : null;
  } catch {
  }
  const listed = Array.isArray(read?.competencies) ? read.competencies : [];
  return {
    type,
    outcome: ruleoutcome,
    needed: whole(read?.base?.points),
    listed: listed.filter((child) => typeof child === "object" && child !== null).map((child) => ({ id: whole(child.id), points: whole(child.points), required: whole(child.required) !== 0 }))
  };
}, "readRule");
const ruleOf = /* @__PURE__ */ __name(({ ruletype, ruleoutcome, ruleconfig }) => ruletype ? { ruletype, ruleoutcome, ruleconfig: ruleconfig || null } : NO_RULE, "ruleOf");
const isSameRule = /* @__PURE__ */ __name((one, other) => {
  const [a, b] = [ruleOf(one), ruleOf(other)];
  if (a.ruletype !== b.ruletype || a.ruleoutcome !== b.ruleoutcome) {
    return false;
  }
  if (a.ruletype !== POINTS) {
    return a.ruleconfig === b.ruleconfig;
  }
  const [asks, gives] = [a, b].map((rule) => {
    const { needed, listed } = readRule(rule);
    return [needed, ...listed.filter(({ points, required }) => points !== 0 || required).map(({ id, points, required }) => `${id}:${points}:${required}`).sort()].join();
  });
  return asks === gives;
}, "isSameRule");
const isSameChildren = /* @__PURE__ */ __name((one, other) => {
  const ids = new Set(one.map(({ id }) => id));
  return other.length === ids.size && other.every(({ id }) => ids.has(id));
}, "isSameChildren");
const openDraft = /* @__PURE__ */ __name((stored, children) => {
  const { needed, listed } = readRule(stored);
  const given = new Map(listed.map((child) => [child.id, child]));
  return {
    rule: stored.ruletype ?? "",
    outcome: stored.ruletype ? stored.ruleoutcome : OUTCOME.complete,
    needed: String(needed || 1),
    points: Object.fromEntries(children.map(({ id }) => [id, String(given.get(id)?.points ?? 0)])),
    required: Object.fromEntries(children.map(({ id }) => [id, given.get(id)?.required ?? false]))
  };
}, "openDraft");
const unlisted = /* @__PURE__ */ __name((stored, children) => {
  const { type, listed } = readRule(stored);
  const known = new Set(listed.map(({ id }) => id));
  return type === "points" ? children.map(({ id }) => id).filter((id) => !known.has(id)) : [];
}, "unlisted");
const carryDraft = /* @__PURE__ */ __name((draft, before, now) => {
  const here = new Set(now.map(({ id }) => id));
  const known = new Set(before.map(({ id }) => id));
  return {
    draft: {
      ...draft,
      points: Object.fromEntries(now.map(({ id }) => [id, draft.points[id] ?? "0"])),
      required: Object.fromEntries(now.map(({ id }) => [id, draft.required[id] ?? false]))
    },
    came: now.map(({ id }) => id).filter((id) => !known.has(id)),
    went: before.filter(({ id }) => !here.has(id))
  };
}, "carryDraft");
const numberOf = /* @__PURE__ */ __name((text) => {
  const typed = text.trim();
  const number = Number(typed);
  return /^\d*$/.test(typed) && Number.isSafeInteger(number) ? number : null;
}, "numberOf");
const sumOf = /* @__PURE__ */ __name((draft) => {
  const points = Object.values(draft.points).map(numberOf);
  const needed = numberOf(draft.needed);
  return needed === null || points.includes(null) ? null : { gives: points.reduce((sum, value) => sum + (value ?? 0), 0), needed };
}, "sumOf");
const faults = /* @__PURE__ */ __name((draft) => {
  if (draft.rule !== POINTS) {
    return { needed: null, points: [] };
  }
  const sum = sumOf(draft);
  const short = sum !== null && sum.gives < sum.needed;
  return {
    needed: (numberOf(draft.needed) ?? 0) < 1 ? "needed" : short && "short" || null,
    points: Object.keys(draft.points).map(Number).filter((id) => numberOf(draft.points[id]) === null)
  };
}, "faults");
const configOf = /* @__PURE__ */ __name((draft, children, stored) => {
  if (draft.rule === "") {
    return NO_RULE;
  }
  const ruleconfig = draft.rule === POINTS ? JSON.stringify({
    base: { points: numberOf(draft.needed) },
    competencies: children.map(({ id }) => ({
      id,
      points: numberOf(draft.points[id] ?? ""),
      required: draft.required[id] ? 1 : 0
    }))
  }) : null;
  return {
    ruletype: draft.rule,
    ruleoutcome: draft.outcome,
    ruleconfig: draft.rule !== POINTS && draft.rule === stored.ruletype ? stored.ruleconfig : ruleconfig
  };
}, "configOf");
const changesRule = /* @__PURE__ */ __name((draft, children, stored) => {
  const { needed, points } = faults(draft);
  return needed !== null || points.length > 0 || !isSameRule(configOf(draft, children, stored), stored);
}, "changesRule");
const isEdited = /* @__PURE__ */ __name((opened, draft) => {
  const differs = /* @__PURE__ */ __name((one, other) => one !== other && (numberOf(one) ?? one) !== (numberOf(other) ?? other), "differs");
  return draft.rule !== opened.rule || draft.rule !== "" && draft.outcome !== opened.outcome || differs(draft.needed, opened.needed) || Object.keys(draft.points).map(Number).some((id) => differs(draft.points[id], opened.points[id] ?? "0") || draft.required[id] !== (opened.required[id] ?? false));
}, "isEdited");
const erases = /* @__PURE__ */ __name((draft, stored) => {
  if (!stored.ruletype || draft.rule === stored.ruletype) {
    return null;
  }
  if (draft.rule !== "" && stored.ruletype === POINTS) {
    return "points";
  }
  return draft.rule === "" || stored.ruleconfig ? "rule" : null;
}, "erases");
export {
  NO_RULE,
  OUTCOME,
  POINTS,
  carryDraft,
  changesRule,
  configOf,
  erases,
  faults,
  isEdited,
  isSameChildren,
  isSameRule,
  numberOf,
  openDraft,
  readRule,
  ruleOf,
  sumOf,
  unlisted
};
//# sourceMappingURL=rulefacts.dev.js.map
