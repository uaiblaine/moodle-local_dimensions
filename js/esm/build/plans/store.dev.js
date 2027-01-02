var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The store of the Learning plans tab: what the list, the open template and the chosen competency are, what an answer changes of
 * them, and what is read of them to draw.
 *
 * A row acted on stays, even one the server would no longer list, until the next reading: what undoes it is on it, and so is the
 * focus. So the rows are not a prefix of the server's list, and the next page starts from what the server would list of them. A
 * visibility being written lies over the rows (`flying`) and is not written into them: a reading that was on its way as it was
 * pressed cannot undo it. So does the order a competency was dropped in (`ordering`), until core's is read.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/plans/store
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const PAGE = 100;
const PAGE_MOST = 200;
const FILTERS_MAX = 10;
const NONE = 0;
const placeOf = /* @__PURE__ */ __name((scope) => scope.kind === "whole" ? 0 : scope.contextid, "placeOf");
const sameScope = /* @__PURE__ */ __name((a, b) => a.kind === b.kind && placeOf(a) === placeOf(b), "sameScope");
const sameAsked = /* @__PURE__ */ __name((a, b) => sameScope(a.scope, b.scope) && a.withhidden === b.withhidden && a.sort === b.sort && a.has.map(({ id }) => id).join() === b.has.map(({ id }) => id).join(), "sameAsked");
const begin = /* @__PURE__ */ __name((asked, currentid, { items, filters, ...page }) => ({
  ...page,
  rows: items,
  currentid,
  status: "ready",
  asked: { ...asked, has: filters.map(({ id, shortname }) => ({ id, name: shortname })) }
}), "begin");
const isListed = /* @__PURE__ */ __name(({ asked, currentid }, row) => row.visible || row.id === currentid || asked.withhidden && row.canmanage, "isListed");
const nextFrom = /* @__PURE__ */ __name((list) => list.rows.filter((row) => isListed(list, row)).length, "nextFrom");
const left = /* @__PURE__ */ __name((list) => Math.max(0, list.total - nextFrom(list)), "left");
const joined = /* @__PURE__ */ __name((known, more) => {
  const fresh = new Map(more.map((group) => [group.contextid, group]));
  const before = new Set(known.map(({ contextid }) => contextid));
  return [
    ...known.map((group) => fresh.get(group.contextid) ?? group),
    ...more.filter(({ contextid }) => !before.has(contextid))
  ];
}, "joined");
const grow = /* @__PURE__ */ __name((list, page) => {
  const known = new Set(list.rows.map(({ id }) => id));
  if (page.total !== list.total || page.items.length === 0 || page.items.some(({ id }) => known.has(id))) {
    return null;
  }
  const { hidden, hiddenmatching, cancreate } = page;
  return {
    ...list,
    hidden,
    hiddenmatching,
    cancreate,
    status: "ready",
    rows: [...list.rows, ...page.items],
    groups: joined(list.groups, page.groups)
  };
}, "grow");
const replaced = /* @__PURE__ */ __name((list, before, after) => {
  const listed = Number(after !== null && isListed(list, after)) - Number(isListed(list, before));
  const hidden = Number(after !== null && !after.visible && after.canmanage) - Number(!before.visible && before.canmanage);
  return {
    ...list,
    rows: list.rows.flatMap((row) => row.id === before.id ? after ?? [] : row),
    groups: list.groups.map((group) => ({
      ...group,
      count: group.count + (group.contextid === before.contextid ? listed : 0)
    })),
    total: list.total + listed,
    hidden: list.hidden + hidden,
    hiddenmatching: list.hiddenmatching + hidden
  };
}, "replaced");
const changed = /* @__PURE__ */ __name((list, id, change) => {
  const before = list.rows.find((row) => row.id === id);
  return before ? replaced(list, before, change && { ...before, ...change }) : list;
}, "changed");
const rowOf = /* @__PURE__ */ __name(({ template, counts, competencies }) => ({
  shortname: template.shortname,
  idnumber: template.idnumber,
  visible: template.visible,
  canmanage: template.canmanage,
  bgcolor: template.bgcolor,
  competencycount: competencies.length,
  activeplans: counts.active
}), "rowOf");
const nearest = /* @__PURE__ */ __name((before, after, lost) => {
  const there = new Set(after);
  const at = before.indexOf(lost);
  return before.slice(at + 1).find((id) => there.has(id)) ?? before.slice(0, Math.max(0, at)).reverse().find((id) => there.has(id)) ?? after[0] ?? null;
}, "nearest");
const describedIn = /* @__PURE__ */ __name(({ competency, detail: { detail: old } }, detail) => {
  const ids = detail.competencies.map(({ id }) => id);
  return competency === null || ids.includes(competency) ? competency : nearest(old?.competencies.map(({ id }) => id) ?? [], ids, competency);
}, "describedIn");
const without = /* @__PURE__ */ __name((flying, id, serial) => flying[id]?.serial === serial ? Object.fromEntries(Object.entries(flying).filter(([key]) => key !== String(id))) : flying, "without");
const seen = /* @__PURE__ */ __name((detail, id, visible) => detail?.template.id === id && detail.template.visible !== visible ? { ...detail, template: { ...detail.template, visible } } : detail, "seen");
const inOrder = /* @__PURE__ */ __name((detail, order) => {
  const places = new Map(order.map((id, index) => [id, index]));
  return { ...detail, competencies: [...detail.competencies].sort((a, b) => (places.get(a.id) ?? order.length) - (places.get(b.id) ?? order.length)) };
}, "inOrder");
const orderEnded = /* @__PURE__ */ __name(({ ordering, ...state }, id, order) => {
  const { detail } = state;
  const late = order && detail.detail?.template.id === id && detail.status !== "ready" ? inOrder(detail.detail, order) : null;
  return {
    ...state,
    ordering: Object.fromEntries(Object.entries(ordering).filter(([key]) => key !== String(id))),
    detail: late ? { ...detail, detail: late } : detail
  };
}, "orderEnded");
const reduce = /* @__PURE__ */ __name((state, action) => {
  const { list, detail } = state;
  switch (action.type) {
    case "chose":
      return { ...state, serial: state.serial + 1 };
    case "described":
      return { ...state, competency: action.competency };
    case "opening":
      return {
        ...state,
        competency: action.id === detail.id ? state.competency : null,
        detail: { ...detail, id: action.id, serial: action.serial, status: "reading" }
      };
    case "opened":
      return action.serial === detail.serial ? {
        ...state,
        competency: describedIn(state, action.detail),
        detail: { ...detail, status: "ready", detail: action.detail }
      } : state;
    case "missed":
      return action.serial === detail.serial ? { ...state, detail: { ...detail, status: "failed" } } : state;
    case "rowread":
      return { ...state, list: changed(list, action.detail.template.id, rowOf(action.detail)) };
    case "dropped":
      return { ...state, list: changed(list, action.id, null), ...action.id === detail.id ? { competency: null, detail: { ...detail, id: NONE, serial: 0, status: "ready", detail: null } } : {} };
    case "liststatus":
      return { ...state, list: { ...list, status: action.status } };
    case "listed":
      return { ...state, list: action.list };
    case "flies":
      return { ...state, flying: { ...state.flying, [action.id]: { visible: action.visible, serial: action.serial } } };
    case "orders":
      return { ...state, ordering: { ...state.ordering, [action.id]: action.order } };
    case "ordered":
      return orderEnded(state, action.id, action.order);
    default:
      return { ...state, flying: without(state.flying, action.id, action.serial), ...action.visible === null ? {} : {
        list: changed(list, action.id, { visible: action.visible }),
        detail: { ...detail, detail: seen(detail.detail, action.id, action.visible) }
      } };
  }
}, "reduce");
const begun = /* @__PURE__ */ __name(({ asked, page, detail }) => ({
  list: page ? begin(asked, detail?.template.id ?? NONE, page) : {
    asked,
    currentid: NONE,
    rows: [],
    groups: [],
    total: 0,
    hidden: 0,
    hiddenmatching: 0,
    cancreate: false,
    status: "reading"
  },
  detail: { id: detail?.template.id ?? NONE, serial: 0, status: "ready", detail },
  competency: null,
  serial: 0,
  flying: {},
  ordering: {}
}), "begun");
const firstOf = /* @__PURE__ */ __name(({ rows }) => (rows.find(({ visible }) => visible) ?? rows[0])?.id ?? NONE, "firstOf");
const openIn = /* @__PURE__ */ __name(({ list, detail }) => {
  if (list.rows.some(({ id }) => id === detail.id)) {
    return "there";
  }
  const { scope } = list.asked;
  return detail.id !== NONE && left(list) > 0 && (scope.kind === "whole" || detail.detail?.template.contextid === scope.contextid) ? "ask" : "not";
}, "openIn");
const rowsOf = /* @__PURE__ */ __name(({ list, flying }) => list.rows.map((row) => ({ ...row, visible: flying[row.id]?.visible ?? row.visible, busy: row.id in flying })), "rowsOf");
const groupsOf = /* @__PURE__ */ __name((state) => {
  const rows = rowsOf(state);
  if (state.list.asked.sort === "due") {
    return rows.length > 0 ? [{ group: null, rows }] : [];
  }
  return state.list.groups.map((group) => ({ group, rows: rows.filter(({ contextid }) => contextid === group.contextid) })).filter((part) => part.rows.length > 0);
}, "groupsOf");
const drawnDetail = /* @__PURE__ */ __name(({ detail: { id, detail: read }, flying, ordering }) => {
  if (!read) {
    return null;
  }
  const order = ordering[read.template.id];
  const detail = order ? inOrder(read, order) : read;
  const flight = flying[detail.template.id];
  return {
    detail: flight ? seen(detail, detail.template.id, flight.visible) ?? detail : detail,
    waiting: detail.template.id !== id,
    busy: flight !== void 0
  };
}, "drawnDetail");
const emptyOf = /* @__PURE__ */ __name(({ asked, rows, total, hidden, status }) => {
  if (rows.length > 0 || total > 0 || status !== "ready") {
    return null;
  }
  if (asked.has.length > 0) {
    return "has";
  }
  if (hidden > 0 && !asked.withhidden) {
    return "hidden";
  }
  return asked.scope.kind === "whole" ? "site" : "place";
}, "emptyOf");
export {
  FILTERS_MAX,
  NONE,
  PAGE,
  PAGE_MOST,
  begin,
  begun,
  drawnDetail,
  emptyOf,
  firstOf,
  groupsOf,
  grow,
  left,
  nearest,
  nextFrom,
  openIn,
  placeOf,
  reduce,
  rowsOf,
  sameAsked,
  sameScope
};
//# sourceMappingURL=store.dev.js.map
