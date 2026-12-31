import{useCallback as j,useEffect as z,useMemo as o,useRef as S,useState as N}from"react";import{LINES_MAX as X,crowdOf as _,lineEdges as q,linesOf as B,loneLine as D,pairsShown as G,placeLines as H,relationLines as J}from"./relationlines";import{ancestors as K}from"./tree";/**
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
 */const W=C=>{const{drawnmap:l,tree:m,drawn:y,index:i,lens:h,first:s=null,hidden:L=!1,current:a,related:u,boxes:x,rtl:k,out:w}=C,[n,d]=N(null),P=o(()=>new Map((u??[]).map(e=>[e.id,e.pathids])),[u]),f=j(e=>m.nodes[e]?K(m,e):P.get(e)??i?.paths.get(e)??null,[m,P,i]),v=o(()=>J(!l||L?[]:G({all:i?.pairs??null,lens:h,first:s,current:a,related:u?.map(e=>e.id)??null}),{drawn:y,above:f}),[l,L,y,i,h,s,a,u,f]),t=o(()=>H(v,x,k),[v,x,k]),[E,R]=o(()=>{const e={current:a,first:s,out:w};return[q(t,e),_(t,e)]},[t,a,s,w]),g=n?.pair,M=o(()=>g&&!l?D(g):void 0,[g,l]),O=n===null?void 0:M??t.find(({key:e})=>e===n.key),A=o(()=>{const e=new Set(n?.among);return e.size>1?t.filter(({key:r})=>e.has(r)):[]},[n,t]),p=n&&O?{...n,line:O,index:n.among.indexOf(n.key),round:A}:null,F=S(0),c=S({lines:t,open:p});c.current={lines:t,open:p};const I=n!==null&&p===null;return z(()=>{I&&d(null)},[I]),{lines:t,edges:E,crowd:R,open:p,above:f,crowded:t.length>X,active:()=>c.current.open!==null,show:(e,r,b)=>d(e.length>0?{key:e[0],among:e,from:r,serial:++F.current,pair:b}:null),of:e=>B(e,c.current.lines),next:()=>d(e=>{const r=e?.among.filter(b=>c.current.lines.some(T=>T.key===b))??[];return e&&r.length>0?{...e,among:r,key:r[(r.indexOf(e.key)+1)%r.length]}:e}),close:()=>d(null)}};export{W as useLines};
