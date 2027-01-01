import{useMemo as y,useRef as A,useState as H}from"react";import{notifyError as x}from"./amd";import{pairName as E}from"./relationlines";import{readRelation as g,relationWait as S,relationWords as N,runRelation as W,withNames as w}from"./relations";import{getNodes as j,relatedTo as D,writeRelation as I}from"./repository";import{useSlowly as L}from"./useslowly";/**
 * The one place that relates two competencies, or undoes it (relations.ts says what became of it).
 *
 * A write goes in the moves' lane (usemoves.ts), so what was done last has one order, whatever it was: a relation waits for the
 * move that is out, and a move for it. One pair is written once at a time: pressed again while it is out, nothing happens.
 *
 * One that takes long is said to be on its way (useslowly.ts), by the names of the two: the first chosen is let go of as it is
 * asked for, and nothing else would tell that it was.
 *
 * Nothing is read after it but what it may have changed: the list it came with is the truth about the first of the two, and the
 * workspace puts it where the relations are shown.
 *
 * @module     local_dimensions/hubv2/userelations
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const G=(c,f,r,s)=>{const l=y(()=>({write:I,list:D,nodes:t=>j(f,t)}),[f]),[i,b]=H(new Map),u=A(i),v=y(()=>new Set(i.keys()),[i]),h=L([...i.values()].at(-1)??""),R=(t,o)=>{const e=new Map(u.current);e.delete(t),o!==null&&e.set(t,o),u.current=e,b(e)},m=async(t,o,e)=>{const d=E(t.a,t.b);if(u.current.has(d))return;R(d,S(c,w(t,s.current.nameOf),e));const M=await r.run(async({live:p})=>{e&&r.wrote([],t);const O=r.stamp(),n=await o();if(!p())return!1;const a=s.current;"after"in n&&a.put(t.a,n.after,t.b),a.ended?.(t,n);const P=N(c,t,n,a.nameOf);return r.related(P,e?O:null,{undo:"undo"in n&&n.undo&&!t.undoing?{a:t.a,b:t.b,made:t.on,names:t.names}:null,lost:n.kind==="unknown"?t:null}),n.kind==="gone"&&a.drop(n.gone),!0}).catch(p=>(x(p),!0));R(d,null),M===null&&e&&await m(t,()=>g(t,l),!1)};return{out:v,slowly:h,write:t=>{const o=w(t,s.current.nameOf);return m(o,()=>W(o,l),!0)},again:t=>m(t,()=>g(t,l),!1)}};export{G as useRelations};
