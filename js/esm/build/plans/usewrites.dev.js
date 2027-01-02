var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Copying a template, and the order of its competencies.
 *
 * A copy cannot be undone, so its press is taken once: a second one while it is made is none. Core counts a competency's new place
 * from the order before it, so the moves of a template go one after the other, each from what was read after the last, and what is
 * shown is what came and never what was asked for.
 *
 * @module     local_dimensions/plans/usewrites
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useMemo, useRef } from "react";
import { notifyError } from "../hubv2/amd";
import { track } from "../hubv2/pending";
import { fill, fillObject } from "../hubv2/strings";
import { takeMade } from "./arrival";
import { duplicateTemplate, moveCompetency } from "./repository";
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
  const current = /* @__PURE__ */ __name(async (id) => {
    const { plans } = at();
    const { detail } = plans.now().detail;
    if (detail?.template.id === id) {
      return detail;
    }
    const outcome = await plans.readTemplate(id);
    return outcome.kind === "read" ? outcome.detail : null;
  }, "current");
  const move = /* @__PURE__ */ __name((competency, target) => {
    const { plans, notice, labels, say, hold = /* @__PURE__ */ __name((task) => task, "hold") } = at();
    const { id } = plans.now().detail;
    notice.end();
    hold(track("planorder", plans.laneOf(id).run(async (live) => {
      const before = await current(id);
      const other = before ? target(before.competencies.map((row) => row.id)) : void 0;
      if (other === void 0 || other === competency || !live()) {
        return;
      }
      let written = true;
      try {
        await moveCompetency(id, competency, other);
      } catch (error) {
        written = false;
        notifyError(error);
      }
      const outcome = await plans.readTemplate(id, true);
      const ids = outcome.kind === "read" ? outcome.detail.competencies.map((row) => row.id) : [];
      if (written && ids.includes(competency)) {
        say(fillObject(labels.hubplans_position, { at: String(ids.indexOf(competency) + 1), of: String(ids.length) }));
      }
    }, id))).catch(notifyError);
  }, "move");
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
    }, "duplicate"),
    /**
     * Move a competency up or down.
     *
     * @param {number} competency The competency.
     * @param {number} step By how much.
     * @returns {void}
     */
    moveBy: /* @__PURE__ */ __name((competency, step) => move(competency, (ids) => ids[ids.indexOf(competency) + step]), "moveBy"),
    /**
     * Move a competency to where another one is.
     *
     * @param {number} competency The competency.
     * @param {number} other The other one.
     * @returns {void}
     */
    moveTo: /* @__PURE__ */ __name((competency, other) => move(competency, (ids) => ids.find((id) => id === other)), "moveTo")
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
