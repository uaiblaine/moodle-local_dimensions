import{Fragment as w,useEffect as E,useRef as p,useState as f}from"react";import{useRoom as L}from"./useroom";import{Fragment as R,jsx as e,jsxs as r}from"react/jsx-runtime";/**
 * The message about the last thing done: where the competency moved is now, with "Undo", or what went wrong, with "Read again"
 * when nobody knows; a structure that was hidden or shown is told here too, and the newer message takes the older one's place.
 * What went wrong is the exception: until it is closed it stands over what is told after it, each with its own "Read again".
 *
 * It lies over the foot of the tree, right after it in the page's order, so it is one Tab away; the tree is given the room it
 * takes, so that no row is out of reach behind it. It says nothing to a screen reader by itself: the workspace's live region
 * says the whole sentence, once.
 *
 * What went well is told for twenty seconds, and as long as the pointer or the focus is on the message; what went
 * wrong stays until it is closed, also once the time of what is told under it is up. So does what leads somewhere else than back.
 *
 * A name too long for the line is cut, and the position after it is not: it goes to a line of its own.
 *
 * @module     local_dimensions/hubv2/MoveToast
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const M=2e4,k=({failed:l,notice:s,undo:o,standing:i,whole:a})=>{const n=l||i.length>0;return!n&&!s&&!a?"local-dimensions-hubv2-movetoast":n||o?"local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--whole":"local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--told"},x=({labels:l,item:s,tail:o="",onAgain:i})=>{const{text:a,said:n,flight:u}=s;return r(R,{children:[o===""?e("p",{className:"local-dimensions-hubv2-movetoast-text",title:n,children:a}):r("p",{className:"local-dimensions-hubv2-movetoast-text local-dimensions-hubv2-movetoast-split",title:n,children:[e("span",{className:"local-dimensions-hubv2-movetoast-where",children:a.slice(0,-o.length).trimEnd()})," ",e("span",{className:"local-dimensions-hubv2-movetoast-tail",children:o})]}),u?e("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:()=>i(u),children:l.hubv2_move_readagain}):null]})},C=l=>{const{labels:s,toast:o,onUndo:i,onAgain:a,onClose:n,onTold:u,onRoom:g,onPressed:h}=l,m=p(null),d=p(u);d.current=u;const[y,c]=f(!1),[T,v]=f(!1),b=o.failed||o.going||o.notice?.way!==void 0||y||T;E(()=>{if(b)return;const t=window.setTimeout(()=>d.current(),M);return()=>window.clearTimeout(t)},[b,o.serial]),L(m,g);const N=t=>{t.key==="Escape"&&(t.preventDefault(),t.stopPropagation(),n())};return r("div",{ref:m,"data-region":"move-toast",className:k(o),onMouseEnter:()=>c(!0),onMouseLeave:()=>c(!1),onFocus:()=>v(!0),onBlur:()=>v(!1),onClickCapture:h,onKeyDown:N,children:[[...o.standing,o].map(t=>e(w,{children:e(x,{labels:s,item:t,tail:t===o?o.tail:"",onAgain:a})},t.serial)),o.undo?e("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:i,children:o.notice?.way??s.hubv2_undo}):null,o.going&&o.standing.length===0?null:e("button",{type:"button",className:"local-dimensions-hubv2-movetoast-close","aria-label":s["core:closebuttontitle"],onClick:n,children:e("i",{className:"fa fa-xmark","aria-hidden":"true"})})]})};var A=C;export{M as TOLD,A as default};
