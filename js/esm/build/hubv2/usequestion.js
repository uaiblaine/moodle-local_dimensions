import{createElement as a,useEffect as l,useRef as c,useState as d}from"react";import{notifyError as f}from"./amd";import m from"./Question";import{useWhenGone as p}from"./whengone";/**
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
 */const b=(s,i=()=>{})=>{const[r,o]=d(null),e=c(null),u=p(r);return l(()=>()=>{e.current?.give(!1),e.current=null},[]),{ask:t=>e.current?Promise.resolve(!1):new Promise(n=>{e.current={give:n,answered:!1},o(t)}),layer:r?a(m,{labels:s,asked:r,onAnswer:t=>{const n=e.current;!n||n.answered||(n.answered=!0,u().then(()=>{e.current===n&&(e.current=null,n.give(t))}).catch(f),o(null))},onLostFocus:i}):null,open:()=>e.current!==null}};export{b as useQuestion};
