import{AROUND as b,PAGE_MAX as f}from"./movesteps";/**
 * The positions "Move to…" offers under the parent that is chosen, for one competency.
 *
 * Up to a hundred siblings they are a list, each place named by the one it follows; above that a number, since a list of
 * hundreds is no way to choose. Both make the same kind of place a drag makes (movesteps.ts), so the dialogue reaches every
 * place a drag reaches. The position a person reads counts from 1.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/placeoptions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=100,p=(t,e)=>Array.from({length:e.length+1},(r,n)=>({number:n+1,follows:e[n-1]?.name??null,place:{parent:t,position:n,after:e[n-1]?.id??null,before:e[n]?.id??null}})),P=(t,e,r,n)=>{if(e===null)return{kind:"end",place:{parent:t,position:"last",after:null,before:null}};const l=e.total-(n<0?0:1),u=n<0?l+1:n+1;if(l>d)return{kind:"number",max:l+1,chosen:u};const o=e.items.length;return o<e.total?{kind:"reading",page:{parent:t,from:o,count:Math.min(f,e.total-o)}}:{kind:"list",options:p(t,e.items.filter(i=>i.id!==r)),chosen:u}},x=(t,e)=>{const r=t.trim();if(!/^[+-]?\d+$/.test(r))return{number:null,corrected:!1};const n=Math.min(e,Math.max(1,Number(r)));return{number:n,corrected:n!==Number(r)}},k=(t,e)=>({parent:t,from:Math.max(0,e-1-b),count:2*b+2}),A=(t,e,r,n,l,u)=>{const o=e-1,i=s=>{const a=s<0?void 0:n?.items[s+(u>=0&&s>=u?1:0)-n.from];return a&&a.id!==l?a:void 0},m=i(o-1),c=i(o);return{place:{parent:t,position:e===r&&!m?"last":o,after:m?.id??null,before:c?.id??null},follows:o===0?null:m?.name}};export{d as LIST_MAX,x as heldNumber,k as neighbourPage,A as numberedPlace,p as placeOptions,P as positionControl};
