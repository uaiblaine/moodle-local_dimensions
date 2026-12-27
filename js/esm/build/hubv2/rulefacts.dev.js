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
 * Over a rule that somebody changed meanwhile only what the person changed is kept: every other field takes what is stored, and
 * what was taken and what stands against it are handed on by field, to be said (carryDraft()).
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
  const name = (ruletype ?? "").replace(/^\\/, "");
  const type = /^core_competency\\competency_rule_(all|points)$/.exec(name)?.[1] ?? name.split("\\").pop() ?? "";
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
const isStillOf = /* @__PURE__ */ __name((rule, before, now) => ruleOf(rule).ruleconfig === null || isSameChildren(before, now), "isStillOf");
const openDraft = /* @__PURE__ */ __name((stored, children, name = "") => {
  const { type, needed, listed } = readRule(stored);
  const given = new Map(listed.map((child) => [child.id, child]));
  return {
    rule: stored.ruletype ?? "",
    outcome: stored.ruletype ? stored.ruleoutcome : OUTCOME.complete,
    needed: String(needed || 1),
    points: Object.fromEntries(children.map(({ id }) => [id, String(given.get(id)?.points ?? 0)])),
    required: Object.fromEntries(children.map(({ id }) => [id, given.get(id)?.required ?? false])),
    other: stored.ruletype && !["all", "points"].includes(type) ? { type: stored.ruletype, name, config: stored.ruleconfig } : null
  };
}, "openDraft");
const unlisted = /* @__PURE__ */ __name((stored, children) => {
  const { type, listed } = readRule(stored);
  const known = new Set(listed.map(({ id }) => id));
  return type === "points" ? children.map(({ id }) => id).filter((id) => !known.has(id)) : [];
}, "unlisted");
const numberOf = /* @__PURE__ */ __name((text) => {
  const typed = text.trim();
  const number = Number(typed);
  return /^\d*$/.test(typed) && Number.isSafeInteger(number) ? number : null;
}, "numberOf");
const differs = /* @__PURE__ */ __name((one, other) => {
  const [a, b] = [one, other].map((value) => typeof value === "string" ? numberOf(value) ?? value : value);
  return a !== b;
}, "differs");
const isPointed = /* @__PURE__ */ __name((opened, draft) => differs(draft.needed, opened.needed) || Object.keys(draft.points).map(Number).some((id) => differs(draft.points[id], opened.points[id] ?? "0") || draft.required[id] !== (opened.required[id] ?? false)), "isPointed");
const carriedRule = /* @__PURE__ */ __name((opened, draft, stored, barren) => {
  if (barren) {
    return draft.rule === "" ? "" : stored.rule;
  }
  const ispoints = draft.rule === POINTS && stored.rule !== POINTS && isPointed(opened, draft);
  return stored.rule === "" || draft.rule !== opened.rule || ispoints ? draft.rule : stored.rule;
}, "carriedRule");
const carryDraft = /* @__PURE__ */ __name((opened, draft, before, now) => {
  const { stored, children } = now;
  const known = new Set(before.map(({ id }) => id));
  const here = new Set(children.map(({ id }) => id));
  const [taken, over] = [[], []];
  const pick = /* @__PURE__ */ __name((field, was, is, there, isseen2) => {
    if (!differs(is, there)) {
      return is;
    }
    const isown = differs(is, was);
    if (isseen2 && (!isown || differs(there, was))) {
      (isown ? over : taken).push(field);
    }
    return isown ? is : there;
  }, "pick");
  const rule = carriedRule(opened, draft, stored, children.length === 0);
  const isemptied = stored.rule === "" && !isSameChildren(before, children);
  if (rule !== draft.rule) {
    taken.push({ of: "rule" });
  } else if (rule !== stored.rule && stored.rule !== opened.rule && !isemptied) {
    over.push({ of: "rule" });
  }
  const outcome = stored.rule === "" ? draft.outcome : pick({ of: "outcome" }, opened.outcome, draft.outcome, stored.outcome, rule !== "");
  const [isread, isseen] = [stored.rule === POINTS, rule === POINTS];
  const needed = isread ? pick({ of: "needed" }, opened.needed, draft.needed, stored.needed, isseen) : draft.needed;
  const points = Object.fromEntries(children.map(({ id }) => {
    const typed = draft.points[id] ?? "0";
    return [id, isread ? pick(
      { of: "points", child: id },
      opened.points[id] ?? "0",
      typed,
      stored.points[id],
      isseen && known.has(id)
    ) : typed];
  }));
  const required = Object.fromEntries(children.map(({ id }) => {
    const typed = draft.required[id] ?? false;
    return [id, isread ? pick(
      { of: "required", child: id },
      opened.required[id] ?? false,
      typed,
      stored.required[id],
      isseen && known.has(id)
    ) : typed];
  }));
  return {
    draft: { rule, outcome, needed, points, required, other: draft.other ?? stored.other },
    came: children.map(({ id }) => id).filter((id) => !known.has(id)),
    went: before.filter(({ id }) => !here.has(id)),
    taken,
    over
  };
}, "carryDraft");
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
  const had = draft.other?.type === draft.rule ? draft.other.config : ruleconfig;
  return {
    ruletype: draft.rule,
    ruleoutcome: draft.outcome,
    ruleconfig: draft.rule !== POINTS && draft.rule === stored.ruletype ? stored.ruleconfig : had
  };
}, "configOf");
const changesRule = /* @__PURE__ */ __name((draft, children, stored) => {
  const { needed, points } = faults(draft);
  return needed !== null || points.length > 0 || !isSameRule(configOf(draft, children, stored), stored);
}, "changesRule");
const isEdited = /* @__PURE__ */ __name((opened, draft) => draft.rule !== opened.rule || draft.rule !== "" && draft.outcome !== opened.outcome || isPointed(opened, draft), "isEdited");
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
  isStillOf,
  numberOf,
  openDraft,
  readRule,
  ruleOf,
  sumOf,
  unlisted
};
//# sourceMappingURL=rulefacts.dev.js.map
