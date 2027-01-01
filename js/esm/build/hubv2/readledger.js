/**
 * What is being read of the tree, by parent, whoever asked for it: a press, the next page of a row, the board, the way to a
 * competency. One parent's children are read by one of them at a time.
 *
 * Who asks for those that are on their way waits for that answer, and asks by themselves only where it did not bring what they
 * need. Two readers of one branch would each count from what was read as they asked: the first page of the one came after the
 * second of the other and took the later children out of the tree, with whoever was current among them.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/readledger
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=()=>{const o=new Map,d=(e,n)=>{const r=n().finally(()=>e.forEach(s=>o.delete(s))),i=r.catch(()=>{});return e.forEach(s=>o.set(s,i)),r},t=(e,n,r)=>{const i=o.get(e);return i?i.then(()=>n()?void 0:t(e,n,r)):d([e],r)};return{ask:t,hold:d,isOut:e=>o.has(e),over:e=>o.get(e)??Promise.resolve()}};export{m as readLedger};
