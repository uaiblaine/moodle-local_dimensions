import{useCallback as p,useEffect as g,useRef as y,useState as u}from"react";import{notifyError as i}from"./amd";import{isRefusal as w}from"./moves";import{searchable as E}from"./paletteitems";import{track as b}from"./pending";import{search as x}from"./repository";/**
 * The search for competencies by a text, for the search of the bar and for the commands' list: when the service is asked, and what
 * there is of its answer.
 *
 * It waits from the moment a text can be searched for, and not from the request: what is not known yet is never taken for "none".
 * Every change of the text retires the answer that is on its way. What was found before stays until the next answer, so that a
 * list does not go and come at each letter; a search that found nothing, or that failed, says nothing of the next text.
 *
 * @module     local_dimensions/hubv2/usesearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const v=300,c={status:"idle",found:null},F=(a,f,o)=>{const[l,n]=u(c),[m,d]=u(0),r=f.trim(),s=y(o);s.current=o,g(()=>{if(!E(r)){n(c);return}let e=!1;n(({found:t})=>({status:"waiting",found:t&&t.items.length>0?t:null}));const S=window.setTimeout(()=>{b("search",x(a,r)).then(t=>({status:"found",found:{query:r,...t}}),t=>(!e&&w(t)&&i(t),{status:"failed",found:null})).then(t=>(e||(n(t),s.current?.()),null)).catch(i)},v);return()=>{e=!0,window.clearTimeout(S)}},[r,a,m]);const h=p(()=>d(e=>e+1),[]);return{...l,again:h}};export{F as useSearch};
