import{typeAhead as i}from"./keynav";/**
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
 */const y=o=>{if(o.length===0)return-1;const t=o.findIndex(h=>h.checked&&!h.disabled),n=t<0?o.findIndex(h=>!h.disabled):t;return n<0?0:n},M=(o,t,n,h="")=>{const e={active:t,run:null,close:!1,handled:!0},r=o.length;if(n.key==="Escape"||n.key==="Tab")return{...e,close:!0};if(r===0||n.altKey||n.ctrlKey||n.metaKey)return{...e,handled:!1};switch(n.key){case"ArrowDown":return{...e,active:(t+1)%r};case"ArrowUp":return{...e,active:(t-1+r)%r};case"Home":return{...e,active:0};case"End":return{...e,active:r-1};case"Enter":case" ":return o[t]&&!o[t].disabled?{...e,run:t}:e;default:break}if(n.key.length===1&&h!==""){const u=o.map((m,l)=>({key:String(l),name:m.label})),b=i(u,String(t),h);return b===null?e:{...e,active:Number(b)}}return{...e,handled:!1}},g=(o,t,n,h,e=8)=>{const r=o.x,u=o.x-t.width,b=r+t.width<=n.width-e,m=h?u>=e:!b,l=o.y+t.height>n.height-e&&o.y-t.height>=e,c=l?o.y-t.height:o.y;return{left:Math.max(e,Math.min(m?u:r,n.width-e-t.width)),top:Math.max(e,Math.min(c,n.height-e-t.height)),above:l}},p=(o,t,n,h,e)=>Math.max(e,Math.min(h?o.left:o.right-t,n-e-t)),w=(o,t,n,h,e,r=6,u=8)=>{const b=p(o,t.width,n.width,e,u),m=Math.min(n.height,h?h.bottom:n.height)-u,l=Math.max(0,h?h.top:0)+u,c=o.bottom+r,a=o.top-r-t.height;if(c+t.height<=m)return{left:b,top:c,above:!1};if(a>=l)return{left:b,top:a,above:!0};const s=n.height-c,d=o.top-r,f=s>=d?c:a;return{left:b,top:Math.max(u,Math.min(f,n.height-u-t.height)),above:s<d}},P=(o,t,n,h,e=6,r=8)=>{const u=Math.min(t.width,n.width-2*r),b=p(o,u,n.width,!h,r),m=n.height-r-(o.bottom+e),l=o.top-e-r;return m>=t.least?{left:b,width:u,maxheight:m,top:o.bottom+e,bottom:null}:l>=t.least?{left:b,width:u,maxheight:l,top:null,bottom:n.height-o.top+e}:{left:b,width:u,maxheight:n.height-2*r,top:null,bottom:r}};export{y as firstActive,M as menuKey,g as placeAtPoint,w as placeMenu,P as placePopover};
