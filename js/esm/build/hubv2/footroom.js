import{opensOnCard as y,stepOf as F}from"./cardstep";import{farRoom as f,fitOptions as O,toolsZoom as x}from"./toolgroups";import{coveredFoot as H}from"./useframing";/**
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
 */const b={fine:{bare:216,opens:280},coarse:{bare:276,opens:352}},m=8,g=(t,o)=>{const a=[];return t.forEach(({width:n,height:i})=>{const s=a[a.length-1];s&&s.width+m+n<=o?(s.width+=m+n,s.height=Math.max(s.height,i)):a.push({width:n,height:i})}),Math.max(0,a.reduce((n,{height:i})=>n+i+m,-m))},z=(t,o)=>{if(t.length===0)return 1;const[a,n]=[Math.min(...t.map(({x:e})=>e)),Math.min(...t.map(({y:e})=>e))],i=Math.max(...t.map(({x:e,width:r})=>e+r)),s=Math.max(...t.map(({y:e,height:r})=>e+r)),{padding:h}=O(o.foot,null,o.margin,o.head,o.heads),c=Object.fromEntries(Object.entries(h).map(([e,r])=>[e,parseInt(r,10)]));return Math.min(1,(o.width-c.left-c.right)/(i-a),(o.height-c.top-c.bottom)/(s-n))},j=(t,o,a)=>{const{comes:n,away:i,opens:s,stacked:h,low:c,coarse:e}=a;if(!n||i||h)return f(n&&!i,c);const r=t?.querySelector(".local-dimensions-hubv2-mapfoot");if(!t||!r)return 0;const w={width:t.clientWidth,height:t.clientHeight,foot:H(t)},l=z(Object.values(o),w);if(l>=x(!1,e))return 0;const p=e?b.coarse:b.fine,M={width:s&&!y(F(l),e)?p.opens:p.bare,height:f(!0,!1,e)-m},[u,...d]=[...r.children].map(R=>R.getBoundingClientRect());return g([u,M,...d],r.clientWidth)-g([u,...d],r.clientWidth)};export{b as FAR_WIDTH,j as comingRoom,g as footHeight,z as wholeZoom};
