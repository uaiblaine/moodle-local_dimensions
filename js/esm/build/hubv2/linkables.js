/**
 * The courses a competency can still be linked to, as the window of the links holds them: what a text found, a page at a time.
 *
 * A course that is linked from here stays where it is, so several can be linked in a row; the server's list is shorter by then. So
 * the next page leaves out what is on screen and never skips a number of rows, and how many are left counts the rows not linked.
 *
 * Whether a course is linked is not kept here but asked (courselinks.ts), or the two tabs would each have their own answer.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkables
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a=25,s={rows:[],typed:"",query:"",reading:null,failed:null,total:null,done:!1},u=(e,o)=>({...e,reading:o,failed:null,...o==="first"?{rows:[],total:null,done:!1}:{}}),d=(e,o)=>{const t=new Set(e.rows.map(({id:n})=>n));return{...e,rows:[...e.rows,...o.items.filter(({id:n})=>!t.has(n))],reading:null,total:o.total,done:o.done}},i=e=>({...e,reading:null,failed:e.reading}),b=(e,o,t)=>{if(e.total===null)return e;const n=e.rows.some(r=>r.id===o);return t?n?{...e,total:Math.max(0,e.total-1)}:e:{...e,total:e.total+1,done:e.done&&n}},f=(e,o)=>{const t=e.rows.length,n=e.rows.filter(({id:l})=>!o(l)).length,r=Math.max(e.total??0,n);return{shown:t,total:r+t-n,left:e.done?0:r-n}};export{s as NO_CHOICES,a as PAGE,u as asked,f as countsOf,d as paged,b as turned,i as unread};
