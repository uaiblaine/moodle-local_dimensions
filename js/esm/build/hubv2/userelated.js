import{useCallback as o,useRef as i,useState as f}from"react";import{notifyError as R}from"./amd";import{track as y}from"./pending";import{relatedTo as S}from"./repository";/**
 * What the current competency is related to: its own list, for the panel and the map's lines.
 *
 * Only what was asked last counts, whether that is a later selection or what a write brought with it: a list that was read before a
 * relation was made, and comes after it, would take the relation away again. The service reads without the session's lock, so on a
 * site that has such sessions it does not wait for the write.
 *
 * @module     local_dimensions/hubv2/userelated
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m={status:"loading",items:[]},b=s=>{const[n,r]=f(m),d=i(s);d.current=s;const e=i(0),u=o(a=>{const p=++e.current;y("related",S(a)).then(t=>({status:"ready",items:t}),()=>({status:"failed",items:[]})).then(t=>(p===e.current&&(r(t),t.status==="ready"&&d.current?.(a,t.items)),null)).catch(R)},[]),c=o(a=>{e.current++,r({status:"ready",items:a})},[]),l=o(()=>{e.current++,r(m)},[]);return{state:n,read:u,put:c,clear:l}};export{b as useRelated};
