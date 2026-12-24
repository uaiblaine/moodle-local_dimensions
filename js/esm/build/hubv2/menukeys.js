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
 */const y=n=>{if(n.length===0)return-1;const t=n.findIndex(o=>!o.disabled);return t<0?0:t},M=(n,t,o,u="")=>{const e={active:t,run:null,close:!1,handled:!0},r=n.length;if(o.key==="Escape"||o.key==="Tab")return{...e,close:!0};if(r===0||o.altKey||o.ctrlKey||o.metaKey)return{...e,handled:!1};switch(o.key){case"ArrowDown":return{...e,active:(t+1)%r};case"ArrowUp":return{...e,active:(t-1+r)%r};case"Home":return{...e,active:0};case"End":return{...e,active:r-1};case"Enter":case" ":return n[t]&&!n[t].disabled?{...e,run:t}:e;default:break}if(o.key.length===1&&u!==""){const h=n.map((l,a)=>({key:String(a),name:l.label})),b=i(h,String(t),u);return b===null?e:{...e,active:Number(b)}}return{...e,handled:!1}},g=(n,t,o,u,e=8)=>{const r=n.x,h=n.x-t.width,b=r+t.width<=o.width-e,l=u?h>=e:!b,a=n.y+t.height>o.height-e&&n.y-t.height>=e,m=a?n.y-t.height:n.y;return{left:Math.max(e,Math.min(l?h:r,o.width-e-t.width)),top:Math.max(e,Math.min(m,o.height-e-t.height)),above:a}},w=(n,t,o,u,e,r=6,h=8)=>{const b=e?n.left:n.right-t.width,l=Math.max(h,Math.min(b,o.width-h-t.width)),a=Math.min(o.height,u?u.bottom:o.height)-h,m=Math.max(0,u?u.top:0)+h,c=n.bottom+r,s=n.top-r-t.height;if(c+t.height<=a)return{left:l,top:c,above:!1};if(s>=m)return{left:l,top:s,above:!0};const d=o.height-c,f=n.top-r,p=d>=f?c:s;return{left:l,top:Math.max(h,Math.min(p,o.height-h-t.height)),above:d<f}};export{y as firstActive,M as menuKey,g as placeAtPoint,w as placeMenu};
