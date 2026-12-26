import{among as c}from"./blockplace";import{AROUND as b,PAGE_MAX as p,atTheEnd as f}from"./movesteps";/**
 * The positions "Move to…" offers under the parent that is chosen, for one competency or for several that land as a block.
 *
 * Up to a hundred siblings they are a list, each place named by the one it follows; above that a number, since a list of
 * hundreds is no way to choose. Both make the same kind of place a drag makes (movesteps.ts), so the dialogue reaches every
 * place a drag reaches. The position a person reads counts from 1, among the siblings without the ones that move.
 *
 * One opens on the place it has. Several open on the end, which is a choice of its own in their list (END), since it leaves those
 * that are under the parent already where they are.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/placeoptions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g=100,x=0,P=(t,e)=>Array.from({length:e.length+1},(r,n)=>({number:n+1,follows:e[n-1]?.name??null,place:{parent:t,position:n,after:e[n-1]?.id??null,before:e[n]?.id??null}})),A=(t,e,r,n)=>{if(e===null)return{kind:"end",place:f(t)};const m=r.length>1,u=e.total-n.length,o=m||n.length===0?u+1:n[0]+1;if(u>g)return{kind:"number",max:u+1,chosen:o};const l=e.items.length;return l<e.total?{kind:"reading",page:{parent:t,from:l,count:Math.min(p,e.total-l)}}:{kind:"list",options:P(t,e.items.filter(i=>!r.includes(i.id))),chosen:m?x:o}},y=(t,e)=>{const r=t.trim();if(!/^[+-]?\d+$/.test(r))return{number:null,corrected:!1};const n=Math.min(e,Math.max(1,Number(r)));return{number:n,corrected:n!==Number(r)}},M=(t,e,r)=>({parent:t,from:Math.max(0,c(e-1,r)-b),count:2*b+2}),S=(t,e,r,n,m,u)=>{const o=e-1,l=a=>{const s=a<0?void 0:n?.items[c(a,u)-n.from];return s&&!m.includes(s.id)?s:void 0},i=l(o-1),d=l(o);return{place:{parent:t,position:e===r&&!i?"last":o,after:i?.id??null,before:d?.id??null},follows:o===0?null:i?.name}};export{x as END,g as LIST_MAX,y as heldNumber,M as neighbourPage,S as numberedPlace,P as placeOptions,A as positionControl};
