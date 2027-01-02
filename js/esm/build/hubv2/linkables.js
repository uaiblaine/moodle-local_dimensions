import{sameOriginHref as l}from"./sections";/**
 * The courses a competency can still be linked to, as the window of the links holds them: what a text found, a page at a time.
 *
 * A course that is linked from here stays where it is, so several can be linked in a row; the server's list is shorter by then. So
 * the next page leaves out what is on screen and never skips a number of rows, and how many are left counts the rows not linked.
 *
 * A course that is unlinked and is not on screen may be one that this list would never bring: a hidden one, or one the text does
 * not find. So it is not counted here: the list is known to be old (`stale`), and the server is asked how many there are now.
 *
 * Whether a course is linked is not kept here but asked (courselinks.ts), or the two tabs would each have their own answer.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkables
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=25,i={rows:[],typed:"",query:"",reading:null,failed:null,total:null,done:!1,stale:!1},d=({id:e,fullname:o,shortname:t,courseurl:n},r)=>({id:e,name:o,code:t,url:l(n,r)}),c=(e,o)=>({...e,reading:o,failed:null,...o==="first"?{rows:[],total:null,done:!1}:{}}),b=(e,o)=>{if(e.reading==="again"&&!e.done)return{...e,reading:null,total:o.total,stale:!1};const t=new Set(e.rows.map(({id:n})=>n));return{...e,rows:[...e.rows,...o.items.filter(({id:n})=>!t.has(n))],reading:null,total:o.total,done:o.done,stale:!1}},f=e=>({...e,reading:null,failed:e.reading}),m=(e,o,t)=>{if(e.total===null)return e;const n=e.rows.some(r=>r.id===o);return t?n?{...e,total:Math.max(0,e.total-1)}:e:n?{...e,total:e.total+1}:{...e,stale:!0}},p=(e,o)=>{const t=e.rows.length,n=e.rows.filter(({id:a})=>!o(a)).length,r=Math.max(e.total??0,n);return{shown:t,total:r+t-n,left:e.done?0:r-n}};export{i as NO_CHOICES,u as PAGE,c as asked,p as countsOf,d as courseChoice,b as paged,m as turned,f as unread};
