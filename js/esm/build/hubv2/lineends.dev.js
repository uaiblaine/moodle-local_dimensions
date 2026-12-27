var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Reading the ends of relations that the page does not have where it looked for them: what they are called, where they are now,
 * and which of them are gone.
 *
 * With them a competency known to be there is asked for as well: the reading service gives one answer for one that is gone and for
 * a structure that may not be read any more, and only the other's coming back tells the two apart.
 *
 * @module     local_dimensions/hubv2/lineends
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const BATCH = 50;
const readEnds = /* @__PURE__ */ __name(async (ids, witness, read) => {
  const batches = Array.from({ length: Math.ceil(ids.length / BATCH) }, (nothing, index) => ids.slice(index * BATCH, (index + 1) * BATCH));
  const ends = { found: /* @__PURE__ */ new Map(), gone: [], unread: false };
  await Promise.all(batches.map(async (batch) => {
    const answers = await read(witness === null ? batch : [...batch, witness]).catch(() => []);
    const missing = batch.filter((id, index) => {
      const answer = answers[index];
      if (answer?.found && answer.node) {
        ends.found.set(id, answer);
        return false;
      }
      return true;
    });
    if (witness !== null && answers[batch.length]?.found) {
      ends.gone.push(...missing);
    } else {
      ends.unread = ends.unread || missing.length > 0;
    }
  }));
  return ends;
}, "readEnds");
export {
  BATCH,
  readEnds
};
//# sourceMappingURL=lineends.dev.js.map
