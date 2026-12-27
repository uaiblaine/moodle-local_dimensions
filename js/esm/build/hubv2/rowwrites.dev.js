var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What is being written of one link: made, given another outcome, or removed.
 *
 * One request at a time for a link, so that two answers never cross. What is asked meanwhile waits, and only the last of it is
 * sent: a browser that changes a select at each press of an arrow sends two requests and not five. A removal takes the place of the
 * outcome that waited, and nothing is taken after it.
 *
 * A request nobody answered may still be carried out, over what is written after it. So what is stored is read before anything is
 * said of it, and once more after every later write of the same link (`doubt`).
 *
 * Pure: Jest pins it without a server.
 *
 * @module     local_dimensions/hubv2/rowwrites
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const IDLE = { out: null, next: null, told: null, doubt: false };
const isSame = /* @__PURE__ */ __name((one, other) => one.kind === other.kind && (one.kind !== "outcome" || one.value === other.value), "isSame");
const ask = /* @__PURE__ */ __name((writes, command) => {
  if (writes.out === null) {
    return { ...writes, out: command, told: null };
  }
  if (writes.out.kind === "remove" || writes.next?.kind === "remove") {
    return writes;
  }
  return { ...writes, next: isSame(writes.out, command) ? null : command, told: null };
}, "ask");
const judge = /* @__PURE__ */ __name((command, end, found) => {
  if (command.kind === "remove" && end.kind === "gone") {
    return { kind: "stored" };
  }
  if (end.kind === "refused" || end.kind === "gone") {
    return end;
  }
  if (!found) {
    return end.kind === "stored" ? end : { kind: "lost", read: false };
  }
  const islinked = found.linked;
  switch (command.kind) {
    case "link":
      return islinked ? { kind: "stored" } : { kind: "lost", read: true };
    case "remove":
      return islinked ? { kind: "lost", read: true } : { kind: "stored" };
    default:
      if (!islinked) {
        return { kind: "gone" };
      }
      return found.outcome === command.value ? { kind: "stored" } : { kind: "lost", read: true };
  }
}, "judge");
const toldOf = /* @__PURE__ */ __name((command, end) => {
  switch (end.kind) {
    case "refused":
      return { kind: "refused", words: end.words };
    case "lost":
      return { kind: "unknown", command, read: end.read };
    case "gone":
      return { kind: "gone" };
    default:
      return command.kind === "outcome" ? { kind: "saved" } : null;
  }
}, "toldOf");
const ended = /* @__PURE__ */ __name((writes, end) => {
  const command = writes.out;
  const doubt = writes.doubt || end.kind === "lost";
  const isover = end.kind === "gone" || end.kind === "stored" && command.kind === "remove" || end.kind === "refused" && command.kind === "link";
  return writes.next && !isover ? { out: writes.next, next: null, told: null, doubt } : { out: null, next: null, told: toldOf(command, end), doubt };
}, "ended");
const shownOutcome = /* @__PURE__ */ __name(({ out, next, told }, stored) => {
  const unread = told?.kind === "unknown" && !told.read ? told.command : null;
  const last = [next, out, unread].find((command) => command?.kind === "outcome");
  return last?.kind === "outcome" ? last.value : stored;
}, "shownOutcome");
const isUnsettled = /* @__PURE__ */ __name(({ next, told }) => next !== null || told?.kind === "unknown", "isUnsettled");
export {
  IDLE,
  ask,
  ended,
  isUnsettled,
  judge,
  shownOutcome
};
//# sourceMappingURL=rowwrites.dev.js.map
