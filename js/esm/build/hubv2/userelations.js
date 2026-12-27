import{useRef as h,useState as v}from"react";import{notifyError as P}from"./amd";import{pairName as O}from"./relationlines";import{readRelation as c,relationWords as S,runRelation as A,withNames as E}from"./relations";import{getNodes as x,relatedTo as H,writeRelation as D}from"./repository";/**
 * The one place that relates two competencies, or undoes it (relations.ts says what became of it).
 *
 * A write goes in the moves' lane (usemoves.ts), so what was done last has one order, whatever it was: a relation waits for the
 * move that is out, and a move for it. One pair is written once at a time: pressed again while it is out, nothing happens.
 *
 * Nothing is read after it but what it may have changed: the list it came with is the truth about the first of the two, and the
 * workspace puts it where the relations are shown.
 *
 * @module     local_dimensions/hubv2/userelations
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u={write:D,list:H,nodes:x},T=(R,r,m)=>{const[f,b]=v(new Set),a=h(f),p=(e,o)=>{const n=new Set(a.current);o?n.add(e):n.delete(e),a.current=n,b(n)},s=async(e,o,n)=>{const l=O(e.a,e.b);if(a.current.has(l))return;p(l,!0);const y=await r.run(async({live:d})=>{n&&r.wrote([],e);const w=r.stamp(),t=await o();if(!d())return!1;const i=m.current;"after"in t&&i.put(e.a,t.after,e.b),i.ended?.(e,t);const g=S(R,e,t,i.nameOf);return r.related(g,n?w:null,{undo:"undo"in t&&t.undo&&!e.undoing?{a:e.a,b:e.b,made:e.on,names:e.names}:null,lost:t.kind==="unknown"?e:null}),t.kind==="gone"&&i.drop(t.gone),!0}).catch(d=>(P(d),!0));p(l,!1),y===null&&n&&await s(e,()=>c(e,u),!1)};return{out:f,write:e=>{const o=E(e,m.current.nameOf);return s(o,()=>A(o,u),!0)},again:e=>s(e,()=>c(e,u),!1)}};export{T as useRelations};
