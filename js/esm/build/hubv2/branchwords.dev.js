var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What is told of one branch that stands alone on the map: on it while it does, and as it ends, with the way back.
 *
 * Every way out of it is told here, in one sentence, whoever took it: what ends with a view of its own says so by the same rule
 * (mapview.viewFor() answers what gave way). What is told on the map is said as well.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/branchwords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill, fillObject } from "./strings";
import { ARRANGE_LABELS } from "./toolgroups";
const networkWords = /* @__PURE__ */ __name((labels, { how, whom, to = "columns" }) => {
  const arrangement = labels[ARRANGE_LABELS[to]];
  if (how === "parent") {
    return fill(labels.hubv2_network_noparent, arrangement);
  }
  if (whom === "") {
    return fill(labels.hubv2_network_ledroot, arrangement);
  }
  return fillObject(how === "both" ? labels.hubv2_network_ledboth : labels.hubv2_network_led, { arrangement, name: whom });
}, "networkWords");
const leftWords = /* @__PURE__ */ __name((labels, left) => {
  const { how, name, whom } = left;
  if (how === "network" || how === "both" || how === "parent") {
    return { text: networkWords(labels, left), back: labels.hubv2_network_back };
  }
  if (how === "gone") {
    return { text: fill(labels.hubv2_branch_gone, name), back: null };
  }
  return {
    text: how === "led" && whom !== "" ? fill(labels.hubv2_branch_led, whom) : labels.hubv2_branch_left,
    back: fill(labels.hubv2_branch_again, name),
    of: name
  };
}, "leftWords");
const aloneNote = /* @__PURE__ */ __name((labels, { outside, lost, findings }) => {
  if (lost !== "") {
    return fill(labels.hubv2_branch_failed, lost);
  }
  if (outside !== "") {
    return fill(labels.hubv2_branch_nothere, outside);
  }
  return findings ? findingsHere(labels, findings) : "";
}, "aloneNote");
const findingsHere = /* @__PURE__ */ __name((labels, { here, total }) => fillObject(labels.hubv2_branch_findings, { here: String(here), total: String(total) }), "findingsHere");
export {
  aloneNote,
  findingsHere,
  leftWords
};
//# sourceMappingURL=branchwords.dev.js.map
