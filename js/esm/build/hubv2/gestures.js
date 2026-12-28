/**
 * The pointer's gestures on an item: which presses are the item's, which two make a double click, and how far one goes before
 * it is no click any more; and what a key held down is to a button.
 *
 * The first click of a double click selects the item, and the toolbar it pins can come up under the pointer: the
 * second click then lands on a button the person never aimed at. It is read here as the second press on the item.
 *
 * Pure but for Element.closest(): Jest pins it.
 *
 * @module     local_dimensions/hubv2/gestures
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=500,p=5,c='button, a, input, label, select, textarea, [role="toolbar"], .local-dimensions-hubv2-otoggle-on, .local-dimensions-hubv2-oeditor',u='textarea, [contenteditable="true"], input:not([type="checkbox"])',s=(e,n)=>Math.abs(n.x-e.x)<=5&&Math.abs(n.y-e.y)<=5,t=(e,n)=>e!==null&&(e.linking||e.id===n.id)&&n.at-e.at<=500&&s(e,n),b=(e,n,o)=>o&&e!==null&&e.linking&&e.id!==n.id&&s(e,n),d=(e,n)=>e&&e.linking&&t(e,n)?{...n,linking:!0}:n,x=(e,n,{on:o,chosen:r,still:a})=>{const l=t(e,n);return o?l?"echo":r&&b(e,n,a)?"strayed":"press":l&&e?.linking?"echo":null},y=e=>e.closest(c)!==null,P=e=>{const n=e.repeat&&(e.key==="Enter"||e.key===" ");return n&&e.preventDefault(),n},k=e=>e.closest(u)!==null;export{i as DOUBLE_TIME,p as REACH,b as cameUnder,P as heldKey,t as isSecondPress,k as isTextField,y as ownsPress,d as pressAfter,x as readLinkPress,s as withinReach};
