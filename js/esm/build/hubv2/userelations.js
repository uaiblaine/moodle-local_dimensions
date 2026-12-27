import{useRef as h,useState as P}from"react";import{notifyError as v}from"./amd";import{pairName as S}from"./relationlines";import{readRelation as f,relationWords as O,runRelation as x}from"./relations";import{getNodes as A,relatedTo as E,writeRelation as D}from"./repository";/**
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
 */const d={write:D,list:E,nodes:A},N=(c,n,R)=>{const[m,b]=P(new Set),r=h(m),p=(t,a)=>{const e=new Set(r.current);a?e.add(t):e.delete(t),r.current=e,b(e)},i=async(t,a,e)=>{const s=S(t.a,t.b);if(r.current.has(s))return;p(s,!0);const y=await n.run(async({live:l})=>{e&&n.wrote([],t);const g=n.stamp(),o=await a();if(!l())return!1;const u=R.current;"after"in o&&u.put(t.a,o.after,t.b);const w=O(c,t,o,u.nameOf);return n.related(w,e?g:null,{undo:"undo"in o&&o.undo&&!t.undoing?{a:t.a,b:t.b,made:t.on}:null,lost:o.kind==="unknown"?t:null}),o.kind==="gone"&&u.drop(o.gone),!0}).catch(l=>(v(l),!0));p(s,!1),y===null&&e&&await i(t,()=>f(t,d),!1)};return{out:m,write:t=>i(t,()=>x(t,d),!0),again:t=>i(t,()=>f(t,d),!1)}};export{N as useRelations};
