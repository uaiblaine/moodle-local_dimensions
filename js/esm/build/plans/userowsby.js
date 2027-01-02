import{useCallback as B,useState as p}from"react";/**
 * How the competencies of a template are drawn: in the plan's order, or under their structures. It is kept for the visit and
 * written in no preference: somebody who finds the drag gone the next day would not know why.
 *
 * @module     local_dimensions/plans/userowsby
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */let t="plan";const w=o=>{t=o},r=()=>{const[o,e]=p(()=>t),y=B(s=>{w(s),e(s)},[]);return[o,y]};export{w as keepRowsBy,r as useRowsBy};
