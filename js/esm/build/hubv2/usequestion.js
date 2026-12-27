import{createElement as a,useEffect as d,useRef as c,useState as f}from"react";import{notifyError as m}from"./amd";import p from"./Question";import{useWhenGone as k}from"./whengone";/**
 * Asking a question with two answers, one at a time.
 *
 * The answer is given once the question is out of the page and the focus is back where it was: what a yes leads to, a form, an
 * editor, the end of the window that asked, comes after that. A question whose window goes away is answered no, and so is one that
 * is asked while another is open.
 *
 * Whoever asks draws `layer` beside its own window, never inside it (dialogstack.ts).
 *
 * @module     local_dimensions/hubv2/usequestion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const b=(i,u=()=>{})=>{const[n,t]=f(null),e=c(null),l=k(n);d(()=>()=>{e.current?.give(!1),e.current=null},[]);const s=o=>{const r=e.current;!r||r.answered||(r.answered=!0,l().then(()=>{e.current===r&&(e.current=null,r.give(o))}).catch(m),t(null))};return{ask:o=>e.current?Promise.resolve(!1):new Promise(r=>{e.current={give:r,answered:!1},t(o)}),drop:()=>s(!1),layer:n?a(p,{labels:i,asked:n,onAnswer:s,onLostFocus:u}):null,open:()=>e.current!==null}};export{b as useQuestion};
