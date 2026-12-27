import{useId as y,useRef as h}from"react";import v from"./Dialog";import{useHeldDialogue as N}from"./heldfocus";import{Fragment as R,jsx as e,jsxs as a}from"react/jsx-runtime";/**
 * A question: a small window that says what is about to happen and has one way on.
 *
 * The focus is on its title and its words are read after it (D135): no button has the focus, so an Enter pressed out of habit
 * answers nothing. Escape, the cross and a press on the veil are "no".
 *
 * What it warns of stands right over its buttons, outside the part that scrolls. Every word is drawn as text, so a name goes into
 * it as it is.
 *
 * The frame is one for the questions with two answers (usequestion.ts) and for a deletion (DeletionQuestion.tsx).
 *
 * @module     local_dimensions/hubv2/Question
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const F=n=>{const{labels:o,title:s,warnings:i=[],busy:c=!1,headingRef:b,onDismiss:d,onLostFocus:u,foot:m,children:g}=n,p=h(null),l=b??p,f=N(()=>l.current),t=y();return a(v,{labelledby:`${t}-title`,describedby:i.length>0?`${t}-body ${t}-note`:`${t}-body`,className:"local-dimensions-hubv2-dialog local-dimensions-hubv2-question",initialFocus:l,returnTo:"opener",onClose:d,onLostFocus:u,held:f,children:[a("div",{className:"local-dimensions-hubv2-dialog-head",children:[e("h2",{id:`${t}-title`,ref:l,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:s}),e("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":o["core:closebuttontitle"],"aria-disabled":c?!0:void 0,onClick:d,children:e("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),e("div",{id:`${t}-body`,className:"local-dimensions-hubv2-dialog-body",children:g}),i.length>0?a("div",{id:`${t}-note`,className:"local-dimensions-hubv2-dialog-note local-dimensions-hubv2-dialog-loss",children:[e("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),e("div",{children:i.map(r=>e("p",{className:"mb-0",children:r},r))})]}):null,e("div",{className:"local-dimensions-hubv2-dialog-foot",children:m})]})},L=({labels:n,asked:o,onAnswer:s,onLostFocus:i})=>e(F,{labels:n,title:o.title,onDismiss:()=>s(!1),onLostFocus:i,foot:a(R,{children:[e("button",{type:"button",className:"btn btn-outline-secondary",onClick:()=>s(!1),children:o.no??n["core:cancel"]}),e("button",{type:"button",className:o.danger?"btn btn-danger":"btn btn-primary",onClick:()=>s(!0),children:o.yes})]}),children:e("p",{className:"mb-0",children:o.body})});var D=L;export{F as QuestionFrame,D as default};
