/**
 * The pointer's gestures on an item: which presses are the item's, and which two make a double click.
 *
 * The first click of a double click selects the item, and the toolbar it pins can come up under the pointer: the
 * second click then lands on a button the person never aimed at. It is read here as the second press on the item.
 *
 * Pure but for Element.closest(): Jest pins it.
 *
 * @module     local_dimensions/hubv2/gestures
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n='button, a, input, label, select, textarea, [role="toolbar"], .local-dimensions-hubv2-otoggle-on, .local-dimensions-hubv2-oeditor',s='textarea, [contenteditable="true"], input:not([type="checkbox"])',t=(e,o)=>e!==null&&e.id===o.id&&o.at-e.at<=500&&Math.abs(o.x-e.x)<=5&&Math.abs(o.y-e.y)<=5,l=(e,o)=>e&&e.moving&&t(e,o)?{...o,moving:!0}:o,a=e=>e.closest(n)!==null,r=e=>e.closest(s)!==null;export{t as isSecondPress,r as isTextField,a as ownsPress,l as pressAfter};
