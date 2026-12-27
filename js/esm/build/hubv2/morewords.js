import{fill as t,fillCount as g}from"./strings";/**
 * What is said in the place of children that are not read: how many the next page brings, that they are on their way, or that
 * they were lost. One answer for the tree's row and the map's card, on screen and in the item's name.
 *
 * @module     local_dimensions/hubv2/morewords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const _=(n,c,u,f)=>{const{remaining:o,failed:d,of:r}=c,i=o===0;if(u){const e=i?t(n.hubv2_branch_opening,r):n["core:loading"];return{state:"busy",line:e,action:"",name:e}}if(d){const e=i?t(n.hubv2_branch_failed,r):n.hubv2_more_failed,m=n.hubv2_insights_retry;return{state:"failed",line:e,action:m,name:`${e} ${m}`}}const a=g(n,"hubv2_outline_remaining",o),s=t(n.hubv2_loadmore,String(Math.min(o,f)));return{state:"more",line:a,action:s,name:`${s}, ${a}`}};export{_ as moreWords};
