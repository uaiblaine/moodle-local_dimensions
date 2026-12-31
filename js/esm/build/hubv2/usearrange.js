import{useCallback as c,useMemo as d,useRef as b,useState as A}from"react";import{load as v,notifyError as f}from"./amd";import{isArrangement as M}from"./mapview";/**
 * How the map is arranged, and what keeps it: for this visit on the page, and for the next one in the viewer's saved display.
 *
 * What a workspace starts with is what the one before it carried over (carry.ts), else what was chosen on this page since it was
 * loaded, else what the page came with, which is the saved one: a choice is saved a moment after it is made, and a tab that is
 * drawn again in that moment comes with the one before it. It is written as the lens is, by the write that follows the choice and
 * by no other (amd/src/central/preferences.js).
 *
 * @module     local_dimensions/hubv2/usearrange
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */let o=null;const k=()=>{o=null},x=(t,p,{some:s,drawn:g})=>{const[e,l]=A(()=>p?.view??{arrangement:o??(M(t)?t:"columns"),only:null}),i=d(()=>s?e:{...e,arrangement:"columns"},[s,e]),r=g&&i.arrangement==="board",m=b(r);m.current=r;const u=c(()=>m.current,[]),w=c(n=>{o=n,l(a=>({...a,arrangement:n})),v("local_dimensions/central/preferences").then(a=>(a.saveDisplay({structure:{arrangement:n}}),null)).catch(f)},[]);return{chosen:e,view:i,board:r,onboard:u,show:l,arrange:w}};export{k as forgetArrangement,x as useArrange};
