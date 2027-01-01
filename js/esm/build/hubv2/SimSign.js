import{jsx as e}from"react/jsx-runtime";/**
 * The sign of what an item is in a simulation (simmarks.ts): on a card's corner, at a row's end, in the legend, in the list of what
 * follows and in the panel. One shape each, which holds without its colour and in forced ones.
 *
 * It is drawing: what it says is in the item's name or in the words beside it.
 *
 * @module     local_dimensions/hubv2/SimSign
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s={marked:"fa fa-circle-check local-dimensions-hubv2-simsign local-dimensions-hubv2-simsign--done",byrule:"fa fa-regular fa-circle-check local-dimensions-hubv2-simsign local-dimensions-hubv2-simsign--done",stops:"fa fa-regular fa-circle-stop local-dimensions-hubv2-simsign",lacks:"fa fa-circle-exclamation local-dimensions-hubv2-simsign",open:"fa fa-regular fa-circle local-dimensions-hubv2-simsign"},a=({sign:i})=>e("i",{className:s[i],"data-sign":i,"aria-hidden":"true"});var n=a;export{n as default};
