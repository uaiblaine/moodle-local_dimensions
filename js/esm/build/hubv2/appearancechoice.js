import{APPEARANCE_FIELDS as l,COLOUR_FIELDS as p,appearancePayload as i}from"./bulk";import{contrastRatio as d,normalise as c}from"./contrast";/**
 * What the appearance window decides of what was chosen in it: what is sent, what each competency has now, what a choice writes
 * over, and the colours that are measured.
 *
 * Only what was changed is sent (bulk.appearancePayload()), so a field nobody touched keeps the value each competency has, one
 * that somebody else gives it meanwhile too. Of one competency, a field that says again what it has is no change either.
 *
 * What is measured is each competency as it would be saved. All of it comes from the tree's own nodes, so nothing is asked of the
 * server.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/appearancechoice
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const C=Object.fromEntries(l.map(r=>[r,{mode:"keep"}])),N={background:"bgcolor",text:"textcolor"},s=(r,e)=>p.includes(e)?c(r[e]):r[e],m=(r,e,t)=>e.mode==="set"?p.includes(r)?c(e.value)||null:t[r][Number(e.value)-1]??null:e.mode==="clear"?"":null,f=(r,e,t)=>{const n=i(r);return e&&n?n.filter(({name:o})=>{const[a,u]=[m(o,r[o],t),s(e,o)];return p.includes(o)?a?.toLowerCase()!==u.toLowerCase():a!==u}):n},b=(r,e)=>{const t=new Map;r.forEach(a=>{const u=s(a,e);t.set(u,(t.get(u)??0)+1)});const n=t.get("")??0;return t.delete(""),{values:[...t].map(([a,u])=>({value:a,count:u})).sort((a,u)=>u.count-a.count),none:n}},y=(r,e,t)=>t===null?0:r.filter(n=>{const o=s(n,e);return o!==""&&o.toLowerCase()!==t.toLowerCase()}).length,O=(r,e)=>{const t=[],n=[];return r.forEach(o=>{const a={background:e.background??s(o,"bgcolor"),text:e.text??s(o,"textcolor")};a.background&&a.text?t.push({node:o,pair:a}):n.push(o)}),{measured:t,unmeasured:n}},A=r=>r.map(({node:e,pair:t})=>({id:e.id,ratio:d(t.background,t.text)??0})).sort((e,t)=>e.ratio-t.ratio).map(({id:e})=>e),E=(r,e)=>{const t=new Map(e.map((n,o)=>[n,o]));return[...r].sort((n,o)=>(t.get(n.node.id)??e.length)-(t.get(o.node.id)??e.length))},S=(r,e,t)=>[{key:"keep",label:e||t},...e?[{key:"clear",label:t}]:[],...r.map((n,o)=>({key:`o${o+1}`,label:n})).filter(({label:n})=>n!==e)];export{C as KEEP_ALL,N as PART_FIELDS,f as changesOf,m as chosenValue,E as inOrder,O as measuredOf,b as nowOf,S as optionsOfOne,A as orderOf,s as valueOf,y as writesOver};
