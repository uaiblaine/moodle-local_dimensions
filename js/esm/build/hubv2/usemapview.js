import{useCallback as b,useMemo as w,useRef as v}from"react";import{boardLayout as x}from"./boardlayout";import{boardItems as F}from"./graph";import{mapOrder as R,navOrder as k}from"./keynav";import{drawnSet as h}from"./lenses";import{hasCard as B,mapItems as I,viewFor as O}from"./mapview";/**
 * What the map shows (mapview.ts), wired to the workspace: its items, the board they stand on, who is drawn, and the walk of each
 * pane as of now.
 *
 * @module     local_dimensions/hubv2/usemapview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const y=(r,{view:e,adrift:t,rtl:a})=>{const o=I(r,e,t),n=e.arrangement==="board"?x(o.root,F(r,o.items),a):null;return{tree:r,shown:o,plan:n,order:R(r,o,n?.heads??null)}},A=r=>{const{tree:e,treeRef:t,view:a,adrift:o,rtl:n}=r,s=v(r);s.current=r;const p=w(()=>y(e,{view:a,adrift:o,rtl:n}),[e,a,o,n]),{shown:{items:u},plan:l,order:S}=p,c=w(()=>h(e),[e]),M=w(()=>l?h(e,u):c,[e,u,l,c]),m=v(p);m.current=p;const P=b(d=>d==="outline"?k(t.current):(m.current.tree!==t.current&&(m.current=y(t.current,s.current)),m.current.order),[t]),V=b(d=>{const{view:f,show:g,adrift:N}=s.current,i=O(f,T=>B(I(t.current,T,N),d));return i&&i!==f&&g(i),i!==null},[t]);return{items:u,plan:l,drawn:M,intree:c,order:S,stops:P,lead:V}};export{A as useMapView};
