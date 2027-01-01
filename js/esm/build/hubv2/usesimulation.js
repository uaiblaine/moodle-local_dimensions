import{useEffect as H,useMemo as L,useRef as R,useState as N}from"react";import{simLooks as V}from"./simmarks";import{follow as h,lookupIn as A,neverMet as E,simulate as K}from"./simulation";import{briefOf as P,chainWords as x,drawnOf as _,heardOf as q,keptWords as T,plain as w,resultOf as O}from"./simwords";/**
 * A simulation over the workspace's tree: what follows from the marks, in the words that are drawn and in those that are heard.
 *
 * What a press says hangs on the press, and not on a text that changed: the mode asks for it as it marks (heard()), with the tree
 * and the rules as they are then. What changes under the marks with no press, a rule that is saved or a branch that is read, is
 * said here, and only when something else comes of it: a name that arrives is no news. Once whoever was pressed last is not in the
 * tree any more, gone or moved to where nobody looked, what is told is of the mark put last of those that are.
 *
 * A run is kept for as long as the marks, the tree, the rules and the scale are the same ones, so that a press works it out once:
 * the mode asks before the drawing does.
 *
 * It writes nothing, and nothing of it is stored.
 *
 * @module     local_dimensions/hubv2/usesimulation
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const I=[],B=e=>{let o=null;return()=>(o??={answer:e()},o.answer)},M=({last:e,marks:o},r)=>{if(!e||r(e.id))return e;const u=[...o].reverse().find(d=>r(d));return u===void 0?null:{id:u,on:!0}},C=()=>{let e=null;return(o,r)=>{const{tree:u,index:d,values:f}=o,m=e!==null&&e.source.tree===u&&e.source.index===d&&e.source.values===f;if(!e||!m||e.marks!==r){const s=e&&m?e.at:A(u,d,f),l=e&&m?e.never:B(()=>E(Object.keys(u.nodes).map(Number),s));e={source:o,at:s,marks:r,sim:K(r,s),never:l}}return e}},D=(e,o,r)=>[e,r?.state??"",...o.map(({kind:u,id:d,marked:f,standing:m})=>`${d} ${u} ${f} ${m?.state??""}`)].join("|"),U=(e,o)=>{const{mode:r,tree:u,index:d,values:f,nameOf:m}=o,[s]=N(C),l=R(o);l.current=o;const a=r&&s({tree:u,index:d,values:f},r.marks),i=a?.sim??null,k=r?.last??null,c=a&&r&&M(r,a.at),S=a&&c?h(a.sim,c.id,a.at):null,y=S&&c&&i&&D(c.id,S,i.standingOf(c.id)),b=R({last:null,way:null});H(()=>{const n=b.current;if(b.current={last:k,way:y},k!==null&&n.last===k&&y!==null&&n.way!==null&&n.way!==y){const t=l.current,{at:p,sim:v}=s(t,t.mode?.marks??I),g=t.mode&&M(t.mode,p);g&&t.say(w(x(e,O(g,v,h(v,g.id,p)),t.nameOf)))}},[e,s,k,y]);const W=L(()=>i&&V(e,i),[e,i]),$=L(()=>({completed:(n,t)=>s(l.current.now(),t).sim.byrule.has(n),heard:n=>{const{at:t,sim:p}=s(l.current.now(),n.marks);return n.last?q(e,O(n.last,p,h(p,n.last.id,t)),l.current.nameOf):w(T(e,n.marks.length,p.marked.size))},hasRule:n=>!!s(l.current.now(),l.current.mode?.marks??I).at(n)?.rule}),[e,s]),j=()=>{if(!r||!i)return null;if(c&&S){const t=O(c,i,S);return{sim:i,says:_(e,t,m),brief:P(e,t,m),whole:w(x(e,t,m))}}const n=r.marks.length>0?T(e,r.marks.length,i.marked.size):null;return{sim:i,says:n&&[n],brief:n,whole:n?w(n):""}},z=a?a.never().filter(n=>!a.sim.marked.has(n)).length:0;return{...$,drawn:j(),never:z,sim:i,looks:W}};export{U as useSimulation};
