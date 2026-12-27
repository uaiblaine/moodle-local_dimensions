import{useRef as s}from"react";import{SLOP as p,endOf as m}from"./sheetdrag";/**
 * A finger, or a pen, that drags the peek up or the panel's sheet down (sheetdrag.ts). A mouse has the buttons, and whatever a
 * drag does a button does too (WCAG 2.5.7).
 *
 * The sheet follows the finger downwards, by a transform that React is not asked for at each frame. The click that ends a drag is
 * nobody's: it would press what the finger stopped on. A drag further than a few pixels has none, so what is waited for is that
 * one click, right after the finger went up, and never the next press or key.
 *
 * @module     local_dimensions/hubv2/usesheetdrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const c=300,P=({from:a,by:i,follows:u,onEnd:d})=>{const n=s(null),e=s(null),o=r=>{const t=u();t&&(t.style.transform=r>0?`translateY(${r}px)`:"")};return{onPointerDown:r=>{if(n.current?.drags)return;e.current=null;const t=i===void 0||r.target.closest(i)!==null;n.current=r.pointerType==="mouse"||!r.isPrimary||!t?null:{id:r.pointerId,y:r.clientY,at:r.timeStamp,drags:!1}},onPointerMove:r=>{const t=n.current;if(!t||t.id!==r.pointerId)return;const l=r.clientY-t.y;!t.drags&&Math.abs(l)>=p&&(t.drags=!0,r.currentTarget.setPointerCapture?.(r.pointerId)),t.drags&&o(l)},onPointerUp:r=>{const t=n.current;!t||t.id!==r.pointerId||(n.current=null,t.drags&&(e.current=r.timeStamp,o(0),m({from:a,dy:r.clientY-t.y,dt:r.timeStamp-t.at})!=="stays"&&d()))},onPointerCancel:()=>{n.current=null,o(0)},onClickCapture:r=>{const t=e.current;e.current=null,t!==null&&r.timeStamp-t<c&&(r.preventDefault(),r.stopPropagation())}}};export{P as useSheetDrag};
