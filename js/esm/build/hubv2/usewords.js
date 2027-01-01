import{useEffect as b,useLayoutEffect as g,useRef as m,useState as S}from"react";/**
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
 */const a=".local-dimensions-hubv2-maptools",p=()=>parseFloat(window.getComputedStyle(document.documentElement).fontSize)||16,E=e=>{const o=[...e.children].map(n=>n.getBoundingClientRect()),{paddingLeft:c,paddingRight:s}=window.getComputedStyle(e);return Math.max(...o.map(({right:n})=>n))-Math.min(...o.map(({left:n})=>n))+(parseFloat(c)||0)+(parseFloat(s)||0)-e.clientWidth},y=(e,o,c)=>{const[s,n]=S(!0),i=m({words:c,room:0}),d=()=>{const r=e.current?.querySelector(a),t=e.current?.parentElement?.clientWidth??0;if(o||!r||t===0)return;i.current.words!==c&&(i.current={words:c,room:0});const u=E(r);s&&u>1?(i.current.room=(t+u)/p(),n(!1)):!s&&t/p()>=i.current.room&&n(!0)},l=m(d);l.current=d;const f=m("");return g(()=>{const r=e.current?.querySelector(a),t=[c,o,s,r?.children.length,r?.textContent].join(`
`);f.current!==t&&(f.current=t,l.current())}),b(()=>{const[r,t]=[e.current?.parentElement,e.current?.querySelector(a)];if(!r||!t)return;const u=new ResizeObserver(()=>l.current());return[r,t,...t.children].forEach(h=>u.observe(h)),()=>u.disconnect()},[e,c,o]),!o&&s};export{y as useWords};
