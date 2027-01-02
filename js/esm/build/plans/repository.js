import{call as s}from"../hubv2/repository";import{CATEGORY_PAGE as w,searchCategories as P}from"../hubv2/repository";/**
 * The only module of the Learning plans tab that names a web service. Each call is given up after PATIENCE, as the canvas's are.
 *
 * @module     local_dimensions/plans/repository
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=e=>s("local_dimensions_list_templates",e),c=e=>s("local_dimensions_search_templates",e),l=(e,t)=>s("local_dimensions_get_template",{templateid:e,contextid:t}),a=(e,t)=>s("local_dimensions_set_template_visibility",{templateid:e,visible:t}),p=e=>s("local_dimensions_duplicate_template",{templateid:e}),_=(e,t,{after:o,before:i},r)=>s("local_dimensions_place_template_competency",{templateid:e,competencyid:t,afterid:o,beforeid:i,expected:r.join()}),d=(e,t)=>s("local_dimensions_remove_template_competencies",{templateid:e,competencyids:[t]}),u=(e,t,{after:o,before:i})=>s("local_dimensions_add_template_competencies",{templateid:e,competencyids:[t],afterid:o,beforeid:i});export{w as CATEGORY_PAGE,p as duplicateTemplate,l as getTemplate,m as listTemplates,_ as placeCompetency,u as putBackCompetency,d as removeCompetency,P as searchCategories,c as searchTemplates,a as setVisibility};
