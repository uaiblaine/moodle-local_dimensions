import{useCallback as T,useEffect as j,useMemo as o,useRef as S,useState as z}from"react";import{LINES_MAX as N,lineEdges as X,linesOf as _,loneLine as q,pairsShown as B,placeLines as D,relationLines as G}from"./relationlines";import{ancestors as H}from"./tree";/**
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
 */const U=E=>{const{drawnmap:l,tree:c,drawn:b,index:i,lens:h,first:s=null,hidden:L=!1,current:a,related:u,positions:x,rtl:P,out:k}=E,[n,d]=z(null),v=o(()=>new Map((u??[]).map(e=>[e.id,e.pathids])),[u]),g=T(e=>c.nodes[e]?H(c,e):v.get(e)??i?.paths.get(e)??null,[c,v,i]),O=o(()=>G(!l||L?[]:B({all:i?.pairs??null,lens:h,first:s,current:a,related:u?.map(e=>e.id)??null}),{drawn:b,above:g}),[l,L,b,i,h,s,a,u,g]),t=o(()=>D(O,x,P),[O,x,P]),C=o(()=>X(t,{current:a,first:s,out:k}),[t,a,s,k]),f=n?.pair,M=o(()=>f&&!l?q(f):void 0,[f,l]),w=n===null?void 0:M??t.find(({key:e})=>e===n.key),R=o(()=>{const e=new Set(n?.among);return e.size>1?t.filter(({key:r})=>e.has(r)):[]},[n,t]),p=n&&w?{...n,line:w,index:n.among.indexOf(n.key),round:R}:null,A=S(0),m=S({lines:t,open:p});m.current={lines:t,open:p};const I=n!==null&&p===null;return j(()=>{I&&d(null)},[I]),{lines:t,edges:C,open:p,above:g,crowded:t.length>N,active:()=>m.current.open!==null,show:(e,r,y)=>d(e.length>0?{key:e[0],among:e,from:r,serial:++A.current,pair:y}:null),of:e=>_(e,m.current.lines),next:()=>d(e=>{const r=e?.among.filter(y=>m.current.lines.some(F=>F.key===y))??[];return e&&r.length>0?{...e,among:r,key:r[(r.indexOf(e.key)+1)%r.length]}:e}),close:()=>d(null)}};export{U as useLines};
