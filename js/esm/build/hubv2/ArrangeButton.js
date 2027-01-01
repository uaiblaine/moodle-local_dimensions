import{useEffect as M,useRef as B,useState as c}from"react";import{iconClass as I}from"./commands";import R from"./Menu";import{arrangeGroups as E}from"./viewmenu";import{Fragment as x,jsx as s,jsxs as m}from"react/jsx-runtime";/**
 * How the map is arranged, a button of its toolbar that opens the menu of the ways, and of what is done to the whole tree.
 *
 * It is one stop of the toolbar's walk (MapTools.tsx), which says what it is called and draws; Enter, Space, Down and Up open the
 * menu on the way in force. Every choice closes it and gives the focus back to the button, whose name is the new one's by then.
 * With nothing to arrange it stays where it is and opens nothing.
 *
 * @module     local_dimensions/hubv2/ArrangeButton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const N=({labels:l,rtl:p,tool:n,menu:f,stop:b,keep:v,onFocus:y})=>{const{items:g,asked:u,mac:h,onRun:w}=f,[a,t]=c(!1),[A,d]=c(!1),r=B(null),{disabled:o}=n;M(()=>{(u||o)&&t(!1)},[u,o]);const k=e=>{!a&&["ArrowDown","ArrowUp"].includes(e.key)&&(e.preventDefault(),t(!o))},i=e=>{t(!1),e||(d(!0),r.current?.focus())};return m(x,{children:[m("button",{ref:e=>{r.current=e,v(e)},type:"button",className:n.word===void 0?"local-dimensions-hubv2-iconbtn local-dimensions-hubv2-arrange local-dimensions-tip":"local-dimensions-hubv2-iconbtn local-dimensions-hubv2-worded local-dimensions-tip","data-tool":n.id,"data-dim-tip":n.tip,"aria-label":n.name,"aria-haspopup":"menu","aria-expanded":a,"aria-disabled":o?!0:void 0,"data-back":A?!0:void 0,tabIndex:b?0:-1,onFocus:y,onBlur:()=>d(!1),onClick:()=>a?i(!1):t(!o),onKeyDown:k,children:[s("i",{className:I(n),"aria-hidden":"true"}),n.word===void 0?null:s("span",{children:n.word}),s("i",{className:"fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron","aria-hidden":"true"})]}),a&&r.current?s(R,{name:"arrange",label:l.hubv2_arrange,items:g,groups:E(l),anchor:r.current,pane:null,rtl:p,mac:h,onRun:e=>{i(!1),w(e)},onClose:i}):null]})};var C=N;export{C as default};
