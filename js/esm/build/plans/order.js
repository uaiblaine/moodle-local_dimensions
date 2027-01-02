/**
 * Where a competency goes in a template's order, and what the person did to that order which is not stored yet.
 *
 * A place is the two neighbours the person saw, never a number: the server takes the same two (local\template_order slot()), so a
 * colleague's change meanwhile shifts nothing. What is being written lies over what was read, one after the other, so one that is
 * refused goes alone and the others stay.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/order
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=(t,{after:n,before:r})=>{if(n===0)return 0;const e=t.findIndex(l=>l===n),o=t.findIndex(l=>l===r);return e>=0?e+1:o>=0?o:null},s=(t,n,r)=>{const e=t.filter(o=>o!==n);return r<0||r>e.length?null:{after:e[r-1]??0,before:e[r]??null}},m=(t,n,{after:r,before:e})=>{const o=t.indexOf(n);return o>=0&&(t[o-1]??0)===r&&(t[o+1]??null)===e},p=(t,n)=>{const r=t.find(({id:l})=>l===n.id),e=t.filter(l=>l!==r);if(n.does==="remove")return e;const o=u(e.map(({id:l})=>l),n);return n.does==="put"?r?t:[...e.slice(0,o??e.length),n.competency,...e.slice(o??e.length)]:r&&o!==null?[...e.slice(0,o),r,...e.slice(o)]:t},c=(t,n)=>n.reduce(p,t);export{m as isAt,c as laidOver,u as slotOf,s as spotAt};
