var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The courses a competency can still be linked to, as the window of the links holds them: what a text found, a page at a time.
 *
 * A course that is linked from here stays where it is, so several can be linked in a row; the server's list is shorter by then. So
 * the next page leaves out what is on screen and never skips a number of rows, and how many are left counts the rows not linked.
 *
 * A course that is unlinked and is not on screen may be one that this list would never bring: a hidden one, or one the text does
 * not find. So it is not counted here: the list is known to be old (`stale`), and the server is asked how many there are now.
 *
 * Whether a course is linked is not kept here but asked (courselinks.ts), or the two tabs would each have their own answer.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkables
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { sameOriginHref } from "./sections";
const PAGE = 25;
const NO_CHOICES = {
  rows: [],
  typed: "",
  query: "",
  reading: null,
  failed: null,
  total: null,
  done: false,
  stale: false
};
const courseChoice = /* @__PURE__ */ __name(({ id, fullname, shortname, courseurl }, origin) => ({
  id,
  name: fullname,
  code: shortname,
  url: sameOriginHref(courseurl, origin)
}), "courseChoice");
const asked = /* @__PURE__ */ __name((list, step) => ({
  ...list,
  reading: step,
  failed: null,
  ...step === "first" ? { rows: [], total: null, done: false } : {}
}), "asked");
const paged = /* @__PURE__ */ __name((list, page) => {
  if (list.reading === "again" && !list.done) {
    return { ...list, reading: null, total: page.total, stale: false };
  }
  const here = new Set(list.rows.map(({ id }) => id));
  return {
    ...list,
    rows: [...list.rows, ...page.items.filter(({ id }) => !here.has(id))],
    reading: null,
    total: page.total,
    done: page.done,
    stale: false
  };
}, "paged");
const unread = /* @__PURE__ */ __name((list) => ({ ...list, reading: null, failed: list.reading }), "unread");
const turned = /* @__PURE__ */ __name((list, id, islinked) => {
  if (list.total === null) {
    return list;
  }
  const isshown = list.rows.some((row) => row.id === id);
  if (islinked) {
    return isshown ? { ...list, total: Math.max(0, list.total - 1) } : list;
  }
  return isshown ? { ...list, total: list.total + 1 } : { ...list, stale: true };
}, "turned");
const countsOf = /* @__PURE__ */ __name((list, islinked) => {
  const shown = list.rows.length;
  const free = list.rows.filter(({ id }) => !islinked(id)).length;
  const total = Math.max(list.total ?? 0, free);
  return { shown, total: total + shown - free, left: list.done ? 0 : total - free };
}, "countsOf");
export {
  NO_CHOICES,
  PAGE,
  asked,
  countsOf,
  courseChoice,
  paged,
  turned,
  unread
};
//# sourceMappingURL=linkables.dev.js.map
