import{useEffect as w,useRef as A,useState as M}from"react";import{iconClass as I}from"./commands";import R from"./Menu";import{arrangeGroups as k}from"./viewmenu";import{Fragment as E,jsx as i,jsxs as d}from"react/jsx-runtime";/**
 * How the map is arranged, a button of its toolbar that opens the menu of the ways, and of what is done to the whole tree.
 *
 * It is one stop of the toolbar's walk (MapTools.tsx), which says what it is called and draws; Enter, Space, Down and Up open the
 * menu on the way in force. Every choice closes it and gives the focus back to the button, whose name is the new one's by then.
 * With nothing to arrange it stays where it is and opens nothing.
 *
 * @module     local_dimensions/hubv2/ArrangeButton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const B=({labels:l,rtl:c,tool:n,menu:m,stop:p,keep:f,onFocus:b})=>{const{items:v,asked:u,mac:y,onRun:g}=m,[a,t]=M(!1),r=A(null),{disabled:o}=n;w(()=>{(u||o)&&t(!1)},[u,o]);const h=e=>{!a&&["ArrowDown","ArrowUp"].includes(e.key)&&(e.preventDefault(),t(!o))},s=e=>{t(!1),e||r.current?.focus()};return d(E,{children:[d("button",{ref:e=>{r.current=e,f(e)},type:"button",className:n.word===void 0?"local-dimensions-hubv2-iconbtn local-dimensions-hubv2-arrange local-dimensions-tip":"local-dimensions-hubv2-iconbtn local-dimensions-hubv2-worded local-dimensions-tip","data-tool":n.id,"data-dim-tip":n.tip,"aria-label":n.name,"aria-haspopup":"menu","aria-expanded":a,"aria-disabled":o?!0:void 0,tabIndex:p?0:-1,onFocus:b,onClick:()=>a?s(!1):t(!o),onKeyDown:h,children:[i("i",{className:I(n),"aria-hidden":"true"}),n.word===void 0?null:i("span",{children:n.word}),i("i",{className:"fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron","aria-hidden":"true"})]}),a&&r.current?i(R,{name:"arrange",label:l.hubv2_arrange,items:v,groups:k(l),anchor:r.current,pane:null,rtl:c,mac:y,onRun:e=>{s(!1),g(e)},onClose:s}):null]})};var L=B;export{L as default};
