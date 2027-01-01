import{HAIR as r}from"./viewportfeed";/**
 * What a zoom leaves of a card: all of it, its name alone at a size that is read, or its colour (Design System D210).
 *
 * The name is as large on the screen at any zoom of its step, so a map of another size gives it more room or less, and never
 * smaller letters. From furthest off only the first level has names, each over its card and what is beside it.
 *
 * What is only another size or another direction of the same parts is the stylesheet's, by the step it divides by
 * (viewportfeed.ZOOM_STEPS), which the canvas has as an attribute (usezoom.ts).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/cardstep
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n=.62,p=.34,s=o=>{const e=o+r;return e>=n?"whole":e>=p?"names":"blocks"},c=o=>s(o.zoom),m=(o,e)=>o==="whole"||o==="names"&&!e,t={fine:.5,coarse:.92},l=(o,e)=>o+r>=(e?t.coarse:t.fine);export{p as NAMES_FROM,t as ROW_OPENS_FROM,n as WHOLE_FROM,m as opensOnCard,l as opensOnRow,c as stepAt,s as stepOf};
