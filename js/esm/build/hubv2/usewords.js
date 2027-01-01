import{useEffect as b,useLayoutEffect as h,useRef as l,useState as g}from"react";/**
 * Whether the words of the map's tools have room beside their icons (the Design System's canvas toolbar): they go together, once
 * the toolbar with them is wider than the map.
 *
 * It is the toolbar that is measured, with its words in it, since how wide those are is the language's, the arrangement's and the
 * size of text the person reads with. That is before it is painted, so nobody sees it over the map's edge. Where they had no
 * room, how much they take is kept in the text's own measure, and they are tried again as soon as there is as much.
 *
 * @module     local_dimensions/hubv2/usewords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=".local-dimensions-hubv2-maptools",f=()=>parseFloat(window.getComputedStyle(document.documentElement).fontSize)||16,E=e=>{const r=[...e.children].map(t=>t.getBoundingClientRect()),{paddingLeft:o,paddingRight:c}=window.getComputedStyle(e);return Math.max(...r.map(({right:t})=>t))-Math.min(...r.map(({left:t})=>t))+(parseFloat(o)||0)+(parseFloat(c)||0)-e.clientWidth},v=(e,r,o)=>{const[c,t]=g(!0),i=l({words:o,room:0}),a=()=>{const s=e.current?.querySelector(d),n=e.current?.parentElement?.clientWidth??0;if(r||!s||n===0)return;i.current.words!==o&&(i.current={words:o,room:0});const u=E(s);c&&u>1?(i.current.room=(n+u)/f(),t(!1)):!c&&n/f()>=i.current.room&&t(!0)},m=l(a);return m.current=a,h(()=>m.current()),b(()=>{const[s,n]=[e.current?.parentElement,e.current?.querySelector(d)];if(!s||!n)return;const u=new ResizeObserver(()=>m.current());return[s,n,...n.children].forEach(p=>u.observe(p)),()=>u.disconnect()},[e,o,r]),!r&&c};export{v as useWords};
