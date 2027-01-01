/**
 * Where the cards of the map and its view are while they go from one place to another: a card that was drawn goes from where it
 * was, and one that comes starts where the nearest card over it was. A card that is held stays where it is on the screen: the view
 * takes back what the card moves by, at every moment, whatever way the view is on besides. Where nobody pressed one it is the
 * current card, or that in the middle of what is seen: a change never leaves an empty map where cards were in sight.
 *
 * Pure: Jest pins it without a DOM. The frames are useglide.ts's.
 *
 * @module     local_dimensions/hubv2/glide
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const f={arrangement:320,branch:200},m=t=>1-(1-t)**3,b=(t,n)=>{for(const e in t){const[o,r]=[t[e],n[e]];if(!r||o.x!==r.x||o.y!==r.y)return!1}for(const e in n)if(!(e in t))return!1;return!0},R=(t,n,e)=>{let o=!1;const r=Object.fromEntries(Object.keys(n).map(s=>{let l=s;for(;l!==null&&!(l in t);)l=e(l);const{x:c,y:i}=l===null?n[s]:t[l];return o||=c!==n[s].x||i!==n[s].y,[s,{x:c,y:i}]}));return o?r:null},p=(t,n,e)=>({x:t.x+(n.x-t.x)*e,y:t.y+(n.y-t.y)*e}),d=(t,n,e)=>Object.fromEntries(Object.keys(t).map(o=>[o,p(t[o],n[o],e)])),y=({x:t,y:n,zoom:e},o,r)=>({x:t-(r.x-o.x)*e,y:n-(r.y-o.y)*e,zoom:e}),O=(t,n,e,o)=>{if(e===1&&!o)return n;const r=o?y(n,o.to,o.from):n,s={...p(t,r,e),zoom:t.zoom+(r.zoom-t.zoom)*e};return o?y(s,o.from,o.now):s},a=({x:t,y:n,width:e,height:o})=>({x:t+e/2,y:n+o/2}),P=(t,n)=>{const{x:e,y:o}=a(t);return e>=n.x&&e<=n.x+n.width&&o>=n.y&&o<=n.y+n.height},V=(t,n,e)=>{if(e!==null&&t[e]&&P(t[e],n))return e;const o=a(n);let[r,s]=[null,1/0];for(const l in t){const c=t[l],i=c.x<n.x+n.width&&c.x+c.width>n.x&&c.y<n.y+n.height&&c.y+c.height>n.y,{x:u,y:w}=a(c),x=i?Math.hypot(u-o.x,w-o.y):1/0;x<s&&([r,s]=[l,x])}return r},v=(t,n,e,o,r)=>{const s=n[t];let l=t;for(;l!==null&&!(l in e);)l=o(l);if(l===null||!s)return null;const c=n[l],{x:i,y:u}=c&&r&&P(c,r)?c:s;return{key:l,start:{x:i,y:u}}};export{f as GLIDE,V as anchorOf,d as between,m as eased,v as heirOf,y as heldView,P as isSeen,p as pointBetween,b as samePlaces,R as startsOf,O as viewBetween};
