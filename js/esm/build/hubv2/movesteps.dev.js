var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * A place among siblings, and core's calls that reach it.
 *
 * Core has no "put it at place N". Its services give a new parent, which puts the competency after the children it has,
 * and move it one place up or down. A move of one competency is therefore its new parent, when that changes, and then
 * one call a place; a move of several is each of them at the end of the new parent, one after another.
 *
 * Every place here counts from 0 among the siblings WITHOUT the competency that moves, so it reads the same whether it is
 * one of them already or not. Siblings are held as far as they were read, which may be a part in the middle.
 *
 * Pure: Jest pins it against a copy of core (tests/hubv2/fakecore.ts).
 *
 * @module     local_dimensions/hubv2/movesteps
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const CALLS_PER_REQUEST = 50;
const PAGE_MAX = 100;
const AROUND = 12;
const NOBODY = { at: {}, total: 0 };
const withPage = /* @__PURE__ */ __name((siblings, from, page) => ({
  at: { ...siblings.at, ...Object.fromEntries(page.items.map((item, index) => [from + index, item.id])) },
  total: page.total
}), "withPage");
const indexIn = /* @__PURE__ */ __name((siblings, id) => {
  const found = Object.entries(siblings.at).find(([, other]) => other === id);
  return found ? Number(found[0]) : -1;
}, "indexIn");
const gaps = /* @__PURE__ */ __name((parent, siblings) => {
  const pages = [];
  for (let index = 0; index < siblings.total; index++) {
    const last = pages[pages.length - 1];
    if (siblings.at[index] !== void 0) {
      continue;
    }
    if (last && last.from + last.count === index && last.count < PAGE_MAX) {
      last.count++;
    } else {
      pages.push({ parent, from: index, count: 1 });
    }
  }
  return pages;
}, "gaps");
const withoutMoving = /* @__PURE__ */ __name((siblings, id) => {
  const own = indexIn(siblings, id);
  if (own < 0) {
    return siblings;
  }
  const others = Object.entries(siblings.at).filter(([, other]) => other !== id).map(([index, other]) => [Number(index) > own ? Number(index) - 1 : Number(index), other]);
  return { at: Object.fromEntries(others), total: siblings.total - 1 };
}, "withoutMoving");
const standIn = /* @__PURE__ */ __name((parent, siblings, id) => {
  const index = indexIn(siblings, id);
  const after = siblings.at[index - 1];
  const before = siblings.at[index + 1];
  if (index < 0 || index > 0 && after === void 0 || index + 1 < siblings.total && before === void 0) {
    return null;
  }
  return { parent, index, after: after ?? null, before: before ?? null, total: siblings.total };
}, "standIn");
const stepsTo = /* @__PURE__ */ __name((from, to) => {
  const changes = from.parent !== to.parent;
  const start = changes ? to.others : from.index;
  const steps = Math.abs(start - to.position);
  const step = { kind: start > to.position ? "up" : "down" };
  return [
    ...changes ? [{ kind: "parent", parent: to.parent }] : [],
    ...Array.from({ length: steps }, () => step)
  ];
}, "stepsTo");
const requestsOf = /* @__PURE__ */ __name((calls) => Array.from({ length: Math.ceil(calls.length / CALLS_PER_REQUEST) }, (none, index) => calls.slice(index * CALLS_PER_REQUEST, (index + 1) * CALLS_PER_REQUEST)), "requestsOf");
const atTheEnd = /* @__PURE__ */ __name((parent) => ({ parent, position: "last", after: null, before: null }), "atTheEnd");
export {
  AROUND,
  CALLS_PER_REQUEST,
  NOBODY,
  PAGE_MAX,
  atTheEnd,
  gaps,
  indexIn,
  requestsOf,
  standIn,
  stepsTo,
  withPage,
  withoutMoving
};
//# sourceMappingURL=movesteps.dev.js.map
