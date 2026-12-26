var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What is said of a deletion, of a competency or of a structure: what goes with it, and why core refuses it.
 *
 * Core deletes every descendant of a competency with it, and refuses, answering false with no reason, when
 * the competency or any of them is in use (competency::can_all_be_deleted(): a template, a plan, a course, a
 * user's record or rating, a badge criterion). local_dimensions_competency_delete_check answers the same
 * decision with its reasons; the counts in it are exact only for a site-level manager, and otherwise say
 * which reasons apply. Of a structure the server says yes or no, and how many competencies go with it.
 *
 * Plain words, a name in them as it is: React draws them as text (DeletionQuestion.tsx).
 *
 * @module     local_dimensions/hubv2/deletion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill, fillCount, fillObject } from "./strings";
const involvedOf = /* @__PURE__ */ __name((check) => ({ candelete: check.candelete, below: check.descendants, parentrule: check.parenthasrule, uses: check }), "involvedOf");
const involvedOfStructure = /* @__PURE__ */ __name(({ candelete, competencycount }) => ({ candelete, below: competencycount, parentrule: false, uses: null }), "involvedOfStructure");
const isSameDeletion = /* @__PURE__ */ __name((asked, now) => asked.candelete === now.candelete && asked.below === now.below && asked.parentrule === now.parentrule, "isSameDeletion");
const blockedReasons = /* @__PURE__ */ __name((labels, check) => {
  const reason = /* @__PURE__ */ __name((kind, count) => check.exact ? fillCount(labels, `hubv2_delete_blocked_${kind}`, count) : labels[`hubv2_delete_blocked_${kind}_some`], "reason");
  return [
    check.templates > 0 ? reason("templates", check.templates) : "",
    check.plans > 0 ? reason("plans", check.plans) : "",
    check.courses > 0 ? reason("courses", check.courses) : "",
    check.users > 0 ? reason("users", check.users) : "",
    check.badges ? labels.hubv2_delete_blocked_badges : ""
  ].filter((reason2) => reason2 !== "");
}, "blockedReasons");
const lossWords = /* @__PURE__ */ __name((labels, kind, below) => {
  const structure = kind === "structure";
  if (below === 0) {
    return structure ? labels.hubv2_fw_delete_empty : labels.hubv2_delete_confirm_leaf;
  }
  return fillCount(labels, structure ? "hubv2_fw_delete_with" : "hubv2_delete_confirm_tree", below);
}, "lossWords");
const commitWords = /* @__PURE__ */ __name((labels, kind, below) => {
  if (kind === "structure") {
    return labels.hubv2_fw_delete;
  }
  return below === 0 ? labels.hubv2_delete : fill(labels.hubv2_delete_commit, String(below + 1));
}, "commitWords");
const doneWords = /* @__PURE__ */ __name((labels, name, below) => {
  if (below > 1) {
    return fillObject(labels.hubv2_delete_done_tree, { name, count: String(below) });
  }
  return fill(below === 1 ? labels.hubv2_delete_done_tree_one : labels.hubv2_delete_done, name);
}, "doneWords");
const introWords = /* @__PURE__ */ __name((labels, below) => below === 0 ? labels.hubv2_delete_blocked_intro : fillCount(labels, "hubv2_delete_blocked_intro_tree", below), "introWords");
const refusalOf = /* @__PURE__ */ __name((labels, kind, involved) => {
  const changed = { lead: labels.hubv2_delete_blocked_changed, reasons: [], advice: [] };
  if (!involved || involved.candelete) {
    return changed;
  }
  if (kind === "structure") {
    return { lead: labels.hubv2_fw_delete_blocked, reasons: [], advice: [] };
  }
  const { uses } = involved;
  const reasons = uses ? blockedReasons(labels, uses) : [];
  if (!uses || reasons.length === 0) {
    return changed;
  }
  const links = uses.templates > 0 || uses.plans > 0 || uses.courses > 0 || uses.badges;
  return {
    lead: introWords(labels, involved.below),
    reasons,
    advice: [
      links ? labels.hubv2_delete_blocked_closing_links : "",
      uses.users > 0 ? labels.hubv2_delete_blocked_closing_users : ""
    ].filter((line) => line !== "")
  };
}, "refusalOf");
const helpsToHide = /* @__PURE__ */ __name((kind, involved, visible) => visible && involved !== null && !involved.candelete && (kind === "structure" || (involved.uses?.users ?? 0) > 0), "helpsToHide");
const seeUseOf = /* @__PURE__ */ __name((involved, offered, measure) => {
  const uses = involved?.candelete === false ? involved.uses : null;
  if (!involved || !uses) {
    return null;
  }
  if (involved.below === 0) {
    const kind = offered.find((one) => (one === "courses" || one === "templates") && uses[one] > 0);
    return kind ? { by: "window", kind } : null;
  }
  const used = ["courses", "templates", "plans"].filter((one) => uses[one] > 0);
  const counted = used.find((one) => one === measure) ?? used[0];
  return counted ? { by: "lens", measure: counted } : null;
}, "seeUseOf");
export {
  blockedReasons,
  commitWords,
  doneWords,
  helpsToHide,
  involvedOf,
  involvedOfStructure,
  isSameDeletion,
  lossWords,
  refusalOf,
  seeUseOf
};
//# sourceMappingURL=deletion.dev.js.map
