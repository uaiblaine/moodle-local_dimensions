import{useState as m}from"react";import{BAR_TIP as R}from"./barfit";import{LENSES as M,MEASURES as D}from"./insights";import E from"./Menu";import{DISPLAY_LABELS as L,arrangeGroups as O,lensGroups as V,viewItems as B}from"./viewmenu";import{Fragment as A,jsx as l,jsxs as N}from"react/jsx-runtime";/**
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
 */const S=({facts:r,offered:p,rtl:a,mac:u,buttonRef:t,onOpen:i,run:s})=>{const{labels:o}=r,[n,f]=m("top"),[y,w]=m("top"),[g]=m(p),h={top:o.hubv2_viewmenu,lens:o.hubv2_lens,arrange:o.hubv2_arrange,display:o.managecompetencies_displayoptions},d=()=>{w(n),f("top")},P=e=>{if(e==="back"){d();return}if(n==="top"&&(e==="lens"||e==="arrange"||e==="display")){f(e);return}if(e in L){s.display(e);return}i(!1),t.current?.focus();const[b,v]=[M.find(c=>c===e),D.find(c=>c===e)];n==="lens"&&b?s.lens(b):n==="lens"&&v?s.measure(v):s.action(e)};return t.current?l(E,{name:"view",label:h[n],items:B(r,n,g),groups:{...V(o),...O(o)},anchor:t.current,pane:null,rtl:a,mac:u,first:n==="top"?y:void 0,onRun:P,onOut:n==="top"?void 0:d,onClose:e=>{i(!1),e||t.current?.focus()}},n):null},_=r=>{const{facts:p,open:a,buttonRef:u,onOpen:t}=r,i=p.labels.hubv2_viewmenu,s=o=>{!a&&["ArrowDown","ArrowUp"].includes(o.key)&&(o.preventDefault(),t(!0))};return N(A,{children:[l("button",{ref:u,type:"button",className:`${R} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-options`,"data-action":"view-options","data-dim-tip":i,"aria-label":i,"aria-haspopup":"menu","aria-expanded":a,onClick:()=>t(!a),onKeyDown:s,children:l("i",{className:"fa fa-ellipsis-vertical","aria-hidden":"true"})}),a?l(S,{...r}):null]})};var C=_;export{C as default};
