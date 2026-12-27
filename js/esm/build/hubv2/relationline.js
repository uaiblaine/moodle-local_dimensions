/**
 * The shape of a relation's line between two cards of the map.
 *
 * It knows boxes and nothing of the tree, so whatever places the cards can hand it theirs. The line passes under the cards, as the
 * tree's lines do; between two cards of one column it is an arc beside them. Where another column follows, the arc stays short of
 * the middle of the gap, on which the tree's own lines run down: a cubic goes out three quarters of its handles.
 *
 * Its points are worked out only for who asks, which is a press or the pointer over a line that may be near: a map may draw
 * thousands of lines.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/relationline
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const E=[16,24,32],h={least:34,share:.22,most:150,lane:8},f={handle:24,from:.3,to:.7},v=24,g=([t,e,x,s],n)=>{const o=1-n,[a,r,c,y]=[o**3,3*o*o*n,3*o*n*n,n**3];return{x:a*t.x+r*e.x+c*x.x+y*s.x,y:a*t.y+r*e.y+c*x.y+y*s.y}},R=({bends:t})=>Array.from({length:v+1},(e,x)=>g(t,x/v)),M=t=>{const[e,x,s,n]=t,o=t.map(({x:y})=>y),a=t.map(({y})=>y),[r,c]=[Math.min(...o),Math.min(...a)];return{path:`M${e.x},${e.y} C${x.x},${x.y} ${s.x},${s.y} ${n.x},${n.y}`,middle:g(t,.5),bends:t,box:{x:r,y:c,width:Math.max(...o)-r,height:Math.max(...a)-c}}},p=({y:t,height:e},x)=>{const s=t+e/2+(x?-12:12);return Math.min(Math.max(s,t+8),t+e-8)},L=(t,e,{rtl:x,followed:s,lane:n,away:o})=>{const a=x?-1:1,r=x?t.x:t.x+t.width;if(t.x===e.x&&t.y===e.y){const[l,m]=[t.y+t.height*f.from,t.y+t.height*f.to],P=r+a*f.handle;return M([{x:r,y:l},{x:P,y:l},{x:P,y:m},{x:r,y:m}])}const[c,y]=[p(t,o),p(e,o)];if(t.x===e.x){const l=h.least+Math.min(h.most,Math.abs(y-c)*h.share)+h.lane*n,m=r+a*(s?E[n]:l);return M([{x:r,y:c},{x:m,y:c},{x:m,y},{x:r,y}])}const[i,O]=t.x<e.x?[t,e]:[e,t],[u,d]=[i.x+i.width,O.x],[b,C]=[p(i,o),p(O,o)],F=Math.max(h.least,(d-u)/2);return M([{x:u,y:b},{x:u+F,y:b},{x:d-F,y:C},{x:d,y:C}])},w=t=>{const e=new Map,x=[[],[],[]];return t.map(({key:s,from:n,to:o})=>({key:s,top:Math.min(n,o),foot:Math.max(n,o)})).sort((s,n)=>s.foot-s.top-(n.foot-n.top)||s.top-n.top).forEach(({key:s,top:n,foot:o})=>{const a=x.findIndex(c=>c.every(([y,i])=>o<=y||n>=i)),r=a<0?2:a;x[r].push([n,o]),e.set(s,r)}),e},D=(t,e)=>{const x=R(e);let s=1/0;for(let n=1;n<x.length;n++){const[o,a]=[x[n-1],x[n]],[r,c]=[a.x-o.x,a.y-o.y],y=r*r+c*c,i=y===0?0:Math.min(1,Math.max(0,((t.x-o.x)*r+(t.y-o.y)*c)/y));s=Math.min(s,Math.hypot(t.x-o.x-i*r,t.y-o.y-i*c))}return s};export{L as curveOf,D as distanceTo,w as lanesOf,R as pointsOf};
