var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What a competency's row says of its courses, and the rows of what is open under it.
 *
 * "No course" says something of the site, so it is said only to whom nothing can be left out. To whoever manages some courses the
 * words are of those, and are the same whether or not there are others. Whoever is told of none is told nothing, least of all a 0:
 * the word for that is of the viewer, and the panel says it once.
 *
 * A row under a competency has a key of its own, the competency's with what it is after a stroke: one course may be under two.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/courses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { sameOriginHref } from "../hubv2/sections";
const COURSES_MOST = 100;
const NO_COURSES = { status: "reading", rows: [], total: 0 };
const ALL = "all";
const AGAIN = "again";
const endOf = /* @__PURE__ */ __name((access, { coursecount, byrule }) => {
  if (access === "none" || coursecount === null) {
    return null;
  }
  if (coursecount > 0) {
    return { kind: "some", count: coursecount };
  }
  if (access === "some") {
    return { kind: "none", words: "hubplans_nocourse_yours", alert: false };
  }
  return byrule ? { kind: "none", words: "hubplans_nocourse_rule", alert: false } : { kind: "none", words: "hubplans_nocourse", alert: true };
}, "endOf");
const coursesIn = /* @__PURE__ */ __name(({ courses }, origin) => courses.map(
  ({ id, name, shortname, url, hidden = false }) => ({ id, name, code: shortname, url: sameOriginHref(url, origin), hidden })
), "coursesIn");
const keyUnder = /* @__PURE__ */ __name((competency, what) => `${competency}/${what}`, "keyUnder");
const competencyOf = /* @__PURE__ */ __name((key) => Number(key.split("/")[0]), "competencyOf");
const isUnder = /* @__PURE__ */ __name((key) => key.includes("/"), "isUnder");
const keysUnder = /* @__PURE__ */ __name((competency, { status, rows, total } = NO_COURSES) => [
  ...rows.map(({ id }) => keyUnder(competency, id)),
  ...status === "failed" || status === "again" ? [keyUnder(competency, AGAIN)] : [],
  ...rows.length > 0 && total > rows.length ? [keyUnder(competency, ALL)] : []
], "keysUnder");
export {
  AGAIN,
  ALL,
  COURSES_MOST,
  NO_COURSES,
  competencyOf,
  coursesIn,
  endOf,
  isUnder,
  keyUnder,
  keysUnder
};
//# sourceMappingURL=courses.dev.js.map
