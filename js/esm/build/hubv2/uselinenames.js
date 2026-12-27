import{useCallback as E,useEffect as F,useRef as f,useState as s}from"react";import{notifyError as L}from"./amd";import{readEnds as M}from"./lineends";import{track as R}from"./pending";import{getNodes as v}from"./repository";/**
 * What the ends of a line that is open are called.
 *
 * The structure's answer has the relations' ids alone, and a line to a closed branch may end at a competency the tree has not read.
 * Its name is asked for when its line is opened, and never for every line that is drawn; every one that is shown is asked for,
 * however many a list has come to (lineends.ts).
 *
 * @module     local_dimensions/hubv2/uselinenames
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const q=(p,o)=>{const[t,d]=s(new Map),[b,a]=s(!1),[w,k]=s(0),r=f({facts:o,read:t});r.current={facts:o,read:t};const u=f(0),m=p.join();return F(()=>{const e=++u.current;a(!1);const{facts:{known:h,witness:y},read:N}=r.current,i=[...new Set(m.split(",").filter(n=>n!=="").map(Number))].filter(n=>h(n)===null&&!N.has(n));i.length!==0&&R("names",M(i,y(),v)).then(({found:n,gone:l,unread:g})=>(d(K=>new Map([...K,...[...n].map(([x,{node:c}])=>[x,{name:c?.shortname??"",idnumber:c?.idnumber??""}])])),e!==u.current||(l.length>0?r.current.facts.onGone(l):a(g)),null)).catch(L)},[m,w]),{of:E(e=>r.current.facts.known(e)??t.get(e)??null,[t]),failed:b,retry:()=>k(e=>e+1)}};export{q as useLineNames};
