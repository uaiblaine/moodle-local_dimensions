import{useCallback as F,useEffect as T,useMemo as o,useRef as I,useState as j}from"react";import{LINES_MAX as z,lineEdges as N,linesOf as X,loneLine as _,pairsShown as q,placeLines as B,relationLines as D}from"./relationlines";import{ancestors as G}from"./tree";/**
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
 */const Q=S=>{const{drawnmap:l,tree:c,drawn:b,index:i,lens:L,first:s=null,current:a,related:u,positions:h,rtl:x,out:P}=S,[n,p]=j(null),k=o(()=>new Map((u??[]).map(e=>[e.id,e.pathids])),[u]),g=F(e=>c.nodes[e]?G(c,e):k.get(e)??i?.paths.get(e)??null,[c,k,i]),v=o(()=>D(l?q({all:i?.pairs??null,lens:L,first:s,current:a,related:u?.map(e=>e.id)??null}):[],{drawn:b,above:g}),[l,b,i,L,s,a,u,g]),t=o(()=>B(v,h,x),[v,h,x]),E=o(()=>N(t,{current:a,first:s,out:P}),[t,a,s,P]),f=n?.pair,C=o(()=>f&&!l?_(f):void 0,[f,l]),O=n===null?void 0:C??t.find(({key:e})=>e===n.key),M=o(()=>{const e=new Set(n?.among);return e.size>1?t.filter(({key:r})=>e.has(r)):[]},[n,t]),d=n&&O?{...n,line:O,index:n.among.indexOf(n.key),round:M}:null,R=I(0),m=I({lines:t,open:d});m.current={lines:t,open:d};const w=n!==null&&d===null;return T(()=>{w&&p(null)},[w]),{lines:t,edges:E,open:d,above:g,crowded:t.length>z,active:()=>m.current.open!==null,show:(e,r,y)=>p(e.length>0?{key:e[0],among:e,from:r,serial:++R.current,pair:y}:null),of:e=>X(e,m.current.lines),next:()=>p(e=>{const r=e?.among.filter(y=>m.current.lines.some(A=>A.key===y))??[];return e&&r.length>0?{...e,among:r,key:r[(r.indexOf(e.key)+1)%r.length]}:e}),close:()=>p(null)}};export{Q as useLines};
