import{typeAhead as p}from"./keynav";/**
 * A menu's keyboard and its place on the screen, for Menu.tsx, and the place of a popover, for Popover.tsx.
 *
 * The keys are the APG Menu pattern's and the fleet Design System's (menu.md): Up and Down move through
 * every item and wrap, Home and End go to the ends, a printable character moves to the next label it
 * starts (keynav.typeAhead), Enter and Space run the item, Escape and Tab close the menu. A disabled
 * item is reached like the others and runs nothing. An item that opens a page of the menu does so with the arrow towards the
 * line's end too, and on a page the one towards its start goes back.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/menukeys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const M=t=>{if(t.length===0)return-1;const e=t.findIndex(u=>u.checked&&!u.disabled),o=e<0?t.findIndex(u=>!u.disabled):e;return o<0?0:o},x=(t,e,o)=>{const[u,r]=o.rtl?["ArrowLeft","ArrowRight"]:["ArrowRight","ArrowLeft"];return e===u?t?.opens&&!t.disabled?"into":null:e===r&&o.inner?"out":null},w=(t,e,o,u="",r={rtl:!1,inner:!1})=>{const n={active:e,run:null,close:!1,out:!1,handled:!0},l=t.length;if(o.key==="Escape"||o.key==="Tab")return{...n,close:!0};if(l===0||o.altKey||o.ctrlKey||o.metaKey)return{...n,handled:!1};switch(o.key){case"ArrowDown":return{...n,active:(e+1)%l};case"ArrowUp":return{...n,active:(e-1+l)%l};case"Home":return{...n,active:0};case"End":return{...n,active:l-1};case"Enter":case" ":return t[e]&&!t[e].disabled?{...n,run:e}:n;default:break}const h=x(t[e],o.key,r);if(h!==null)return h==="into"?{...n,run:e}:{...n,out:!0};if(o.key.length===1&&u!==""){const s=t.map((b,c)=>({key:String(c),name:b.label})),a=p(s,String(e),u);return a===null?n:{...n,active:Number(a)}}return{...n,handled:!1}},g=(t,e,o,u,r=8)=>{const n=t.x,l=t.x-e.width,h=n+e.width<=o.width-r,s=u?l>=r:!h,a=t.y+e.height>o.height-r&&t.y-e.height>=r,b=a?t.y-e.height:t.y;return{left:Math.max(r,Math.min(s?l:n,o.width-r-e.width)),top:Math.max(r,Math.min(b,o.height-r-e.height)),above:a}},f=(t,e,o,u,r)=>Math.max(r,Math.min(u?t.left:t.right-e,o-r-e)),P=(t,e,o,u,r,n=6,l=8)=>{const h=f(t,e.width,o.width,r,l),s=Math.min(o.height,u?u.bottom:o.height)-l,a=Math.max(0,u?u.top:0)+l,b=t.bottom+n,c=t.top-n-e.height;if(b+e.height<=s)return{left:h,top:b,above:!1};if(c>=a)return{left:h,top:c,above:!0};const m=o.height-b,d=t.top-n,i=m>=d?b:c;return{left:h,top:Math.max(l,Math.min(i,o.height-l-e.height)),above:m<d}},A=(t,e,o,u,r=6,n=8)=>{const l=Math.min(e.width,o.width-2*n),h=f(t,l,o.width,!u,n),s=o.height-n-(t.bottom+r),a=t.top-r-n;if(s>=e.least)return{left:h,top:t.bottom+r,width:l,maxheight:s};if(a>=e.least)return{left:h,top:t.top-r-e.least,width:l,maxheight:e.least};const b=Math.max(n,o.height-n-e.least);return{left:h,top:b,width:l,maxheight:o.height-n-b}};export{M as firstActive,w as menuKey,g as placeAtPoint,P as placeMenu,A as placePopover};
