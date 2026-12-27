import{useEffect as k,useId as v,useRef as i}from"react";import{isUndoKey as y}from"./LineTools";import L from"./Popover";import P from"./Search";import{fill as _}from"./strings";import{jsx as n}from"react/jsx-runtime";/**
 * The search for one of two to relate, in a popover: the way to one in a closed branch, and the way of a key, a finger and the tree
 * alone.
 *
 * With nobody chosen a hit is the first, and the search stays for the second; with one chosen a hit relates, and the list stays, so
 * that several are related in a row. A hit related already says so. It hangs from its button, or from the end of a line that was
 * let go of on nothing. Closing it, by Escape or by a press elsewhere, is all it does by itself (uselinkmode.ts has the rest).
 *
 * @module     local_dimensions/hubv2/LinkSearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const w=320,H=240,I=a=>{const{labels:o,rtl:c,frameworkid:m,anchor:u,chosen:e,name:r,related:h,onHit:p,onClose:f}=a,d=v(),t=i(null),l=r===null?o.hubv2_link_searchfirst:_(o.hubv2_link_searchname,r),s=i(e);return k(()=>{s.current===null&&e!==null&&(t.current?.focus(),t.current?.select()),s.current=e},[e]),n(L,{label:l,region:"link-search",id:d,anchor:u,width:w,listroom:H,initialFocus:t,rtl:c,passes:y,onClose:f,head:n("p",{className:"local-dimensions-hubv2-linelist-title local-dimensions-hubv2-linksearch-title",title:l,children:l}),children:n(P,{labels:o,frameworkid:m,fieldRef:t,onChoose:p,stays:!0,leaves:e,note:b=>e!==null&&h(b)?o.hubv2_link_note:""})})};var M=I;export{M as default};
