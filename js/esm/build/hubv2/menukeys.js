import{typeAhead as i}from"./keynav";/**
 * A menu's keyboard and its place on the screen, for Menu.tsx.
 *
 * The keys are the APG Menu pattern's and the fleet Design System's (menu.md): Up and Down move through
 * every item and wrap, Home and End go to the ends, a printable character moves to the next label it
 * starts (keynav.typeAhead), Enter and Space run the item, Escape and Tab close the menu. A disabled
 * item is reached like the others and runs nothing.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/menukeys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const y=n=>{if(n.length===0)return-1;const e=n.findIndex(r=>r.checked&&!r.disabled),o=e<0?n.findIndex(r=>!r.disabled):e;return o<0?0:o},M=(n,e,o,r="")=>{const t={active:e,run:null,close:!1,handled:!0},h=n.length;if(o.key==="Escape"||o.key==="Tab")return{...t,close:!0};if(h===0||o.altKey||o.ctrlKey||o.metaKey)return{...t,handled:!1};switch(o.key){case"ArrowDown":return{...t,active:(e+1)%h};case"ArrowUp":return{...t,active:(e-1+h)%h};case"Home":return{...t,active:0};case"End":return{...t,active:h-1};case"Enter":case" ":return n[e]&&!n[e].disabled?{...t,run:e}:t;default:break}if(o.key.length===1&&r!==""){const u=n.map((l,a)=>({key:String(a),name:l.label})),b=i(u,String(e),r);return b===null?t:{...t,active:Number(b)}}return{...t,handled:!1}},g=(n,e,o,r,t=8)=>{const h=n.x,u=n.x-e.width,b=h+e.width<=o.width-t,l=r?u>=t:!b,a=n.y+e.height>o.height-t&&n.y-e.height>=t,d=a?n.y-e.height:n.y;return{left:Math.max(t,Math.min(l?u:h,o.width-t-e.width)),top:Math.max(t,Math.min(d,o.height-t-e.height)),above:a}},w=(n,e,o,r,t,h=6,u=8)=>{const b=t?n.left:n.right-e.width,l=Math.max(u,Math.min(b,o.width-u-e.width)),a=Math.min(o.height,r?r.bottom:o.height)-u,d=Math.max(0,r?r.top:0)+u,c=n.bottom+h,s=n.top-h-e.height;if(c+e.height<=a)return{left:l,top:c,above:!1};if(s>=d)return{left:l,top:s,above:!0};const m=o.height-c,f=n.top-h,p=m>=f?c:s;return{left:l,top:Math.max(u,Math.min(p,o.height-u-e.height)),above:m<f}};export{y as firstActive,M as menuKey,g as placeAtPoint,w as placeMenu};
