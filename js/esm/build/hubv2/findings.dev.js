var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The checker's findings (idea I27): the order the panel lists them in and F8 walks, the parts of the list, one for each kind,
 * which of them are open and what each shows, the words of each finding, and the action of the registry that fixes each kind.
 *
 * The findings come from the framework's insights (insights.ts), in the order of the tree and each with its first-level
 * competency; their words are the server's strings, hubv2_check_<code> (the title) and a line for the kind. The codes are listed
 * here by literal key: a code the client does not know yet is listed last, titled by its code, with no line and no fix.
 *
 * The list is never read whole: a part shows a span of its findings, and the walk opens the part it enters at the page that
 * holds the finding. A structure of thousands with nothing described has a finding for each.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/findings
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill, fillObject } from "./strings";
const CHECK_CODES = [
  "rule_cannot_fire",
  "rule_without_children",
  "rule_single_child",
  "unused",
  "idnumber_empty",
  "description_empty",
  "colour_contrast"
];
const TITLES = {
  "rule_cannot_fire": "hubv2_check_rule_cannot_fire",
  "rule_without_children": "hubv2_check_rule_without_children",
  "rule_single_child": "hubv2_check_rule_single_child",
  "unused": "hubv2_check_unused",
  "idnumber_empty": "hubv2_check_idnumber_empty",
  "description_empty": "hubv2_check_description_empty",
  "colour_contrast": "hubv2_check_colour_contrast"
};
const MEANINGS = {
  "rule_cannot_fire": "hubv2_check_rule_cannot_fire_about",
  "rule_without_children": "hubv2_check_rule_without_children_desc",
  "rule_single_child": "hubv2_check_rule_single_child_desc",
  "unused": "hubv2_check_unused_desc",
  "idnumber_empty": "hubv2_check_idnumber_empty_desc",
  "description_empty": "hubv2_check_description_empty_desc",
  "colour_contrast": "hubv2_check_colour_contrast_about"
};
const FIXES = {
  "rule_cannot_fire": "rule",
  "rule_without_children": "addchild",
  "rule_single_child": "rule",
  "unused": "links",
  "idnumber_empty": "edit",
  "description_empty": "edit",
  "colour_contrast": "appearance"
};
const isKnownCode = /* @__PURE__ */ __name((code) => CHECK_CODES.includes(code), "isKnownCode");
const rank = /* @__PURE__ */ __name((code) => isKnownCode(code) ? CHECK_CODES.indexOf(code) : CHECK_CODES.length, "rank");
const orderFindings = /* @__PURE__ */ __name((checks) => checks.map((check, index) => ({ check, index })).sort((x, y) => rank(x.check.code) - rank(y.check.code) || x.index - y.index).map(({ check }) => check), "orderFindings");
const findingParts = /* @__PURE__ */ __name((findings) => {
  const parts = [];
  findings.forEach((check, index) => {
    let part = parts.at(-1);
    if (part?.code !== check.code) {
      part = { code: check.code, start: index, count: 0, branches: /* @__PURE__ */ new Map() };
      parts.push(part);
    }
    part.count++;
    part.branches.set(check.branchid, (part.branches.get(check.branchid) ?? 0) + 1);
  });
  return parts;
}, "findingParts");
const FINDINGS_PAGE = 50;
const FRESH_CHECK = { open: null, spans: {}, place: null };
const openParts = /* @__PURE__ */ __name((view, parts) => view.open ?? parts.slice(0, 1).map(({ code }) => code), "openParts");
const togglePart = /* @__PURE__ */ __name((view, parts, code) => {
  const open = openParts(view, parts);
  return { ...view, open: open.includes(code) ? open.filter((other) => other !== code) : [...open, code] };
}, "togglePart");
const spanOf = /* @__PURE__ */ __name((view, part) => {
  const { from, to } = view.spans[part.code] ?? { from: 0, to: FINDINGS_PAGE };
  if (from >= part.count) {
    const last = Math.floor((part.count - 1) / FINDINGS_PAGE) * FINDINGS_PAGE;
    return { from: last, to: part.count };
  }
  return { from, to: Math.min(to, part.count) };
}, "spanOf");
const widen = /* @__PURE__ */ __name((view, part, side) => {
  const { from, to } = spanOf(view, part);
  const span = side === "before" ? { from: Math.max(0, from - FINDINGS_PAGE), to } : { from, to: to + FINDINGS_PAGE };
  return { ...view, spans: { ...view.spans, [part.code]: span } };
}, "widen");
const standOn = /* @__PURE__ */ __name((view, parts, at) => {
  const part = parts.find(({ start, count }) => at >= start && at < start + count);
  if (!part) {
    return view;
  }
  const open = openParts(view, parts);
  const span = spanOf(view, part);
  const inpart = at - part.start;
  const from = Math.floor(inpart / FINDINGS_PAGE) * FINDINGS_PAGE;
  return {
    open: open.includes(part.code) ? view.open : [...open, part.code],
    spans: { ...view.spans, [part.code]: inpart >= span.from && inpart < span.to ? span : { from, to: from + FINDINGS_PAGE } },
    place: { at, on: true }
  };
}, "standOn");
const shownBranches = /* @__PURE__ */ __name((findings, part, span) => {
  const groups = [];
  findings.slice(part.start + span.from, part.start + span.to).forEach((check, index) => {
    let group = groups.at(-1);
    if (group?.branchid !== check.branchid) {
      group = { branchid: check.branchid, total: part.branches.get(check.branchid) ?? 0, rows: [] };
      groups.push(group);
    }
    group.rows.push({ check, at: part.start + span.from + index });
  });
  return groups;
}, "shownBranches");
const absentCodes = /* @__PURE__ */ __name((checks, usagechecked) => {
  const present = new Set(checks.map((check) => check.code));
  return CHECK_CODES.filter((code) => !present.has(code) && (code !== "unused" || usagechecked));
}, "absentCodes");
const stepFinding = /* @__PURE__ */ __name((count, place, forward) => {
  if (count <= 0) {
    return null;
  }
  if (place === null) {
    return forward ? 0 : count - 1;
  }
  return (place.at + (forward ? Number(place.on) : -1) + count) % count;
}, "stepFinding");
const keyOf = /* @__PURE__ */ __name(({ code, competencyid }) => `${code} ${competencyid}`, "keyOf");
const resume = /* @__PURE__ */ __name((before, after, place) => {
  if (place === null || after.length === 0) {
    return null;
  }
  const now = new Map(after.map((check, index) => [keyOf(check), index]));
  const same = place.on && before[place.at] ? now.get(keyOf(before[place.at])) : void 0;
  if (same !== void 0) {
    return { at: same, on: true };
  }
  const next = before.slice(place.at).find((check) => now.has(keyOf(check)));
  if (next) {
    return { at: now.get(keyOf(next)) ?? 0, on: false };
  }
  const last = before.slice(0, place.at).reverse().find((check) => now.has(keyOf(check)));
  return { at: last ? (now.get(keyOf(last)) ?? 0) + 1 : 0, on: false };
}, "resume");
const fixFor = /* @__PURE__ */ __name((code, canmanage) => canmanage && isKnownCode(code) ? FIXES[code] : null, "fixFor");
const codeTitle = /* @__PURE__ */ __name((labels, code) => isKnownCode(code) ? labels[TITLES[code]] || code : code, "codeTitle");
const codeMeaning = /* @__PURE__ */ __name((labels, code) => isKnownCode(code) ? labels[MEANINGS[code]] ?? "" : "", "codeMeaning");
const findingFacts = /* @__PURE__ */ __name((labels, check) => {
  const values = Object.fromEntries(check.params.map(({ name, value }) => [name, value]));
  if (check.code === "colour_contrast" && values.ratio) {
    return [{ words: `${values.ratio.replace(".", labels["core_langconfig:decsep"] ?? ".")}:1`, number: true }];
  }
  if (check.code !== "rule_cannot_fire") {
    return [];
  }
  const facts = [];
  if (Number(values.available) < Number(values.required)) {
    facts.push({ words: fillObject(labels.hubv2_check_points, values), number: false });
  }
  if (Number(values.missing) > 0) {
    facts.push({ number: false, words: values.missing === "1" ? labels.hubv2_check_missing : fill(labels.hubv2_check_missing_many, values.missing) });
  }
  return facts;
}, "findingFacts");
const findingCounts = /* @__PURE__ */ __name((checks) => {
  const counts = /* @__PURE__ */ new Map();
  checks.forEach((check) => counts.set(check.competencyid, (counts.get(check.competencyid) ?? 0) + 1));
  return counts;
}, "findingCounts");
export {
  CHECK_CODES,
  FINDINGS_PAGE,
  FRESH_CHECK,
  absentCodes,
  codeMeaning,
  codeTitle,
  findingCounts,
  findingFacts,
  findingParts,
  fixFor,
  isKnownCode,
  openParts,
  orderFindings,
  resume,
  shownBranches,
  spanOf,
  standOn,
  stepFinding,
  togglePart,
  widen
};
//# sourceMappingURL=findings.dev.js.map
