/**
 * A scale's marks, which value is the default and which are proficient: how they are written, and what they mean for a rule that
 * completes a competency.
 *
 * Core gives the scale's default value to whoever a rule completes. When that value is not proficient the competency does not count
 * as completed, in a plan or for the rule of the one above it.
 *
 * The marks go by the values' places, so those of one scale mean nothing on another. The scale's id is written as text, as core's
 * own dialogue writes it: it compares it by type, and over a number it opens without the marks.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/scalefacts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=(n,e)=>n.scalevalues?.length===0?e:n.scalevalues??[],l=n=>{const e=n.find(({isdefault:r})=>r);return e?e.proficient?{kind:"proficient"}:{kind:"weak",value:e.name}:{kind:"unknown"}},p=n=>{const e=l(n);return e.kind==="weak"?e.value:null},k=(n,e)=>{let r=null;try{r=JSON.parse(n)}catch{}const[s,...t]=Array.isArray(r)?r:[],o=String(s?.scaleid)===String(e)?t:[],i=c=>o.filter(a=>!!Number(a?.[c])).map(a=>Number(a?.id));return{chosen:i("scaledefault")[0]??0,proficient:i("proficient")}},f=(n,e,{chosen:r,proficient:s})=>JSON.stringify([{scaleid:String(n)},...e.map(({id:t})=>({id:t,scaledefault:+(t===r),proficient:Number(s.includes(t))}))]),m=({chosen:n,proficient:e})=>[...n===0?["default"]:[],...e.length===0?["proficient"]:[]],d=(n,e)=>n.chosen===e.chosen&&[...n.proficient].sort().join()===[...e.proficient].sort().join();export{f as configOf,l as givenBy,d as isSameMarks,k as marksOf,m as missingMarks,u as valuesOf,p as weakDefault};
