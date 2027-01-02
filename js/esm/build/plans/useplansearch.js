import{useCallback as d,useEffect as k,useRef as x,useState as f}from"react";import{notifyError as p}from"../hubv2/amd";import{isRefusal as E}from"../hubv2/moves";import{track as F}from"../hubv2/pending";import{searchTemplates as A}from"./repository";import{placeOf as T}from"./store";/**
 * The search of the bar: when the service is asked, and what there is of its answer (as hubv2/usesearch.ts).
 *
 * It waits from the moment a text can be searched for, and not from the request: what is not known yet is never taken for "none".
 * Every change of the text, or of where it is searched, retires the answer that is on its way. Enter pressed before the answer
 * waits for it, and is for that text alone.
 *
 * @module     local_dimensions/plans/useplansearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const q=300,R=2,m={status:"idle",found:null},b=n=>n!==null&&n.templates.length+n.competencies.length>0,H=({scope:n,withhidden:l},h)=>{const[o,a]=f(m),[S,P]=f(0),r=x(null),s=h.trim(),u=T(n),i=n.kind==="locked";k(()=>{if(r.current=null,[...s].length<R){a(m);return}let t=!1;a(({found:e})=>({status:"waiting",found:b(e)?e:null}));const g=window.setTimeout(()=>{F("plansearch",A({contextid:u,children:i,query:s,showhidden:l})).then(e=>{if(!t){const c={...e,query:s};a({status:"found",found:c});const y=r.current;r.current=null,y?.(c)}return null},e=>(t||(a({status:"failed",found:null}),E(e)&&p(e)),null)).catch(p)},q);return()=>{t=!0,window.clearTimeout(g)}},[s,u,i,l,S]);const v=d(()=>P(t=>t+1),[]),w=d(()=>{r.current=null},[]);return{...o,again:v,enter:t=>{o.status==="found"&&o.found?.query===s?t(o.found):o.status==="waiting"&&(r.current=t)},leave:w}};export{q as DEBOUNCE_MS,R as QUERY_LEAST,H as usePlanSearch};
