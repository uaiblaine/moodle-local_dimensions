import{typeAhead as x}from"./keynav";/**
 * A menu's keyboard and its place on the screen, for Menu.tsx, and the place of a popover, for Popover.tsx.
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
 */const y=o=>{if(o.length===0)return-1;const e=o.findIndex(h=>h.checked&&!h.disabled),n=e<0?o.findIndex(h=>!h.disabled):e;return n<0?0:n},M=(o,e,n,h="")=>{const t={active:e,run:null,close:!1,handled:!0},r=o.length;if(n.key==="Escape"||n.key==="Tab")return{...t,close:!0};if(r===0||n.altKey||n.ctrlKey||n.metaKey)return{...t,handled:!1};switch(n.key){case"ArrowDown":return{...t,active:(e+1)%r};case"ArrowUp":return{...t,active:(e-1+r)%r};case"Home":return{...t,active:0};case"End":return{...t,active:r-1};case"Enter":case" ":return o[e]&&!o[e].disabled?{...t,run:e}:t;default:break}if(n.key.length===1&&h!==""){const u=o.map((m,a)=>({key:String(a),name:m.label})),b=x(u,String(e),h);return b===null?t:{...t,active:Number(b)}}return{...t,handled:!1}},w=(o,e,n,h,t=8)=>{const r=o.x,u=o.x-e.width,b=r+e.width<=n.width-t,m=h?u>=t:!b,a=o.y+e.height>n.height-t&&o.y-e.height>=t,l=a?o.y-e.height:o.y;return{left:Math.max(t,Math.min(m?u:r,n.width-t-e.width)),top:Math.max(t,Math.min(l,n.height-t-e.height)),above:a}},p=(o,e,n,h,t)=>Math.max(t,Math.min(h?o.left:o.right-e,n-t-e)),g=(o,e,n,h,t,r=6,u=8)=>{const b=p(o,e.width,n.width,t,u),m=Math.min(n.height,h?h.bottom:n.height)-u,a=Math.max(0,h?h.top:0)+u,l=o.bottom+r,c=o.top-r-e.height;if(l+e.height<=m)return{left:b,top:l,above:!1};if(c>=a)return{left:b,top:c,above:!0};const s=n.height-l,d=o.top-r,f=s>=d?l:c;return{left:b,top:Math.max(u,Math.min(f,n.height-u-e.height)),above:s<d}},P=(o,e,n,h,t=6,r=8)=>{const u=Math.min(e.width,n.width-2*r),b=p(o,u,n.width,!h,r),m=n.height-r-(o.bottom+t),a=o.top-t-r;if(m>=e.least)return{left:b,top:o.bottom+t,width:u,maxheight:m};if(a>=e.least)return{left:b,top:o.top-t-e.least,width:u,maxheight:e.least};const l=Math.max(r,n.height-r-e.least);return{left:b,top:l,width:u,maxheight:n.height-r-l}};export{y as firstActive,M as menuKey,w as placeAtPoint,g as placeMenu,P as placePopover};
