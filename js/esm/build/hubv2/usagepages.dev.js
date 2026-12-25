var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the usage window holds and what it asks next (UsageWindow.tsx): one tab at a time, its rows read a page at a time.
 *
 * The activities are read in groups of courses, since the server opens each course to know what it shows: `group` is the
 * one being read, `before` adds up the finished ones. The other kinds have one group, the whole list. What to ask next is
 * one rule for all: the rows of this group still missing, else the next courses, else nothing.
 *
 * A page repeats the numbers of its group. When they are not those of the rows shown, a link changed in between, and the
 * window reads the list again from its beginning, so that no row is counted and missing.
 *
 * A new order keeps the rows of the old one on the screen (`stale`) until its answer replaces them: they are the same list,
 * and the heading that was pressed stands on them. A new text and another tab drop the rows at once.
 *
 * Once every activity is here, and was read without a text to find, the search and the order need no request: they are the
 * browser's own, over what it holds.
 *
 * Each request has its number (`ask`), and an answer to any but the newest is dropped.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/usagepages
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fold } from "./paletteitems";
import { isPartial, rowsOf } from "./usage";
const PAGE = 100;
const START = { coursefrom: 0, limitfrom: 0 };
const NO_GROUP = { from: 0, shown: 0, total: 0, matching: 0 };
const EMPTY = {
  rows: [],
  mixed: false,
  group: NO_GROUP,
  before: { total: 0, matching: 0 },
  coursesread: 0,
  coursestotal: 0,
  stale: false
};
const reread = /* @__PURE__ */ __name((state) => ({
  ...state,
  status: "loading",
  ask: state.ask + 1,
  request: { ...START, kind: state.kind, query: state.query, descending: state.descending },
  said: null
}), "reread");
const restart = /* @__PURE__ */ __name((state) => reread({ ...state, ...EMPTY, access: null }), "restart");
const openWindow = /* @__PURE__ */ __name((kind) => restart({
  kind,
  typed: "",
  query: "",
  descending: false,
  ask: 0
}), "openWindow");
const isWhole = /* @__PURE__ */ __name((state) => state.kind === "activities" && state.request.query === "" && state.status === "ready" && !isPartial(state) && state.rows.length >= state.before.total + state.group.total, "isWhole");
const nextCursor = /* @__PURE__ */ __name((state) => {
  if (state.group.shown < state.group.matching) {
    return { coursefrom: state.group.from, limitfrom: state.group.shown };
  }
  return isPartial(state) ? { coursefrom: state.coursesread, limitfrom: 0 } : null;
}, "nextCursor");
const nextStep = /* @__PURE__ */ __name((state) => {
  const missing = state.group.matching - state.group.shown;
  if (missing > 0) {
    return { step: "rows", count: Math.min(PAGE, missing) };
  }
  if (!isPartial(state)) {
    return null;
  }
  const read = state.coursesread - state.group.from;
  const left = state.coursestotal - state.coursesread;
  return { step: "courses", count: read > 0 ? Math.min(read, left) : left };
}, "nextStep");
const byName = /* @__PURE__ */ __name((one, other) => one.name.localeCompare(other.name, document.documentElement.lang || void 0) || one.id - other.id, "byName");
const shownRows = /* @__PURE__ */ __name((state) => {
  const wanted = fold(state.query.trim());
  if (!isWhole(state) || wanted === "") {
    return state.rows;
  }
  return state.rows.filter((row) => [row.name, row.course, row.code].some((text) => fold(text).includes(wanted)));
}, "shownRows");
const countsOf = /* @__PURE__ */ __name((state) => ({
  total: state.before.total + state.group.total,
  matching: isWhole(state) ? shownRows(state).length : state.before.matching + state.group.matching
}), "countsOf");
const orderOf = /* @__PURE__ */ __name(({ mixed, stale, descending }) => {
  if (mixed) {
    return "other";
  }
  return stale === descending ? "ascending" : "descending";
}, "orderOf");
const append = /* @__PURE__ */ __name((given, answer, origin) => {
  const { coursefrom, limitfrom, query } = given.request;
  const summary = answer.summary[given.kind];
  if (!summary) {
    return { ...given, status: "failed", said: "failed" };
  }
  if (summary.access === "none") {
    return { ...given, ...EMPTY, status: "loading", access: "none", said: null };
  }
  const state = given.stale ? { ...given, ...EMPTY } : given;
  const { total, matching, coursesread = 0, coursestotal = 0 } = summary;
  const first = state.rows.length === 0 && state.coursesread === 0;
  const same = limitfrom > 0;
  const changed = same && (total !== state.group.total || matching !== state.group.matching) || !first && coursestotal !== state.coursestotal;
  if (changed) {
    return restart(state);
  }
  const page = rowsOf(state.kind, answer, origin);
  const known = new Set(state.rows.map((row) => row.id));
  const fresh = page.filter((row) => !known.has(row.id));
  const shown = page.length === 0 ? matching : limitfrom + page.length;
  let said = query === "" ? null : "found";
  if (!first) {
    said = same ? "page" : "courses";
  }
  return {
    ...state,
    rows: [...state.rows, ...fresh],
    mixed: state.mixed || !same && state.rows.length > 0 && fresh.length > 0,
    group: { from: coursefrom, shown, total, matching },
    before: same ? state.before : {
      total: state.before.total + state.group.total,
      matching: state.before.matching + state.group.matching
    },
    coursesread,
    coursestotal,
    access: summary.access,
    status: "ready",
    said
  };
}, "append");
const find = /* @__PURE__ */ __name((state) => {
  const query = state.typed.trim();
  if (query === state.query) {
    return state;
  }
  return isWhole(state) ? { ...state, query, said: query === "" ? null : "found" } : restart({ ...state, query });
}, "find");
const sorted = /* @__PURE__ */ __name((state) => {
  if (state.stale) {
    return state.status === "failed" ? reread(state) : state;
  }
  if (!isWhole(state)) {
    return reread({ ...state, stale: true, descending: !state.descending });
  }
  const descending = state.mixed ? state.descending : !state.descending;
  const rows = [...state.rows].sort(byName);
  return { ...state, descending, mixed: false, rows: descending ? rows.reverse() : rows };
}, "sorted");
const more = /* @__PURE__ */ __name((state) => {
  const next = nextCursor(state);
  return next && state.status === "ready" ? {
    ...state,
    status: "more",
    ask: state.ask + 1,
    request: { ...next, kind: state.kind, query: state.query, descending: state.descending }
  } : state;
}, "more");
const windowReducer = /* @__PURE__ */ __name((state, action) => {
  switch (action.type) {
    case "tab":
      return action.kind === state.kind ? state : restart({ ...state, kind: action.kind, typed: "", query: "", descending: false });
    case "type":
      return { ...state, typed: action.text };
    case "find":
      return find(state);
    case "sort":
      return sorted(state);
    case "more":
      return more(state);
    case "again":
      return state.status === "failed" ? { ...state, status: state.rows.length > 0 && !state.stale ? "more" : "loading", ask: state.ask + 1, said: null } : state;
    case "answer":
      if (action.ask !== state.ask) {
        return state;
      }
      return action.answer ? append(state, action.answer, action.origin) : { ...state, status: "failed", said: "failed" };
    default:
      return state;
  }
}, "windowReducer");
export {
  PAGE,
  countsOf,
  isWhole,
  nextCursor,
  nextStep,
  openWindow,
  orderOf,
  shownRows,
  windowReducer
};
//# sourceMappingURL=usagepages.dev.js.map
