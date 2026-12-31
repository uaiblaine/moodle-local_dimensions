import{opensOnCard as R,stepOf as M}from"./cardstep";import{farRoom as f,fitOptions as y,isTight as F,toolsZoom as x}from"./toolgroups";import{coveredFoot as H}from"./useframing";/**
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
 */const O={fine:{bare:216,opens:280},coarse:{bare:276,opens:352}},T={fine:112,coarse:164},m=8,d=(e,n)=>{const r=[];return e.forEach(({width:o,height:s})=>{const a=r[r.length-1];a&&a.width+m+o<=n?(a.width+=m+o,a.height=Math.max(a.height,s)):r.push({width:o,height:s})}),Math.max(0,r.reduce((o,{height:s})=>o+s+m,-m))},W=(e,n)=>{if(e.length===0)return 1;const[r,o]=[Math.min(...e.map(({x:t})=>t)),Math.min(...e.map(({y:t})=>t))],s=Math.max(...e.map(({x:t,width:i})=>t+i)),a=Math.max(...e.map(({y:t,height:i})=>t+i)),{padding:h}=y(n.foot,null,n.margin,n.head,n.heads),c=Object.fromEntries(Object.entries(h).map(([t,i])=>[t,parseInt(i,10)]));return Math.min(1,(n.width-c.left-c.right)/(s-r),(n.height-c.top-c.bottom)/(a-o))},z=(e,n,r)=>{const o=r?"coarse":"fine";return e?T[o]:O[o][n?"opens":"bare"]},k=(e,n,r)=>{const{comes:o,away:s,opens:a,stacked:h,low:c,coarse:t}=r;if(!o||s||h)return f(o&&!s,c);const i=e?.querySelector(".local-dimensions-hubv2-mapfoot");if(!e||!i)return 0;const l={width:e.clientWidth,height:e.clientHeight,foot:H(e)},p=W(Object.values(n),l);if(p>=x(!1,t))return 0;const g={width:z(F(c,l.width),a&&!R(M(p),t),t),height:f(!0,!1,t)-m},[u,...b]=[...i.children].map(w=>w.getBoundingClientRect());return d([u,g,...b],i.clientWidth)-d([u,...b],i.clientWidth)};export{T as FAR_TIGHT,O as FAR_WIDTH,k as comingRoom,d as footHeight,W as wholeZoom};
