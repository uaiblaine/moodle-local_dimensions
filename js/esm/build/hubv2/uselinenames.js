import{useCallback as F,useEffect as L,useRef as f,useState as o}from"react";import{notifyError as M}from"./amd";import{readEnds as R}from"./lineends";import{track as v}from"./pending";import{getNodes as G}from"./repository";/**
 * What the ends of a line that is open are called.
 *
 * The structure's answer has the relations' ids alone, and a line to a closed branch may end at a competency the tree has not read.
 * Its name is asked for when its line is opened, and never for every line that is drawn; every one that is shown is asked for,
 * however many a list has come to (lineends.ts).
 *
 * @module     local_dimensions/hubv2/uselinenames
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const z=(d,s)=>{const[r,p]=o(new Map),[b,a]=o(!1),[w,k]=o(0),t=f({facts:s,read:r});t.current={facts:s,read:r};const m=f(0),u=d.join();return L(()=>{const n=++m.current;a(!1);const{facts:{frameworkid:h,known:y,witness:N},read:g}=t.current,i=[...new Set(u.split(",").filter(e=>e!=="").map(Number))].filter(e=>y(e)===null&&!g.has(e));i.length!==0&&v("names",R(i,N(),e=>G(h,e))).then(({found:e,gone:l,unread:K})=>(p(x=>new Map([...x,...[...e].map(([E,{node:c}])=>[E,{name:c?.shortname??"",idnumber:c?.idnumber??""}])])),n!==m.current||(l.length>0?t.current.facts.onGone(l):a(K)),null)).catch(M)},[u,w]),{of:F(n=>t.current.facts.known(n)??r.get(n)??null,[r]),failed:b,retry:()=>k(n=>n+1)}};export{z as useLineNames};
