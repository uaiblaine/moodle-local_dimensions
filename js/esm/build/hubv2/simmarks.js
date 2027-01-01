import{ROOT as d}from"./tree";/**
 * What each item shows while a rule is simulated. For now a plain mark: a word on what is proficient, and by the pointer what a
 * press does.
 *
 * Each look is one object for every item that has it, so that a press draws again the few cards it changes.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/simmarks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const L=(o,{marked:t,byrule:n})=>{const[i,s]=[o.hubv2_sim_ismarked,o.hubv2_sim_isdone],e={look:"refused",words:o.hubv2_sim_structure,said:o.hubv2_sim_structure},m={look:"open",words:o.hubv2_sim_press,said:""},u={look:"told",words:o.hubv2_sim_unpress,said:i,part:i},k={look:"told",words:o.hubv2_sim_already,said:s,part:s};return r=>r===d?e:t.has(r)?u:n.has(r)?k:m};export{L as simLooks};
