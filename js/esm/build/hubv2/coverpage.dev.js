var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Puts the rest of the page out of reach while the workspace covers it (useexpanded.ts).
 *
 * The workspace covers the window by its stylesheet, from the place it has in the page: its menus, its windows and core's
 * dialogues are drawn on the page's body, so the browser's own full screen would hide them. What is under it stays there, and Tab
 * and a screen reader would go on walking it: everything beside the workspace, up to the body, is made inert.
 *
 * What stands over the workspace is spared, with whatever holds it: core's toasts, its dialogues of both kinds, a user tour's
 * step, and the workspace's own menus, lists and windows.
 *
 * @module     local_dimensions/hubv2/coverpage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const COVERED = "local-dimensions-hubv2-covered";
const OVER = [
  ".toast-wrapper",
  ".modal",
  ".moodle-dialogue-base",
  '[data-flexitour="container"]',
  ".local-dimensions-hubv2-menu",
  ".local-dimensions-hubv2-popover",
  ".local-dimensions-hubv2-scrim"
].join(", ");
const MUTE = "script, style, link, template";
const hold = /* @__PURE__ */ __name((parent, but, held) => {
  for (const child of parent.children) {
    if (child === but || child.matches(MUTE) || child.matches(OVER) || child.hasAttribute("inert")) {
      continue;
    }
    if (child.querySelector(OVER) !== null) {
      hold(child, null, held);
      continue;
    }
    child.setAttribute("inert", "");
    held.push(child);
  }
}, "hold");
const coverPage = /* @__PURE__ */ __name((workspace) => {
  const { body } = document;
  const held = [];
  let inner = workspace;
  while (inner !== body && inner.parentElement !== null) {
    hold(inner.parentElement, inner, held);
    inner = inner.parentElement;
  }
  body.classList.add(COVERED);
  return () => {
    held.forEach((element) => element.removeAttribute("inert"));
    body.classList.remove(COVERED);
  };
}, "coverPage");
export {
  COVERED,
  coverPage
};
//# sourceMappingURL=coverpage.dev.js.map
