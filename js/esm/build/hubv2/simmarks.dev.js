var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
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
 */
import { ROOT } from "./tree";
const simLooks = /* @__PURE__ */ __name((labels, { marked, byrule }) => {
  const [mine, done] = [labels.hubv2_sim_ismarked, labels.hubv2_sim_isdone];
  const refused = { look: "refused", words: labels.hubv2_sim_structure, said: labels.hubv2_sim_structure };
  const open = { look: "open", words: labels.hubv2_sim_press, said: "" };
  const taken = { look: "told", words: labels.hubv2_sim_unpress, said: mine, part: mine };
  const completed = { look: "told", words: labels.hubv2_sim_already, said: done, part: done };
  return (id) => {
    if (id === ROOT) {
      return refused;
    }
    if (marked.has(id)) {
      return taken;
    }
    return byrule.has(id) ? completed : open;
  };
}, "simLooks");
export {
  simLooks
};
//# sourceMappingURL=simmarks.dev.js.map
