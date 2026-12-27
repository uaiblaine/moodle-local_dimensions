import{useState as m}from"react";import{BAR_TIP as R}from"./barfit";import{LENSES as M,MEASURES as D}from"./insights";import E from"./Menu";import{DISPLAY_LABELS as L,lensGroups as O,viewItems as V}from"./viewmenu";import{Fragment as A,jsx as l,jsxs as N}from"react/jsx-runtime";/**
 * The view options of a narrow workspace: the button at the end of its bar and the menu that hangs from it (viewmenu.ts).
 *
 * A page of the menu takes the place of the one it was opened from, under the same button, since beside it there is no room. It
 * begins with the way back, whose arrow key works from any of its items, and going back puts the focus on the item it came from.
 *
 * It is a layer of the bar's, as the others are: whoever draws the bar knows that it is open, and one of them is at a time.
 *
 * @module     local_dimensions/hubv2/BarMenu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const B=({facts:i,offered:p,rtl:s,mac:u,buttonRef:n,onOpen:r,run:a})=>{const{labels:t}=i,[o,f]=m("top"),[y,w]=m("top"),[g]=m(p),P={top:t.hubv2_viewmenu,lens:t.hubv2_lens,display:t.managecompetencies_displayoptions},d=()=>{w(o),f("top")},h=e=>{if(e==="back"){d();return}if(o==="top"&&(e==="lens"||e==="display")){f(e);return}if(e in L){a.display(e);return}r(!1),n.current?.focus();const[b,v]=[M.find(c=>c===e),D.find(c=>c===e)];o==="lens"&&b?a.lens(b):o==="lens"&&v?a.measure(v):a.action(e)};return n.current?l(E,{name:"view",label:P[o],items:V(i,o,g),groups:O(t),anchor:n.current,pane:null,rtl:s,mac:u,first:o==="top"?y:void 0,onRun:h,onOut:o==="top"?void 0:d,onClose:e=>{r(!1),e||n.current?.focus()}},o):null},S=i=>{const{facts:p,open:s,buttonRef:u,onOpen:n}=i,r=p.labels.hubv2_viewmenu,a=t=>{!s&&["ArrowDown","ArrowUp"].includes(t.key)&&(t.preventDefault(),n(!0))};return N(A,{children:[l("button",{ref:u,type:"button",className:`${R} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-options`,"data-action":"view-options","data-dim-tip":r,"aria-label":r,"aria-haspopup":"menu","aria-expanded":s,onClick:()=>n(!s),onKeyDown:a,children:l("i",{className:"fa fa-ellipsis-vertical","aria-hidden":"true"})}),s?l(B,{...i}):null]})};var I=S;export{I as default};
