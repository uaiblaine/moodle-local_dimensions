import{useRef as u}from"react";import{heldKey as m}from"./gestures";import{useHeldFocus as d}from"./heldfocus";import{useRoom as f}from"./useroom";import{jsx as v}from"react/jsx-runtime";/**
 * The box of what says that a press means something else than selecting, and the way out of it: to link two (LinkCapsule.tsx), or
 * to mark competencies in a simulation (SimCapsule.tsx). One of them is drawn at a time.
 *
 * It stands where the panes that are drawn leave it a place (linkview.ts), and tells how tall it is to whoever leaves it room. A
 * key that is held presses each of its buttons once; and the focus of a button that goes stays in it.
 *
 * @module     local_dimensions/hubv2/Capsule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n={map:"local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--map",strip:"local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--strip",foot:"local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--foot"},R="local-dimensions-hubv2-capsule--low",h=({label:a,region:i,place:l,classes:s="",next:r,onRoom:t,children:p})=>{const e=u(null),c=d(()=>r.map(o=>e.current?.querySelector(o)).find(o=>o)??null);return f(e,t),v("div",{ref:e,role:"group","aria-label":a,"data-region":i,className:s===""?n[l]:`${n[l]} ${s}`,onKeyDown:m,...c,children:p})};var y=h;export{R as LOW_CAPSULE,y as default};
