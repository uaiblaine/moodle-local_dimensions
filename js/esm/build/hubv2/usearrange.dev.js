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
  const [wanted, setView] = useState(() => carried?.view ?? { arrangement: chosen ?? (isArrangement(saved) ? saved : "columns"), only: null });
  const view = useMemo(() => some ? wanted : { ...wanted, arrangement: "columns" }, [some, wanted]);
  const board = drawn && view.arrangement === "board";
  const boardRef = useRef(board);
  boardRef.current = board;
  const onboard = useCallback(() => boardRef.current, []);
  const arrange = useCallback((next) => {
    chosen = next;
    setView((current) => ({ ...current, arrangement: next }));
    load("local_dimensions/central/preferences").then((preferences) => {
      preferences.saveDisplay({ structure: { arrangement: next } });
      return null;
    }).catch(notifyError);
  }, []);
  return { chosen: wanted, view, board, drawn: drawn ? view.arrangement : null, onboard, show: setView, arrange };
}, "useArrange");
export {
  forgetArrangement,
  useArrange
};
//# sourceMappingURL=usearrange.dev.js.map
