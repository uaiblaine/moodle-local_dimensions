import{useEffect as x,useId as y,useRef as s}from"react";import{isUndoKey as L}from"./LineTools";import P from"./Popover";import T from"./Search";import{fill as _}from"./strings";import{jsx as r}from"react/jsx-runtime";/**
 * The search for one of two to relate, in a popover: the way to one in a closed branch, and the way of a key, a finger and the tree
 * alone.
 *
 * With nobody chosen a hit is the first, and the search stays for the second; with one chosen a hit relates, and the list stays, so
 * that several are related in a row. A hit related already says so. It hangs from its button, or from the end of a line that was
 * let go of on nothing, and keeps its place while what is chosen in it makes the capsule another width. Closing it, by Escape or by
 * a press elsewhere, is all it does by itself (uselinkmode.ts has the rest).
 *
 * @module     local_dimensions/hubv2/LinkSearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g=320,w=240,H=a=>{const{labels:t,rtl:c,frameworkid:m,anchor:u,chosen:e,name:l,related:d,text:h,onText:p,onHit:f,onClose:b}=a,k=y(),o=s(null),n=l===null?t.hubv2_link_searchfirst:_(t.hubv2_link_searchname,l),i=s(e);return x(()=>{i.current===null&&e!==null&&(o.current?.focus(),o.current?.select()),i.current=e},[e]),r(P,{label:n,region:"link-search",id:k,anchor:u,width:g,listroom:w,initialFocus:o,rtl:c,tied:!0,passes:L,onClose:b,head:r("p",{className:"local-dimensions-hubv2-linelist-title local-dimensions-hubv2-linksearch-title",title:n,children:n}),children:r(T,{labels:t,frameworkid:m,fieldRef:o,onChoose:f,stays:!0,leaves:e,text:h,onText:p,note:v=>e!==null&&d(v)?t.hubv2_link_note:""})})};var M=H;export{M as default};
