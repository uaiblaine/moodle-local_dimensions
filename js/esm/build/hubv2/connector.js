import{CARD as c}from"./graph";/**
 * The line somebody draws from one card of the map to another while a press links two: which card it is over, where it leaves the
 * one it began on, and how the map moves under it near an edge.
 *
 * A card, the dots on its sides and 8 px round it are one place to aim at, for the press and for the end alike: the dots stand half
 * outside the card, and a hand that means one lands beside it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/connector
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a=8,b=40,f=12,P=300,h=48,p=(r,t)=>Math.max(t.x-r.x,r.x-t.x-c.width,t.y-r.y,r.y-t.y-c.height,0),g=(r,t)=>Object.keys(t).map(n=>({key:n,far:p(r,t[n])})).filter(({far:n})=>n<=a).sort((n,i)=>n.far-i.far)[0]?.key??null,M=({x:r,y:t,width:e,height:n},i)=>{const o={x:r+e/2,y:t+n/2},[m,y]=[i.x-o.x,i.y-o.y],x=Math.min(e/2/Math.abs(m),n/2/Math.abs(y));return x>=1?null:{x:o.x+m*x,y:o.y+y*x}},l=(r,t,e,[n,i])=>{if(r<t||r>e)return 0;const[o,m]=[b-(r-t),b-(e-r)];return o>0&&o>=m?Math.min(f*o/b,Math.max(0,t+h-n)):m>0?0-Math.min(f*m/b,Math.max(0,i-(e-h))):0},E=(r,t,e)=>r.x>=t.left&&r.x<=t.right&&r.y>=t.top&&r.y<=t.bottom?{x:l(r.x,t.left,t.right,[e.left,e.right]),y:l(r.y,t.top,t.bottom,[e.top,e.bottom])}:{x:0,y:0},S=(r,{x:t,y:e,zoom:n},i)=>{const o=Object.values(r).reduce(({left:m,right:y,top:x,bottom:s},u)=>({left:Math.min(m,u.x),right:Math.max(y,u.x+c.width),top:Math.min(x,u.y),bottom:Math.max(s,u.y+c.height)}),{left:1/0,right:-1/0,top:1/0,bottom:-1/0});return{left:i.x+t+o.left*n,right:i.x+t+o.right*n,top:i.y+e+o.top*n,bottom:i.y+e+o.bottom*n}};export{f as EDGE_STEP,P as EDGE_WAIT,b as EDGE_ZONE,a as ROUND,g as cardNear,M as edgePoint,E as edgeStep,S as spreadOf};
