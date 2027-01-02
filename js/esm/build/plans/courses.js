import{sameOriginHref as l}from"../hubv2/sections";/**
 * What a competency's row says of its courses, and the rows of what is open under it.
 *
 * "No course" says something of the site, so it is said only to whom nothing can be left out. To whoever manages some courses the
 * words are of those, and are the same whether or not there are others. Whoever is told of none is told nothing, least of all a 0:
 * the word for that is of the viewer, and the panel says it once.
 *
 * A row under a competency has a key of its own, the competency's with what it is after a stroke: one course may be under two.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/courses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const c=100,p={status:"reading",rows:[],total:0},a="all",d="again",g=(e,{coursecount:r,byrule:n})=>e==="none"||r===null?null:r>0?{kind:"some",count:r}:e==="some"?{kind:"none",words:"hubplans_nocourse_yours",alert:!1}:n?{kind:"none",words:"hubplans_nocourse_rule",alert:!1}:{kind:"none",words:"hubplans_nocourse",alert:!0},f=({courses:e},r)=>e.map(({id:n,name:o,shortname:s,url:u,hidden:i=!1})=>({id:n,name:o,code:s,url:l(u,r),hidden:i})),t=(e,r)=>`${e}/${r}`,b=e=>Number(e.split("/")[0]),C=e=>e.includes("/"),x=(e,{status:r,rows:n,total:o}=p)=>[...n.map(({id:s})=>t(e,s)),...r==="failed"||r==="again"?[t(e,d)]:[],...n.length>0&&o>n.length?[t(e,a)]:[]];export{d as AGAIN,a as ALL,c as COURSES_MOST,p as NO_COURSES,b as competencyOf,f as coursesIn,g as endOf,C as isUnder,t as keyUnder,x as keysUnder};
