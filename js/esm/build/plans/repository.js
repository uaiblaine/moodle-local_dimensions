import{call as t}from"../hubv2/repository";import{CATEGORY_PAGE as u,searchCategories as b}from"../hubv2/repository";/**
 * The only module of the Learning plans tab that names a web service. Each call is given up after PATIENCE, as the canvas's are.
 *
 * @module     local_dimensions/plans/repository
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const r=e=>t("local_dimensions_list_templates",e),m=e=>t("local_dimensions_search_templates",e),l=(e,s)=>t("local_dimensions_get_template",{templateid:e,contextid:s}),n=(e,s)=>t("local_dimensions_set_template_visibility",{templateid:e,visible:s}),a=e=>t("local_dimensions_duplicate_template",{templateid:e}),c=(e,s,i)=>t("core_competency_reorder_template_competency",{templateid:e,competencyidfrom:s,competencyidto:i});export{u as CATEGORY_PAGE,a as duplicateTemplate,l as getTemplate,r as listTemplates,c as moveCompetency,b as searchCategories,m as searchTemplates,n as setVisibility};
