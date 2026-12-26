import{useLayoutEffect as m,useRef as b,useState as h}from"react";/**
 * Whether the bulk dock's actions have room on one line.
 *
 * No width is written anywhere, since the words of two languages differ: what the whole row takes is measured while it is drawn,
 * before it is painted, and kept to know when there is room for it again.
 *
 * @module     local_dimensions/hubv2/usedockfit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g=o=>{const[n,l]=h(!1),r=b(0);return m(()=>{const e=o.current,t=e?.parentElement;if(!e||!t)return;const s=()=>{const[u,a]=[window.getComputedStyle(e),window.getComputedStyle(t)];if(!n){const i=[...e.children];r.current=i.reduce((f,p)=>f+p.offsetWidth,0)+(parseFloat(u.columnGap)||0)*Math.max(0,i.length-1)}const d=t.clientWidth-(parseFloat(a.paddingLeft)||0)-(parseFloat(a.paddingRight)||0);l(r.current>d)};s();const c=typeof ResizeObserver>"u"?null:new ResizeObserver(s);return c?.observe(t),()=>c?.disconnect()},[o,n]),n};export{g as useDockFit};
