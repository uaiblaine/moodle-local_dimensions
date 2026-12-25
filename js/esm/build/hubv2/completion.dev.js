var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How a competency is completed, in the panel's words: what its rule asks of its children, and what happens when they
 * give it.
 *
 * The rule is read from the framework's insights once they are there, since they know which children still exist, and
 * from the competency's own configuration before. A competency without a rule is not said to be assessed by hand: what a
 * course or an activity does on its completion can still complete it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/completion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fillCount } from "./strings";
const OUTCOMES = ["none", "evidence", "complete", "recommend"];
const OUTCOME_LABELS = {
  none: "hubv2_done_nothing",
  evidence: "hubv2_done_evidence",
  complete: "hubv2_done_complete",
  recommend: "hubv2_done_recommend"
};
const whole = /* @__PURE__ */ __name((value) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.trunc(number) : 0;
}, "whole");
const pointsOf = /* @__PURE__ */ __name((config) => {
  let read = null;
  try {
    read = JSON.parse(config || "null");
  } catch {
  }
  const listed = Array.isArray(read?.competencies) ? read.competencies : [];
  const children = listed.filter((child) => typeof child === "object" && child !== null);
  return {
    required: whole(read?.base?.points),
    available: children.reduce((sum, child) => sum + whole(child.points), 0),
    requiredchildren: children.filter((child) => whole(child.required) !== 0).length
  };
}, "pointsOf");
const ownRule = /* @__PURE__ */ __name((node) => {
  const name = (node.ruletype ?? "").split("\\").pop() ?? "";
  const type = name.replace(/^competency_rule_(?=(?:all|points)$)/, "");
  const none = { required: 0, available: 0, requiredchildren: 0 };
  return { type, outcome: OUTCOMES[node.ruleoutcome] ?? "", ...type === "points" ? pointsOf(node.ruleconfig) : none };
}, "ownRule");
const completionOf = /* @__PURE__ */ __name((labels, node, known) => {
  if (!node.ruletype) {
    return { main: labels.managecompetencies_norule, more: node.haschildren ? [labels.hubv2_done_norule] : [], never: false };
  }
  const rule = known ?? ownRule(node);
  const outcome = labels[OUTCOME_LABELS[rule.outcome] ?? ""] ?? "";
  const never = known !== null && !known.canfire;
  if (rule.type === "points") {
    return {
      main: fillCount(labels, "hubv2_done_points", rule.required),
      more: [
        fillCount(labels, "hubv2_done_available", rule.available),
        rule.requiredchildren > 0 ? fillCount(labels, "hubv2_done_required", rule.requiredchildren) : "",
        outcome
      ].filter((line) => line !== ""),
      never
    };
  }
  return {
    main: rule.type === "all" ? labels.hubv2_done_all : node.rulelabel,
    more: outcome === "" ? [] : [outcome],
    never
  };
}, "completionOf");
export {
  completionOf
};
//# sourceMappingURL=completion.dev.js.map
