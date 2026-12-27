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
 */const i=(r,e)=>r.scalevalues?.length===0?e:r.scalevalues??[],u=r=>{const e=r.find(({isdefault:n})=>n);return e&&!e.proficient?e.name:null},p=(r,e)=>{let n=null;try{n=JSON.parse(r)}catch{}const[s,...t]=Array.isArray(n)?n:[],c=String(s?.scaleid)===String(e)?t:[],o=l=>c.filter(a=>!!Number(a?.[l])).map(a=>Number(a?.id));return{chosen:o("scaledefault")[0]??0,proficient:o("proficient")}},f=(r,e,{chosen:n,proficient:s})=>JSON.stringify([{scaleid:String(r)},...e.map(({id:t})=>({id:t,scaledefault:+(t===n),proficient:Number(s.includes(t))}))]),m=({chosen:r,proficient:e})=>[...r===0?["default"]:[],...e.length===0?["proficient"]:[]],k=(r,e)=>r.chosen===e.chosen&&[...r.proficient].sort().join()===[...e.proficient].sort().join();export{f as configOf,k as isSameMarks,p as marksOf,m as missingMarks,i as valuesOf,u as weakDefault};
