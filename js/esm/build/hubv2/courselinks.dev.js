var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The courses a competency is linked to, as the window of the links holds them: the rows in their order, the pages read of them,
 * the courses that are open with their activities, and what a change made here or by somebody else does to all that.
 *
 * A page leaves out the courses on screen and not a number of rows, since links are made and removed meanwhile
 * (get_competency_links). How many there are is the server's count, moved by what is done here until the next reading.
 *
 * A course linked in the other tab stands first, under a heading of its own, until the list is read again: it may belong to a page
 * nobody read. With a text in the search the list shows what the server finds for it, so the new ones wait there for the text to
 * go, and the list is known to be old (`stale`).
 *
 * `links` has every course known to be linked, whichever tab learnt it, so that the two say the same of one.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/courselinks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fold } from "./paletteitems";
import { sameOriginHref } from "./sections";
const PAGE = 50;
const PAGE_MAX = 100;
const OFFERED = 25;
const NOTHING = 0;
const NO_LINKS = {
  links: {},
  rows: [],
  fresh: [],
  open: {},
  typed: "",
  query: "",
  reading: null,
  failed: null,
  total: 0,
  whole: null,
  done: false,
  stale: false,
  canlink: null
};
const OPENING = { status: "loading", linked: [], available: [], canmanage: false };
const courseLink = /* @__PURE__ */ __name((row, origin) => ({
  id: row.courseid,
  name: row.fullname,
  code: row.shortname,
  hidden: !row.visible,
  outcome: row.ruleoutcome,
  count: row.modulecount,
  completes: Boolean(row.hascompletion),
  canmanage: Boolean(row.canmanage),
  url: sameOriginHref(row.courseurl, origin),
  completionurl: sameOriginHref(row.completionurl ?? "", origin),
  gone: false
}), "courseLink");
const activityLink = /* @__PURE__ */ __name((row, origin) => ({
  id: row.cmid,
  name: row.name,
  type: row.modtype,
  outcome: row.ruleoutcome,
  completes: Boolean(row.hascompletion),
  shared: row.sharedcount,
  canmanage: Boolean(row.canmanage),
  editurl: sameOriginHref(row.editurl ?? "", origin),
  competenciesurl: sameOriginHref(row.competenciesurl ?? "", origin),
  gone: false
}), "activityLink");
const neverHappens = /* @__PURE__ */ __name(({ completes }, outcome) => outcome !== NOTHING && !completes, "neverHappens");
const isLinked = /* @__PURE__ */ __name(({ links }, id) => links[id] !== void 0 && !links[id].gone, "isLinked");
const freshShown = /* @__PURE__ */ __name(({ fresh, query }) => query === "" ? fresh : [], "freshShown");
const shownCourses = /* @__PURE__ */ __name((linked) => [...freshShown(linked), ...linked.rows], "shownCourses");
const countsOf = /* @__PURE__ */ __name((linked) => {
  const shown = shownCourses(linked).filter((id) => isLinked(linked, id)).length;
  const total = Math.max(linked.total, shown);
  return { shown, total, left: linked.done ? 0 : total - shown };
}, "countsOf");
const withLink = /* @__PURE__ */ __name((linked, id, change) => linked.links[id] ? { ...linked, links: { ...linked.links, [id]: { ...linked.links[id], ...change } } } : linked, "withLink");
const merged = /* @__PURE__ */ __name((links, courses, isnewer) => ({
  ...links,
  ...Object.fromEntries(courses.map((course) => [
    course.id,
    links[course.id] && isnewer(course.id) ? { ...course, outcome: links[course.id].outcome } : course
  ]))
}), "merged");
const asked = /* @__PURE__ */ __name((linked, step) => ({
  ...linked,
  reading: step,
  failed: null,
  ...step === "first" ? { rows: [], done: false } : {}
}), "asked");
const unread = /* @__PURE__ */ __name((linked) => ({ ...linked, reading: null, failed: linked.reading }), "unread");
const searched = /* @__PURE__ */ __name((linked, query) => asked({ ...linked, query, fresh: query === "" ? linked.fresh : [], stale: false }, "first"), "searched");
const isWhole = /* @__PURE__ */ __name(({ query }, { done }) => done && query === "", "isWhole");
const paged = /* @__PURE__ */ __name((linked, page, isnewer) => {
  const here = new Set(shownCourses(linked));
  const rows = [...linked.rows, ...page.courses.map(({ id }) => id).filter((id) => !here.has(id))];
  const links = merged(linked.links, page.courses, isnewer);
  const known = isWhole(linked, page) ? [...linked.fresh, ...rows] : null;
  return {
    ...linked,
    links: known ? Object.fromEntries(known.map((id) => [id, links[id]])) : links,
    open: known ? Object.fromEntries(known.filter((id) => linked.open[id]).map((id) => [id, linked.open[id]])) : linked.open,
    rows,
    reading: null,
    total: page.total,
    whole: linked.query === "" ? page.total : linked.whole,
    done: page.done,
    canlink: page.canlink
  };
}, "paged");
const reread = /* @__PURE__ */ __name((linked, page, isnewer) => {
  const rows = page.courses.map(({ id }) => id);
  const here = new Set(rows);
  const known = Object.fromEntries(Object.entries(linked.links).filter(([, link]) => !link.gone || here.has(link.id)));
  const open = Object.fromEntries(Object.entries(linked.open).filter(([id]) => here.has(Number(id))));
  return paged({ ...linked, links: known, open, rows: [], fresh: [], stale: false }, page, isnewer);
}, "reread");
const joined = /* @__PURE__ */ __name((linked, course) => {
  const links = { ...linked.links, [course.id]: course };
  if (isLinked(linked, course.id)) {
    return { ...linked, links };
  }
  const isshown = shownCourses(linked).includes(course.id);
  const open = { ...linked.open };
  delete open[course.id];
  return {
    ...linked,
    links,
    open,
    fresh: isshown || linked.fresh.includes(course.id) ? linked.fresh : [course.id, ...linked.fresh],
    total: linked.query === "" || isshown ? linked.total + 1 : linked.total,
    whole: linked.whole === null ? null : linked.whole + 1,
    stale: linked.stale || linked.query !== ""
  };
}, "joined");
const parted = /* @__PURE__ */ __name((linked, id, stays) => {
  if (!linked.links[id]) {
    return linked;
  }
  const waslinked = isLinked(linked, id);
  const { [id]: link, ...links } = linked.links;
  const open = { ...linked.open };
  delete open[id];
  const isshown = shownCourses(linked).includes(id);
  return {
    ...linked,
    open,
    links: stays && isshown ? { ...links, [id]: { ...link, gone: true } } : links,
    rows: stays ? linked.rows : linked.rows.filter((row) => row !== id),
    fresh: stays ? linked.fresh : linked.fresh.filter((row) => row !== id),
    total: waslinked && isshown ? Math.max(0, linked.total - 1) : linked.total,
    whole: linked.whole === null || !waslinked ? linked.whole : Math.max(0, linked.whole - 1)
  };
}, "parted");
const toggled = /* @__PURE__ */ __name((linked, id) => {
  const { [id]: was, ...open } = linked.open;
  return { ...linked, open: was ? open : { ...open, [id]: OPENING } };
}, "toggled");
const led = /* @__PURE__ */ __name((linked, id) => {
  const bare = { ...linked, typed: "" };
  const whole = linked.query === "" ? bare : searched(bare, "");
  return {
    ...whole,
    fresh: shownCourses(whole).includes(id) ? whole.fresh : [id, ...whole.fresh],
    open: { ...whole.open, [id]: whole.open[id] ?? OPENING }
  };
}, "led");
const withOpen = /* @__PURE__ */ __name((linked, id, change, count) => {
  const opened = linked.open[id];
  if (!opened) {
    return count === void 0 ? linked : withLink(linked, id, { count });
  }
  const next = change(opened);
  const live = next.linked.filter(({ gone }) => !gone).length;
  return { ...next.status === "ready" ? withLink(linked, id, { count: live }) : linked, open: { ...linked.open, [id]: next } };
}, "withOpen");
const withActivities = /* @__PURE__ */ __name((linked, id, answer, isnewer) => withOpen(linked, id, (opened) => {
  if (!answer) {
    return opened.status === "ready" ? { ...opened, old: true } : { ...opened, status: "failed" };
  }
  const known = new Map(opened.linked.map((activity) => [activity.id, activity.outcome]));
  return {
    ...answer,
    status: "ready",
    linked: answer.linked.map((activity) => isnewer(activity.id) ? { ...activity, outcome: known.get(activity.id) ?? activity.outcome } : activity)
  };
}, answer?.linked.length), "withActivities");
const reopened = /* @__PURE__ */ __name((linked, id) => withOpen(linked, id, (opened) => opened.status === "failed" ? OPENING : { ...opened, old: false }), "reopened");
const activityJoined = /* @__PURE__ */ __name((linked, id, activity, outcome) => withOpen(linked, id, (opened) => {
  const choice = opened.available.find((one) => one.id === activity);
  const others = opened.linked.filter((one) => one.id !== activity);
  const before = opened.linked.find((one) => one.id === activity);
  if (!choice && !before) {
    return opened;
  }
  const { name, type } = choice ?? before;
  return {
    ...opened,
    linked: [...others, {
      // That nothing completes it is not said before it is known.
      id: activity,
      name,
      type,
      outcome,
      completes: true,
      shared: 0,
      canmanage: true,
      editurl: "",
      competenciesurl: "",
      gone: false
    }],
    available: opened.available.filter((one) => one.id !== activity)
  };
}, null), "activityJoined");
const activityParted = /* @__PURE__ */ __name((linked, id, activity, stays) => withOpen(linked, id, (opened) => ({
  ...opened,
  linked: stays ? opened.linked.map((one) => one.id === activity ? { ...one, gone: true } : one) : opened.linked.filter((one) => one.id !== activity)
}), null), "activityParted");
const activityOutcome = /* @__PURE__ */ __name((linked, id, activity, outcome) => withOpen(linked, id, (opened) => ({
  ...opened,
  linked: opened.linked.map((one) => one.id === activity ? { ...one, outcome } : one)
})), "activityOutcome");
const offered = /* @__PURE__ */ __name((available, text) => {
  const wanted = fold(text.trim());
  const found = available.filter(({ name }) => fold(name).includes(wanted));
  return { shown: found.slice(0, OFFERED), more: Math.max(0, found.length - OFFERED) };
}, "offered");
const followerOf = /* @__PURE__ */ __name((before, id, now) => {
  const at = before.indexOf(id);
  const here = new Set(now);
  return [...before.slice(at + 1), ...before.slice(0, Math.max(0, at)).reverse()].find((one) => here.has(one)) ?? null;
}, "followerOf");
export {
  NOTHING,
  NO_LINKS,
  OFFERED,
  PAGE,
  PAGE_MAX,
  activityJoined,
  activityLink,
  activityOutcome,
  activityParted,
  asked,
  countsOf,
  courseLink,
  followerOf,
  freshShown,
  isLinked,
  isWhole,
  joined,
  led,
  neverHappens,
  offered,
  paged,
  parted,
  reopened,
  reread,
  searched,
  shownCourses,
  toggled,
  unread,
  withActivities,
  withLink
};
//# sourceMappingURL=courselinks.dev.js.map
