var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The lists of the window that adds competencies to a template: a structure's tree, read level by level, and what a text finds in
 * every structure or in one.
 *
 * Each list, a level of a tree or the hits of a text, has its own place and its own count of what the server gave. So a late answer
 * goes where it was asked for or nowhere, and never into what is shown by then.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/plans/addlists
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill, fillCount, fillObject } from "../hubv2/strings";
const PAGE = 25;
const QUERY_LEAST = 2;
const MOST = 100;
const UNREAD = { items: [], given: 0, total: null, reading: false, failed: null };
const keyOf = /* @__PURE__ */ __name((asked) => asked.kind === "level" ? `level:${asked.structure}:${asked.parent}` : `search:${asked.structure}:${asked.query}`, "keyOf");
const leftOf = /* @__PURE__ */ __name(({ total, given }) => Math.max(0, (total ?? 0) - given), "leftOf");
const withPage = /* @__PURE__ */ __name((list, page) => {
  const given = list.given + page.items.length;
  return {
    items: [...list.items, ...page.items.filter(({ id }) => !list.items.some((one) => one.id === id))],
    given,
    total: page.items.length === 0 ? given : page.total,
    reading: false,
    failed: null
  };
}, "withPage");
const firstStructure = /* @__PURE__ */ __name((structures, competencies) => {
  const counts = structures.map(({ id }) => ({ id, count: competencies.filter(({ frameworkid }) => frameworkid === id).length }));
  return counts.reduce((most, one) => one.count > most.count ? one : most, counts[0] ?? { id: 0, count: 0 }).id;
}, "firstStructure");
const rowKey = /* @__PURE__ */ __name((id) => `choice:${id}`, "rowKey");
const rowsOf = /* @__PURE__ */ __name((lists, asked, open, level = 1, parent = null) => {
  const own = parent ? rowKey(parent.id) : null;
  const list = lists[keyOf(asked)] ?? UNREAD;
  const rows = list.items.flatMap((choice, index) => {
    const branch = asked.kind === "level" && choice.haschildren;
    const isopen = branch && open.has(choice.id);
    return [
      {
        kind: "choice",
        key: rowKey(choice.id),
        choice,
        level,
        at: index + 1,
        of: list.total ?? list.items.length,
        parent: own,
        open: branch ? isopen : null
      },
      ...isopen ? rowsOf(lists, { kind: "level", structure: asked.structure, parent: choice.id }, open, level + 1, choice) : []
    ];
  });
  const key = `end:${keyOf(asked)}`;
  const left = leftOf(list);
  if (list.total === null && list.failed === null) {
    return [...rows, { kind: "wait", key, level }];
  }
  return left > 0 || list.failed !== null ? [...rows, {
    kind: "more",
    key,
    asked,
    level,
    parent: own,
    left: Math.min(PAGE, left),
    reading: list.reading,
    failed: list.failed,
    whose: list.total === null ? parent?.shortname ?? "" : null
  }] : rows;
}, "rowsOf");
const pickable = /* @__PURE__ */ __name((rows, inside) => rows.flatMap((row) => row.kind === "choice" && !inside.has(row.choice.id) ? [{ key: row.key, parent: row.parent ?? "", kind: "competency", id: row.choice.id, expandable: false, expanded: false }] : []), "pickable");
const courseWords = /* @__PURE__ */ __name((labels, count, access) => {
  if (count === null || access === "none") {
    return "";
  }
  if (count > 0) {
    return fillCount(labels, "hubplans_coursecount", count);
  }
  return access === "all" ? labels.hubplans_nocourse : labels.hubplans_nocourse_yours;
}, "courseWords");
const endWords = /* @__PURE__ */ __name((labels, { added, found, not, unknown }) => {
  const came = added.length + found.length;
  if (unknown) {
    return labels.hubplans_add_unknown;
  }
  return not > 0 ? fillObject(labels.hubplans_added_some, { added: String(came), not: String(not) }) : fillCount(labels, "hubplans_added", came);
}, "endWords");
const REASONS = {
  already: "hubplans_add_already",
  hidden: "hubplans_add_hidden",
  gone: "hubplans_add_gone"
};
const reasonWords = /* @__PURE__ */ __name((labels, status) => labels[REASONS[status]], "reasonWords");
const structureWords = /* @__PURE__ */ __name(({ name, place }) => place === "" ? name : `${name} \xB7 ${place}`, "structureWords");
const effectWords = /* @__PURE__ */ __name((labels, plans) => plans > 0 ? fillCount(labels, "hubplans_add_effect_plans", plans) : labels.hubplans_add_effect, "effectWords");
const buttonWords = /* @__PURE__ */ __name((labels, count) => {
  if (count > MOST) {
    return fill(labels.hubplans_add_most, String(MOST));
  }
  return count > 0 ? fill(labels.hubplans_add_go, String(count)) : labels["core:add"];
}, "buttonWords");
export {
  MOST,
  PAGE,
  QUERY_LEAST,
  UNREAD,
  buttonWords,
  courseWords,
  effectWords,
  endWords,
  firstStructure,
  keyOf,
  leftOf,
  pickable,
  reasonWords,
  rowKey,
  rowsOf,
  structureWords,
  withPage
};
//# sourceMappingURL=addlists.dev.js.map
