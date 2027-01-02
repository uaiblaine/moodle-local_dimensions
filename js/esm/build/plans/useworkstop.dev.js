var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The Tab stop of the competencies' pane (usestop.ts), where the courses of an open one are rows too, under keys of their own
 * (courses.ts): one of a competency is the competency's number.
 *
 * Whatever changes the competencies knows those alone, and is given the same stop by their numbers.
 *
 * @module     local_dimensions/plans/useworkstop
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useMemo } from "react";
import { competencyOf, endOf, isUnder, keysUnder } from "./courses";
import { inDrawnOrder } from "./structures";
import { drawnDetail } from "./store";
import { useStop } from "./usestop";
const NOTHING = [];
const byNumber = /* @__PURE__ */ __name((keys) => ({
  ...keys,
  active: keys.active === null ? null : competencyOf(keys.active),
  /**
   * Give a competency's row the focus.
   *
   * @param {number} id The competency.
   * @returns {boolean} Whether it is there.
   */
  focus: /* @__PURE__ */ __name((id) => keys.focus(String(id)), "focus"),
  /**
   * Bring a competency's row into sight, with the focus of who is where they were.
   *
   * @param {number} id The competency.
   * @param {Element|null} had Where they were.
   * @returns {void}
   */
  bring: /* @__PURE__ */ __name((id, had) => keys.bring(String(id), had), "bring"),
  /**
   * Follow a competency's row to where it is drawn next.
   *
   * @param {number} id The competency.
   * @returns {void}
   */
  follow: /* @__PURE__ */ __name((id) => keys.follow(String(id)), "follow")
}), "byNumber");
const useWorkStop = /* @__PURE__ */ __name((state, pane, by, { opened, lists }) => {
  const detail = drawnDetail(state)?.detail;
  const competencies = detail?.competencies ?? NOTHING;
  const access = detail?.courseaccess ?? "none";
  const ids = useMemo(
    () => inDrawnOrder(competencies, by).flatMap((one) => [
      String(one.id),
      ...opened.includes(one.id) && endOf(access, one)?.kind === "some" ? keysUnder(one.id, lists[one.id]) : []
    ]),
    [competencies, by, access, opened, lists]
  );
  const keys = useStop({
    ids,
    pane,
    selected: state.competency === null ? null : String(state.competency),
    /**
     * What a row is called.
     *
     * @param {string} key Its key.
     * @returns {string} Its name, empty for what has none.
     */
    nameOf: /* @__PURE__ */ __name((key) => {
      const id = competencyOf(key);
      return isUnder(key) ? lists[id]?.rows.find((row) => key.endsWith(`/${row.id}`))?.name ?? "" : competencies.find((one) => one.id === id)?.shortname ?? "";
    }, "nameOf"),
    /**
     * The competency a course is under.
     *
     * @param {string} key The key of its row.
     * @returns {string|null} The competency's, null for one itself.
     */
    above: /* @__PURE__ */ __name((key) => isUnder(key) ? String(competencyOf(key)) : null, "above")
  }, String);
  return useMemo(() => ({ keys, competencies: byNumber(keys) }), [keys]);
}, "useWorkStop");
export {
  useWorkStop
};
//# sourceMappingURL=useworkstop.dev.js.map
