var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The window "Link courses and activities" on the Learning plans tab: what its links need of this tab (hubv2/uselinks.ts).
 *
 * What is linked is the competency's and not the template's, so nothing here writes the template. Once something was written it is
 * read again all the same: the numbers of the rows, what is open under them and the panel all come from that. The first write
 * ends the offer to undo the last thing done, and what goes wrong after the window closed is told in the tab's message.
 *
 * @module     local_dimensions/plans/uselinkswindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef } from "react";
import { notifyError } from "../hubv2/amd";
import { fill } from "../hubv2/strings";
import { useLinks } from "../hubv2/uselinks";
import { NONE } from "./store";
const useLinksWindow = /* @__PURE__ */ __name(({ labels, plans, notice, courses }) => {
  const host = useRef(null);
  const reread = /* @__PURE__ */ __name(async () => {
    const { id } = plans.now().detail;
    courses.forget();
    if (id !== NONE) {
      await plans.readTemplate(id).catch(notifyError);
    }
  }, "reread");
  host.current = {
    reread,
    /**
     * Say that the competency is not there.
     *
     * @param {number} id Its id.
     * @param {string} name What it was called.
     * @returns {void}
     */
    gone: /* @__PURE__ */ __name((id, name) => {
      notice.tell({ text: fill(labels.hubplans_notin, name) });
      reread().catch(notifyError);
    }, "gone")
  };
  const links = useLinks(labels, {
    /**
     * What was done before cannot be undone from here any more.
     *
     * @returns {number} The number of the write.
     */
    wrote: /* @__PURE__ */ __name(() => notice.end(), "wrote"),
    /**
     * Tell what went wrong.
     *
     * @param {object} words The words.
     * @returns {number} The message's number.
     */
    tell: /* @__PURE__ */ __name(({ text }) => notice.tell({ text, failed: true }), "tell")
  }, host);
  return {
    ...links,
    /**
     * Open the window: on what can be linked where nothing is.
     *
     * @param {object} competency Whose.
     * @returns {void}
     */
    show: /* @__PURE__ */ __name((competency) => links.ask(competency, !competency.structurehidden, competency.coursecount === 0 ? "add" : "linked"), "show")
  };
}, "useLinksWindow");
export {
  useLinksWindow
};
//# sourceMappingURL=uselinkswindow.dev.js.map
