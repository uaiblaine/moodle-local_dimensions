import{fillObject as e}from"./strings";/**
 * What is written on the map of what a board does not show, and why its columns are what they are: a person who sees 104 of 2,001
 * has to be told so, and that the columns of a structure with one domain are no domains. And what a screen reader is told of the
 * keys, which are not those of the tree where nothing closes.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/boardnote
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=(o,{plan:t,held:n,shown:r,total:a})=>t===null?"":[...t.onedomain===null?[]:[o.hubv2_board_onedomain],...n?[e(o.hubv2_board_some,{shown:String(r),total:String(a)}),o.hubv2_board_held]:[]].join(" "),i=(o,t)=>t?o.hubv2_a11y_board:`${o.hubv2_a11y_node} ${o.hubv2_a11y_blocks}`;export{d as boardNote,i as walkWords};
