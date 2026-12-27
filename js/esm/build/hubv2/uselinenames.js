import{useCallback as x,useEffect as F,useRef as b,useState as m}from"react";import{track as L}from"./pending";import{getNodes as R}from"./repository";/**
 * What the ends of a line that is open are called.
 *
 * The structure's answer has the relations' ids alone, and a line to a closed branch may end at a competency the tree has not read.
 * Its name is asked for when its line is opened, and never for every line that is drawn. With the names a competency known to be
 * there is asked for as well: the reading service gives one answer for one that is gone and for a structure that may not be read
 * any more, and only the other's coming back tells the two apart.
 *
 * @module     local_dimensions/hubv2/uselinenames
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const v=50,S=(w,f)=>{const[o,h]=m(new Map),[g,a]=m(!1),[k,N]=m(0),s=b({facts:f,read:o});s.current={facts:f,read:o};const l=b(0),d=w.join();return F(()=>{const n=++l.current;a(!1);const{facts:{known:y,witness:K},read:M}=s.current,t=[...new Set(d.split(",").filter(e=>e!=="").map(Number))].filter(e=>y(e)===null&&!M.has(e)).slice(0,v);if(t.length===0)return;const c=K();L("names",R(c===null?t:[...t,c])).then(e=>{const u=new Map;return t.forEach((r,p)=>{const i=e[p].node;e[p].found&&i&&u.set(r,{name:i.shortname,idnumber:i.idnumber})}),h(r=>new Map([...r,...u])),n!==l.current||u.size===t.length||(c!==null&&e[t.length].found?s.current.facts.onGone(t.filter(r=>!u.has(r))):a(!0)),null}).catch(()=>{n===l.current&&a(!0)})},[d,k]),{of:x(n=>s.current.facts.known(n)??o.get(n)??null,[o]),failed:g,retry:()=>N(n=>n+1)}};export{S as useLineNames};
