/**
 * What is left of some competencies after core refused something about them all: a set is refused whole when one of them is gone.
 *
 * The service that reads a competency gives one answer for one that is not there and for one the viewer may not read, so one is
 * gone only when something else of the structure was read. When none of them was, the structure's first page decides; when that
 * says nothing either, nothing is known, and nothing may be taken out of the tree for it.
 *
 * Pure: the two readings are given to it.
 *
 * @module     local_dimensions/hubv2/whatisleft
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const f=50,m=async(r,a,c)=>{const t=[],o=[];for(let e=0;e<r.length;e+=50){const s=r.slice(e,e+50);(await a(s)).forEach(({found:u,node:n},l)=>{u&&n?t.push(n):o.push(s[l])})}return t.length>0||await c().catch(()=>!1)?{fresh:t,gone:o}:null};export{f as LOOK_BATCH,m as whatIsLeft};
