import{useMemo as k,useRef as H}from"react";import{notifyError as c}from"../hubv2/amd";import{track as w}from"../hubv2/pending";import{fill as T,fillObject as x}from"../hubv2/strings";import{takeMade as O}from"./arrival";import{duplicateTemplate as _,moveCompetency as S}from"./repository";/**
 * Copying a template, and the order of its competencies.
 *
 * A copy cannot be undone, so its press is taken once: a second one while it is made is none. Core counts a competency's new place
 * from the order before it, so the moves of a template go one after the other, each from what was read after the last, and what is
 * shown is what came and never what was asked for.
 *
 * @module     local_dimensions/plans/usewrites
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const A=n=>{const a=new Set,g=async e=>{const{plans:r,notice:t,labels:o}=n(),m=r.token();t.end();try{const s=await _(e),p=s.duedatecleared?` ${o.hubplans_duplicated_nodate}`:"",i=d=>T(o.hubplans_duplicated,d)+p;await O(n(),{id:s.id,token:m,filtered:!0,words:i})}catch(s){c(s),r.readList()}},W=async e=>{const{plans:r}=n(),{detail:t}=r.now().detail;if(t?.template.id===e)return t;const o=await r.readTemplate(e);return o.kind==="read"?o.detail:null},y=(e,r)=>{const{plans:t,notice:o,labels:m,say:s,hold:p=d=>d}=n(),{id:i}=t.now().detail;o.end(),p(w("planorder",t.laneOf(i).run(async d=>{const b=await W(i),u=b?r(b.competencies.map(l=>l.id)):void 0;if(u===void 0||u===e||!d())return;let v=!0;try{await S(i,e,u)}catch(l){v=!1,c(l)}const h=await t.readTemplate(i,!0),f=h.kind==="read"?h.detail.competencies.map(l=>l.id):[];v&&f.includes(e)&&s(x(m.hubplans_position,{at:String(f.indexOf(e)+1),of:String(f.length)}))},i))).catch(c)};return{duplicate:e=>{if(a.has(e))return;a.add(e);const{hold:r=t=>t}=n();r(w("plancopy",g(e))).finally(()=>a.delete(e)).catch(c)},moveBy:(e,r)=>y(e,t=>t[t.indexOf(e)+r]),moveTo:(e,r)=>y(e,t=>t.find(o=>o===r))}},E=n=>{const a=H(n);return a.current=n,k(()=>A(()=>a.current),[])};export{E as useWrites};
