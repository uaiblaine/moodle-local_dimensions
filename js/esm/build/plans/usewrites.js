import{useMemo as W,useRef as T}from"react";import{notifyError as l}from"../hubv2/amd";import{track as w}from"../hubv2/pending";import{fill as k,fillObject as x}from"../hubv2/strings";import{takeMade as H}from"./arrival";import{duplicateTemplate as O,moveCompetency as _}from"./repository";/**
 * Copying a template, and the order of its competencies.
 *
 * A copy cannot be undone, so its press is taken once: a second one while it is made is none. Core counts a competency's new place
 * from the order before it, so the moves of a template go one after the other, each from what was read after the last, and what is
 * shown is what came and never what was asked for.
 *
 * @module     local_dimensions/plans/usewrites
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const S=o=>{const a=new Set,h=async e=>{const{plans:r,notice:t,labels:n}=o(),m=r.token();t.end();try{const s=await O(e),i=s.duedatecleared?` ${n.hubplans_duplicated_nodate}`:"",p=c=>k(n.hubplans_duplicated,c)+i;await H(o(),{id:s.id,token:m,filtered:!0,words:p})}catch(s){l(s),r.readList()}},g=async e=>{const{plans:r}=o(),{detail:t}=r.now().detail;if(t?.template.id===e)return t;const n=await r.readTemplate(e);return n.kind==="read"?n.detail:null},y=(e,r)=>{const{plans:t,notice:n,labels:m,say:s}=o(),{id:i}=t.now().detail;n.end(),w("planorder",t.laneOf(i).run(async p=>{const c=await g(i),u=c?r(c.competencies.map(d=>d.id)):void 0;if(u===void 0||u===e||!p())return;let b=!0;try{await _(i,e,u)}catch(d){b=!1,l(d)}const v=await t.readTemplate(i,!0),f=v.kind==="read"?v.detail.competencies.map(d=>d.id):[];b&&f.includes(e)&&s(x(m.hubplans_position,{at:String(f.indexOf(e)+1),of:String(f.length)}))},i)).catch(l)};return{duplicate:e=>{a.has(e)||(a.add(e),w("plancopy",h(e)).finally(()=>a.delete(e)).catch(l))},moveBy:(e,r)=>y(e,t=>t[t.indexOf(e)+r]),moveTo:(e,r)=>y(e,t=>t.find(n=>n===r))}},C=o=>{const a=T(o);return a.current=o,W(()=>S(()=>a.current),[])};export{C as useWrites};
