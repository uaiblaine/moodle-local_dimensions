var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Opens the windows of the page's script (amd/src/central/plans_windows.js), for the Learning plans tab.
 *
 * Each is asked for once: until it is there, or ended, the same press opens no second one, as a double click would. What does not
 * open, and what the server refuses in one, is told. What a window changed comes by an event (usechanges.ts), since it may outlive
 * whoever asked for it.
 *
 * Some windows need what is known of a template that was read alone, as its own context. It is read then, and the window opens for
 * whoever still is where they asked: a person who went on is not called back.
 *
 * @module     local_dimensions/plans/usewindows
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useMemo, useRef } from "react";
import { load, notifyError } from "../hubv2/amd";
import { stayedPut } from "../hubv2/focusreturn";
import { PATIENCE } from "../hubv2/formphase";
const createWindows = /* @__PURE__ */ __name((at) => {
  const asked = /* @__PURE__ */ new Map();
  let readings = 0;
  const waits = /* @__PURE__ */ __name((had) => stayedPut(had, document.activeElement), "waits");
  return {
    waits,
    /**
     * Open a window.
     *
     * @param {string} key What it is known by.
     * @param {Function} ask Asks the module for it.
     * @returns {Promise} Resolves with its answer.
     */
    open: /* @__PURE__ */ __name(async (key, ask) => {
      const now = performance.now();
      if (now - (asked.get(key) ?? -Infinity) < PATIENCE) {
        return null;
      }
      asked.set(key, now);
      try {
        return await ask(await load("local_dimensions/central/plans_windows"));
      } catch (error) {
        notifyError(error);
        return null;
      } finally {
        if (asked.get(key) === now) {
          asked.delete(key);
        }
      }
    }, "open"),
    /**
     * Do something with a template.
     *
     * @param {number} id The template.
     * @param {Function} run What.
     * @returns {void}
     */
    withTemplate: /* @__PURE__ */ __name((id, run) => {
      const { plans, notice, labels } = at();
      const { detail } = plans.now();
      const reading = ++readings;
      if (detail.detail?.template.id === id) {
        run(detail.detail);
        return;
      }
      const had = document.activeElement;
      plans.readTemplate(id, true).then((outcome) => {
        if (reading !== readings || !waits(had)) {
          return null;
        }
        if (outcome.kind === "read") {
          run(outcome.detail);
        } else if (outcome.kind === "lost") {
          notice.tell({ text: labels.hubplans_templatefailed, failed: true });
        }
        return null;
      }).catch(notifyError);
    }, "withTemplate")
  };
}, "createWindows");
const useWindows = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  return useMemo(() => createWindows(() => latest.current), []);
}, "useWindows");
export {
  useWindows
};
//# sourceMappingURL=usewindows.dev.js.map
