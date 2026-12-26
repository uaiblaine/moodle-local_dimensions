var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Whether core has a dialogue open over the page.
 *
 * Never told by aria-modal: core writes it on the message drawer and on the notifications popover of every page, open or not,
 * and a theme does so on panels of its own. None of them stops the page beside it.
 *
 * @module     local_dimensions/hubv2/overlay
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const coreDialogueOpen = /* @__PURE__ */ __name(() => document.querySelector(".modal.show") !== null, "coreDialogueOpen");
const oldDialogueOpen = /* @__PURE__ */ __name(() => document.querySelector(".moodle-dialogue-base .moodle-dialogue:not(.moodle-dialogue-hidden)") !== null, "oldDialogueOpen");
export {
  coreDialogueOpen,
  oldDialogueOpen
};
//# sourceMappingURL=overlay.dev.js.map
