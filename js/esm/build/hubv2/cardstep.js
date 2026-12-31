import{HAIR as t}from"./viewportfeed";/**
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
 */const r=.62,n=.34,p=o=>{const e=o+t;return e>=r?"whole":e>=n?"names":"blocks"},a=o=>p(o.zoom),m=(o,e)=>o==="whole"||o==="names"&&!e;export{n as NAMES_FROM,r as WHOLE_FROM,m as opensOnCard,a as stepAt,p as stepOf};
