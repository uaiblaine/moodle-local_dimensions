import{useCallback as g,useMemo as d,useRef as b,useState as A}from"react";import{load as v,notifyError as f}from"./amd";import{isArrangement as M}from"./mapview";/**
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
 */let t=null;const k=()=>{t=null},x=(l,u,{some:s,drawn:i})=>{const[e,m]=A(()=>u?.view??{arrangement:t??(M(l)?l:"columns"),only:null}),r=d(()=>s?e:{...e,arrangement:"columns"},[s,e]),n=i&&r.arrangement==="board",c=b(n);c.current=n;const p=g(()=>c.current,[]),w=g(a=>{t=a,m(o=>({...o,arrangement:a})),v("local_dimensions/central/preferences").then(o=>(o.saveDisplay({structure:{arrangement:a}}),null)).catch(f)},[]);return{chosen:e,view:r,board:n,drawn:i?r.arrangement:null,onboard:p,show:m,arrange:w}};export{k as forgetArrangement,x as useArrange};
