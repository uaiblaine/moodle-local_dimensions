var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The workspace in its page: over the whole of it, with the Escape that gives it back, and drawn anew with the tab only once
 * nothing would be lost by it.
 *
 * An Escape closes what is open first. The competencies take theirs for the way back to the template's row before it gets here
 * (Work.tsx), and with the focus in a text field it is the field's.
 *
 * What draws the tab again waits for what is open and for what is being written. What went wrong and was not closed yet is handed
 * to the page's own messages then, which outlive this workspace.
 *
 * @module     local_dimensions/plans/useunderpage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { load, notifyError } from "../hubv2/amd";
import { isTextField } from "../hubv2/gestures";
import { escapeHtml } from "../hubv2/html";
import { useExpanded, useExpandedVisit } from "../hubv2/useexpanded";
import { useRedraw } from "../hubv2/useredraw";
const wrongOf = /* @__PURE__ */ __name((toast) => [...toast?.standing ?? [], ...toast?.failed ? [toast] : []].map(({ text }) => text).join(" "), "wrongOf");
const useUnderPage = /* @__PURE__ */ __name(({ root, expanded, leave, covered, busy, toast }, open) => {
  useExpandedVisit(root);
  useExpanded(root, expanded, {
    leave,
    /**
     * What an Escape is for before it gives the page back.
     *
     * @returns {object} What there is.
     */
    uses: /* @__PURE__ */ __name(() => {
      const active = document.activeElement;
      const elsewhere = active !== null && active !== document.body && root.current?.contains(active) !== true;
      return {
        layer: covered() || elsewhere,
        field: active !== null && isTextField(active),
        line: false,
        first: false,
        mode: false,
        area: false,
        picks: false,
        branch: false
      };
    }, "uses")
  });
  useRedraw({
    busy,
    /**
     * Hand on what went wrong.
     *
     * @returns {void}
     */
    before: /* @__PURE__ */ __name(() => {
      const wrong = wrongOf(toast);
      if (wrong !== "") {
        load("local_dimensions/central/toast").then((page) => page.add(escapeHtml(wrong), { type: "danger", autohide: false })).catch(notifyError);
      }
    }, "before")
  }, open);
}, "useUnderPage");
export {
  useUnderPage
};
//# sourceMappingURL=useunderpage.dev.js.map
