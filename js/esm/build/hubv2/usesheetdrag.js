import{useRef as a}from"react";import{SLOP as d,endOf as p}from"./sheetdrag";/**
 * A finger, or a pen, that drags the peek up or the panel's sheet down (sheetdrag.ts). A mouse has the buttons, and whatever a
 * drag does a button does too (WCAG 2.5.7).
 *
 * The sheet follows the finger downwards, by a transform that React is not asked for at each frame. The click that ends a drag is
 * nobody's: it would press what the finger stopped on.
 *
 * @module     local_dimensions/hubv2/usesheetdrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const f=({from:s,follows:l,onEnd:u})=>{const t=a(null),n=a(!1),o=e=>{const r=l();r&&(r.style.transform=e>0?`translateY(${e}px)`:"")};return{onPointerDown:e=>{n.current=!1,t.current=e.pointerType==="mouse"||!e.isPrimary?null:{id:e.pointerId,y:e.clientY,at:e.timeStamp,drags:!1}},onPointerMove:e=>{const r=t.current;if(!r||r.id!==e.pointerId)return;const i=e.clientY-r.y;!r.drags&&Math.abs(i)>=d&&(r.drags=!0,e.currentTarget.setPointerCapture?.(e.pointerId)),r.drags&&o(i)},onPointerUp:e=>{const r=t.current;t.current=null,!(!r?.drags||r.id!==e.pointerId)&&(n.current=!0,o(0),p({from:s,dy:e.clientY-r.y,dt:e.timeStamp-r.at})!=="stays"&&u())},onPointerCancel:()=>{t.current=null,o(0)},onClickCapture:e=>{n.current&&(n.current=!1,e.preventDefault(),e.stopPropagation())}}};export{f as useSheetDrag};
