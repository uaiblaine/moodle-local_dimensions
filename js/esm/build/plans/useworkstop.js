import{useMemo as u}from"react";import{competencyOf as p,endOf as g,isUnder as a,keysUnder as y}from"./courses";import{inDrawnOrder as w}from"./structures";import{drawnDetail as O}from"./store";import{useStop as b}from"./usestop";/**
 * The Tab stop of the competencies' pane (usestop.ts), where the courses of an open one are rows too, under keys of their own
 * (courses.ts): one of a competency is the competency's number.
 *
 * Whatever changes the competencies knows those alone, and is given the same stop by their numbers.
 *
 * @module     local_dimensions/plans/useworkstop
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const v=[],C=e=>({...e,active:e.active===null?null:p(e.active),focus:o=>e.focus(String(o)),bring:(o,r)=>e.bring(String(o),r),follow:o=>e.follow(String(o))}),h=(e,o,r,{opened:m,lists:n})=>{const l=O(e)?.detail,i=l?.competencies??v,d=l?.courseaccess??"none",S=u(()=>w(i,r).flatMap(t=>[String(t.id),...m.includes(t.id)&&g(d,t)?.kind==="some"?y(t.id,n[t.id]):[]]),[i,r,d,m,n]),c=b({ids:S,pane:o,selected:e.competency===null?null:String(e.competency),nameOf:t=>{const f=p(t);return a(t)?n[f]?.rows.find(s=>t.endsWith(`/${s.id}`))?.name??"":i.find(s=>s.id===f)?.shortname??""},above:t=>a(t)?String(p(t)):null},String);return u(()=>({keys:c,competencies:C(c)}),[c])};export{h as useWorkStop};
