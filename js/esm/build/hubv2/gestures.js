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
 */const r=500,a=5,t='button, a, input, label, select, textarea, [role="toolbar"], .local-dimensions-hubv2-otoggle-on, .local-dimensions-hubv2-oeditor',n='textarea, [contenteditable="true"], input:not([type="checkbox"])',s=(e,o)=>Math.abs(o.x-e.x)<=5&&Math.abs(o.y-e.y)<=5,l=(e,o)=>e!==null&&e.id===o.id&&o.at-e.at<=500&&s(e,o),b=(e,o)=>e&&e.moving&&l(e,o)?{...o,moving:!0}:o,u=e=>e.closest(t)!==null,c=e=>{const o=e.repeat&&(e.key==="Enter"||e.key===" ");return o&&e.preventDefault(),o},p=e=>e.closest(n)!==null;export{r as DOUBLE_TIME,a as REACH,c as heldKey,l as isSecondPress,p as isTextField,u as ownsPress,b as pressAfter,s as withinReach};
