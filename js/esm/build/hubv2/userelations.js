import{useRef as h,useState as P}from"react";import{notifyError as v}from"./amd";import{pairName as O}from"./relationlines";import{readRelation as c,relationWords as S,runRelation as x,withNames as A}from"./relations";import{getNodes as E,relatedTo as H,writeRelation as D}from"./repository";/**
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
 */const m={write:D,list:H,nodes:E},T=(R,r,d)=>{const[f,b]=P(new Set),i=h(f),p=(t,o)=>{const e=new Set(i.current);o?e.add(t):e.delete(t),i.current=e,b(e)},a=async(t,o,e)=>{const s=O(t.a,t.b);if(i.current.has(s))return;p(s,!0);const y=await r.run(async({live:l})=>{e&&r.wrote([],t);const w=r.stamp(),n=await o();if(!l())return!1;const u=d.current;"after"in n&&u.put(t.a,n.after,t.b);const g=S(R,t,n,u.nameOf);return r.related(g,e?w:null,{undo:"undo"in n&&n.undo&&!t.undoing?{a:t.a,b:t.b,made:t.on,names:t.names}:null,lost:n.kind==="unknown"?t:null}),n.kind==="gone"&&u.drop(n.gone),!0}).catch(l=>(v(l),!0));p(s,!1),y===null&&e&&await a(t,()=>c(t,m),!1)};return{out:f,write:t=>{const o=A(t,d.current.nameOf);return a(o,()=>x(o,m),!0)},again:t=>a(t,()=>c(t,m),!1)}};export{T as useRelations};
