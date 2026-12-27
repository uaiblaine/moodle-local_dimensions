import{useCallback as M,useEffect as R,useMemo as o,useRef as v,useState as A}from"react";import{LINES_MAX as F,lineEdges as T,linesOf as j,pairsShown as z,placeLines as N,relationLines as X}from"./relationlines";import{ancestors as _}from"./tree";/**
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
 */const G=O=>{const{drawnmap:c,tree:d,drawn:g,index:l,lens:f,current:s,related:i,positions:y,rtl:b,out:L}=O,[n,a]=A(null),h=o(()=>new Map((i??[]).map(e=>[e.id,e.pathids])),[i]),m=M(e=>d.nodes[e]?_(d,e):h.get(e)??l?.paths.get(e)??null,[d,h,l]),x=o(()=>X(c?z({all:l?.pairs??null,lens:f,current:s,related:i?.map(e=>e.id)??null}):[],{drawn:g,above:m}),[c,g,l,f,s,i,m]),t=o(()=>N(x,y,b),[x,y,b]),w=o(()=>T(t,{current:s,out:L}),[t,s,L]),k=n===null?void 0:t.find(({key:e})=>e===n.key),I=o(()=>{const e=new Set(n?.among);return e.size>1?t.filter(({key:r})=>e.has(r)):[]},[n,t]),u=n&&k?{...n,line:k,index:n.among.indexOf(n.key),round:I}:null,S=v(0),p=v({lines:t,open:u});p.current={lines:t,open:u};const P=n!==null&&u===null;return R(()=>{P&&a(null)},[P]),{lines:t,edges:w,open:u,above:m,crowded:t.length>F,active:()=>p.current.open!==null,show:(e,r)=>a(e.length>0?{key:e[0],among:e,from:r,serial:++S.current}:null),of:e=>j(e,p.current.lines),next:()=>a(e=>{const r=e?.among.filter(E=>p.current.lines.some(C=>C.key===E))??[];return e&&r.length>0?{...e,among:r,key:r[(r.indexOf(e.key)+1)%r.length]}:e}),close:()=>a(null)}};export{G as useLines};
