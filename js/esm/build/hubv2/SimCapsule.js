import{useEffect as w,useState as C}from"react";import g,{LOW_CAPSULE as k}from"./Capsule";import{hintWords as L,plain as R}from"./simwords";import P from"./SimList";import{useKeysLast as W}from"./uselastinput";import{jsx as a,jsxs as l}from"react/jsx-runtime";/**
 * What says that a press marks a competency in a simulation, for whom the simulation holds, what the last mark led to, and the way
 * out.
 *
 * Its first line is never cut: a rule does not do the same to somebody who is rated already, so without it every answer would be
 * wrong for them, and it says that nothing is saved. Under it stands what follows, the result first and each name cut by itself;
 * all of it is in the tooltip, and was heard. Why a press marked nobody takes that place until the next one, and so does that the
 * page has something new to show, until something is marked again.
 *
 * Its buttons are the list of what follows (SimList.tsx), what takes every mark off, and the way out.
 *
 * The way out never says that anything is completed, which here would read as completing the competency.
 *
 * It says nothing to a screen reader by itself: the workspace's live region says each sentence, once.
 *
 * @module     local_dimensions/hubv2/SimCapsule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const E="local-dimensions-hubv2-capsule-says local-dimensions-hubv2-capsule-follows",D="local-dimensions-hubv2-capsule-says local-dimensions-hubv2-capsule-says--refused",M=(e,s)=>{const[n,o]=C(null);return w(()=>{o(i=>e?i??{last:s}:null)},[e,s]),e&&n!==null&&n.last===s},A=({words:e})=>e.map(({text:s,name:n},o)=>n?a("bdi",{className:"local-dimensions-hubv2-capsule-name",children:s},o):a("span",{children:s},o)),H=e=>{const{labels:s,place:n,mode:o,says:i,whole:p,refused:u,of:c,waits:r,low:d,input:b,onClear:v,onDone:h,onRoom:f,list:y}=e,_=W(b),S=M(r,o.last),t=u??(S?s.hubv2_sim_waiting:null),m=i??L(s,c,_),N=o.marks.length===0;return l(g,{label:s.hubv2_sim,region:"sim-capsule",place:n,classes:d?`local-dimensions-hubv2-capsule--sim ${k}`:"local-dimensions-hubv2-capsule--sim",next:['[data-action="link-done"]'],onRoom:f,children:[l("div",{className:"local-dimensions-hubv2-capsule-words",children:[l("p",{"data-region":"sim-about",dir:"auto",className:"local-dimensions-hubv2-capsule-about",children:[a("span",{children:s.hubv2_sim_whom})," \xB7 ",a("span",{children:s.hubv2_sim_notsaved})]}),t===null?a("p",{"data-region":"sim-says",dir:"auto",className:E,title:p||R(m),children:a(A,{words:m})}):l("p",{"data-region":"sim-says",className:u===null?"local-dimensions-hubv2-capsule-says":D,title:t,children:[a("i",{className:"fa fa-circle-info","aria-hidden":"true"})," ",a("span",{children:t})]})]}),l("div",{className:"local-dimensions-hubv2-capsule-acts",children:[a(P,{labels:s,...y}),l("button",{type:"button","data-action":"sim-clear","aria-disabled":N||void 0,title:s.hubv2_sim_clear,className:"btn btn-outline-secondary local-dimensions-hubv2-capsule-find","aria-label":s.hubv2_sim_clear,onClick:v,children:[a("i",{className:"fa fa-rotate-left","aria-hidden":"true"}),a("span",{children:s.hubv2_sim_clear})]}),l("button",{type:"button","data-action":"link-done",className:"btn btn-outline-secondary",title:s.hubv2_sim_leave,"aria-label":s.hubv2_sim_leave,onClick:h,children:[a("span",{className:"local-dimensions-hubv2-capsule-leave",children:s.hubv2_sim_leave}),a("span",{className:"local-dimensions-hubv2-capsule-leaveshort",children:s.hubv2_sim_leaveshort})]})]})]})};var O=H;export{O as default};
