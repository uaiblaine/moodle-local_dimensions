import{CARD as y}from"./graph";/**
 * The line somebody draws from one card of the map to another while a press links two: which card it is over, where it leaves the
 * one it began on, and how the map moves under it near an edge; and on which side of a card what a press on it does is told.
 *
 * A card, the dots on its sides and 8 px round it are one place to aim at, for the press and for the end alike: the dots stand half
 * outside the card, and a hand that means one lands beside it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/connector
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const M=8,u={wide:304,high:72},f=40,c=12,E=300,p=48,g=(t,e)=>Math.max(e.x-t.x,t.x-e.x-y.width,e.y-t.y,t.y-e.y-y.height,0),R=(t,e)=>Object.keys(e).map(o=>({key:o,far:g(t,e[o])})).filter(({far:o})=>o<=M).sort((o,m)=>o.far-m.far)[0]?.key??null,S=({x:t,y:e,width:n,height:o},m)=>{const r={x:t+n/2,y:e+o/2},[s,h]=[m.x-r.x,m.y-r.y],x=Math.min(n/2/Math.abs(s),o/2/Math.abs(h));return x>=1?null:{x:r.x+s*x,y:r.y+h*x}},b=(t,e,n,[o,m])=>{if(t<e||t>n)return 0;const[r,s]=[f-(t-e),f-(n-t)];return r>0&&r>=s?Math.min(c*r/f,Math.max(0,e+p-o)):s>0?0-Math.min(c*s/f,Math.max(0,m-(n-p))):0},w=(t,e,n)=>t.x>=e.left&&t.x<=e.right&&t.y>=e.top&&t.y<=e.bottom?{x:b(t.x,e.left,e.right,[n.left,n.right]),y:b(t.y,e.top,e.bottom,[n.top,n.bottom])}:{x:0,y:0},O=(t,{x:e,y:n,zoom:o},m)=>{const r=Object.values(t).reduce(({left:s,right:h,top:x,bottom:l},i)=>({left:Math.min(s,i.x),right:Math.max(h,i.x+y.width),top:Math.min(x,i.y),bottom:Math.max(l,i.y+y.height)}),{left:1/0,right:-1/0,top:1/0,bottom:-1/0});return{left:m.x+e+r.left*o,right:m.x+e+r.right*o,top:m.y+n+r.top*o,bottom:m.y+n+r.bottom*o}},D=(t,{view:e,obstacles:n},o)=>{const m=o?t.x+t.width-u.wide:t.x,r=n.filter(({x:i,width:a,height:d})=>d>0&&i<m+u.wide&&i+a>m),[s,h]=[t.y,t.y+t.height],x=Math.min(e.to??e.height,...r.filter(({y:i,height:a})=>i+a>h).map(({y:i})=>i))-h,l=s-Math.max(e.from??0,...r.filter(({y:i})=>i<s).map(({y:i,height:a})=>i+a));return x<u.high&&l>x};export{c as EDGE_STEP,E as EDGE_WAIT,f as EDGE_ZONE,M as ROUND,u as WORDS,R as cardNear,S as edgePoint,w as edgeStep,O as spreadOf,D as wordsOver};
