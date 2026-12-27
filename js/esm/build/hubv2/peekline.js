import{failedKinds as g,offeredKinds as d,usageBoxes as m}from"./usage";/**
 * The peek's third line: where the selected competency is used, in the panel's own numbers and short words.
 *
 * Each kind the viewer is told of keeps its place. One that is still read has a grey block there, and after a failure the line says
 * that not all was read: a number left out in silence would make the others pass for the whole.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/peekline
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u={courses:"hubv2_lens_count_courses",activities:"hubv2_lens_count_modules",templates:"hubv2_peek_templates"},f=(n,e,i)=>d(e.access).length===0?{words:n.hubv2_usage_noaccess}:{unread:g(e).length>0,counts:m(e,i).map(({kind:t,form:o,total:s,partial:r})=>{const a=o!=="loading"&&s===1&&!r,p=n[a?`${u[t]}_one`:u[t]],[l,c=""]=p.split(a?"1":"{$a}");return{kind:t,before:l,total:o==="loading"?null:s,partial:r,after:c}})};export{f as peekLine};
