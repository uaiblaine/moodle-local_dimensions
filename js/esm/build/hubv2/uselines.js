import{useCallback as C,useEffect as M,useMemo as o,useRef as P,useState as R}from"react";import{LINES_MAX as A,lineEdges as F,linesOf as T,pairsShown as j,placeLines as z,relationLines as N}from"./relationlines";import{ancestors as X}from"./tree";/**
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
 */const D=v=>{const{tree:d,drawn:c,index:l,lens:g,current:s,related:i,positions:f,rtl:y,out:L}=v,[n,a]=R(null),h=o(()=>new Map((i??[]).map(e=>[e.id,e.pathids])),[i]),m=C(e=>d.nodes[e]?X(d,e):h.get(e)??l?.paths.get(e)??null,[d,h,l]),b=o(()=>N(j({all:l?.pairs??null,lens:g,current:s,related:i?.map(e=>e.id)??null}),{drawn:c,above:m}),[c,l,g,s,i,m]),t=o(()=>z(b,f,y),[b,f,y]),O=o(()=>F(t,{current:s,out:L}),[t,s,L]),x=n===null?void 0:t.find(({key:e})=>e===n.key),I=o(()=>{const e=new Set(n?.among);return e.size>1?t.filter(({key:r})=>e.has(r)):[]},[n,t]),u=n&&x?{...n,line:x,index:n.among.indexOf(n.key),round:I}:null,S=P(0),p=P({lines:t,open:u});p.current={lines:t,open:u};const k=n!==null&&u===null;return M(()=>{k&&a(null)},[k]),{lines:t,edges:O,open:u,above:m,crowded:t.length>A,active:()=>p.current.open!==null,show:(e,r)=>a(e.length>0?{key:e[0],among:e,from:r,serial:++S.current}:null),of:e=>T(e,p.current.lines),next:()=>a(e=>{const r=e?.among.filter(w=>p.current.lines.some(E=>E.key===w))??[];return e&&r.length>0?{...e,among:r,key:r[(r.indexOf(e.key)+1)%r.length]}:e}),close:()=>a(null)}};export{D as useLines};
