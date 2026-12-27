var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The question before a window is closed over what it holds: what was changed and not saved, or a save nobody has answered yet.
 *
 * It is the window's own: core's dialogues with a form have none. It is drawn over the window that asks, which draws it beside
 * itself and stays what is open.
 *
 * What is waited for may have words of its own, as an import has, which goes on for minutes.
 *
 * Whether to stop waiting is asked only while there is something to wait for. Once the save was answered the question goes and a
 * yes to it counts no more, or the window would go with an answer nobody saw.
 *
 * @module     local_dimensions/hubv2/askleave
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef } from "react";
import { useQuestion } from "./usequestion";
const useAskToLeave = /* @__PURE__ */ __name((labels, words) => {
  const { ask, drop, open, layer } = useQuestion(labels);
  const waiting = useRef(null);
  return {
    /**
     * Ask.
     *
     * @param {boolean} unanswered Whether a save is out that nobody answered.
     * @returns {Promise} Resolves with whether to leave.
     */
    ask: /* @__PURE__ */ __name(async (unanswered) => {
      if (!unanswered) {
        return ask({
          title: labels.hubv2_form_unsaved_title,
          body: labels.hubv2_form_unsaved,
          yes: labels.hubv2_form_discard
        });
      }
      const answer = ask({
        title: words?.title ?? labels.hubv2_form_leave_title,
        body: words?.body ?? labels.hubv2_form_leave,
        yes: labels.hubv2_form_leave_button,
        no: labels.hubv2_form_keepwaiting
      });
      waiting.current = answer;
      return await answer && waiting.current === answer;
    }, "ask"),
    /**
     * Take the question whether to stop waiting away.
     *
     * @returns {Promise} Resolves with whether it was still open.
     */
    answered: /* @__PURE__ */ __name(async () => {
      const answer = waiting.current;
      waiting.current = null;
      if (!answer || !open()) {
        return false;
      }
      drop();
      await answer;
      return true;
    }, "answered"),
    layer
  };
}, "useAskToLeave");
export {
  useAskToLeave
};
//# sourceMappingURL=askleave.dev.js.map
