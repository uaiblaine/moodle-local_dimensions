import{opensOnCard as y,stepOf as F}from"./cardstep";import{farRoom as d,fitOptions as O,toolsZoom as x}from"./toolgroups";import{coveredFoot as H}from"./useframing";/**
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
 */const b={fine:{bare:216,opens:280},coarse:{bare:276,opens:352}},m=8,g=(t,a)=>{const s=[];return t.forEach(({width:o,height:r})=>{const i=s[s.length-1];i&&i.width+m+o<=a?(i.width+=m+o,i.height=Math.max(i.height,r)):s.push({width:o,height:r})}),Math.max(0,s.reduce((o,{height:r})=>o+r+m,-m))},z=(t,a)=>{if(t.length===0)return 1;const[s,o]=[Math.min(...t.map(({x:e})=>e)),Math.min(...t.map(({y:e})=>e))],r=Math.max(...t.map(({x:e,width:n})=>e+n)),i=Math.max(...t.map(({y:e,height:n})=>e+n)),c=Object.fromEntries(Object.entries(O(a.foot).padding).map(([e,n])=>[e,parseInt(n,10)]));return Math.min(1,(a.width-c.left-c.right)/(r-s),(a.height-c.top-c.bottom)/(i-o))},j=(t,a,s)=>{const{comes:o,away:r,opens:i,stacked:c,low:e,coarse:n}=s;if(!o||r||c)return d(o&&!r,e);const h=t?.querySelector(".local-dimensions-hubv2-mapfoot");if(!t||!h)return 0;const w={width:t.clientWidth,height:t.clientHeight,foot:H(t)},l=z(Object.values(a),w);if(l>=x(!1,n))return 0;const p=n?b.coarse:b.fine,M={width:i&&!y(F(l),n)?p.opens:p.bare,height:d(!0,!1,n)-m},[f,...u]=[...h.children].map(R=>R.getBoundingClientRect());return g([f,M,...u],h.clientWidth)-g([f,...u],h.clientWidth)};export{b as FAR_WIDTH,j as comingRoom,g as footHeight,z as wholeZoom};
