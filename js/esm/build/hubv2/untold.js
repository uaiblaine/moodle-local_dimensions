import{isAnyOpen as t,onLastClosed as s}from"./dialogstack";/**
/**
 * What the page says once the person has stopped waiting for something: held back until no window is open and the tab is not being
 * drawn again.
 *
 * Said before, it would be said in vain. A message goes to the last region there is for one, which is the window's, and goes with
 * the window; one in the workspace would stand behind the window, in what nothing reaches; and a tab that is drawn again takes its
 * workspace's message with it. They are told in the order they came in.
 *
 * @module     local_dimensions/hubv2/untold
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=[];let n=null;const a=()=>n!==null&&(n.begun||n.asked()),l=()=>{for(;i.length>0&&!t()&&!a();)i.shift()?.()};s(l);const d=e=>{i.push(e),l()},g=e=>{const o={begun:!1,asked:e};return n=o,{begin:()=>{o.begun=!0},end:()=>{n===o&&(n=null),l()}}};export{g as announceDrawing,d as tellOnceFree};
