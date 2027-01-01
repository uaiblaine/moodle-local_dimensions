import{isRefusal as v}from"./moves";import{ROOT as u}from"./tree";/**
 * The branches a reload left behind, opened again, and the way to the competency that was selected and to the one whose branch
 * stood alone on the map (carry.ts says what is kept).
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
 */const h=async({expanded:b,loaded:d,selected:o,only:i},r)=>{const l=new Map,p=new Map;let w=null;const k=async(n,e)=>{try{return await n(),null}catch(a){const t=e(),s=v(a);return w??=s?a:null,l.set(t.parent,s?null:t),t.parent}},c=async(n,e)=>{const a=()=>[u,...e].find((s,A)=>!r.has(e[A]??n)),t=a();return t!==void 0&&l.has(t)?t:k(()=>r.path(n,e),()=>{const s=a()??e.at(-1)??u;return{parent:s,had:r.read(s)}})},f=n=>{const e={parent:n,had:r.read(n)};return k(()=>r.reload(n,d[n]??1),()=>e)},m=n=>{const e=n===null?null:l.get(n);e&&p.set(e.parent,e)};(d[u]??0)>(r.read(u)??0)&&m(await f(u));for(const{id:n,pathids:e}of b){if(await c(n,e)!==null||!r.has(n))continue;const a=await f(n);m(a),a===null&&r.open([n])}if(i&&!b.some(({id:n})=>n===i.id)&&await c(i.id,i.pathids)===null&&r.has(i.id)&&d[i.id]!==void 0&&m(await f(i.id)),o){const n=await c(o.id,o.pathids);m(n),n===null&&r.open(o.pathids)}return p.size>0&&r.miss([...p.values()]),w};export{h as openAgain};
