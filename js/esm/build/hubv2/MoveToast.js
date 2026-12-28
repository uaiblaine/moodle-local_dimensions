import{Fragment as w,useEffect as E,useRef as g,useState as h}from"react";import{useRoom as L}from"./useroom";import{Fragment as R,jsx as e,jsxs as c}from"react/jsx-runtime";/**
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
 * A name too long for the line is cut, and the position after it is not: it goes to a line of its own. What became of two is read
 * whole; in a low window while they are related one pair after another it is one line, whose names are cut (the stylesheet).
 *
 * @module     local_dimensions/hubv2/MoveToast
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const k=2e4,M=({failed:m,notice:s,undo:o,standing:u,whole:i,parts:a})=>{const t=m||u.length>0;if(!t&&!s&&!i)return"local-dimensions-hubv2-movetoast";const l=t||o?"local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--whole":"local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--told";return!t&&a?`${l} local-dimensions-hubv2-movetoast--named`:l},x=({labels:m,item:s,tail:o="",onAgain:u})=>{const{text:i,said:a,flight:t,parts:l}=s;return c(R,{children:[o===""?e("p",{className:"local-dimensions-hubv2-movetoast-text",title:a,children:l?l.map((d,r)=>e("span",{className:d.name?"local-dimensions-hubv2-movetoast-name":void 0,children:d.text},r)):i}):c("p",{className:"local-dimensions-hubv2-movetoast-text local-dimensions-hubv2-movetoast-split",title:a,children:[e("span",{className:"local-dimensions-hubv2-movetoast-where",children:i.slice(0,-o.length).trimEnd()})," ",e("span",{className:"local-dimensions-hubv2-movetoast-tail",children:o})]}),t?e("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:()=>u(t),children:m.hubv2_move_readagain}):null]})},C=m=>{const{labels:s,toast:o,onUndo:u,onAgain:i,onClose:a,onTold:t,onRoom:l,onPressed:d}=m,r=g(null),v=g(t);v.current=t;const[y,b]=h(!1),[T,p]=h(!1),f=o.failed||o.going||o.notice?.way!==void 0||y||T;E(()=>{if(f)return;const n=window.setTimeout(()=>v.current(),k);return()=>window.clearTimeout(n)},[f,o.serial]),L(r,l);const N=n=>{n.key==="Escape"&&(n.preventDefault(),n.stopPropagation(),a())};return c("div",{ref:r,"data-region":"move-toast",className:M(o),onMouseEnter:()=>b(!0),onMouseLeave:()=>b(!1),onFocus:()=>p(!0),onBlur:()=>p(!1),onClickCapture:d,onKeyDown:N,children:[[...o.standing,o].map(n=>e(w,{children:e(x,{labels:s,item:n,tail:n===o?o.tail:"",onAgain:i})},n.serial)),o.undo?e("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:u,children:o.notice?.way??s.hubv2_undo}):null,o.going&&o.standing.length===0?null:e("button",{type:"button",className:"local-dimensions-hubv2-movetoast-close","aria-label":s["core:closebuttontitle"],onClick:a,children:e("i",{className:"fa fa-xmark","aria-hidden":"true"})})]})};var A=C;export{k as TOLD,A as default};
