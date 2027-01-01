import{fillObject as s}from"./strings";/**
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
 */const l=(o,n,t,a)=>n||t&&o.hubv2_board_cut||(a?o.hubv2_board_onedomain_short:""),m=(o,{plan:n,held:t,shown:a,total:i,small:u=!1,cut:r=!1})=>{if(n===null||n.onedomain===null&&!t&&!r)return null;const e=t&&i!==null?{shown:String(a),total:String(i)}:null;return{text:[...n.onedomain===null?[]:[o.hubv2_board_onedomain],...e?[s(o.hubv2_board_some,e)]:[],...t&&!r?[u?o.hubv2_board_held_small:o.hubv2_board_held]:[],...r?[o.hubv2_board_cut]:[]].join(" "),brief:l(o,e?s(o.hubv2_board_some_short,e):"",r,n.onedomain!==null),waits:!1}},d=o=>o===""?null:{text:o,brief:"",waits:!0},b={selects:"hubv2_a11y_select",pairs:"hubv2_a11y_choose",marks:"hubv2_a11y_mark"},h=(o,n,t=null)=>[{columns:`${o.hubv2_a11y_node} ${o.hubv2_a11y_blocks}`,board:o.hubv2_a11y_board,network:o.hubv2_a11y_network}[n],o[b[t??"selects"]]].join(" ");export{m as boardNote,d as waitNote,h as walkWords};
