/**
 * One thing at a time for whatever changes an order: a move, a step, a new competency put in its place.
 *
 * Core's steps have no lock around them and each counts from the order the one before left, so two of the workspace's own
 * running together would each spoil the other's count. A job waits for those before it. What opens a dialogue or writes
 * anything else does not queue: it waits for the lane to be empty, and reads what it needs only then.
 *
 * Emptying the lane is for a page the browser brings back from memory: core never settles a request the page left behind, so
 * the job that sent it would hold the lane for ever. Everything asked of it so far is answered null at once, and a job still
 * running learns from live() that nobody waits for it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/lane
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const P=(a=()=>{})=>{let o=[],t=[],r=0;const s=()=>{if(o.length>0)return;const e=t;t=[],a(),e.forEach(n=>n())},m=e=>{o[0]===e&&(o.shift(),o[0]?.start(),s())};return{run:(e,n)=>new Promise((i,u)=>{const p=r,b=()=>p===r,l=()=>{Promise.resolve().then(()=>e(b)).then(i,u).finally(()=>m(d))},d={id:n,start:l,drop:()=>i(null)};o.push(d),o.length===1&&l()}),busy:()=>o.length>0,holds:e=>o.some(n=>n.id===e),whenEmpty:()=>o.length===0?Promise.resolve():new Promise(e=>{t.push(e)}),empty:()=>{const e=o;r++,o=[],e.forEach(n=>n.drop()),e.length>0&&s()}}};export{P as createLane};
