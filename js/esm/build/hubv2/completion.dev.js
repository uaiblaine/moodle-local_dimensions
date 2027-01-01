var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How a competency is completed, in the panel's words: what its rule asks of its children, and what happens when they
 * give it.
 *
 * The rule is the one of the newest reading (ruleAt()), for the panel and for whatever else says something of it.
 *
 * A competency without a rule is not said to be assessed by hand: what a course or an activity does on its completion can still
 * complete it. Nor is one said to be completed by a rule that gives a value which is not proficient.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/completion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { readRule } from "./rulefacts";
import { weakDefault } from "./scalefacts";
import { fill, fillCount } from "./strings";
const OUTCOMES = ["none", "evidence", "complete", "recommend"];
const OUTCOME_LABELS = {
  none: "hubv2_done_nothing",
  evidence: "hubv2_done_evidence",
  complete: "hubv2_done_complete",
  recommend: "hubv2_done_recommend"
};
const outcomeOf = /* @__PURE__ */ __name((name) => OUTCOMES.find((outcome) => outcome === name) ?? "none", "outcomeOf");
const ownRule = /* @__PURE__ */ __name((node) => {
  if (!node.ruletype) {
    return null;
  }
  const { type, outcome, needed, listed } = readRule(node);
  const available = listed.reduce((sum, child) => sum + child.points, 0);
  return {
    type,
    label: node.rulelabel,
    outcome: outcomeOf(OUTCOMES[outcome]),
    needed,
    available,
    listed,
    never: type === "points" && (listed.length === 0 || available < needed) || type === "all" && !node.haschildren
  };
}, "ownRule");
const ruleAt = /* @__PURE__ */ __name((node, index) => {
  if (index === null || (node.readat ?? 0) > (index.answer.readat ?? 0)) {
    return ownRule(node);
  }
  const known = index.rules.get(node.id);
  return known ? {
    type: known.type,
    label: known.label,
    outcome: outcomeOf(known.outcome),
    needed: known.required,
    available: known.available,
    listed: known.children,
    never: !known.canfire
  } : null;
}, "ruleAt");
const completionOf = /* @__PURE__ */ __name((labels, node, rule, values) => {
  if (rule === null) {
    return { main: labels.managecompetencies_norule, more: node.haschildren ? [labels.hubv2_done_norule] : [], never: false };
  }
  const weak = rule.outcome === "complete" ? weakDefault(values) : null;
  const outcome = weak === null ? labels[OUTCOME_LABELS[rule.outcome]] ?? "" : fill(labels.hubv2_rule_notproficient, weak);
  const { never } = rule;
  const required = rule.listed.filter((child) => child.required).length;
  if (rule.type === "points") {
    return {
      main: fillCount(labels, "hubv2_done_points", rule.needed),
      more: [
        fillCount(labels, "hubv2_done_available", rule.available),
        required > 0 ? fillCount(labels, "hubv2_done_required", required) : "",
        outcome
      ].filter((line) => line !== ""),
      never
    };
  }
  return {
    main: rule.type === "all" ? labels.hubv2_done_all : rule.label,
    more: outcome === "" ? [] : [outcome],
    never
  };
}, "completionOf");
export {
  completionOf,
  ruleAt
};
//# sourceMappingURL=completion.dev.js.map
