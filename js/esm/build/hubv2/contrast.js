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
 */const M=4.5,T=7;const g=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i,R=n=>{const t=n.trim();return g.test(t)?t.startsWith("#")?t:`#${t}`:""},x=n=>{const t=g.exec(n.trim());if(!t)return null;const r=t[1].length===3?[...t[1]].map(e=>e+e):t[1].match(/../g);return[parseInt(r[0],16),parseInt(r[1],16),parseInt(r[2],16)]},i=n=>{const t=n/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},b=n=>{const t=x(n);return t?.2126*i(t[0])+.7152*i(t[1])+.0722*i(t[2]):null},d=(n,t)=>{const r=b(n),e=b(t);return r===null||e===null?null:(Math.max(r,e)+.05)/(Math.min(r,e)+.05)},S=(n,t=1,r=".")=>{const e=10**t;return(Math.floor(n*e+1e-9)/e).toFixed(t).replace(".",r)},A=n=>n>=7?"excellent":n>=4.5?"pass":n>=3?"attention":"fail",p=n=>n.reduce((t,r,e)=>{const u=d(r.background,r.text);return u===null||e>0&&t===null?null:t===null?u:Math.min(t,u)},null),h=n=>{const[t,r,e]=n.map(l=>l/255),u=Math.max(t,r,e),s=u-Math.min(t,r,e),o=u-s/2;if(s===0)return[0,0,o];const a=s/(1-Math.abs(2*o-1));return u===t?[(60*(r-e)/s+360)%360,a,o]:[u===r?60*((e-t)/s+2):60*((t-r)/s+4),a,o]},N=(n,t,r)=>{const e=t*Math.min(r,1-r);return`#${[0,8,4].map(u=>{const s=(u+n/30)%12,o=r-e*Math.max(-1,Math.min(s-3,9-s,1));return Math.round(o*255).toString(16).padStart(2,"0")}).join("")}`},C=(n,t)=>{const r=x(n);if(!r)return null;const[e,u,s]=h(r);let o=null;for(let a=0;a<=100;a++){const l=N(e,u,a/100),c=p(t.map(f=>({background:f,text:l}))),m=Math.abs(a/100-s);c!==null&&c>=4.5&&(o===null||m<o.distance)&&(o={colour:l,ratio:c,distance:m})}return o&&{colour:o.colour,ratio:o.ratio}},O=(n,t=["text","background"])=>{const r=p(n);return r===null||r>=4.5?[]:["text","background"].filter(e=>t.includes(e)).flatMap(e=>{const u=new Set(n.map(a=>a[e])),s=e==="text"?"background":"text",o=u.size===1?C(n[0][e],n.map(a=>a[s])):null;return o?[{part:e,...o}]:[]})};export{T as ENHANCED_CONTRAST,M as MIN_CONTRAST,x as channels,d as contrastRatio,p as lowestRatio,b as luminance,C as nearestReadable,R as normalise,S as ratioText,O as suggestionsFor,A as verdictOf};
