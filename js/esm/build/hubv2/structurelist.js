/**
 * What the structures' list holds: the rows read so far, each once, and the numbers that go with them.
 *
 * A row acted on is changed in place and stays, even one that the server would no longer list, until the next reading: what
 * undoes it is on it, and so is the focus. So the rows are not a prefix of the server's list, and the next page starts from
 * what the server would list of them. A total that is not the one expected says that somebody else changed the list
 * meanwhile: the rows are then read again from the first, since a page would pass over one or repeat it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/structurelist
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s=50,a=100,h=(t,e)=>t!==null&&t.asked.text===e.text&&t.asked.withhidden===e.withhidden&&t.asked.currentid===e.currentid,S=(t,e)=>({...e,asked:t}),o=(t,e)=>e.visible||t.withhidden||e.id===t.currentid,d=t=>t.items.filter(e=>o(t.asked,e)).length,m=t=>Math.max(0,t.total-d(t)),x=t=>t.items.length+m(t),b=(t,e)=>{const u=new Set(t.items.map(r=>r.id));return e.total!==t.total||e.items.length===0||e.items.some(r=>u.has(r.id))?null:{...t,...e,items:[...t.items,...e.items]}},p=(t,e,u)=>{const r=t.items.find(n=>n.id===e);if(!r||r.visible===u)return t;const c={...r,visible:u},i=u?-1:1;return{...t,items:t.items.map(n=>n.id===e?c:n),total:t.total+Number(o(t.asked,c))-Number(o(t.asked,r)),hidden:t.hidden+i,hiddenmatching:t.hiddenmatching+i}},g=t=>t.asked.text===""||t.asked.withhidden?0:Math.max(0,t.hiddenmatching-t.items.filter(e=>!e.visible&&e.canmanage).length),L=(t,e)=>e.items.find(u=>u.id===t.currentid)??(t.text===""?"gone":null);export{s as PAGE,a as PAGE_MOST,h as answers,S as begin,p as change,b as grow,m as left,d as nextFrom,x as rowCount,L as shownIn,g as unlistedMatches};
