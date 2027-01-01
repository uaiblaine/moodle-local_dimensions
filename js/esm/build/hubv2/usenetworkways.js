import{useCallback as f,useEffect as a,useRef as u}from"react";import{notifyError as p}from"./amd";import{goTo as d}from"./goto";import{competencyKey as y,competencyOf as h}from"./graph";import{isModified as w}from"./keynav";import{sideOf as b}from"./networkview";import{track as k}from"./pending";import{CARD_NODE as v}from"./usefingers";/**
 * How somebody goes about the network of relations: along a relation by the side keys, and to a competency the tree has not read.
 *
 * Whatever is done to a competency goes by the tree: its menu, its form, its panel. So a press on a card the tree lacks reads the
 * way to it first, and what was asked of it is done then, once: a second press of a double click joins the first. Who goes on to
 * another competency meanwhile is not brought back.
 *
 * @module     local_dimensions/hubv2/usenetworkways
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g={ArrowRight:!0,ArrowLeft:!1},N=()=>{const r=u(null);return f((t,o,s)=>{const[e,n]=[w(s)?void 0:g[s.key],h(o)];if(e===void 0||n===null)return r.current=null,null;const c=b(t,n,e,r.current);return c!==null&&(r.current={at:c,from:n,right:e}),c===null?"":y(c)},[])},P=r=>{const t=u(null);return f((o,s)=>{const e=r.current;if(e.has(o)){s();return}if(t.current?.id===o){t.current.acts.push(s);return}const[n,c]=[{id:o,acts:[s]},e.choices()];t.current=n;const i=e.above(o);k("reveal",(i===null?e.find(o):Promise.resolve(i)).then(l=>d(o,l,{open:e.open,find:e.find,has:e.has,gone:e.gone,select:()=>n.acts.forEach(m=>m()),still:()=>t.current===n&&e.choices()===c})).finally(()=>{t.current===n&&(t.current=null)})).catch(p)},[r])},x=(r,t,o)=>{const s=u(r),e=u(o);e.current=o,a(()=>{const n=s.current;if(s.current=r,r!=="none"&&r!=="lost"||n===r)return;const c=document.activeElement,i=e.current()||n==="drawn",l=c===null||c===document.body||c.closest(v)!==null;i&&l&&t.current?.focus()},[r,t])};export{P as useOnceThere,N as useSides,x as useStateFocus};
