import{useLayoutEffect as b,useRef as h,useState as w}from"react";/**
 * Whether the bulk dock's actions have room on one line.
 *
 * No width is written anywhere, since the words of two languages differ: what the whole row takes is measured while it is drawn,
 * before it is painted, and kept to know when there is room for it again.
 *
 * @module     local_dimensions/hubv2/usedockfit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const y=(o,r=!0)=>{const[n,i]=w(!1),s=h(0);return b(()=>{const e=o.current,t=e?.parentElement;if(!r||!e||!t)return;const c=()=>{const[d,u]=[window.getComputedStyle(e),window.getComputedStyle(t)];if(!n){const a=[...e.children];s.current=a.reduce((p,m)=>p+m.offsetWidth,0)+(parseFloat(d.columnGap)||0)*Math.max(0,a.length-1)}const f=t.clientWidth-(parseFloat(u.paddingLeft)||0)-(parseFloat(u.paddingRight)||0);i(s.current>f)};c();const l=typeof ResizeObserver>"u"?null:new ResizeObserver(c);return l?.observe(t),()=>l?.disconnect()},[o,n,r]),n};export{y as useDockFit};
