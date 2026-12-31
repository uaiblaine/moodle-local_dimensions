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
 */const u=(o,{plan:t,held:n,shown:a,total:i})=>{if(t===null||t.onedomain===null&&!n)return null;const r={shown:String(a),total:String(i)};return{text:[...t.onedomain===null?[]:[o.hubv2_board_onedomain],...n?[e(o.hubv2_board_some,r),o.hubv2_board_held]:[]].join(" "),brief:n?e(o.hubv2_board_some_short,r):o.hubv2_board_onedomain_short,waits:!1}},s=o=>o===""?null:{text:o,brief:"",waits:!0},l=(o,t)=>t?o.hubv2_a11y_board:`${o.hubv2_a11y_node} ${o.hubv2_a11y_blocks}`;export{u as boardNote,s as waitNote,l as walkWords};
