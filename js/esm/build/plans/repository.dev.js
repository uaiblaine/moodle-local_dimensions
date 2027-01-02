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
import { CATEGORY_PAGE, searchCategories } from "../hubv2/repository";
const listTemplates = /* @__PURE__ */ __name((request) => call("local_dimensions_list_templates", request), "listTemplates");
const searchTemplates = /* @__PURE__ */ __name((request) => call("local_dimensions_search_templates", request), "searchTemplates");
const getTemplate = /* @__PURE__ */ __name((templateid, contextid) => call("local_dimensions_get_template", { templateid, contextid }), "getTemplate");
const setVisibility = /* @__PURE__ */ __name((templateid, visible) => call("local_dimensions_set_template_visibility", { templateid, visible }), "setVisibility");
const duplicateTemplate = /* @__PURE__ */ __name((templateid) => call("local_dimensions_duplicate_template", { templateid }), "duplicateTemplate");
const moveCompetency = /* @__PURE__ */ __name((templateid, competencyidfrom, competencyidto) => call("core_competency_reorder_template_competency", { templateid, competencyidfrom, competencyidto }), "moveCompetency");
export {
  CATEGORY_PAGE,
  duplicateTemplate,
  getTemplate,
  listTemplates,
  moveCompetency,
  searchCategories,
  searchTemplates,
  setVisibility
};
//# sourceMappingURL=repository.dev.js.map
