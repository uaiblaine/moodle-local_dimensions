import{competencyKey as u,parentKey as n}from"./graph";import{ROOT as m}from"./tree";/**
 * Which cards of a large map stay in the page wherever the map stands: those that something goes on from. A card that left the page
 * takes the focus with it, the map's one Tab stop, the finger that is on it, or what its menu hangs from.
 *
 * Whatever has to be there while it is out of sight joins this list; everything else finds a card by its box (graph.ts).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/keepdrawn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a=({stop:p,last:e,fingers:l,current:o,menu:r,first:t})=>new Set([p,n(o??m),...e===null?[]:[e],...l.keys(),...r===null?[]:[n(r)],...t===null?[]:[u(t)]]);export{a as keepDrawn};
