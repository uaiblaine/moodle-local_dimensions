import{useEffect as W,useMemo as L,useRef as R,useState as $}from"react";import{simLooks as z}from"./simmarks";import{follow as w,lookupIn as H,simulate as M}from"./simulation";import{chainWords as x,drawnOf as T,heardOf as V,keptWords as b,plain as k,resultOf as g}from"./simwords";/**
 * A simulation over the workspace's tree: what follows from the marks, in the words that are drawn and in those that are heard.
 *
 * What a press says hangs on the press, and not on a text that changed: the mode asks for it as it marks (heard()), with the tree
 * and the rules as they are then. What changes under the marks with no press, a rule that is saved or a branch that is read, is
 * said here, and only when something else comes of it: a name that arrives is no news.
 *
 * A run is kept for as long as the marks, the tree, the rules and the scale are the same ones, so that a press works it out once:
 * the mode asks before the drawing does.
 *
 * It writes nothing, and nothing of it is stored.
 *
 * @module     local_dimensions/hubv2/usesimulation
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const v=[],j=()=>{let n=null;return(u,r)=>{const{tree:a,index:l,values:c}=u,d=n!==null&&n.source.tree===a&&n.source.index===l&&n.source.values===c;if(!n||!d||n.marks!==r){const i=n&&d?n.at:H(a,l,c);n={source:u,at:i,marks:r,sim:M(r,i)}}return n}},A=(n,u)=>[u?.state??"",...n.map(({kind:r,id:a,marked:l,standing:c})=>`${a} ${r} ${l} ${c?.state??""}`)].join("|"),B=(n,u)=>{const{mode:r,tree:a,index:l,values:c,nameOf:d}=u,[i]=$(j),m=R(u);m.current=u;const p=r&&i({tree:a,index:l,values:c},r.marks),o=p?.sim??null,e=r?.last??null,S=p&&e&&p.at(e.id)?w(p.sim,e.id,p.at):null,y=S&&e&&o&&A(S,o.standingOf(e.id)),h=R({last:null,way:null});W(()=>{const t=h.current;if(h.current={last:e,way:y},e!==null&&t.last===e&&y!==null&&t.way!==null&&t.way!==y){const s=m.current,{at:f,sim:O}=i(s,s.mode?.marks??v);s.say(k(x(n,g(e,O,w(O,e.id,f)),s.nameOf)))}},[n,i,e,y]);const I=L(()=>o&&z(n,o),[n,o]);return{...L(()=>({completed:(t,s)=>i(m.current.now(),s).sim.byrule.has(t),heard:t=>{const{at:s,sim:f}=i(m.current.now(),t.marks);return t.last?V(n,g(t.last,f,w(f,t.last.id,s)),m.current.nameOf):k(b(n,t.marks.length,f.marked.size))},hasRule:t=>!!i(m.current.now(),m.current.mode?.marks??v).at(t)?.rule}),[n,i]),drawn:(()=>{if(!r||!o)return null;if(e&&S){const s=g(e,o,S);return{sim:o,says:T(n,s,d),whole:k(x(n,s,d))}}const t=r.marks.length>0?b(n,r.marks.length,o.marked.size):null;return{sim:o,says:t,whole:t?k(t):""}})(),sim:o,looks:I}};export{B as useSimulation};
