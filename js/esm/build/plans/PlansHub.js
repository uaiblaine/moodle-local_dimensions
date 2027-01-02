import{useEffect as b,useRef as d,useState as l}from"react";import{Boundary as y,WordsLost as L}from"../hubv2/Boundary";import{track as P}from"../hubv2/pending";import h from"../hubv2/Skeleton";import{stageOf as w,useFrameFocus as R}from"../hubv2/useframefocus";import{loadPlansLabels as g}from"./strings";import k from"./Workspace";import{jsx as e}from"react/jsx-runtime";/**
 * The workspace of the hub's Learning plans tab: its words first, and meanwhile the frame the page drew (Skeleton.tsx).
 *
 * @module     local_dimensions/plans/PlansHub
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const F=n=>{const[o,u]=l(null),[m,c]=l(!1),[f,p]=l(0),t=d(null),r=R(t,w(o!==null,m));b(()=>{t.current?.isConnected&&P("strings",g()).then(i=>(r(),p(t.current?.clientWidth??0),u(i),null)).catch(()=>{r(),c(!0)})},[r]);const{wayout:s,frame:a}=n;return o?e(y,{labels:o,wayout:s,frame:a,children:e(k,{...n,labels:o,room:f})}):m?e(L,{wayout:s,frame:a}):e(h,{wayout:s,frame:a,place:t})};var C=F;export{C as default};
