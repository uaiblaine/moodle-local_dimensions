import{fill as h,fillObject as _}from"./strings";/**
 * What is written on the map of who is not on the network of relations, and why, and what stands in its place where there is none:
 * nobody is related, the relations are being read, or they could not be. "None" is said of an answer alone.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/networkwords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i={unrelated:"hubv2_network_nothere",outside:"hubv2_branch_nothere",far:"hubv2_network_notnear"},b=(t,{shown:e,total:a,centre:s,missing:n,retry:o})=>{const r=s===null?null:{shown:String(e),total:String(a),name:s},u=[...r?[_(t.hubv2_network_some,r)]:[],...n?[h(t[i[n.why]],n.name)]:[],...o?[t.hubv2_network_somelost]:[]];return u.length===0?null:{text:u.join(" "),brief:o?"":n&&t.hubv2_network_nothere_short||(r?_(t.hubv2_board_some_short,r):""),waits:!1,...o?{again:{words:t.hubv2_insights_retry,run:o}}:{}}},g=(t,e,a)=>({off:"",drawn:"",reading:t.hubv2_network_reading,lost:t.hubv2_network_failed,none:a?t.hubv2_network_nonehere:t.hubv2_network_none})[e],l=(t,e)=>t===""?null:{text:t,brief:"",waits:e==="reading"};export{b as networkNote,l as stageNote,g as stageWords};
