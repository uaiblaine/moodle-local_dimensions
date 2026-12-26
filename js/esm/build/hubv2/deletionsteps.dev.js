var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where a deletion is, from the press to the end.
 *
 * What it involves is checked as the window opens and once more on the press, since the number in the button is what the person
 * agrees to and nothing brings back what goes. When that is another by then nothing is deleted, and the window asks again. A moment
 * is left between that reading and core's own, and core decides of use, never of how many.
 *
 * Pure: Jest pins it without a DOM. usedeletion.ts drives it, DeletionQuestion.tsx draws it.
 *
 * @module     local_dimensions/hubv2/deletionsteps
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { isSameDeletion } from "./deletion";
const OPENING = { step: "checking", involved: null, changed: false, words: "" };
const isOut = /* @__PURE__ */ __name((step) => step === "deleting" || step === "unanswered", "isOut");
const mayLeave = /* @__PURE__ */ __name((step) => step !== "deleting", "mayLeave");
const checked = /* @__PURE__ */ __name((deletion, involved) => {
  const out = isOut(deletion.step);
  if (out && deletion.involved && isSameDeletion(deletion.involved, involved)) {
    return deletion;
  }
  return { step: involved.candelete ? "asks" : "refused", involved, changed: out, words: "" };
}, "checked");
const nextDeletion = /* @__PURE__ */ __name((deletion, happening) => {
  const { step } = deletion;
  const waits = step === "checking" || isOut(step);
  switch (happening.type) {
    case "checked":
      return waits ? checked(deletion, happening.involved) : deletion;
    case "lost":
      return waits ? { ...OPENING, step: "unread" } : deletion;
    case "again":
      return step === "unread" ? OPENING : deletion;
    case "agreed":
      return step === "asks" ? { ...deletion, step: "deleting", changed: false } : deletion;
    case "waited":
      return step === "deleting" ? { ...deletion, step: "unanswered" } : deletion;
    default:
      return waits ? { step: "refused", involved: happening.involved, changed: false, words: happening.words } : deletion;
  }
}, "nextDeletion");
export {
  OPENING,
  isOut,
  mayLeave,
  nextDeletion
};
//# sourceMappingURL=deletionsteps.dev.js.map
