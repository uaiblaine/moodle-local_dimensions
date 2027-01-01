import{useLayoutEffect as m,useRef as c}from"react";import{STEPS as v,firstFit as y}from"./barfit";/**
 * Keeps the workspace's bar on one line: finds the step its words give way to (barfit.ts) and writes it on the bar.
 *
 * It is found by drawing the bar at each step, before anything is painted, and only when the bar's width, its words or its font
 * changed. The step is an attribute and not a state: React draws the bar alike at every step.
 *
 * Its width is asked only then too. To ask it makes the browser work out the styles of the whole page there and then, and the
 * workspace is drawn several times for one press; whoever watches the bar's size tells of another.
 *
 * @module     local_dimensions/hubv2/usebarfit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const S=(s,u)=>{const f=c({key:"",width:-1,step:-1}),d=c(u);d.current=u;const o=c(t=>{const e=s.current;if(!e)return;const{stacked:n,weight:h,onStep:w}=d.current,l=[n,h,e.textContent].join(`
`),i=f.current,a=t!=="font"&&i.key===l;if(a&&t==="drawn"&&typeof ResizeObserver<"u")return;const p=e.clientWidth;if(a&&i.width===p)return;const r=n?v.length-1:y(b=>(e.dataset.step=String(b),e.scrollWidth<=e.clientWidth));e.dataset.step=String(r),f.current={key:l,width:p,step:r},i.step!==r&&w(r)});m(()=>o.current("drawn")),m(()=>{const t=s.current,e=typeof ResizeObserver>"u"?null:new ResizeObserver(()=>o.current("size"));t&&e?.observe(t);let n=!1;return document.fonts?.ready.then(()=>n?null:o.current("font")).catch(()=>null),()=>{n=!0,e?.disconnect()}},[s])};export{S as useBarFit};
