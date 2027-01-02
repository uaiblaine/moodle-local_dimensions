var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Copying a template. A copy cannot be undone, so its press is taken once: a second one while it is made is none.
 *
 * @module     local_dimensions/plans/usewrites
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useMemo, useRef } from "react";
import { notifyError } from "../hubv2/amd";
import { track } from "../hubv2/pending";
import { fill } from "../hubv2/strings";
import { takeMade } from "./arrival";
import { duplicateTemplate } from "./repository";
const createWrites = /* @__PURE__ */ __name((at) => {
  const copying = /* @__PURE__ */ new Set();
  const copy = /* @__PURE__ */ __name(async (id) => {
    const { plans, notice, labels } = at();
    const token = plans.token();
    notice.end();
    try {
      const made = await duplicateTemplate(id);
      const nodate = made.duedatecleared ? ` ${labels.hubplans_duplicated_nodate}` : "";
      const words = /* @__PURE__ */ __name((name) => fill(labels.hubplans_duplicated, name) + nodate, "words");
      await takeMade(at(), { id: made.id, token, filtered: true, words });
    } catch (error) {
      notifyError(error);
      plans.readList();
    }
  }, "copy");
  return {
    /**
     * Copy a template, unless it is being copied.
     *
     * @param {number} id The template.
     * @returns {void}
     */
    duplicate: /* @__PURE__ */ __name((id) => {
      if (copying.has(id)) {
        return;
      }
      copying.add(id);
      const { hold = /* @__PURE__ */ __name((task) => task, "hold") } = at();
      hold(track("plancopy", copy(id))).finally(() => copying.delete(id)).catch(notifyError);
    }, "duplicate")
  };
}, "createWrites");
const useWrites = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  return useMemo(() => createWrites(() => latest.current), []);
}, "useWrites");
export {
  useWrites
};
//# sourceMappingURL=usewrites.dev.js.map
