import{asModalform as M,editorsIn as k,firstRefused as S,isChanged as I,keepInView as L,placeNamed as A,quietValues as C,refusalIn as O}from"./formdom";import{PATIENCE as _,nextPhase as N,takes as E}from"./formphase";/**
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
 * - While a save is out the page still asks before it is left: core takes the form for saved as it is sent, and an
 *   expired session sends the page to the login without an answer.
 *
 * Nothing here knows React: the element is the caller's, and its content core's.
 *
 * @module     local_dimensions/hubv2/formhost
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const P="core/modal:bodyRendered",x=(n,T,w,d)=>{const{DynamicForm:y,checker:u}=T,r=new y(n,w.formclass);let o="loading",t=null,m=!1,c=null,f,b=!1,g="",D="",i=null;const a=e=>{o=N(o,e),window.clearTimeout(f),o==="saving"&&(f=window.setTimeout(()=>a("waited"),_)),d.phase(o)},v=()=>m||t!==null&&I(t,c,k(t)),p=()=>{t&&(u.resetFormDirtyState(t),m&&u.markFormAsDirty(t))},h=()=>{const e=n.querySelector("form");if(!e||e===t)return;t&&u.resetFormDirtyState(t);const s=o==="redrawing";t=e,c=null,u.watchForm(t),p(),n.dispatchEvent(new CustomEvent(P,{bubbles:!0})),a("drawn"),s&&[...t.querySelectorAll("[name]")].find(l=>l.getAttribute("name")===g)?.focus()},F=new MutationObserver(h);F.observe(n,{childList:!0}),["pointerdown","keydown"].forEach(e=>n.addEventListener(e,()=>{c===null&&t&&(c=C(t))},!0));const R=e=>{e.target===t&&o==="saving"&&p()};return window.addEventListener("submit",R),n.addEventListener("formdata",e=>M(e.formData)),n.addEventListener(r.events.SUBMIT_BUTTON_PRESSED,e=>{if(!E(o,"submit")){e.preventDefault();return}i?.(),m=v(),a("submit")}),n.addEventListener(r.events.NOSUBMIT_BUTTON_PRESSED,e=>{if(!E(o,"nosubmit")){e.preventDefault();return}m=v(),g=e.detail?.getAttribute("name")??"",a("nosubmit")}),n.addEventListener(r.events.CLIENT_VALIDATION_ERROR,()=>{p(),a("refused")}),n.addEventListener(r.events.SERVER_VALIDATION_ERROR,()=>{if(b){d.refusedlate(D);return}h(),a("refused");const e=t?S(t):null;t&&e&&(e.focus(),i=L(t,e))}),n.addEventListener(r.events.ERROR,e=>{e.preventDefault(),r.enableButtons(),p(),a("failed"),d.failed(e.detail)}),n.addEventListener(r.events.FORM_SUBMITTED,e=>{e.preventDefault(),window.clearTimeout(f),d.saved(e.detail)}),{phase:()=>o,drawn:r.load(w.args),submit:()=>{E(o,"submit")&&t?.dispatchEvent(new Event("submit",{bubbles:!0,cancelable:!0}))},changed:v,openAt:e=>{const s=t?A(t,e):null;if(!t||!s)return!1;s.opener?.click();const l=s.control();return l?.focus({preventScroll:!0}),s.place.scrollIntoView({block:"start"}),i?.(),i=l?L(t,l,s.place):null,!0},forget:()=>{t&&r.notifyResetFormChanges()},stop:()=>{b=!0,F.disconnect(),i?.(),window.clearTimeout(f),window.removeEventListener("submit",R),r.updateForm=e=>(D=O(e?.html??""),null)}}};export{x as hostForm};
