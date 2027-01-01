import{useCallback as S,useMemo as T,useRef as M}from"react";import{boardLayout as C}from"./boardlayout";import{boardItems as L}from"./graph";import{mapOrder as W,navOrder as j}from"./keynav";import{drawnSet as h}from"./lenses";import{hasCard as q,mapItems as R,topLevel as z,viewFor as E}from"./mapview";import{ROOT as N,hasBranch as G}from"./tree";/**
 * What the map shows (mapview.ts), wired to the workspace: its items, the board they stand on, who is drawn, and the walk of each
 * pane as of now.
 *
 * One branch alone hangs from a competency that may leave the tree for a moment, or lose what was read under it, as when it is
 * moved: a move forgets it and reads it again where it is now. The map holds what it showed until that has come, and never takes
 * what is not read for what is gone; who knows that is usebranchalone.ts. With nothing to hold, as while the tab is drawn again, it
 * shows the whole structure meanwhile.
 *
 * The network of relations is no part of the tree: what it draws comes whole from usenetworkmap.ts, with no structure's card.
 *
 * @module     local_dimensions/hubv2/usemapview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const J=(r,{drawing:e},n)=>({of:r,tree:e?.tree??r,only:n,plan:null,order:e?.order??[],shown:{root:"",items:e?.items??[]}}),I=(r,{view:e,adrift:n,rtl:t},i=r)=>{const{only:u}=e,l=R(r,e,n),s=u===null?null:{key:l.root,depth:z(r,u)},o=e.arrangement==="board"?C(l.root,L(r,l.items),t,s):null;return{of:i,tree:r,only:u,shown:l,plan:o,order:W(r,l,o?.heads??null)}},D=(r,e,n)=>{const t=e===null?null:r.nodes[e];return e===null||!t?{there:e===null,read:e===null}:{there:!0,read:!t.haschildren||G(r,e)||r.failed.includes(e)||n.has(e)}},P=(r,e,n)=>{const{view:t,adrift:i,network:u}=e;if(u?.on)return J(r,u,t.only);const{there:l,read:s}=D(r,t.only,i),o=!s&&n&&D(n.tree,t.only,i).read?n.tree:null;return o?I(o,e,r):l?I(r,e):I(r,{...e,view:{...t,only:null}})},$=r=>{const{tree:e,treeRef:n,view:t,adrift:i,rtl:u,network:l}=r,s=M(r);s.current=r;const o=M(null),f=l?.on===!0,b=T(()=>P(e,{view:t,adrift:i,rtl:u,network:s.current.network},o.current),[e,t,i,u,f,l?.drawing]),{shown:{items:w},only:c,plan:k,order:V}=b,y=T(()=>h(e),[e]),O=T(()=>f?h(e,w):c!==null?h(e,w).add(c):k?h(e,w):y,[e,w,c,k,y,f]);o.current=b;const v=S(a=>a==="outline"?j(n.current):(o.current?.of!==n.current&&(o.current=P(n.current,s.current,o.current)),o.current.order),[n]),B=S(a=>{const{view:m,show:x,adrift:H,network:p,kept:A}=s.current;if(p?.on&&a!==N&&p.shows(m,a)===null)return p.stage==="lost"&&s.current.untold?.(),p.stage!=="lost";const d=E(m,a,{kept:A??m.arrangement,shows:g=>g.arrangement==="network"?a!==N&&p?.shows(g,a)===!0:q(R(n.current,g,H),a)});return d&&d.view!==m&&x(d.view,a,d.why),d!==null},[n]),F=S(a=>v("map").some(m=>m.id===a),[v]);return{items:w,only:c,tree:b.tree,plan:k,drawn:O,intree:y,order:V,stops:v,lead:B,has:F}};export{$ as useMapView};
