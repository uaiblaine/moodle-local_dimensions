import{networkNote as c,stageNote as y,stageWords as k}from"./networkwords";import{useSlowly as f}from"./useslowly";/**
 * What is told of the network of relations, on the map and aloud: who is not on it and why, and how it is where it has no card.
 *
 * @module     local_dimensions/hubv2/usenetworktold
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const T=(e,p,{alone:m,current:o,nameOf:n})=>{const{stage:t,shown:d,total:u,centre:r,missing:w,retry:g}=p,s=k(e,t,m),N=f(t==="reading"?s:"");if(t!=="drawn"){const i=t==="reading"?N:s;return{state:i,note:null,said:y(i,t)}}const l=o===null?null:w(o),a=c(e,{shown:d,total:u,centre:r===null?null:n(r),retry:g,missing:o!==null&&l?{name:n(o),why:l}:null});return{state:"",note:a,said:a}};export{T as useNetworkTold};
