var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where the focus goes in the window of the links from a control that is gone. It is told by the row it was in and not by the
 * element, which may be out of the page with nothing around it: from a row that left to the one after it, from an activity that was
 * linked to the next that can be, from a button whose place another took to that one.
 *
 * @module     local_dimensions/hubv2/linksfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { followerOf } from "./courselinks";
import { CHOSEN_TAB } from "./Tabs";
const idsIn = /* @__PURE__ */ __name((box, name) => [...box.querySelectorAll(`[data-${name}]`)].map((row) => Number(row.dataset[name])), "idsIn");
const drawnIn = /* @__PURE__ */ __name((box) => {
  const drawn = { courses: [], activities: {}, offers: {} };
  if (box) {
    drawn.courses = idsIn(box, "course");
    box.querySelectorAll("[data-course]").forEach((row) => {
      const course = Number(row.dataset.course);
      drawn.activities[course] = idsIn(row, "activity");
      drawn.offers[course] = idsIn(row, "offer");
    });
  }
  return drawn;
}, "drawnIn");
const placeOf = /* @__PURE__ */ __name((element) => {
  const idOf = /* @__PURE__ */ __name((name) => {
    const id = element.closest(`[data-${name}]`)?.dataset[name];
    return id === void 0 ? null : Number(id);
  }, "idOf");
  return {
    course: idOf("course"),
    activity: idOf("activity"),
    offer: idOf("offer"),
    choice: idOf("choice"),
    control: element.dataset.control ?? null,
    tab: element.getAttribute("role") === "tab"
  };
}, "placeOf");
const inCourse = /* @__PURE__ */ __name((linked, course, inside) => linked?.querySelector(`[data-course="${course}"] ${inside}`) ?? null, "inCourse");
const firstOf = /* @__PURE__ */ __name(({ linked }, course, ...inside) => inside.reduce((found, one) => found ?? inCourse(linked, course, one), null), "firstOf");
const insideCourse = /* @__PURE__ */ __name(({ course, activity, offer }, scene) => {
  const { linked, before } = scene;
  const own = course;
  const [kind, id] = offer === null ? ["activity", activity] : ["offer", offer];
  const control = kind === "offer" ? "button" : "select";
  const row = inCourse(linked, own, "");
  const now = idsIn(row ?? document.createElement("div"), kind).filter((one) => inCourse(linked, own, `[data-${kind}="${one}"] ${control}`));
  const to = now.includes(id) ? id : followerOf((kind === "offer" ? before.offers : before.activities)[own] ?? [], id, now);
  return firstOf(
    scene,
    own,
    `[data-${kind}="${to}"] ${control}`,
    ...kind === "offer" ? ['[data-region="offer-field"]'] : [],
    '[data-control="addactivity"]',
    '[data-control="course"]'
  );
}, "insideCourse");
const landing = /* @__PURE__ */ __name((place, scene) => {
  const { course, choice, control } = place;
  const { list, linked, before, courses } = scene;
  if (place.tab) {
    return list?.closest('[role="dialog"]')?.querySelector(CHOSEN_TAB) ?? null;
  }
  if (choice !== null) {
    return list?.querySelector(`[data-choice="${choice}"] :is(select, button)`) ?? null;
  }
  if (course === null) {
    return control === null ? null : list?.querySelector(`[data-control="${control}"]`) ?? null;
  }
  if ((place.activity !== null || place.offer !== null) && courses.includes(course)) {
    return insideCourse(place, scene);
  }
  if (control === "resend" && courses.includes(course)) {
    return inCourse(linked, course, "select");
  }
  const next = courses.includes(course) ? course : followerOf(before.courses, course, courses);
  return inCourse(linked, next, '[data-control="course"]');
}, "landing");
export {
  drawnIn,
  idsIn,
  inCourse,
  landing,
  placeOf
};
//# sourceMappingURL=linksfocus.dev.js.map
