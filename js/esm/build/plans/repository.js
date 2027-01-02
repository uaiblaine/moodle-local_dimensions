import{call as s}from"../hubv2/repository";import{CATEGORY_PAGE as w,readUsage as P,searchCategories as y}from"../hubv2/repository";/**
 * The only module of the Learning plans tab that names a web service. Each call is given up after PATIENCE, as the canvas's are.
 *
 * @module     local_dimensions/plans/repository
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=e=>s("local_dimensions_list_templates",e),a=e=>s("local_dimensions_search_templates",e),c=(e,t)=>s("local_dimensions_get_template",{templateid:e,contextid:t}),l=(e,t)=>s("local_dimensions_set_template_visibility",{templateid:e,visible:t}),p=e=>s("local_dimensions_duplicate_template",{templateid:e}),_=(e,t,{after:o,before:i},r)=>s("local_dimensions_place_template_competency",{templateid:e,competencyid:t,afterid:o,beforeid:i,expected:r.join()}),d=(e,t)=>s("local_dimensions_remove_template_competencies",{templateid:e,competencyids:[t]}),u=(e,t,{after:o,before:i})=>s("local_dimensions_add_template_competencies",{templateid:e,competencyids:[t],afterid:o,beforeid:i});export{w as CATEGORY_PAGE,p as duplicateTemplate,c as getTemplate,m as listTemplates,_ as placeCompetency,u as putBackCompetency,P as readUsage,d as removeCompetency,y as searchCategories,a as searchTemplates,l as setVisibility};
