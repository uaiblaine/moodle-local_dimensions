import{indexIn as a}from"./movesteps";/**
 * Undoing the last move: what is kept of it, when it is offered, and when the offer ends.
 *
 * What is kept is what the server said, never what the tree showed: where the competency stood just before the move, and
 * where it stood just after. An Undo is a move like any other, and it is sent only while the competency still stands where
 * that move left it; otherwise somebody moved it since, and the Undo would undo theirs.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/undo
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=(n,e)=>n.parent===e.parent&&(n.after===e.after||n.before===e.before),u=(n,e)=>{const r=Object.keys(e.at).length>=e.total,l=n.after===null?-1:a(e,n.after),o=n.before===null?e.total:a(e,n.before),t=n.after!==null&&l<0,d=n.before!==null&&o<0;return(t||d)&&!r?null:t!==d?t?o:l+1:!t&&o===l+1?o:Math.min(n.index,e.total)},c=(n,e,r)=>n!==null&&!r&&["tree","map","toast","nothing"].includes(e),p=(n,e)=>e.kind==="moved"?e.undo:e.kind==="asked"||e.kind==="refused"&&!e.undoing?n:null;export{p as offerAfter,u as placeBack,i as standsStill,c as takesUndoKey};
