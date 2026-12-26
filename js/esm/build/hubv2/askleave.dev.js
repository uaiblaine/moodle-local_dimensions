var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The question before a window is closed over what it holds: what was changed and not saved, or a save nobody has answered yet.
 *
 * It is the window's own: core's dialogues with a form have none.
 *
 * @module     local_dimensions/hubv2/askleave
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { load } from "./amd";
const askToLeave = /* @__PURE__ */ __name(async (labels, unanswered) => {
  const question = await load("local_dimensions/central/question");
  const words = unanswered ? [labels.hubv2_form_leave_title, labels.hubv2_form_leave, labels.hubv2_form_leave_button, labels.hubv2_form_keepwaiting] : [labels.hubv2_form_unsaved_title, labels.hubv2_form_unsaved, labels.hubv2_form_discard];
  return question.askSave(words[0], `<p>${words[1]}</p>`, words[2], words[3]);
}, "askToLeave");
export {
  askToLeave
};
//# sourceMappingURL=askleave.dev.js.map
