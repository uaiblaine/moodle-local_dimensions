var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What is said of a due date, from the server's facts alone: whether it is past is its clock's, and the date comes written in the
 * viewer's language and time zone.
 *
 * Core completes the active plans of a template as its date passes, at its next run: a date that is past with plans still active
 * is one whose run is to come.
 *
 * @module     local_dimensions/plans/dates
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill, fillCount } from "../hubv2/strings";
const rowDate = /* @__PURE__ */ __name((labels, { duedate, duedatetext, past, activeplans }) => {
  if (duedate === 0) {
    return "";
  }
  if (!past) {
    return fill(labels.hubplans_until, duedatetext);
  }
  return fill(activeplans > 0 ? labels.hubplans_late : labels.hubplans_ended, duedatetext);
}, "rowDate");
const dateNote = /* @__PURE__ */ __name((labels, { template: { duedate, past }, counts: { active } }) => {
  if (duedate === 0) {
    return labels.hubplans_due_none;
  }
  if (past) {
    return active > 0 ? fillCount(labels, "hubplans_due_soon", active) : labels.hubplans_due_past;
  }
  return active > 0 ? fillCount(labels, "hubplans_due_on", active) : labels.hubplans_due_on_none;
}, "dateNote");
export {
  dateNote,
  rowDate
};
//# sourceMappingURL=dates.dev.js.map
