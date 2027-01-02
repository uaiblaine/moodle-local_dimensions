var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The only module of the Learning plans tab that names a web service. Each call is given up after PATIENCE, as the canvas's are.
 *
 * @module     local_dimensions/plans/repository
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { call } from "../hubv2/repository";
import { CATEGORY_PAGE, readUsage, searchCategories } from "../hubv2/repository";
const listTemplates = /* @__PURE__ */ __name((request) => call("local_dimensions_list_templates", request), "listTemplates");
const searchTemplates = /* @__PURE__ */ __name((request) => call("local_dimensions_search_templates", request), "searchTemplates");
const getTemplate = /* @__PURE__ */ __name((templateid, contextid) => call("local_dimensions_get_template", { templateid, contextid }), "getTemplate");
const setVisibility = /* @__PURE__ */ __name((templateid, visible) => call("local_dimensions_set_template_visibility", { templateid, visible }), "setVisibility");
const duplicateTemplate = /* @__PURE__ */ __name((templateid) => call("local_dimensions_duplicate_template", { templateid }), "duplicateTemplate");
const placeCompetency = /* @__PURE__ */ __name((templateid, competencyid, { after, before }, expected) => call(
  "local_dimensions_place_template_competency",
  { templateid, competencyid, afterid: after, beforeid: before, expected: expected.join() }
), "placeCompetency");
const removeCompetencies = /* @__PURE__ */ __name((templateid, competencyids) => call("local_dimensions_remove_template_competencies", { templateid, competencyids }), "removeCompetencies");
const addCompetencies = /* @__PURE__ */ __name((templateid, competencyids) => call("local_dimensions_add_template_competencies", { templateid, competencyids }), "addCompetencies");
const putBackCompetency = /* @__PURE__ */ __name((templateid, competencyid, { after, before }) => call(
  "local_dimensions_add_template_competencies",
  { templateid, competencyids: [competencyid], afterid: after, beforeid: before }
), "putBackCompetency");
const listStructures = /* @__PURE__ */ __name((templateid) => call("local_dimensions_list_template_structures", { templateid }), "listStructures");
const browseCompetencies = /* @__PURE__ */ __name((request) => call("local_dimensions_browse_competencies", request), "browseCompetencies");
const searchCompetencies = /* @__PURE__ */ __name((request) => call("local_dimensions_search_competencies", request), "searchCompetencies");
export {
  CATEGORY_PAGE,
  addCompetencies,
  browseCompetencies,
  duplicateTemplate,
  getTemplate,
  listStructures,
  listTemplates,
  placeCompetency,
  putBackCompetency,
  readUsage,
  removeCompetencies,
  searchCategories,
  searchCompetencies,
  searchTemplates,
  setVisibility
};
//# sourceMappingURL=repository.dev.js.map
