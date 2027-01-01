var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What a simulation makes of the competency the panel describes, right under how it is completed: whether it is proficient in it
 * and by whom, how far its rule is, and, where the chain stops there, what shows what would come after.
 *
 * It is no live region: what a press led to was said as it was pressed.
 *
 * @module     local_dimensions/hubv2/SimPanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { signOf } from "./simmarks";
import SimSign from "./SimSign";
import { itsWords, plain } from "./simwords";
const FACTS = {
  marked: "hubv2_sim_factmarked",
  byrule: "hubv2_sim_isdone",
  stops: "hubv2_sim_factnot",
  lacks: "hubv2_sim_factnot",
  open: "hubv2_sim_factnot"
};
const SimPanel = /* @__PURE__ */ __name(({ labels, id, simulated: { sim, nameOf } }) => {
  const [sign, standing] = [signOf(sim, id), sim.standingOf(id)];
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", "data-region": "simulation", children: [
    /* @__PURE__ */ jsxDEV("h4", { className: "local-dimensions-hubv2-sectitle", children: labels.hubv2_sim_here }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/SimPanel.tsx",
      lineNumber: 52,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-mainfact local-dimensions-hubv2-simfact", children: [
      /* @__PURE__ */ jsxDEV(SimSign, { sign }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/SimPanel.tsx",
        lineNumber: 54,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("span", { children: labels[FACTS[sign]] }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/SimPanel.tsx",
        lineNumber: 54,
        columnNumber: 40
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/SimPanel.tsx",
      lineNumber: 53,
      columnNumber: 13
    }),
    standing ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", dir: "auto", children: plain(itsWords(labels, standing, nameOf)) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/SimPanel.tsx",
      lineNumber: 57,
      columnNumber: 17
    }) : null,
    sign === "stops" ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", children: labels.hubv2_sim_hint }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/SimPanel.tsx",
      lineNumber: 59,
      columnNumber: 33
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/SimPanel.tsx",
    lineNumber: 51,
    columnNumber: 9
  });
}, "SimPanel");
var SimPanel_default = SimPanel;
export {
  SimPanel_default as default
};
//# sourceMappingURL=SimPanel.dev.js.map
