import{Fragment as N,useEffect as w,useRef as p,useState as g}from"react";import{useRoom as E}from"./useroom";import{Fragment as M,jsx as e,jsxs as r}from"react/jsx-runtime";/**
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
 */const k=2e4,x=({failed:a,notice:n,undo:o,standing:l})=>{const s=a||l.length>0;return!s&&!n?"local-dimensions-hubv2-movetoast":s||o?"local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--whole":"local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--told"},F=({labels:a,item:n,tail:o="",onAgain:l})=>{const{text:s,said:i,flight:m}=n;return r(M,{children:[o===""?e("p",{className:"local-dimensions-hubv2-movetoast-text",title:i,children:s}):r("p",{className:"local-dimensions-hubv2-movetoast-text local-dimensions-hubv2-movetoast-split",title:i,children:[e("span",{className:"local-dimensions-hubv2-movetoast-where",children:s.slice(0,-o.length).trimEnd()})," ",e("span",{className:"local-dimensions-hubv2-movetoast-tail",children:o})]}),m?e("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:()=>l(m),children:a.hubv2_move_readagain}):null]})},L=a=>{const{labels:n,toast:o,onUndo:l,onAgain:s,onClose:i,onTold:m,onRoom:f}=a,u=p(null),c=p(m);c.current=m;const[h,d]=g(!1),[y,v]=g(!1),b=o.failed||o.going||o.notice?.way!==void 0||h||y;w(()=>{if(b)return;const t=window.setTimeout(()=>c.current(),k);return()=>window.clearTimeout(t)},[b,o.serial]),E(u,f);const T=t=>{t.key==="Escape"&&(t.preventDefault(),t.stopPropagation(),i())};return r("div",{ref:u,"data-region":"move-toast",className:x(o),onMouseEnter:()=>d(!0),onMouseLeave:()=>d(!1),onFocus:()=>v(!0),onBlur:()=>v(!1),onKeyDown:T,children:[[...o.standing,o].map(t=>e(N,{children:e(F,{labels:n,item:t,tail:t===o?o.tail:"",onAgain:s})},t.serial)),o.undo?e("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:l,children:o.notice?.way??n.hubv2_undo}):null,o.going&&o.standing.length===0?null:e("button",{type:"button",className:"local-dimensions-hubv2-movetoast-close","aria-label":n["core:closebuttontitle"],onClick:i,children:e("i",{className:"fa fa-xmark","aria-hidden":"true"})})]})};var C=L;export{k as TOLD,C as default};
