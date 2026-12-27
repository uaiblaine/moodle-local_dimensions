import{jsx as a}from"react/jsx-runtime";/**
 * A shortcut's caps, one for each key. They are read left to right in every language: a page written right to left would show
 * "K ⌘". What they say is told in words beside them, or by aria-keyshortcuts, since a screen reader has no name for half of them.
 *
 * @module     local_dimensions/hubv2/Keys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=({caps:s})=>a("span",{className:"local-dimensions-hubv2-keys",dir:"ltr","aria-hidden":"true",children:s.map(e=>a("kbd",{children:e},e))});var t=d;export{t as default};
