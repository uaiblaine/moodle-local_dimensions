import{useCallback as h,useEffect as A,useRef as v,useState as y}from"react";import{notifyError as F}from"./amd";import{track as K}from"./pending";import{getNodes as j}from"./repository";/**
 * What the network reads by itself: the competencies on it that the tree has not.
 *
 * They are kept here and never in the tree, which would be told a parent it does not have by a competency without its branch.
 * Whoever wants to know of one asks the tree first, whose own is the freshest.
 *
 * Each is asked for once, and what becomes of it is told apart: nobody asked yet, it is being read, the reading was lost, and
 * it is not there any more. The service has one answer for a competency that is gone and for a structure that may not be read
 * any more, so with them one is asked for that is known to be there: where nothing comes back, nothing is known, and that is
 * lost and not gone. What was lost is asked for again when somebody says so.
 *
 * What was read is of one structure, and so is what is on its way: an answer that comes after another was opened is let go.
 *
 * @module     local_dimensions/hubv2/usenetwork
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const C={status:"unread"},z=a=>{const{active:l,frameworkid:n,ids:g,has:x}=a,p=v(a);p.current=a;const[w,u]=y({frameworkid:n,visit:0,reads:new Map}),e=v(w),[M,S]=y(0),b=g.filter(t=>!x(t)),k=b.join();A(()=>{e.current.frameworkid!==n&&(e.current={frameworkid:n,visit:e.current.visit+1,reads:new Map},u(e.current));const{visit:t,reads:d}=e.current,o=k.split(",").filter(r=>r!=="").map(Number).filter(r=>!d.has(r));if(!l||o.length===0)return;const c=r=>{e.current.visit===t&&(e.current={...e.current,reads:new Map([...e.current.reads,...o.map((m,s)=>[m,r(s)])])},u(e.current))};c(()=>({status:"reading"}));const N=p.current.witness();K("network",j(n,N===null?o:[...o,N])).then(r=>{const m=r.some(({found:s})=>s);return c(s=>{const{node:R,pathids:E}=r[s];return R?{status:"read",node:R,pathids:E??[]}:{status:m?"none":"lost"}}),null},()=>c(()=>({status:"lost"}))).catch(F)},[l,n,k,M]);const{reads:i}=w,f=t=>b.some(d=>i.get(d)?.status===t);return{of:h(t=>i.get(t)??C,[i]),reading:f("reading"),lost:f("lost"),retry:h(()=>{e.current={...e.current,reads:new Map([...e.current.reads].filter(([,{status:t}])=>t!=="lost"))},u(e.current),S(t=>t+1)},[])}};export{z as useNetwork};
