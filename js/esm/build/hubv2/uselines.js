import{useCallback as w,useEffect as C,useMemo as p,useRef as v,useState as M}from"react";import{LINES_MAX as R,lineEdges as A,linesOf as F,pairsShown as T,placeLines as j,relationLines as N}from"./relationlines";import{ancestors as X}from"./tree";/**
 * The relations' lines on the map: which are drawn, where, and the one that is open.
 *
 * What is drawn is worked out from the tree, the structure's answer and the current competency's own list (relationlines.ts); it
 * says so here once, in three steps that are each kept while what they are made from is the same: the pointer, an open line or a
 * card that is picked works none of them out again.
 *
 * A line that is open is known by its key. When nothing draws it any more (a branch opened, the relation is gone, another
 * competency is current) it closes by itself.
 *
 * @module     local_dimensions/hubv2/uselines
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const B=O=>{const{tree:d,drawn:c,index:l,lens:g,current:o,related:i,positions:f,rtl:y,out:L}=O,[n,s]=M(null),b=p(()=>new Map((i??[]).map(e=>[e.id,e.pathids])),[i]),m=w(e=>d.nodes[e]?X(d,e):b.get(e)??l?.paths.get(e)??null,[d,b,l]),h=p(()=>N(T({all:l?.pairs??null,lens:g,current:o,related:i?.map(e=>e.id)??null}),{drawn:c,above:m}),[c,l,g,o,i,m]),t=p(()=>j(h,f,y),[h,f,y]),P=p(()=>A(t,{current:o,out:L}),[t,o,L]),x=n===null?void 0:t.find(({key:e})=>e===n.key),a=n&&x?{...n,line:x,index:n.among.indexOf(n.key)}:null,I=v(0),u=v({lines:t,open:a});u.current={lines:t,open:a};const k=n!==null&&a===null;return C(()=>{k&&s(null)},[k]),{lines:t,edges:P,open:a,above:m,crowded:t.length>R,active:()=>u.current.open!==null,show:(e,r)=>s(e.length>0?{key:e[0],among:e,from:r,serial:++I.current}:null),of:e=>F(e,u.current.lines),next:()=>s(e=>{const r=e?.among.filter(E=>u.current.lines.some(S=>S.key===E))??[];return e&&r.length>0?{...e,among:r,key:r[(r.indexOf(e.key)+1)%r.length]}:e}),close:()=>s(null)}};export{B as useLines};
