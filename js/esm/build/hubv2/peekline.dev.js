var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The peek's third line: where the selected competency is used, in the panel's own numbers and short words.
 *
 * Each kind the viewer is told of keeps its place. One that is still read has a grey block there, and after a failure the line says
 * that not all was read: a number left out in silence would make the others pass for the whole.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/peekline
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { failedKinds, offeredKinds, usageBoxes } from "./usage";
const WORDS = {
  courses: "hubv2_lens_count_courses",
  activities: "hubv2_lens_count_modules",
  templates: "hubv2_peek_templates"
};
const peekLine = /* @__PURE__ */ __name((labels, state, coursecount) => {
  if (offeredKinds(state.access).length === 0) {
    return { words: labels.hubv2_usage_noaccess };
  }
  return {
    unread: failedKinds(state).length > 0,
    counts: usageBoxes(state, coursecount).map(({ kind, form, total, partial }) => {
      const one = form !== "loading" && total === 1 && !partial;
      const words = labels[one ? `${WORDS[kind]}_one` : WORDS[kind]];
      const [before, after = ""] = words.split(one ? "1" : "{$a}");
      return { kind, before, total: form === "loading" ? null : total, partial, after };
    })
  };
}, "peekLine");
export {
  peekLine
};
//# sourceMappingURL=peekline.dev.js.map
