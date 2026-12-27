import{CARD as y,EDGE as b,FRAMEWORK_ID as w,competencyKey as d}from"./graph";import{curveOf as v,distanceTo as x,lanesOf as h}from"./relationline";/**
 * Which relations the map draws, between which cards, and the one a press is on.
 *
 * At rest they are the current card's; under the lens all of the structure's. A relation whose end is not drawn leads to the
 * nearest card above it that is, so a closed branch hides none: those that then join the same two cards are one line, which knows
 * how many it stands for. A pair with both ends drawn is always a line of its own.
 *
 * What is drawn of a line depends on the cards' places too, so that comes after (placeLines()). A crowd of lines is drawn thin and
 * without dashes, which is what a browser takes long for.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/relationlines
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const L=400,F=12,g=(r,t)=>r<t?[r,t]:[t,r],M=({all:r,lens:t,current:n,related:e})=>{const a=n===null||e===null?[]:e.filter(s=>s!==n).map(s=>g(n,s));return!t||r===null?a:a.length>0||n!==null&&e!==null?[...r.filter(([s,l])=>s!==n&&l!==n),...a]:r},P=(r,{drawn:t,above:n})=>{if(t.has(r))return d(r);const e=[...n(r)??[]].reverse().find(a=>t.has(a));return e===void 0?w:d(e)},O=(r,t)=>{const n=new Map,e=new Map,a=s=>{const l=e.get(s)??P(s,t);return e.set(s,l),l};return r.forEach(s=>{const[l,o]=s,[i,u]=[a(l),a(o)],m=!t.drawn.has(l)||!t.drawn.has(o),c=m?[i,u].sort().join("~"):`${l}-${o}`,p=n.get(c);p?p.pairs.push(s):n.set(c,{key:c,from:i,to:u,pairs:[s],away:m})}),[...n.values()]},f=r=>({...r,...y}),E=(r,t)=>{const n=new Map;return r.forEach(({key:e,from:a,to:s})=>{const[l,o]=[t[a],t[s]];a!==s&&l.x===o.x&&n.set(l.x,[...n.get(l.x)??[],{key:e,from:l.y,to:o.y}])}),new Map([...n.values()].flatMap(e=>[...h(e)]))},S=(r,t,n)=>{const e=r.filter(({from:o,to:i})=>t[o]&&t[i]),a=[...new Set(Object.values(t).map(({x:o})=>o))].sort((o,i)=>n?i-o:o-i),s=a[a.length-1],l=e.length>L?null:E(e,t);return e.map((o,i)=>({...o,curve:v(f(t[o.from]),f(t[o.to]),{rtl:n,away:o.away,followed:t[o.from].x!==s,lane:l?l.get(o.key)??0:i%3})}))},C=(r,t,n)=>t.filter(({curve:{box:e}})=>r.x>=e.x-n&&r.x<=e.x+e.width+n&&r.y>=e.y-n&&r.y<=e.y+e.height+n).map(({key:e,curve:a})=>({key:e,far:x(r,a)})).filter(({far:e})=>e<=n).sort((e,a)=>e.far-a.far).map(({key:e})=>e),j=(r,t)=>t.filter(({pairs:n})=>n.some(e=>e.includes(r))).sort((n,e)=>n.curve.middle.y-e.curve.middle.y).map(({key:n})=>n),R=(r,t)=>g(r,t).join("-"),D=(r,{current:t,out:n})=>r.map(e=>{const{key:a,from:s,to:l,pairs:o,away:i,curve:u}=e,m=[[!0,"local-dimensions-hubv2-edge-relation"],[i,"local-dimensions-hubv2-edge-relation--away"],[t!==null&&o.some(c=>c.includes(t)),"local-dimensions-hubv2-edge-relation--own"],[o.length===1&&n.has(R(...o[0])),"local-dimensions-hubv2-edge-relation--out"]];return{id:`l-${a}`,source:s,target:l,type:"relation",data:{path:u.path},className:m.filter(([c])=>c).map(([,c])=>c).join(" "),...b}});export{L as LINES_MAX,F as REACH,P as endOf,D as lineEdges,C as linesAt,j as linesOf,R as pairName,M as pairsShown,S as placeLines,O as relationLines};
