var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * One thing at a time for whatever changes an order: a move, a step, a new competency put in its place.
 *
 * Core's steps have no lock around them and each counts from the order the one before left, so two of the workspace's own
 * running together would each spoil the other's count. A job waits for those before it. What opens a dialogue or writes
 * anything else does not queue: it waits for the lane to be empty, and reads what it needs only then.
 *
 * Emptying the lane is for a page the browser brings back from memory: core never settles a request the page left behind, so
 * the job that sent it would hold the lane for ever. Everything asked of it so far is answered null at once, and a job still
 * running learns from live() that nobody waits for it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/lane
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const createLane = /* @__PURE__ */ __name((onempty = () => void 0) => {
  let entries = [];
  let waiting = [];
  let generation = 0;
  const settle = /* @__PURE__ */ __name(() => {
    if (entries.length > 0) {
      return;
    }
    const told = waiting;
    waiting = [];
    onempty();
    told.forEach((go) => go());
  }, "settle");
  const leave = /* @__PURE__ */ __name((entry) => {
    if (entries[0] !== entry) {
      return;
    }
    entries.shift();
    entries[0]?.start();
    settle();
  }, "leave");
  const run = /* @__PURE__ */ __name((job, id) => new Promise((resolve, reject) => {
    const born = generation;
    const live = /* @__PURE__ */ __name(() => born === generation, "live");
    const start = /* @__PURE__ */ __name(() => {
      Promise.resolve().then(() => job(live)).then(resolve, reject).finally(() => leave(entry));
    }, "start");
    const drop = /* @__PURE__ */ __name(() => resolve(null), "drop");
    const entry = { id, start, drop };
    entries.push(entry);
    if (entries.length === 1) {
      start();
    }
  }), "run");
  const whenEmpty = /* @__PURE__ */ __name(() => entries.length === 0 ? Promise.resolve() : new Promise((resolve) => {
    waiting.push(resolve);
  }), "whenEmpty");
  const empty = /* @__PURE__ */ __name(() => {
    const dropped = entries;
    generation++;
    entries = [];
    dropped.forEach((entry) => entry.drop());
    if (dropped.length > 0) {
      settle();
    }
  }, "empty");
  const busy = /* @__PURE__ */ __name(() => entries.length > 0, "busy");
  const holds = /* @__PURE__ */ __name((id) => entries.some((entry) => entry.id === id), "holds");
  return { run, busy, holds, whenEmpty, empty };
}, "createLane");
export {
  createLane
};
//# sourceMappingURL=lane.dev.js.map
