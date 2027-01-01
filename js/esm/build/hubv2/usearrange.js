import{useCallback as l,useMemo as f,useRef as v,useState as y}from"react";import{load as M,notifyError as V}from"./amd";import{isArrangement as h}from"./mapview";/**
 * How the map is arranged, and what keeps it: for this visit on the page, and for the next one in the viewer's saved display.
 *
 * What a workspace starts with is what the one before it carried over (carry.ts), else what was chosen on this page since it was
 * loaded, else what the page came with, which is the saved one: a choice is saved a moment after it is made, and a tab that is
 * drawn again in that moment comes with the one before it. It is written as the lens is, by the write that follows the choice and
 * by no other (amd/src/central/preferences.js).
 *
 * The network of relations is a question somebody asks of the structure, and lasts for the visit: it is shown (`show`) and never
 * arranged (`arrange`), so nothing writes it, and what was chosen before it is what there is to go back to. A tab that is drawn
 * again brings it along with the view.
 *
 * @module     local_dimensions/hubv2/usearrange
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */let s=null;const F=()=>{s=null},N=(w,p,{some:c,drawn:g})=>{const m=s??(h(w)?w:"columns"),[e,u]=y(()=>p?.view??{arrangement:m,only:null}),i=f(()=>c?e:{arrangement:"columns",only:null},[c,e]),n=g?i.arrangement:null,r=v(n);r.current=n;const d=l(()=>r.current==="board",[]),b=l(()=>r.current,[]),A=l(a=>{s=a,u(({only:t})=>({arrangement:a,only:t})),M("local_dimensions/central/preferences").then(t=>(t.saveDisplay({structure:{arrangement:a}}),null)).catch(V)},[]),o=n??"columns";return{chosen:e,view:i,board:o==="board",kept:m,drawn:n,way:o,footed:o!=="columns",onboard:d,drawnNow:b,show:u,arrange:A}};export{F as forgetArrangement,N as useArrange};
