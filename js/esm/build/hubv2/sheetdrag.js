/**
 * What a finger's drag on the peek, or on the head of the panel's sheet, comes to: the sheet rises, goes down, or stays.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/sheetdrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n=8;const s={way:16,speed:.5},a=({from:t,dy:e,dt:r})=>t==="peek"?e<=-24?"rises":"stays":e>=64||e>=s.way&&e>s.speed*r?"falls":"stays";export{n as SLOP,a as endOf};
