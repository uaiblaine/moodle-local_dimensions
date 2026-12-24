import{asModalform as F,editorsIn as R,firstRefused as y,hiddenValues as L,isChanged as M,keepInView as T}from"./formdom";import{nextPhase as k,takes as f}from"./formphase";/**
 * Core's form inside an element the workspace drew: core_form/dynamicform draws, validates and saves it, and this
 * module gives it what core_form/modalform gives a form in a dialogue.
 *
 * - One save at a time, and one no-submit button at a time.
 * - What was typed survives a refusal, and so does the knowledge that it was typed: the server draws a new form, which
 *   core_form/changechecker takes for untouched.
 * - After a refusal of the server the focus goes to the field it is about; before one, core's validation sends it.
 * - A failed request frees the form's own buttons, which dynamicform leaves disabled.
 * - The same values are sent (formdom.asModalform).
 * - The help icons work as in a dialogue of core's.
 *
 * Nothing here knows React: the element is the caller's, and its content core's.
 *
 * @module     local_dimensions/hubv2/formhost
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const S="core/modal:bodyRendered",I=(t,D,p,l)=>{const{DynamicForm:g,checker:s}=D,r=new g(t,p.formclass);let o="loading",n=null,i=!1,d=null,v="",m=null;const a=e=>{o=k(o,e),l.phase(o)},u=()=>i||n!==null&&M(n,d,R(n)),c=()=>{n&&(s.resetFormDirtyState(n),i&&s.markFormAsDirty(n))},E=()=>{const e=t.querySelector("form");if(!e||e===n)return;n&&s.resetFormDirtyState(n);const h=o==="redrawing";n=e,d=null,s.watchForm(n),c(),t.dispatchEvent(new CustomEvent(S,{bubbles:!0})),a("drawn"),h&&[...n.querySelectorAll("[name]")].find(w=>w.getAttribute("name")===v)?.focus()},b=new MutationObserver(E);return b.observe(t,{childList:!0}),["pointerdown","keydown"].forEach(e=>t.addEventListener(e,()=>{d===null&&n&&(d=L(n))},!0)),t.addEventListener("formdata",e=>F(e.formData)),t.addEventListener(r.events.SUBMIT_BUTTON_PRESSED,e=>{if(!f(o,"submit")){e.preventDefault();return}m?.(),i=u(),a("submit")}),t.addEventListener(r.events.NOSUBMIT_BUTTON_PRESSED,e=>{if(!f(o,"nosubmit")){e.preventDefault();return}i=u(),v=e.detail?.getAttribute("name")??"",a("nosubmit")}),t.addEventListener(r.events.CLIENT_VALIDATION_ERROR,()=>{c(),a("refused")}),t.addEventListener(r.events.SERVER_VALIDATION_ERROR,()=>{E(),a("refused");const e=n?y(n):null;n&&e&&(e.focus(),m=T(n,e))}),t.addEventListener(r.events.ERROR,e=>{e.preventDefault(),r.enableButtons(),c(),a("failed"),l.failed(e.detail)}),t.addEventListener(r.events.FORM_SUBMITTED,e=>{e.preventDefault(),l.saved(e.detail)}),{phase:()=>o,drawn:r.load(p.args),submit:()=>{f(o,"submit")&&n?.dispatchEvent(new Event("submit",{bubbles:!0,cancelable:!0}))},changed:u,forget:()=>{n&&r.notifyResetFormChanges()},stop:()=>{b.disconnect(),m?.(),r.updateForm=()=>null}}};export{I as hostForm};
