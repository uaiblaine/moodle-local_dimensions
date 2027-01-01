import{fillObject as a}from"./strings";/**
 * What is written on the map of what a board does not show, and why its columns are what they are: a person who sees 104 of 2,001
 * has to be told so, and how to have the rest from where the board is seen; that it goes on past the map; and that the columns of a
 * structure with one domain are no domains. And what a screen reader is told of the
 * keys, which are not those of the tree where nothing closes.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/boardnote
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=(o,t,n)=>t||(n?o.hubv2_board_cut:o.hubv2_board_onedomain_short),l=(o,{plan:t,held:n,shown:b,total:i,small:s=!1,cut:r=!1})=>{if(t===null||t.onedomain===null&&!n&&!r)return null;const e={shown:String(b),total:String(i)};return{text:[...t.onedomain===null?[]:[o.hubv2_board_onedomain],...n?[a(o.hubv2_board_some,e)]:[],...n&&!r?[s?o.hubv2_board_held_small:o.hubv2_board_held]:[],...r?[o.hubv2_board_cut]:[]].join(" "),brief:u(o,n?a(o.hubv2_board_some_short,e):"",r),waits:!1}},d=o=>o===""?null:{text:o,brief:"",waits:!0},m=(o,t)=>t?o.hubv2_a11y_board:`${o.hubv2_a11y_node} ${o.hubv2_a11y_blocks}`;export{l as boardNote,d as waitNote,m as walkWords};
