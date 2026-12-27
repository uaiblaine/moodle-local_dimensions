import{useLayoutEffect as g,useRef as l}from"react";import{afterTurn as v,layerAfterTurn as E,spotOf as b}from"./turn";/**
 * Gives the focus on as the workspace turns narrow or wide, or as a view waits no longer for what was typed in the one before it,
 * and closes what lost its button (turn.ts has the table).
 *
 * What had the focus is noted as the workspace is drawn, before what goes is taken from the page: the browser says nothing of a
 * focus that a drawing takes away. A press on another view leaves the focus on the press, so nothing is asked of it here.
 *
 * @module     local_dimensions/hubv2/useturn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const x=r=>{const{stacked:e,layout:d}=r,u=l(r);u.current=r;const a=l(null);a.current=document.activeElement;const s=l(e);g(()=>{const{barlayer:f,onLayer:p,closeMenu:L,focus:o}=u.current,T=s.current!==e;s.current=e;const c=L(),n=T?E(f,e):"stays";n!=="stays"&&p(null);const i=document.activeElement,t=a.current;if(c!==null)o("item",c);else if(n!=="stays"&&n!==null)o(n,null);else if((i===null||i===document.body)&&t&&t!==document.body){if(t.isConnected){t.focus({preventScroll:!0});return}const y=v(b(t),e),m=t.closest("[data-key], .react-flow__node");y!==null&&o(y,m?.dataset.key??m?.dataset.id??null)}},[e,d])};export{x as useTurn};
