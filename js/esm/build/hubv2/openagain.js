import{isRefusal as w}from"./moves";import{ROOT as s}from"./tree";/**
 * The branches a reload left behind, opened again, and the way to the competency that was selected (carry.ts says what is kept).
 *
 * Each branch is read by itself. One that is lost has its row again in its own place, as when it is opened by hand, and all the
 * others come back all the same: whoever has a branch that failed is who presses "Refresh". What could only be reached through a
 * lost one is not asked for again, since each such request may take as long as the line lets it. A refusal of the server's stops
 * nothing either, and is reported once everything else was tried.
 *
 * Pure but for the reading, which the workspace does: Jest holds it with a tree of its own.
 *
 * @module     local_dimensions/hubv2/openagain
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const P=async({expanded:k,loaded:d,selected:u},r)=>{const i=new Map,l=new Map;let p=null;const c=async(n,e)=>{try{return await n(),null}catch(a){const o=e(),t=w(a);return p??=t?a:null,i.set(o.parent,t?null:o),o.parent}},b=async(n,e)=>{const a=()=>[s,...e].find((t,y)=>!r.has(e[y]??n)),o=a();return o!==void 0&&i.has(o)?o:c(()=>r.path(n,e),()=>{const t=a()??e.at(-1)??s;return{parent:t,had:r.read(t)}})},f=n=>{const e={parent:n,had:r.read(n)};return c(()=>r.reload(n,d[n]??1),()=>e)},m=n=>{const e=n===null?null:i.get(n);e&&l.set(e.parent,e)};(d[s]??0)>(r.read(s)??0)&&m(await f(s));for(const{id:n,pathids:e}of k){if(await b(n,e)!==null||!r.has(n))continue;const a=await f(n);m(a),a===null&&r.open([n])}if(u){const n=await b(u.id,u.pathids);m(n),n===null&&r.open(u.pathids)}return l.size>0&&r.miss([...l.values()]),p};export{P as openAgain};
