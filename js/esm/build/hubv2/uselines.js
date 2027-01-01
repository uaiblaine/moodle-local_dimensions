import{useCallback as z,useEffect as N,useMemo as o,useRef as C,useState as X}from"react";import{LINES_MAX as _,crowdOf as q,lineEdges as B,linesOf as D,loneLine as G,pairsShown as H,placeLines as J,relationLines as K}from"./relationlines";import{ancestors as Q}from"./tree";/**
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
 */const Y=E=>{const{drawnmap:l,tree:m,drawn:y,index:i,lens:h,first:s=null,hidden:L=!1,network:x=null,current:a,related:u,boxes:k,rtl:w,out:P}=E,[n,d]=X(null),v=o(()=>new Map((u??[]).map(e=>[e.id,e.pathids])),[u]),f=z(e=>m.nodes[e]?Q(m,e):v.get(e)??i?.paths.get(e)??null,[m,v,i]),O=o(()=>K(!l||L?[]:x??H({all:i?.pairs??null,lens:h,first:s,current:a,related:u?.map(e=>e.id)??null}),{drawn:y,above:f}),[l,L,x,y,i,h,s,a,u,f]),r=o(()=>J(O,k,w),[O,k,w]),[R,M]=o(()=>{const e={current:a,first:s,out:P};return[B(r,e),q(r,e)]},[r,a,s,P]),g=n?.pair,A=o(()=>g&&!l?G(g):void 0,[g,l]),I=n===null?void 0:A??r.find(({key:e})=>e===n.key),F=o(()=>{const e=new Set(n?.among);return e.size>1?r.filter(({key:t})=>e.has(t)):[]},[n,r]),p=n&&I?{...n,line:I,index:n.among.indexOf(n.key),round:F}:null,T=C(0),c=C({lines:r,open:p});c.current={lines:r,open:p};const S=n!==null&&p===null;return N(()=>{S&&d(null)},[S]),{lines:r,edges:R,crowd:M,open:p,above:f,crowded:r.length>_,active:()=>c.current.open!==null,show:(e,t,b)=>d(e.length>0?{key:e[0],among:e,from:t,serial:++T.current,pair:b}:null),of:e=>D(e,c.current.lines),next:()=>d(e=>{const t=e?.among.filter(b=>c.current.lines.some(j=>j.key===b))??[];return e&&t.length>0?{...e,among:t,key:t[(t.indexOf(e.key)+1)%t.length]}:e}),close:()=>d(null)}};export{Y as useLines};
