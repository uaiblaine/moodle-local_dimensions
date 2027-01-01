var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Says how the map is arranged once somebody has chosen it, whatever they chose it by: the menu, a command, the view options.
 *
 * Its name and how many competencies there are go to the workspace's one live region, at once. What the board does not show, and
 * why its columns are no domains, is known only when it has been read: that goes to a region of its own, or it would take the place
 * of the first before that was heard. Each is said once for a choice, and never for the arrangement the page opened with.
 *
 * Of one branch alone the number is the branch's. Nobody knows it before all of it was read, as a board has it: it is said then,
 * with what the board does not show.
 *
 * @module     local_dimensions/hubv2/usearrangesaid
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import { fillCount } from "./strings";
import { ARRANGE_LABELS } from "./toolgroups";
const manyOf = /* @__PURE__ */ __name((labels, chosen, count) => chosen === "network" || count === null ? "" : `${fillCount(labels, "hubv2_competencies", count)}.`, "manyOf");
const useArrangeSaid = /* @__PURE__ */ __name((labels, { chosen, count, reading, note, told = false }, say) => {
  const said = useRef(chosen);
  const latest = useRef({ labels, count, say, told });
  latest.current = { labels, count, say, told };
  const [owed, setOwed] = useState(false);
  const [after, setAfter] = useState("");
  const uncounted = useRef(false);
  useEffect(() => {
    if (chosen === said.current) {
      return;
    }
    said.current = chosen;
    const now = latest.current;
    const many = manyOf(now.labels, chosen, now.count);
    if (!now.told) {
      now.say(`${now.labels[ARRANGE_LABELS[chosen]]}. ${many}`.trim());
    }
    uncounted.current = now.count === null;
    setOwed(true);
  }, [chosen]);
  const text = note?.text ?? "";
  useEffect(() => {
    if (owed && !reading) {
      setOwed(false);
      setAfter([uncounted.current ? manyOf(latest.current.labels, chosen, latest.current.count) : "", text].filter((words) => words !== "").join(" "));
    }
  }, [owed, reading, text, chosen]);
  return note?.waits ? note.text : after;
}, "useArrangeSaid");
export {
  useArrangeSaid
};
//# sourceMappingURL=usearrangesaid.dev.js.map
