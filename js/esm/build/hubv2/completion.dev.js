var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How a competency is completed, in the panel's words: what its rule asks of its children, and what happens when they
 * give it.
 *
 * The rule is read from the framework's insights once they are there, since they know which children still exist, and
 * from the competency's own configuration before. A competency without a rule is not said to be assessed by hand: what a
 * course or an activity does on its completion can still complete it. Nor is one said to be completed by a rule that gives a value
 * which is not proficient.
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
const ownRule = /* @__PURE__ */ __name((node) => {
  const { type, outcome, needed, listed } = readRule(node);
  return {
    type,
    outcome: OUTCOMES[outcome] ?? "",
    required: needed,
    available: listed.reduce((sum, child) => sum + child.points, 0),
    requiredchildren: listed.filter((child) => child.required).length
  };
}, "ownRule");
const completionOf = /* @__PURE__ */ __name((labels, node, known, values) => {
  if (!node.ruletype) {
    return { main: labels.managecompetencies_norule, more: node.haschildren ? [labels.hubv2_done_norule] : [], never: false };
  }
  const rule = known ?? ownRule(node);
  const weak = rule.outcome === "complete" ? weakDefault(values) : null;
  const outcome = weak === null ? labels[OUTCOME_LABELS[rule.outcome] ?? ""] ?? "" : fill(labels.hubv2_rule_notproficient, weak);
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
