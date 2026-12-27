/**
 * Reading the ends of relations that the page does not have where it looked for them: what they are called, where they are now,
 * and which of them are gone.
 *
 * With them a competency known to be there is asked for as well: the reading service gives one answer for one that is gone and for
 * a structure that may not be read any more, and only the other's coming back tells the two apart.
 *
 * @module     local_dimensions/hubv2/lineends
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const f=50,i=async(t,o,a)=>{const d=Array.from({length:Math.ceil(t.length/50)},(n,r)=>t.slice(r*50,(r+1)*50)),e={found:new Map,gone:[],unread:!1};return await Promise.all(d.map(async n=>{const r=await a(o===null?n:[...n,o]).catch(()=>[]),u=n.filter((l,m)=>{const s=r[m];return s?.found&&s.node?(e.found.set(l,s),!1):!0});o!==null&&r[n.length]?.found?e.gone.push(...u):e.unread=e.unread||u.length>0})),e};export{f as BATCH,i as readEnds};
