import{useEffect as w,useState as f}from"react";/**
 * How much of a narrow workspace's end the page's own buttons take, where they float over the window's foot: Moodle's "?", the one
 * that opens the blocks, a theme's way back to the top. What stands at the workspace's foot ends short of them, or its own button
 * would be under one that looks the same and does another thing.
 *
 * It is measured, whoever drew them: a small box that is fixed to the window and holds a control. Some come only once the page is
 * scrolled, so it is asked again whenever that rests. What was seen keeps its room until the workspace has another width: a button
 * that comes and goes with the page's scroll would otherwise take ours to and fro under the finger.
 *
 * @module     local_dimensions/hubv2/usefloats
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const R="--local-dimensions-hubv2-floats",E=150,[T,b,u]=[176,112,16],p=128,L=8,h='a[href], button, [role="button"], summary',v=n=>{let e=n;for(;e&&window.getComputedStyle(e).position!=="fixed";)e=e.parentElement;return e!==null&&e.offsetWidth<=p},a=(n,e)=>{const{left:s,right:r}=n.getBoundingClientRect(),l=new Set;for(let t=u/2;t<b;t+=u)for(let o=u/2;o<T;o+=u){const m=document.elementFromPoint?.(e?s+t:r-t,window.innerHeight-o)?.closest(h);m&&l.add(m)}const c=[...l].filter(v).map(t=>{const o=t.getBoundingClientRect();return Math.ceil(e?o.right-s:r-o.left)+L});return Math.max(0,...c)},M=(n,e,s,r)=>{const[l,c]=f(0);return w(()=>{const t=n.current;if(!e||!t)return;let o=0;const i=()=>{window.clearTimeout(o),o=window.setTimeout(()=>{const m=a(t,r);c(d=>Math.max(d,m))},E)};return c(a(t,r)),i(),window.addEventListener("scroll",i,{passive:!0}),window.addEventListener("resize",i),()=>{window.clearTimeout(o),window.removeEventListener("scroll",i),window.removeEventListener("resize",i)}},[n,e,s,r]),e?l:0};export{R as FLOATS_PROPERTY,E as REST,a as floatsRoom,M as useFloats};
