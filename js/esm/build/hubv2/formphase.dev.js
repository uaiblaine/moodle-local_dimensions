var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What a window that holds one of core's forms may do at each moment, as core_form/modalform would do it, and the
 * question it adds: whether closing would lose what somebody changed.
 *
 * Pure: Jest pins it without a DOM. formhost.ts drives core's form with it, FormWindow.tsx draws it.
 *
 * @module     local_dimensions/hubv2/formphase
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const PATIENCE = 8e3;
const NEXT = {
  loading: { drawn: "ready" },
  ready: { submit: "saving", nosubmit: "redrawing" },
  saving: { refused: "ready", failed: "ready", waited: "unanswered" },
  unanswered: { refused: "ready", failed: "ready" },
  redrawing: { drawn: "ready", failed: "ready" }
};
const nextPhase = /* @__PURE__ */ __name((phase, happening) => NEXT[phase][happening] ?? phase, "nextPhase");
const takes = /* @__PURE__ */ __name((phase, request) => NEXT[phase][request] !== void 0, "takes");
const closing = /* @__PURE__ */ __name((phase, asking, changed) => {
  if (phase === "saving" || asking) {
    return "stay";
  }
  if (phase === "unanswered") {
    return "askunanswered";
  }
  return changed ? "ask" : "close";
}, "closing");
export {
  PATIENCE,
  closing,
  nextPhase,
  takes
};
//# sourceMappingURL=formphase.dev.js.map
