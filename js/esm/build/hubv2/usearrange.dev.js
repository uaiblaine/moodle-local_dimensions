var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How the map is arranged, and what keeps it: for this visit on the page, and for the next one in the viewer's saved display.
 *
 * What a workspace starts with is what the one before it carried over (carry.ts), else what was chosen on this page since it was
 * loaded, else what the page came with, which is the saved one: a choice is saved a moment after it is made, and a tab that is
 * drawn again in that moment comes with the one before it. It is written as the lens is, by the write that follows the choice and
 * by no other (amd/src/central/preferences.js).
 *
 * The network of relations is a question somebody asks of the structure, and lasts for the visit: it is shown (`show`) and never
 * arranged (`arrange`), so nothing writes it, and what was chosen before it is what there is to go back to. A tab that is drawn
 * again brings it along with the view.
 *
 * @module     local_dimensions/hubv2/usearrange
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useMemo, useRef, useState } from "react";
import { load, notifyError } from "./amd";
import { isArrangement } from "./mapview";
let chosen = null;
const forgetArrangement = /* @__PURE__ */ __name(() => {
  chosen = null;
}, "forgetArrangement");
const useArrange = /* @__PURE__ */ __name((saved, carried, { some, drawn }) => {
  const kept = chosen ?? (isArrangement(saved) ? saved : "columns");
  const [wanted, setView] = useState(() => carried?.view ?? { arrangement: kept, only: null });
  const view = useMemo(() => some ? wanted : { arrangement: "columns", only: null }, [some, wanted]);
  const now = drawn ? view.arrangement : null;
  const nowRef = useRef(now);
  nowRef.current = now;
  const onboard = useCallback(() => nowRef.current === "board", []);
  const drawnNow = useCallback(() => nowRef.current, []);
  const arrange = useCallback((next) => {
    chosen = next;
    setView(({ only }) => ({ arrangement: next, only }));
    load("local_dimensions/central/preferences").then((preferences) => {
      preferences.saveDisplay({ structure: { arrangement: next } });
      return null;
    }).catch(notifyError);
  }, []);
  const way = now ?? "columns";
  return {
    chosen: wanted,
    view,
    board: way === "board",
    kept,
    drawn: now,
    way,
    footed: way !== "columns",
    onboard,
    drawnNow,
    show: setView,
    arrange
  };
}, "useArrange");
export {
  forgetArrangement,
  useArrange
};
//# sourceMappingURL=usearrange.dev.js.map
