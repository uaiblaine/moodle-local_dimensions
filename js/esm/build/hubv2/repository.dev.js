var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The only module of the canvas that talks to the server: the hub's own web services and core's competency services.
 *
 * @module     local_dimensions/hubv2/repository
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { load } from "./amd";
import { plainText } from "./html";
import { courseChoice } from "./linkables";
import { PAGE_MAX } from "./movesteps";
import { ROOT } from "./tree";
const PATIENCE = 9e4;
const inTime = /* @__PURE__ */ __name((work) => {
  let timer = 0;
  const late = new Promise((resolve, reject) => {
    timer = window.setTimeout(() => reject(new Error("HTTP 504: Gateway Timeout")), PATIENCE);
  });
  return Promise.race([work, late]).finally(() => window.clearTimeout(timer));
}, "inTime");
const callMany = /* @__PURE__ */ __name((requests) => inTime(load("core/ajax").then((ajax) => Promise.all(ajax.call(requests)))), "callMany");
const call = /* @__PURE__ */ __name((methodname, args) => callMany([{ methodname, args }]).then(([answer]) => answer), "call");
let readings = 0;
const pageAt = /* @__PURE__ */ __name((page, readat) => ({ ...page, items: page.items.map((node) => ({ ...node, readat })) }), "pageAt");
const answerAt = /* @__PURE__ */ __name((answer, readat) => answer.node ? { ...answer, node: { ...answer.node, readat } } : answer, "answerAt");
const browse = /* @__PURE__ */ __name((frameworkid, parentid, limitfrom, limitnum) => {
  const readat = ++readings;
  return call("local_dimensions_browse_structure", { frameworkid, parentid, limitfrom, limitnum }).then((page) => pageAt(page, readat));
}, "browse");
const browseMany = /* @__PURE__ */ __name(async (frameworkid, pages, limitnum) => {
  const readat = ++readings;
  const calls = pages.map(({ parent, from }) => ({
    methodname: "local_dimensions_browse_structure",
    args: { frameworkid, parentid: parent, limitfrom: from, limitnum }
  }));
  try {
    const ajax = await load("core/ajax");
    const answers = await inTime(Promise.allSettled(ajax.call(calls)));
    return answers.map((answer) => answer.status === "fulfilled" ? { ...answer, value: pageAt(answer.value, readat) } : answer);
  } catch (reason) {
    return pages.map(() => ({ status: "rejected", reason }));
  }
}, "browseMany");
const getNode = /* @__PURE__ */ __name((competencyid) => {
  const readat = ++readings;
  return call("local_dimensions_get_structure_node", { competencyid }).then((answer) => answerAt(answer, readat));
}, "getNode");
const NODES_MAX = 120;
const getNodes = /* @__PURE__ */ __name((frameworkid, ids) => {
  const readat = ++readings;
  return ids.length === 0 ? Promise.resolve([]) : callMany(Array.from({ length: Math.ceil(ids.length / NODES_MAX) }, (nothing, index) => ({
    methodname: "local_dimensions_get_structure_nodes",
    args: { frameworkid, competencyids: ids.slice(index * NODES_MAX, (index + 1) * NODES_MAX) }
  }))).then((answers) => answers.flat().map((answer) => answerAt(answer, readat)));
}, "getNodes");
const insights = /* @__PURE__ */ __name((frameworkid) => {
  const readat = ++readings;
  return call("local_dimensions_get_framework_insights", { frameworkid }).then((answer) => ({
    ...answer,
    readat,
    // The newest fields of the answer: an older server sends neither.
    pairs: answer.pairs ?? [],
    relations: answer.relations.map((row) => ({ ...row, pathids: row.pathids ?? [] }))
  }));
}, "insights");
const search = /* @__PURE__ */ __name((frameworkid, query) => call("local_dimensions_search_structure", { frameworkid, query, limitfrom: 0, limitnum: 25 }), "search");
const CATEGORY_PAGE = 25;
const searchCategories = /* @__PURE__ */ __name((query, includehidden) => call("local_dimensions_search_categories", { query, includehidden, limitnum: CATEGORY_PAGE }).then((answer) => answer.items), "searchCategories");
const listStructures = /* @__PURE__ */ __name((request) => call("local_dimensions_list_frameworks", request), "listStructures");
const setFrameworkVisibility = /* @__PURE__ */ __name((frameworkid, visible) => call("local_dimensions_set_framework_visibility", { frameworkid, visible: Number(visible) }), "setFrameworkVisibility");
const readUsage = /* @__PURE__ */ __name(async (requests) => {
  const calls = requests.map((args) => ({ methodname: "local_dimensions_competency_usage", args }));
  try {
    const ajax = await load("core/ajax");
    const answers = await inTime(Promise.allSettled(ajax.call(calls)));
    return answers.map((answer) => answer.status === "fulfilled" ? answer.value : null);
  } catch {
    return requests.map(() => null);
  }
}, "readUsage");
const courseLinks = /* @__PURE__ */ __name((competencyid, { query = "", exclude = [], limit = 1, only }) => call("local_dimensions_get_competency_links", {
  competencyid,
  query,
  excludecourseids: exclude.join(","),
  limitnum: limit,
  ...only === void 0 ? {} : { onlycourseid: only }
}), "courseLinks");
const moduleLinks = /* @__PURE__ */ __name((competencyid, courseid) => call("local_dimensions_get_competency_module_links", { competencyid, courseid }), "moduleLinks");
const linkableCourses = /* @__PURE__ */ __name((competencyid, query, exclude, limit) => call("local_dimensions_search_linkable_courses", {
  competencyid,
  query,
  excludecourseids: exclude.join(","),
  limitnum: limit
}).then(({ items, total }) => ({ items: items.map((row) => courseChoice(row, window.location.origin)), total })), "linkableCourses");
const linkCourse = /* @__PURE__ */ __name((competencyid, courseid) => call("local_dimensions_link_competency_course", { competencyid, courseid }), "linkCourse");
const unlinkCourse = /* @__PURE__ */ __name((competencyid, courseid) => call("local_dimensions_unlink_competency_course", { competencyid, courseid }).then(({ success }) => success), "unlinkCourse");
const setCourseOutcome = /* @__PURE__ */ __name((competencyid, courseid, ruleoutcome) => call("local_dimensions_set_course_link_outcome", { competencyid, courseid, ruleoutcome }).then(({ success }) => success), "setCourseOutcome");
const linkModule = /* @__PURE__ */ __name((competencyid, cmid) => call("local_dimensions_link_competency_module", { competencyid, cmid }).then(({ ruleoutcome }) => ruleoutcome), "linkModule");
const unlinkModule = /* @__PURE__ */ __name((competencyid, cmid) => call("local_dimensions_unlink_competency_module", { competencyid, cmid }).then(({ success }) => success), "unlinkModule");
const setModuleOutcome = /* @__PURE__ */ __name((competencyid, cmid, ruleoutcome) => call("local_dimensions_set_module_link_outcome", { competencyid, cmid, ruleoutcome }).then(({ success }) => success), "setModuleOutcome");
const relatedTo = /* @__PURE__ */ __name((competencyid) => call("local_dimensions_list_related_competencies", { competencyid }).then((answer) => answer.items), "relatedTo");
const listIn = /* @__PURE__ */ __name((answer) => answer.status === "fulfilled" ? { status: "fulfilled", value: answer.value.items } : answer, "listIn");
const writeRelation = /* @__PURE__ */ __name(async ({ a, b, on }) => {
  const list = { methodname: "local_dimensions_list_related_competencies", args: { competencyid: a } };
  const write = {
    methodname: on ? "core_competency_add_related_competency" : "core_competency_remove_related_competency",
    args: { competencyid: a, relatedcompetencyid: b }
  };
  const ajax = await load("core/ajax");
  const [before, answer, after] = await inTime(Promise.allSettled(ajax.call([list, write, list])));
  return [listIn(before), answer, listIn(after)];
}, "writeRelation");
const panelSections = /* @__PURE__ */ __name((competencyid) => call("local_dimensions_get_competency_panel_sections", { competencyid }).then((answer) => answer.sections), "panelSections");
const deleteCheck = /* @__PURE__ */ __name((competencyid) => call("local_dimensions_competency_delete_check", { competencyid }), "deleteCheck");
const deleteChecks = /* @__PURE__ */ __name((ids) => ids.length === 0 ? Promise.resolve([]) : callMany(ids.map((competencyid) => ({ methodname: "local_dimensions_competency_delete_check", args: { competencyid } }))).then((answers) => answers), "deleteChecks");
const setAppearance = /* @__PURE__ */ __name((frameworkid, competencyids, fields) => call("local_dimensions_set_competencies_appearance", { frameworkid, competencyids, fields }), "setAppearance");
const deleteCompetency = /* @__PURE__ */ __name((id) => call("core_competency_delete_competency", { id }), "deleteCompetency");
const structureDeleteCheck = /* @__PURE__ */ __name((frameworkid) => call("local_dimensions_framework_delete_check", { frameworkid }), "structureDeleteCheck");
const deleteStructure = /* @__PURE__ */ __name((id) => call("core_competency_delete_competency_framework", { id }), "deleteStructure");
const readForMove = /* @__PURE__ */ __name(async (frameworkid, ask) => {
  const readat = ++readings;
  const answers = await callMany([
    ...ask.nodes.map((competencyid) => ({ methodname: "local_dimensions_get_structure_node", args: { competencyid } })),
    ...ask.pages.map(({ parent, from, count }) => ({
      methodname: "local_dimensions_browse_structure",
      args: { frameworkid, parentid: parent, limitfrom: from, limitnum: count }
    }))
  ]);
  return {
    nodes: answers.slice(0, ask.nodes.length).map((answer) => answerAt(answer, readat)),
    pages: answers.slice(ask.nodes.length).map((page) => pageAt(page, readat))
  };
}, "readForMove");
const childrenOf = /* @__PURE__ */ __name(async (frameworkid, id) => {
  const { nodes: [answer], pages: [first, top] } = await readForMove(frameworkid, {
    nodes: [id],
    pages: [{ parent: id, from: 0, count: PAGE_MAX }, { parent: ROOT, from: 0, count: 1 }]
  });
  const left = [];
  for (let from = PAGE_MAX; from < first.total; from += PAGE_MAX) {
    left.push({ parent: id, from, count: PAGE_MAX });
  }
  const { pages } = left.length > 0 ? await readForMove(frameworkid, { nodes: [], pages: left }) : { pages: [] };
  const children = new Map([first, ...pages].flatMap(({ items }) => items).map((item) => [item.id, item.shortname]));
  return {
    answer,
    readable: top.total > 0,
    children: [...children].map(([child, shortname]) => ({ id: child, shortname }))
  };
}, "childrenOf");
const moveRequest = /* @__PURE__ */ __name((id, call2) => call2.kind === "parent" ? { methodname: "core_competency_set_parent_competency", args: { competencyid: id, parentid: call2.parent } } : { methodname: `core_competency_move_${call2.kind}_competency`, args: { id } }, "moveRequest");
const sendMoves = /* @__PURE__ */ __name((id, calls) => callMany(calls.map((call2) => moveRequest(id, call2))), "sendMoves");
const createCompetency = /* @__PURE__ */ __name((frameworkid, parentid, shortname, idnumber) => call("core_competency_create_competency", {
  competency: { shortname, idnumber, competencyframeworkid: frameworkid, parentid }
}).then((record) => Number(record.id)), "createCompetency");
const renameCompetency = /* @__PURE__ */ __name((id, shortname) => call("core_competency_update_competency", { competency: { id, shortname } }), "renameCompetency");
const updateRule = /* @__PURE__ */ __name((id, config) => call("core_competency_update_competency", {
  competency: { id, ruletype: config.ruletype, ruleoutcome: config.ruleoutcome, ruleconfig: config.ruleconfig }
}), "updateRule");
const countCompetencies = /* @__PURE__ */ __name((frameworkid) => call("core_competency_count_competencies", {
  filters: [{ column: "competencyframeworkid", value: String(frameworkid) }]
}), "countCompetencies");
const scaleValues = /* @__PURE__ */ __name((scaleid) => call("core_competency_get_scale_values", { scaleid }).then((values) => values.map(({ id, name }) => ({ id: Number(id), name: plainText(name) }))), "scaleValues");
export {
  CATEGORY_PAGE,
  NODES_MAX,
  PATIENCE,
  browse,
  browseMany,
  call,
  callMany,
  childrenOf,
  countCompetencies,
  courseLinks,
  createCompetency,
  deleteCheck,
  deleteChecks,
  deleteCompetency,
  deleteStructure,
  getNode,
  getNodes,
  insights,
  linkCourse,
  linkModule,
  linkableCourses,
  listStructures,
  moduleLinks,
  panelSections,
  readForMove,
  readUsage,
  relatedTo,
  renameCompetency,
  scaleValues,
  search,
  searchCategories,
  sendMoves,
  setAppearance,
  setCourseOutcome,
  setFrameworkVisibility,
  setModuleOutcome,
  structureDeleteCheck,
  unlinkCourse,
  unlinkModule,
  updateRule,
  writeRelation
};
//# sourceMappingURL=repository.dev.js.map
