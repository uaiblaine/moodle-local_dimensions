var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where the selected competency is used, as the panel holds it: for each kind of use the viewer may be told about, its
 * number and, while there are few, its first rows, which come with the number.
 *
 * The number is the one the usage service gives with its list, so the two can never disagree. A kind the viewer has no
 * access to is not asked for: the word that says so describes the viewer, and is the same on every competency. While an
 * answer is on its way the numbers already shown stay when they are the same competency's (a reload after a change), and
 * go at once when they are not.
 *
 * Each selection has its number (`ask`); an answer to another one is dropped.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/usage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { sameOriginHref } from "./sections";
import { USAGE_KINDS } from "./types";
const FEW = 5;
const rowsOf = /* @__PURE__ */ __name((kind, answer, origin) => {
  if (kind === "courses") {
    return answer.courses.map(({ id, name, shortname, url }) => ({ id, name, code: shortname, course: "", url: sameOriginHref(url, origin), visible: true }));
  }
  if (kind === "activities") {
    return answer.activities.map(({ cmid, name, coursename, courseshortname, url }) => ({ id: cmid, name, code: courseshortname, course: coursename, url: sameOriginHref(url, origin), visible: true }));
  }
  return answer.templates.map(({ id, name, visible }) => ({ id, name, code: "", course: "", url: "", visible }));
}, "rowsOf");
const isPartial = /* @__PURE__ */ __name(({ coursesread, coursestotal }) => (coursesread ?? 0) < (coursestotal ?? 0), "isPartial");
const offeredKinds = /* @__PURE__ */ __name((access) => USAGE_KINDS.filter((kind) => access[kind] !== "none"), "offeredKinds");
const startUsage = /* @__PURE__ */ __name((access) => ({ competencyid: null, ask: 0, access, cells: {} }), "startUsage");
const worded = /* @__PURE__ */ __name((state, kind, word) => {
  if (state.access[kind] === word) {
    return state;
  }
  const cells = { ...state.cells };
  if (word === "none") {
    delete cells[kind];
  }
  return { ...state, access: { ...state.access, [kind]: word }, cells };
}, "worded");
const answered = /* @__PURE__ */ __name((state, kind, answer, origin) => {
  const summary = answer?.summary[kind];
  if (!answer || !summary) {
    const list2 = state.cells[kind]?.list ?? null;
    return { ...state, cells: { ...state.cells, [kind]: { status: "failed", list: list2 } } };
  }
  const told = worded(state, kind, summary.access);
  if (summary.access === "none") {
    return told;
  }
  const list = { total: summary.total, partial: isPartial(summary), rows: rowsOf(kind, answer, origin) };
  return { ...told, cells: { ...told.cells, [kind]: { status: "ready", list } } };
}, "answered");
const usageReducer = /* @__PURE__ */ __name((state, action) => {
  switch (action.type) {
    case "select": {
      const same = action.competencyid === state.competencyid;
      const cells = {};
      offeredKinds(state.access).forEach((kind) => {
        cells[kind] = { status: "loading", list: same ? state.cells[kind]?.list ?? null : null };
      });
      return { ...state, ask: action.ask, competencyid: action.competencyid, cells };
    }
    case "retry": {
      const cells = { ...state.cells };
      failedKinds(state).forEach((kind) => {
        cells[kind] = { status: "loading", list: cells[kind]?.list ?? null };
      });
      return { ...state, cells };
    }
    case "answer":
      return action.ask === state.ask ? answered(state, action.kind, action.answer, action.origin) : state;
    case "access":
      return worded(state, action.kind, action.access);
    case "clear":
      return { ...state, ask: action.ask, competencyid: null, cells: {} };
    default:
      return state;
  }
}, "usageReducer");
const toldTotal = /* @__PURE__ */ __name((state, kind) => {
  const cell = state.cells[kind];
  return cell?.status === "ready" && cell.list ? cell.list.total : null;
}, "toldTotal");
const failedKinds = /* @__PURE__ */ __name((state) => USAGE_KINDS.filter((kind) => state.cells[kind]?.status === "failed"), "failedKinds");
const usageBoxes = /* @__PURE__ */ __name((state, coursecount) => offeredKinds(state.access).filter((kind) => state.cells[kind] !== void 0 && (state.cells[kind].status !== "failed" || state.cells[kind].list)).map((kind) => {
  const list = state.cells[kind]?.list ?? null;
  const total = list?.total ?? (kind === "courses" ? coursecount : null);
  const partial = list?.partial ?? false;
  if (total === null) {
    return { kind, form: "loading", total: 0, partial: false, rows: null };
  }
  const few = total === 0 ? "zero" : "list";
  return { kind, form: partial || total > FEW ? "window" : few, total, partial, rows: list?.rows ?? null };
}), "usageBoxes");
const openBox = /* @__PURE__ */ __name((boxes, chosen) => boxes.find((box) => box.kind === chosen && box.form === "list"), "openBox");
const WITHHELD = [
  ["courses", "hubv2_usage_noaccess_courses"],
  ["templates", "hubv2_usage_noaccess_templates"]
];
const withheldLines = /* @__PURE__ */ __name((access) => offeredKinds(access).length === 0 ? ["hubv2_usage_noaccess"] : WITHHELD.filter(([kind]) => access[kind] === "none").map(([, key]) => key), "withheldLines");
const isScoped = /* @__PURE__ */ __name((access) => offeredKinds(access).some((kind) => access[kind] === "some"), "isScoped");
export {
  FEW,
  failedKinds,
  isPartial,
  isScoped,
  offeredKinds,
  openBox,
  rowsOf,
  startUsage,
  toldTotal,
  usageBoxes,
  usageReducer,
  withheldLines
};
//# sourceMappingURL=usage.dev.js.map
