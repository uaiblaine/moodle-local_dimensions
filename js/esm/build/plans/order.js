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
 */const u=(t,{after:n,before:o})=>{if(n===0)return 0;const e=t.findIndex(l=>l===n),r=t.findIndex(l=>l===o);return e>=0?e+1:r>=0?r:null},s=(t,n,o)=>{const e=t.filter(r=>r!==n);return o<0||o>e.length?null:{after:e[o-1]??0,before:e[o]??null}},c=(t,n,{after:o,before:e})=>{const r=t.indexOf(n);return r>=0&&(t[r-1]??0)===o&&(t[r+1]??null)===e},p=(t,n)=>{const o=t.find(({id:l})=>l===n.id),e=t.filter(l=>l!==o);if(n.does==="remove")return e.filter(({id:l})=>!n.others?.includes(l));const r=u(e.map(({id:l})=>l),n);return n.does==="put"?o?t:[...e.slice(0,r??e.length),n.competency,...e.slice(r??e.length)]:o&&r!==null?[...e.slice(0,r),o,...e.slice(r)]:t},m=(t,n)=>n.reduce(p,t);export{c as isAt,m as laidOver,u as slotOf,s as spotAt};
