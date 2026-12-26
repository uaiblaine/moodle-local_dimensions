import{useLayoutEffect as p,useRef as i}from"react";import{STEPS as y,firstFit as g}from"./barfit";/**
 * Keeps the workspace's bar on one line: finds the step its words give way to (barfit.ts) and writes it on the bar.
 *
 * It is found by drawing the bar at each step, before anything is painted, and only when the bar's width, its words or its font
 * changed. The step is an attribute and not a state: React draws the bar alike at every step.
 *
 * @module     local_dimensions/hubv2/usebarfit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const O=(o,u)=>{const l=i({key:"",width:-1,step:-1}),f=i(u);f.current=u;const s=i(n=>{const e=o.current;if(!e)return;const{stacked:t,weight:h,onStep:m}=f.current,d=[t,h,e.textContent].join(`
`),a=e.clientWidth,c=l.current;if(!n&&c.key===d&&c.width===a)return;const r=t?y.length-1:g(b=>(e.dataset.step=String(b),e.scrollWidth<=e.clientWidth));e.dataset.step=String(r),l.current={key:d,width:a,step:r},c.step!==r&&m(r)});p(()=>s.current(!1)),p(()=>{const n=o.current,e=typeof ResizeObserver>"u"?null:new ResizeObserver(()=>s.current(!1));n&&e?.observe(n);let t=!1;return document.fonts?.ready.then(()=>t?null:s.current(!0)).catch(()=>null),()=>{t=!0,e?.disconnect()}},[o])};export{O as useBarFit};
