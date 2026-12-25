import{useRef as D}from"react";import{dragWidth as E,keyWidth as R,upperBound as K}from"./panewidth";import{jsx as d}from"react/jsx-runtime";/**
 * The divider between two panes: an APG Window Splitter, moved by the arrow keys, Home and End, or a drag; a double click
 * goes back to the first width. Enter hides the pane it sizes, where the pane can be hidden.
 *
 * The widths and the keys are panewidth.ts's; the width lives in the workspace, which hands it to the stylesheet. The
 * workspace does not draw a divider while its panes stand one under the other.
 *
 * @module     local_dimensions/hubv2/Splitter
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const T=u=>{const{label:c,controls:p,side:m,region:f,width:n,bounds:o,rtl:b,onWidth:i,onReset:v,onToggle:l,dividerRef:P}=u,r=D(null),s={side:m,rtl:b},y=e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(e.key==="Enter"&&l){e.preventDefault(),e.repeat||l();return}const t=R(o(),s,e.key,n);t!==null&&(e.preventDefault(),i(t,!0))},g=e=>{e.preventDefault(),r.current={x:e.clientX,width:n,last:n},e.currentTarget.setPointerCapture(e.pointerId)},h=e=>{const t=r.current;t&&(t.last=E(o(),s,t,e.clientX),i(t.last,!1))},a=()=>{const e=r.current;e&&(r.current=null,e.last!==e.width&&i(e.last,!0))},{minimum:w}=o();return d("div",{ref:P,className:"local-dimensions-hubv2-splitter",role:"separator","data-region":f,"aria-orientation":"vertical","aria-label":c,"aria-controls":p,"aria-valuenow":n,"aria-valuemin":w,"aria-valuemax":K(o()),tabIndex:0,onKeyDown:y,onPointerDown:g,onPointerMove:h,onPointerUp:a,onPointerCancel:a,onLostPointerCapture:a,onDoubleClick:v,children:d("span",{className:"local-dimensions-hubv2-splitter-grip","aria-hidden":"true"})})};var L=T;export{L as default};
