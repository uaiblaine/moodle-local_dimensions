/**
 * What a scale's marks mean for a rule that completes a competency.
 *
 * Core gives the scale's default value to whoever a rule completes. When that value is not proficient the competency does not count
 * as completed, in a plan or for the rule of the one above it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/scalefacts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const t=(l,e)=>l.scalevalues?.length===0?e:l.scalevalues??[],u=l=>{const e=l.find(({isdefault:a})=>a);return e&&!e.proficient?e.name:null};export{t as valuesOf,u as weakDefault};
