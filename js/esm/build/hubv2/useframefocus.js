import{useCallback as m,useLayoutEffect as f,useRef as o,useState as i}from"react";/**
 * The focus of whoever waits on the way out, the one thing in the frame that takes it (Skeleton.tsx), as that frame goes: the
 * page's own gives way to this script's, and this one to the workspace, or to the words that say that it did not come.
 *
 * What goes with the focus leaves it on the page's body, and a screen reader at the top of the page. It is given to the same link,
 * to the tab's region, as the page's script does with its own line (amd/src/central/context.js focusPane()), or to the button that
 * loads the page again. Somebody who has moved on meanwhile keeps it.
 *
 * @module     local_dimensions/hubv2/useframefocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=".local-dimensions-hubv2-frameway",b='[data-region="hub-fallen"] button',g=(e,t)=>e?"workspace":t?"lost":"frame",c=()=>document.activeElement?.matches(u)??!1,p=(e,t)=>{const[s]=i(c),n=o(s),r=o(null);return f(()=>{const a=document.activeElement===null||document.activeElement===document.body,l=n.current&&a;if(n.current=!1,!l)return;t==="workspace"&&r.current?.setAttribute("tabindex","-1"),{frame:e.current?.querySelector(u),lost:r.current?.querySelector(b),workspace:r.current}[t]?.focus({preventScroll:!0})},[e,t]),m(()=>{n.current=c()&&(e.current?.contains(document.activeElement)??!1),r.current=e.current?.closest('[data-region="structure"]')??null},[e])};export{g as stageOf,p as useFrameFocus};
