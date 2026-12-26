var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The question before a window is closed over what it holds: what was changed and not saved, or a save nobody has answered yet.
 *
 * It is the window's own: core's dialogues with a form have none. It is drawn over the window that asks, which draws it beside
 * itself and stays what is open.
 *
 * @module     local_dimensions/hubv2/askleave
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useQuestion } from "./usequestion";
const useAskToLeave = /* @__PURE__ */ __name((labels) => {
  const { ask, layer } = useQuestion(labels);
  return {
    /**
     * Ask.
     *
     * @param {boolean} unanswered Whether a save is out that nobody answered.
     * @returns {Promise} Resolves with whether to leave.
     */
    ask: /* @__PURE__ */ __name((unanswered) => ask(unanswered ? {
      title: labels.hubv2_form_leave_title,
      body: labels.hubv2_form_leave,
      yes: labels.hubv2_form_leave_button,
      no: labels.hubv2_form_keepwaiting
    } : {
      title: labels.hubv2_form_unsaved_title,
      body: labels.hubv2_form_unsaved,
      yes: labels.hubv2_form_discard
    }), "ask"),
    layer
  };
}, "useAskToLeave");
export {
  useAskToLeave
};
//# sourceMappingURL=askleave.dev.js.map
