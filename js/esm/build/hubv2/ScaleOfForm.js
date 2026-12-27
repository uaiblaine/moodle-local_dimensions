import{useEffect as y,useRef as p,useState as b}from"react";import v from"./ScaleWindow";import{jsx as L}from"react/jsx-runtime";/**
 * The scale of a structure's form: what its button "Configure scale" opens, and what the form holds of it.
 *
 * The form is core's, and core draws it anew after a refusal, so nothing in it is kept: its element is listened to, and the fields
 * are looked up as they are needed. By name and never by id, to which core adds a random end. Only in the structure's form, which
 * alone says beside the button whether the scale is configured: the competency's has fields of the same names, which core keeps in
 * step itself.
 *
 * Another scale clears the marks, which mean nothing on it. A select that ratings freeze changes nothing: the server pins its
 * scale.
 *
 * @module     local_dimensions/hubv2/ScaleOfForm
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d='[data-action="configure-scale"]',u=t=>{const e=t.querySelector('select[name="scaleid"]'),n=t.querySelector('input[name="scaleconfiguration"]'),r=t.querySelector('[data-region="scaleconfig-summary"]');return e&&n&&r?{scale:e,config:n,summary:r}:null},m=(t,e)=>{const n=t.closest(".fitem")?.querySelector(".form-control-feedback");if(n){n.textContent=e,n.style.display=e===""?"":"block";const s=[...(t.getAttribute("aria-describedby")??"").split(" ").filter(o=>o!==""&&o!==n.id),...e===""?[]:[n.id]];s.length>0?t.setAttribute("aria-describedby",s.join(" ")):t.removeAttribute("aria-describedby")}t.classList.toggle("is-invalid",e!=="")},E=({labels:t,host:e})=>{const[n,r]=b(null),s=p(t);return s.current=t,y(()=>{const o=a=>{const l=u(e);if(!l||!a.target.closest(d))return;a.preventDefault();const{scale:i,config:g}=l,f=Number(i.value);if(!f){m(i,s.current.hubv2_scale_choose),i.focus();return}r({scaleid:f,name:i.selectedOptions[0]?.text??"",config:g.value,inuse:i.hasAttribute("readonly")})},c=a=>{const l=u(e);l&&a.target===l.scale&&!l.scale.hasAttribute("readonly")&&(l.config.value="",l.summary.textContent="",m(l.scale,""))};return e.addEventListener("click",o,!0),e.addEventListener("change",c,!0),()=>{e.removeEventListener("click",o,!0),e.removeEventListener("change",c,!0)}},[e]),n?L(v,{labels:t,...n,onClose:()=>r(null),onApply:o=>{const c=u(e);c&&Number(c.scale.value)===n.scaleid&&(c.config.value=o,c.summary.textContent=t.central_frameworks_scaleconfigured,m(c.scale,"")),r(null)},onLostFocus:()=>e.querySelector(d)?.focus()}):null};var M=E;export{M as default};
