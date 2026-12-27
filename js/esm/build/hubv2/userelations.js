import{useMemo as M,useRef as O,useState as A}from"react";import{notifyError as E}from"./amd";import{pairName as H}from"./relationlines";import{readRelation as R,relationWait as S,relationWords as x,runRelation as D,withNames as y}from"./relations";import{getNodes as N,relatedTo as W,writeRelation as j}from"./repository";import{useSlowly as I}from"./useslowly";/**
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
 */const p={write:j,list:W,nodes:N},F=(f,r,s)=>{const[i,w]=A(new Map),l=O(i),g=M(()=>new Set(i.keys()),[i]),b=I([...i.values()].at(-1)??""),c=(t,o)=>{const e=new Map(l.current);e.delete(t),o!==null&&e.set(t,o),l.current=e,w(e)},u=async(t,o,e)=>{const m=H(t.a,t.b);if(l.current.has(m))return;c(m,S(f,y(t,s.current.nameOf),e));const v=await r.run(async({live:d})=>{e&&r.wrote([],t);const P=r.stamp(),n=await o();if(!d())return!1;const a=s.current;"after"in n&&a.put(t.a,n.after,t.b),a.ended?.(t,n);const h=x(f,t,n,a.nameOf);return r.related(h,e?P:null,{undo:"undo"in n&&n.undo&&!t.undoing?{a:t.a,b:t.b,made:t.on,names:t.names}:null,lost:n.kind==="unknown"?t:null}),n.kind==="gone"&&a.drop(n.gone),!0}).catch(d=>(E(d),!0));c(m,null),v===null&&e&&await u(t,()=>R(t,p),!1)};return{out:g,slowly:b,write:t=>{const o=y(t,s.current.nameOf);return u(o,()=>D(o,p),!0)},again:t=>u(t,()=>R(t,p),!1)}};export{F as useRelations};
