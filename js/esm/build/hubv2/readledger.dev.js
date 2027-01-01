var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What is being read of the tree, by parent, whoever asked for it: a press, the next page of a row, the board, the way to a
 * competency. One parent's children are read by one of them at a time.
 *
 * Who asks for those that are on their way waits for that answer, and asks by themselves only where it did not bring what they
 * need. Two readers of one branch would each count from what was read as they asked: the first page of the one came after the
 * second of the other and took the later children out of the tree, with whoever was current among them.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/readledger
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const readLedger = /* @__PURE__ */ __name(() => {
  const out = /* @__PURE__ */ new Map();
  const hold = /* @__PURE__ */ __name((parents, read) => {
    const job = read().finally(() => parents.forEach((parent) => out.delete(parent)));
    const settled = job.catch(() => void 0);
    parents.forEach((parent) => out.set(parent, settled));
    return job;
  }, "hold");
  const ask = /* @__PURE__ */ __name((parent, there, read) => {
    const running = out.get(parent);
    return running ? running.then(() => there() ? void 0 : ask(parent, there, read)) : hold([parent], read);
  }, "ask");
  return {
    ask,
    hold,
    /**
     * Whether something is on its way.
     *
     * @param {number} parent The parent.
     * @returns {boolean} Whether it is.
     */
    isOut: /* @__PURE__ */ __name((parent) => out.has(parent), "isOut"),
    /**
     * Wait for it.
     *
     * @param {number} parent The parent.
     * @returns {Promise} Resolves once nothing is.
     */
    over: /* @__PURE__ */ __name((parent) => out.get(parent) ?? Promise.resolve(), "over")
  };
}, "readLedger");
export {
  readLedger
};
//# sourceMappingURL=readledger.dev.js.map
