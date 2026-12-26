import{useEffect as T,useRef as d,useState as v}from"react";import{useRoom as w}from"./useroom";import{jsx as t,jsxs as b}from"react/jsx-runtime";/**
 * The message about the last thing done: where the competency moved is now, with "Undo", or what went wrong, with "Read again"
 * when nobody knows; a structure that was hidden or shown is told here too, and the newer message takes the older one's place.
 *
 * It lies over the foot of the tree, right after it in the page's order, so it is one Tab away; the tree is given the room it
 * takes, so that no row is out of reach behind it. It says nothing to a screen reader by itself: the workspace's live region
 * says the whole sentence, once.
 *
 * What went well is told for twenty seconds, and as long as the pointer or the focus is on the message; what went
 * wrong stays until it is closed.
 *
 * A name too long for the line is cut, and the position after it is not: it goes to a line of its own.
 *
 * @module     local_dimensions/hubv2/MoveToast
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const x=2e4,E=({failed:n,notice:e,undo:o})=>!n&&!e?"local-dimensions-hubv2-movetoast":n||o?"local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--whole":"local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--told",M=n=>{const{labels:e,toast:o,onUndo:p,onAgain:f,onClose:a,onRoom:h}=n,i=d(null),u=d(a);u.current=a;const[g,m]=v(!1),[y,r]=v(!1),c=o.failed||o.going||g||y,l=o.tail??"";T(()=>{if(c)return;const s=window.setTimeout(()=>u.current(!1),x);return()=>window.clearTimeout(s)},[c,o.serial]),w(i,h);const N=s=>{s.key==="Escape"&&(s.preventDefault(),s.stopPropagation(),a(!0))};return b("div",{ref:i,"data-region":"move-toast",className:E(o),onMouseEnter:()=>m(!0),onMouseLeave:()=>m(!1),onFocus:()=>r(!0),onBlur:()=>r(!1),onKeyDown:N,children:[l===""?t("p",{className:"local-dimensions-hubv2-movetoast-text",title:o.said,children:o.text}):b("p",{className:"local-dimensions-hubv2-movetoast-text local-dimensions-hubv2-movetoast-split",title:o.said,children:[t("span",{className:"local-dimensions-hubv2-movetoast-where",children:o.text.slice(0,-l.length).trimEnd()})," ",t("span",{className:"local-dimensions-hubv2-movetoast-tail",children:l})]}),o.undo?t("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:p,children:e.hubv2_undo}):null,o.flight?t("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:f,children:e.hubv2_move_readagain}):null,o.going?null:t("button",{type:"button",className:"local-dimensions-hubv2-movetoast-close","aria-label":e["core:closebuttontitle"],onClick:()=>a(!0),children:t("i",{className:"fa fa-xmark","aria-hidden":"true"})})]})};var L=M;export{x as TOLD,L as default};
