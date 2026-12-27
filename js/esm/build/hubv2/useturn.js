import{useLayoutEffect as k,useRef as a}from"react";import{afterTurn as h,layerAfterTurn as w,menuAfterTurn as H,spotOf as M}from"./turn";/**
 * Gives the focus on as the workspace turns narrow or wide, or as a view waits no longer for what was typed in the one before it,
 * and closes what lost its button (turn.ts has the table).
 *
 * What had the focus is noted as the workspace is drawn, before what goes is taken from the page: the browser says nothing of a
 * focus that a drawing takes away. Where it stood is noted with it: a button may go alone from a pane that stays, and once it is
 * out of the page nothing tells whose it was. What a row's toolbar has room for is measured after the width, and followed as well.
 * A press on another view leaves the focus on the press, so nothing is asked of it here.
 *
 * @module     local_dimensions/hubv2/useturn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=e=>e.isConnected&&e.checkVisibility?.()!==!1,x=()=>{const e=document.activeElement,t=e?.closest("[data-key], .react-flow__node");return{element:e,spot:M(e),item:t?.dataset.key??t?.dataset.id??null}},S=e=>{const{stacked:t,layout:y,room:f}=e,s=a(e);s.current=e;const c=a(null);c.current=x();const i=a(t);k(()=>{const{barlayer:p,onLayer:b,menu:T,closeMenu:L,focus:l}=s.current,g=i.current!==t;i.current=t;const r=H(T());r!==null&&L();const n=g?w(p,t):"stays";n!=="stays"&&b(null);const u=document.activeElement,{element:o=null,spot:v="other",item:E=null}=c.current??{};if(r!==null)l("item",r);else if(n!=="stays"&&n!==null)l(n,null);else if((u===null||u===document.body||!d(u))&&o&&o!==document.body){if(d(o)){o.focus({preventScroll:!0});return}const m=h(v,t);m!==null&&l(m,E)}},[t,y,f])};export{S as useTurn};
