import{fill as o,fillObject as u}from"./strings";import{ARRANGE_LABELS as a}from"./toolgroups";/**
 * What is told of one branch that stands alone on the map: on it while it does, and as it ends, with the way back.
 *
 * Every way out of it is told here, in one sentence, whoever took it: what ends with a view of its own says so by the same rule
 * (mapview.viewFor() answers what gave way). What is told on the map is said as well.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/branchwords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const h=(t,{how:e,whom:r,to:n="columns"})=>{const i=t[a[n]];return e==="parent"?o(t.hubv2_network_noparent,i):r===""?o(t.hubv2_network_ledroot,i):u(e==="both"?t.hubv2_network_ledboth:t.hubv2_network_led,{arrangement:i,name:r})},p=(t,e)=>{const{how:r,name:n,whom:i}=e;return r==="network"||r==="both"||r==="parent"?{text:h(t,e),back:t.hubv2_network_back}:r==="gone"?{text:o(t.hubv2_branch_gone,n),back:null}:{text:r==="led"&&i!==""?o(t.hubv2_branch_led,i):t.hubv2_branch_left,back:o(t.hubv2_branch_again,n),of:n}},c=(t,{outside:e,lost:r,findings:n})=>r!==""?o(t.hubv2_branch_failed,r):e!==""?o(t.hubv2_branch_nothere,e):n?b(t,n):"",b=(t,{here:e,total:r})=>u(t.hubv2_branch_findings,{here:String(e),total:String(r)});export{c as aloneNote,b as findingsHere,p as leftWords};
