import{indexIn as a}from"./movesteps";/**
 * Undoing the last move: what is kept of it, when it is offered, and when the offer ends.
 *
 * What is kept is what the server said, never what the tree showed: where the competency stood just before the move, and
 * where it stood just after. An Undo is a move like any other, and it is sent only while the competency still stands where
 * that move left it; otherwise somebody moved it since, and the Undo would undo theirs.
 *
 * A relation made or undone is given back the same way: there is one offer, and it is of the last thing done, whichever it was.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/undo
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=n=>"made"in n,u=(n,e)=>n.parent===e.parent&&(n.after===e.after||n.before===e.before),p=(n,e)=>{const r=Object.keys(e.at).length>=e.total,l=n.after===null?-1:a(e,n.after),t=n.before===null?e.total:a(e,n.before),o=n.after!==null&&l<0,f=n.before!==null&&t<0;return(o||f)&&!r?null:o!==f?o?t:l+1:!o&&t===l+1?t:Math.min(n.index,e.total)},s=(n,e,r)=>n!==null&&!r&&["tree","map","list","toast","nothing"].includes(e),c=(n,e)=>e.kind==="moved"?e.undo:e.kind==="asked"||e.kind==="refused"&&!e.undoing?n:null;export{i as isRelation,c as offerAfter,p as placeBack,u as standsStill,s as takesUndoKey};
