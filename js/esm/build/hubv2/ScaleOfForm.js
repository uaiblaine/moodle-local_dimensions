import{useEffect as b,useRef as p,useState as v}from"react";import E from"./ScaleWindow";import{jsx as S}from"react/jsx-runtime";/**
 * The scale of a structure's form: what its button "Configure scale" opens, and what the form holds of it.
 *
 * The form is core's, and core draws it anew after a refusal, so nothing in it is kept: its element is listened to, and the fields
 * are looked up as they are needed. By name and never by id, to which core adds a random end. Only in the structure's form, which
 * alone says beside the button whether the scale is configured: the competency's has fields of the same names, which core keeps in
 * step itself.
 *
 * While the form is being saved the button does nothing: the marks would go with the form's window, under words that say that it
 * was saved.
 *
 * Another scale clears the marks, which mean nothing on it. A select that ratings freeze changes nothing: the server pins its
 * scale.
 *
 * @module     local_dimensions/hubv2/ScaleOfForm
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g='[data-action="configure-scale"]',m=t=>{const e=t.querySelector('select[name="scaleid"]'),n=t.querySelector('input[name="scaleconfiguration"]'),c=t.querySelector('[data-region="scaleconfig-summary"]');return e&&n&&c?{scale:e,config:n,summary:c}:null},f=(t,e)=>{const n=t.closest(".fitem")?.querySelector(".form-control-feedback");if(n){n.textContent=e,n.style.display=e===""?"":"block";const o=[...(t.getAttribute("aria-describedby")??"").split(" ").filter(s=>s!==""&&s!==n.id),...e===""?[]:[n.id]];o.length>0?t.setAttribute("aria-describedby",o.join(" ")):t.removeAttribute("aria-describedby")}t.classList.toggle("is-invalid",e!=="")},L=({labels:t,host:e,ready:n})=>{const[c,o]=v(null),s=p({labels:t,ready:n});return s.current={labels:t,ready:n},b(()=>{const a=u=>{const l=m(e);if(!l||!u.target.closest(g)||(u.preventDefault(),!s.current.ready))return;const{scale:i,config:y}=l,d=Number(i.value);if(!d){f(i,s.current.labels.hubv2_scale_choose),i.focus();return}o({scaleid:d,name:i.selectedOptions[0]?.text??"",config:y.value,inuse:i.hasAttribute("readonly")})},r=u=>{const l=m(e);l&&u.target===l.scale&&!l.scale.hasAttribute("readonly")&&(l.config.value="",l.summary.textContent="",f(l.scale,""))};return e.addEventListener("click",a,!0),e.addEventListener("change",r,!0),()=>{e.removeEventListener("click",a,!0),e.removeEventListener("change",r,!0)}},[e]),c?S(E,{labels:t,...c,onClose:()=>o(null),onApply:a=>{const r=m(e);r&&Number(r.scale.value)===c.scaleid&&(r.config.value=a,r.summary.textContent=t.central_frameworks_scaleconfigured,f(r.scale,"")),o(null)},onLostFocus:()=>e.querySelector(g)?.focus()}):null};var H=L;export{H as default};
