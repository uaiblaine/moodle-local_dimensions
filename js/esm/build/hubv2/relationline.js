/**
 * The shape of a relation's line between two cards of the map.
 *
 * It knows boxes and nothing of the tree, so whatever places the cards can hand it theirs. The line passes under the cards, as the
 * tree's lines do; between two cards of one column, which are those that end at one edge, it is an arc beside them. Where another
 * column follows, the arc stays short of the middle of the gap, on which the tree's own lines run down: a cubic goes out three
 * quarters of its handles.
 *
 * Its points are worked out only for who asks, which is a press or the pointer over a line that may be near: a map may draw
 * thousands of lines.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/relationline
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const R=[16,24,32],h={least:34,share:.22,most:150,lane:8},f={handle:24,from:.3,to:.7},v=24,E=([t,e,s,r],n)=>{const o=1-n,[y,c,x,a]=[o**3,3*o*o*n,3*o*n*n,n**3];return{x:y*t.x+c*e.x+x*s.x+a*r.x,y:y*t.y+c*e.y+x*s.y+a*r.y}},L=({bends:t})=>Array.from({length:v+1},(e,s)=>E(t,s/v)),M=t=>{const[e,s,r,n]=t,o=t.map(({x:a})=>a),y=t.map(({y:a})=>a),[c,x]=[Math.min(...o),Math.min(...y)];return{path:`M${e.x},${e.y} C${s.x},${s.y} ${r.x},${r.y} ${n.x},${n.y}`,middle:E(t,.5),bends:t,box:{x:c,y:x,width:Math.max(...o)-c,height:Math.max(...y)-x}}},u=({y:t,height:e},s)=>{const r=t+e/2+(s?-12:12);return Math.min(Math.max(r,t+8),t+e-8)},g=({x:t,width:e},s)=>s?t:t+e,D=(t,e,{rtl:s,followed:r,lane:n,away:o})=>{const y=s?-1:1,c=g(t,s);if(t.x===e.x&&t.y===e.y){const[p,m]=[t.y+t.height*f.from,t.y+t.height*f.to],P=c+y*f.handle;return M([{x:c,y:p},{x:P,y:p},{x:P,y:m},{x:c,y:m}])}const[x,a]=[u(t,o),u(e,o)];if(c===g(e,s)){const p=h.least+Math.min(h.most,Math.abs(a-x)*h.share)+h.lane*n,m=c+y*(r?R[n]:p);return M([{x:c,y:x},{x:m,y:x},{x:m,y:a},{x:c,y:a}])}const[i,b]=t.x<e.x?[t,e]:[e,t],[l,d]=[i.x+i.width,b.x],[O,C]=[u(i,o),u(b,o)],F=Math.max(h.least,(d-l)/2);return M([{x:l,y:O},{x:l+F,y:O},{x:d-F,y:C},{x:d,y:C}])},$=t=>{const e=new Map,s=[[],[],[]];return t.map(({key:r,from:n,to:o})=>({key:r,top:Math.min(n,o),foot:Math.max(n,o)})).sort((r,n)=>r.foot-r.top-(n.foot-n.top)||r.top-n.top).forEach(({key:r,top:n,foot:o})=>{const y=s.findIndex(x=>x.every(([a,i])=>o<=a||n>=i)),c=y<0?2:y;s[c].push([n,o]),e.set(r,c)}),e},w=(t,e)=>{const s=L(e);let r=1/0;for(let n=1;n<s.length;n++){const[o,y]=[s[n-1],s[n]],[c,x]=[y.x-o.x,y.y-o.y],a=c*c+x*x,i=a===0?0:Math.min(1,Math.max(0,((t.x-o.x)*c+(t.y-o.y)*x)/a));r=Math.min(r,Math.hypot(t.x-o.x-i*c,t.y-o.y-i*x))}return r};export{D as curveOf,w as distanceTo,g as endEdge,$ as lanesOf,L as pointsOf};
