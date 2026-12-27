/**
 * What is being written of one link: made, given another outcome, or removed.
 *
 * One request at a time for a link, so that two answers never cross. What is asked meanwhile waits, and only the last of it is
 * sent: a browser that changes a select at each press of an arrow sends two requests and not five. A removal takes the place of the
 * outcome that waited, and nothing is taken after it.
 *
 * A request nobody answered may still be carried out, over what is written after it. So what is stored is read before anything is
 * said of it, and once more after every later write of the same link (`doubt`).
 *
 * Pure: Jest pins it without a server.
 *
 * @module     local_dimensions/hubv2/rowwrites
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s={out:null,next:null,told:null,doubt:!1},l=(n,e)=>n.kind===e.kind&&(n.kind!=="outcome"||n.value===e.value),k=(n,e)=>n.out===null?{...n,out:e,told:null}:n.out.kind==="remove"||n.next?.kind==="remove"?n:{...n,next:l(n.out,e)?null:e,told:null},a=(n,e,o)=>{if(n.kind==="remove"&&e.kind==="gone")return{kind:"stored"};if(e.kind==="refused"||e.kind==="gone")return e;if(!o)return e.kind==="stored"?e:{kind:"lost",read:!1};const t=o.linked;switch(n.kind){case"link":return t?{kind:"stored"}:{kind:"lost",read:!0};case"remove":return t?{kind:"lost",read:!0}:{kind:"stored"};default:return t?o.outcome===n.value?{kind:"stored"}:{kind:"lost",read:!0}:{kind:"gone"}}},i=(n,e)=>{switch(e.kind){case"refused":return{kind:"refused",words:e.words};case"lost":return{kind:"unknown",command:n,read:e.read};case"gone":return{kind:"gone"};default:return n.kind==="outcome"?{kind:"saved"}:null}},m=(n,e)=>{const o=n.out,t=n.doubt||e.kind==="lost",d=e.kind==="gone"||e.kind==="stored"&&o.kind==="remove"||e.kind==="refused"&&o.kind==="link";return n.next&&!d?{out:n.next,next:null,told:null,doubt:t}:{out:null,next:null,told:i(o,e),doubt:t}},c=({out:n,next:e,told:o},t)=>{const d=o?.kind==="unknown"&&!o.read?o.command:null,r=[e,n,d].find(u=>u?.kind==="outcome");return r?.kind==="outcome"?r.value:t},x=({next:n,told:e})=>n!==null||e?.kind==="unknown";export{s as IDLE,k as ask,m as ended,x as isUnsettled,a as judge,c as shownOutcome};
