var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What is written on the map of who is not on the network of relations, and why, and what stands in its place where there is none:
 * nobody is related, the relations are being read, or they could not be. "None" is said of an answer alone.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/networkwords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill, fillObject } from "./strings";
const WHY = {
  unrelated: "hubv2_network_nothere",
  outside: "hubv2_branch_nothere",
  far: "hubv2_network_notnear"
};
const networkNote = /* @__PURE__ */ __name((labels, { shown, total, centre, missing, retry }) => {
  const some = centre === null ? null : { shown: String(shown), total: String(total), name: centre };
  const parts = [
    ...some ? [fillObject(labels.hubv2_network_some, some)] : [],
    ...missing ? [fill(labels[WHY[missing.why]], missing.name)] : [],
    ...retry ? [labels.hubv2_network_somelost] : []
  ];
  if (parts.length === 0) {
    return null;
  }
  return {
    text: parts.join(" "),
    // Folded it says the nearest thing to what the person just did.
    brief: retry ? "" : missing && labels.hubv2_network_nothere_short || (some ? fillObject(labels.hubv2_board_some_short, some) : ""),
    waits: false,
    ...retry ? { again: { words: labels.hubv2_insights_retry, run: retry } } : {}
  };
}, "networkNote");
const stageWords = /* @__PURE__ */ __name((labels, stage, alone) => ({
  off: "",
  drawn: "",
  reading: labels.hubv2_network_reading,
  lost: labels.hubv2_network_failed,
  none: alone ? labels.hubv2_network_nonehere : labels.hubv2_network_none
})[stage], "stageWords");
const stageNote = /* @__PURE__ */ __name((words, stage) => words === "" ? null : { text: words, brief: "", waits: stage === "reading" }, "stageNote");
export {
  networkNote,
  stageNote,
  stageWords
};
//# sourceMappingURL=networkwords.dev.js.map
