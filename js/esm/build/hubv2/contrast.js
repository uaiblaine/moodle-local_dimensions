/**
 * The hex colours the plugin's forms and dialogues take, the WCAG 2 contrast ratio between two of them, what that ratio
 * is worth, and the nearest colour that would reach the minimum.
 *
 * A colour is what the server's helper::normalise_hex_color() accepts: #rgb or #rrggbb, the # optional, any case;
 * normalise() spells it as the server stores it. The ratio is WCAG 2's: (L1 + 0.05) / (L2 + 0.05) over the relative
 * luminances, each channel linearised with the sRGB curve (threshold 0.04045, the IEC 61966-2-1 value).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/contrast
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const T=4.5,C=7;const g=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i,R=r=>{const t=r.trim();return g.test(t)?t.startsWith("#")?t:`#${t}`:""},x=r=>{const t=g.exec(r.trim());if(!t)return null;const n=t[1].length===3?[...t[1]].map(e=>e+e):t[1].match(/../g);return[parseInt(n[0],16),parseInt(n[1],16),parseInt(n[2],16)]},i=r=>{const t=r/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},b=r=>{const t=x(r);return t?.2126*i(t[0])+.7152*i(t[1])+.0722*i(t[2]):null},h=(r,t)=>{const n=b(r),e=b(t);return n===null||e===null?null:(Math.max(n,e)+.05)/(Math.min(n,e)+.05)},S=(r,t=1,n=".")=>{const e=10**t;return(Math.floor(r*e+1e-9)/e).toFixed(t).replace(".",n)},A=r=>r>=7?"excellent":r>=4.5?"pass":r>=3?"attention":"fail",p=r=>r.reduce((t,n,e)=>{const u=h(n.background,n.text);return u===null||e>0&&t===null?null:t===null?u:Math.min(t,u)},null),d=r=>{const[t,n,e]=r.map(l=>l/255),u=Math.max(t,n,e),s=u-Math.min(t,n,e),o=u-s/2;if(s===0)return[0,0,o];const a=s/(1-Math.abs(2*o-1));return u===t?[(60*(n-e)/s+360)%360,a,o]:[u===n?60*((e-t)/s+2):60*((t-n)/s+4),a,o]},N=(r,t,n)=>{const e=t*Math.min(n,1-n);return`#${[0,8,4].map(u=>{const s=(u+r/30)%12,o=n-e*Math.max(-1,Math.min(s-3,9-s,1));return Math.round(o*255).toString(16).padStart(2,"0")}).join("")}`},M=(r,t)=>{const n=x(r);if(!n)return null;const[e,u,s]=d(n);let o=null;for(let a=0;a<=100;a++){const l=N(e,u,a/100),c=p(t.map(f=>({background:f,text:l}))),m=Math.abs(a/100-s);c!==null&&c>=4.5&&(o===null||m<o.distance)&&(o={colour:l,ratio:c,distance:m})}return o&&{colour:o.colour,ratio:o.ratio}},O=r=>{const t=p(r);return t===null||t>=4.5?[]:["text","background"].flatMap(n=>{const e=new Set(r.map(o=>o[n])),u=n==="text"?"background":"text",s=e.size===1?M(r[0][n],r.map(o=>o[u])):null;return s?[{part:n,...s}]:[]})};export{C as ENHANCED_CONTRAST,T as MIN_CONTRAST,x as channels,h as contrastRatio,p as lowestRatio,b as luminance,M as nearestReadable,R as normalise,S as ratioText,O as suggestionsFor,A as verdictOf};
