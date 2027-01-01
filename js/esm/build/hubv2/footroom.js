import{opensOnCard as R,stepOf as M}from"./cardstep";import{farRoom as f,fitOptions as x,isTight as y,toolsZoom as F}from"./toolgroups";import{coveredFoot as H}from"./useframing";/**
 * How much more of the map's foot will be covered once the whole tree is framed: the current card's toolbar comes there with a
 * small zoom (toolgroups.toolsAway()), and the tree framed without it would have its last cards under it.
 *
 * It is asked what zoom the whole comes to, or a map that never loses its cards' toolbars would be drawn smaller for one, and how
 * the foot of a wide map fills its lines with one more thing: where that finds room beside the others it takes nothing of the map.
 * To reserve a line that stays empty draws the map smaller than it can be, until it is framed once more.
 *
 * @module     local_dimensions/hubv2/footroom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const O={fine:{bare:216,opens:280},coarse:{bare:276,opens:352}},T={fine:112,coarse:164},m=8,d=(e,t)=>{const r=[];return e.forEach(({width:n,height:a})=>{const s=r[r.length-1];s&&s.width+m+n<=t?(s.width+=m+n,s.height=Math.max(s.height,a)):r.push({width:n,height:a})}),Math.max(0,r.reduce((n,{height:a})=>n+a+m,-m))},W=(e,t)=>{if(e.length===0)return 1;const[r,n]=[Math.min(...e.map(({x:o})=>o)),Math.min(...e.map(({y:o})=>o))],a=Math.max(...e.map(({x:o,width:i})=>o+i)),s=Math.max(...e.map(({y:o,height:i})=>o+i)),{padding:h}=x(t.foot,null,t.margin,t.head,t.heads),c=Object.fromEntries(Object.entries(h).map(([o,i])=>[o,parseInt(i,10)]));return Math.min(1,(t.width-c.left-c.right)/(a-r),(t.height-c.top-c.bottom)/(s-n))},j=(e,t,r)=>t&&r?0:e,k=(e,t,r)=>{const n=r?"coarse":"fine";return e?T[n]:O[n][t?"opens":"bare"]},A=(e,t,r)=>{const{comes:n,away:a,opens:s,stacked:h,low:c,coarse:o}=r;if(!n||a||h)return f(n&&!a,c);const i=e?.querySelector(".local-dimensions-hubv2-mapfoot");if(!e||!i)return 0;const l={width:e.clientWidth,height:e.clientHeight,foot:H(e)},b=W(Object.values(t),l);if(b>=F(!1,o))return 0;const g={width:k(y(c,l.width),s&&!R(M(b),o),o),height:f(!0,!1,o)-m},[p,...u]=[...i.children].map(w=>w.getBoundingClientRect());return d([p,g,...u],i.clientWidth)-d([p,...u],i.clientWidth)};export{T as FAR_TIGHT,O as FAR_WIDTH,A as comingRoom,d as footHeight,j as peekRoom,W as wholeZoom};
