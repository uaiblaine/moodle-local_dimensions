import{useEffect as g,useRef as r,useState as d}from"react";import{useRoom as x}from"./useroom";import{jsx as t,jsxs as v}from"react/jsx-runtime";/**
 * The message about the last move: where the competency is now, with "Undo", or what went wrong, with "Read again" when
 * nobody knows.
 *
 * It lies over the foot of the tree, right after it in the page's order, so it is one Tab away; the tree is given the room it
 * takes, so that no row is out of reach behind it. It says nothing to a screen reader by itself: the workspace's live region
 * says the whole sentence, once.
 *
 * A move that went well is told for twenty seconds, and as long as the pointer or the focus is on the message; what went
 * wrong stays until it is closed.
 *
 * A name too long for the line is cut, and the position after it is not: it goes to a line of its own.
 *
 * @module     local_dimensions/hubv2/MoveToast
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const E=2e4,w=b=>{const{labels:a,toast:o,onUndo:p,onAgain:f,onClose:s,onRoom:h}=b,l=r(null),i=r(s);i.current=s;const[y,u]=d(!1),[N,m]=d(!1),c=o.failed||y||N,n=o.tail??"";g(()=>{if(c)return;const e=window.setTimeout(()=>i.current(!1),E);return()=>window.clearTimeout(e)},[c,o.serial]),x(l,h);const T=e=>{e.key==="Escape"&&(e.preventDefault(),e.stopPropagation(),s(!0))};return v("div",{ref:l,"data-region":"move-toast",className:o.failed?"local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--failed":"local-dimensions-hubv2-movetoast",onMouseEnter:()=>u(!0),onMouseLeave:()=>u(!1),onFocus:()=>m(!0),onBlur:()=>m(!1),onKeyDown:T,children:[n===""?t("p",{className:"local-dimensions-hubv2-movetoast-text",title:o.said,children:o.text}):v("p",{className:"local-dimensions-hubv2-movetoast-text local-dimensions-hubv2-movetoast-split",title:o.said,children:[t("span",{className:"local-dimensions-hubv2-movetoast-where",children:o.text.slice(0,-n.length).trimEnd()})," ",t("span",{className:"local-dimensions-hubv2-movetoast-tail",children:n})]}),o.undo?t("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:p,children:a.hubv2_undo}):null,o.flight?t("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:f,children:a.hubv2_move_readagain}):null,t("button",{type:"button",className:"local-dimensions-hubv2-movetoast-close","aria-label":a["core:closebuttontitle"],onClick:()=>s(!0),children:t("i",{className:"fa fa-xmark","aria-hidden":"true"})})]})};var D=w;export{E as TOLD,D as default};
