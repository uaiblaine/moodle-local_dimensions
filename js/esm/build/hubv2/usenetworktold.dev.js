var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What is told of the network of relations, on the map and aloud: who is not on it and why, and how it is where it has no card.
 *
 * @module     local_dimensions/hubv2/usenetworktold
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { networkNote, stageNote, stageWords } from "./networkwords";
import { useSlowly } from "./useslowly";
const useNetworkTold = /* @__PURE__ */ __name((labels, network, { alone, current, nameOf }) => {
  const { stage, shown, total, centre, missing, retry } = network;
  const words = stageWords(labels, stage, alone);
  const slow = useSlowly(stage === "reading" ? words : "");
  if (stage !== "drawn") {
    const state = stage === "reading" ? slow : words;
    return { state, note: null, said: stageNote(state, stage) };
  }
  const why = current === null ? null : missing(current);
  const note = networkNote(labels, {
    shown,
    total,
    centre: centre === null ? null : nameOf(centre),
    retry,
    missing: current !== null && why ? { name: nameOf(current), why } : null
  });
  return { state: "", note, said: note };
}, "useNetworkTold");
export {
  useNetworkTold
};
//# sourceMappingURL=usenetworktold.dev.js.map
