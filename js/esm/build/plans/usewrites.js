import{useMemo as u,useRef as f}from"react";import{notifyError as a}from"../hubv2/amd";import{track as y}from"../hubv2/pending";import{fill as W}from"../hubv2/strings";import{takeMade as H}from"./arrival";import{duplicateTemplate as b}from"./repository";/**
 * Copying a template. A copy cannot be undone, so its press is taken once: a second one while it is made is none.
 *
 * @module     local_dimensions/plans/usewrites
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const h=t=>{const e=new Set,c=async r=>{const{plans:o,notice:s,labels:n}=t(),p=o.token();s.end();try{const i=await b(r),d=i.duedatecleared?` ${n.hubplans_duplicated_nodate}`:"",l=m=>W(n.hubplans_duplicated,m)+d;await H(t(),{id:i.id,token:p,filtered:!0,words:l})}catch(i){a(i),o.readList()}};return{duplicate:r=>{if(e.has(r))return;e.add(r);const{hold:o=s=>s}=t();o(y("plancopy",c(r))).finally(()=>e.delete(r)).catch(a)}}},A=t=>{const e=f(t);return e.current=t,u(()=>h(()=>e.current),[])};export{A as useWrites};
