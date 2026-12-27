import{useCallback as o,useRef as c,useState as u}from"react";import{notifyError as p}from"./amd";import{track as f}from"./pending";import{relatedTo as R}from"./repository";/**
 * What the current competency is related to: its own list, for the panel and the map's lines.
 *
 * Only what was asked last counts, whether that is a later selection or what a write brought with it: a list that was read before a
 * relation was made, and comes after it, would take the relation away again. The service reads without the session's lock, so on a
 * site that has such sessions it does not wait for the write.
 *
 * @module     local_dimensions/hubv2/userelated
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s={status:"loading",items:[]},I=()=>{const[d,e]=u(s),t=c(0),n=o(a=>{const m=++t.current;f("related",R(a)).then(r=>({status:"ready",items:r}),()=>({status:"failed",items:[]})).then(r=>(m===t.current&&e(r),null)).catch(p)},[]),i=o(a=>{t.current++,e({status:"ready",items:a})},[]),l=o(()=>{t.current++,e(s)},[]);return{state:d,read:n,put:i,clear:l}};export{I as useRelated};
