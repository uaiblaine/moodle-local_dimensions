var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The mode in which a press marks a competency as if somebody had been rated proficient there: what each act does to the marks.
 *
 * It is one of what a press can mean besides selecting (linkmode.pressStep()), and the only one that pairs nobody: it has marks and
 * no first. Whoever sees the structure may mark, since nothing is written. Any competency takes a mark, with a rule or without, but
 * the one its own rule completes at that moment, where a mark would change nothing and silence would look like a fault.
 *
 * What follows from the marks is worked out from them at each drawing (simulation.ts), and never kept here.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/simmode
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill } from "./strings";
import { ROOT } from "./tree";
const simBegun = /* @__PURE__ */ __name((marks) => ({ mode: { kind: "simulate", marks, last: null }, does: { does: "simulating" } }), "simBegun");
const pressed = /* @__PURE__ */ __name((mode, id, { completed }) => {
  const { marks } = mode;
  if (id === ROOT) {
    return { mode, does: { does: "unmarked", why: "structure", id } };
  }
  const on = !marks.includes(id);
  if (on && completed?.(id, marks)) {
    return { mode, does: { does: "unmarked", why: "already", id } };
  }
  const mark = { id, on };
  return {
    mode: { ...mode, marks: on ? [...marks, id] : marks.filter((other) => other !== id), last: mark },
    does: { does: "marked", mark }
  };
}, "pressed");
const simStep = /* @__PURE__ */ __name((mode, act, facts) => {
  switch (act.act) {
    case "press":
      return pressed(mode, act.id, facts);
    case "clear":
      return mode.marks.length === 0 ? { mode, does: null } : { mode: { ...mode, marks: [], last: null }, does: { does: "cleared" } };
    case "gone": {
      const gone = act.ids ?? [];
      const marks = mode.marks.filter((id) => !gone.includes(id));
      return { mode: marks.length === mode.marks.length ? mode : { ...mode, marks, last: marks.length === 0 ? null : mode.last }, does: null };
    }
    case "back":
    case "end":
      return { mode: null, does: { does: "simulated" } };
    default:
      return { mode, does: null };
  }
}, "simStep");
const stillUnmarked = /* @__PURE__ */ __name(({ marks }, { id, why }, { completed }) => why === "structure" || completed?.(id, marks) === true, "stillUnmarked");
const WHY = { structure: "hubv2_sim_structure", already: "hubv2_sim_already" };
const unmarkedFor = /* @__PURE__ */ __name((labels, why, name) => fill(labels[WHY[why]], name), "unmarkedFor");
export {
  simBegun,
  simStep,
  stillUnmarked,
  unmarkedFor
};
//# sourceMappingURL=simmode.dev.js.map
