var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * A competency of the open template dragged by its row to another place of the plan, with the mouse.
 *
 * How a press becomes a drag, what a release means and what the edges do are the tree's (usetreedrag.ts). What is this list's is
 * here: who may drag, which is asked of the command that *Move to position* is; what waits, which is a row while anything of its
 * template is being written; and that a place between two rows is asked for as that command asks: by the one whose place is taken.
 *
 * All that is drawn is for the eye, and the command is the way for whoever uses no mouse.
 *
 * @module     local_dimensions/plans/RowDrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useMemo, useRef } from "react";
import DragLayer from "../hubv2/DragLayer";
import { fillObject } from "../hubv2/strings";
import { useTreeDrag } from "../hubv2/usetreedrag";
import { actionState, competencyItem } from "./commands";
import { bandOf } from "./CompetencyRow";
const orderOf = /* @__PURE__ */ __name(({ plans, writes, working, covered, say }) => {
  const held = /* @__PURE__ */ __name(() => plans.laneOf(plans.now().detail.id).busy(), "held");
  return {
    covered,
    say,
    held,
    working: working && held(),
    /**
     * Put a competency where another one is.
     *
     * @param {number} competency The competency.
     * @param {number} other The other one.
     * @returns {void}
     */
    place: /* @__PURE__ */ __name((competency, other) => writes.moveTo(competency, other, true), "place")
  };
}, "orderOf");
const nothing = /* @__PURE__ */ __name(() => void 0, "nothing");
const NOBODY = [];
const takenBy = /* @__PURE__ */ __name((ids, competency, { after, before }) => {
  const down = after !== null && ids.indexOf(after) > ids.indexOf(competency);
  return down ? after : before;
}, "takenBy");
const placeWords = /* @__PURE__ */ __name((labels, target) => target.kind === "place" ? fillObject(
  labels.hubplans_drag_at,
  { at: String(Number(target.place.position) + 1), of: String(target.total) }
) : "", "placeWords");
const useRowDrag = /* @__PURE__ */ __name(({ labels, drawn, pane, rtl, order, describe }) => {
  const { detail, waiting } = drawn;
  const { competencies } = detail;
  const ids = useMemo(() => waiting ? NOBODY : competencies.map(({ id }) => id), [waiting, competencies]);
  const offered = ids.length > 0 && actionState("moveto", competencyItem(detail, ids[0])) === "enabled";
  const layer = useRef(null);
  const host = useRef(null);
  const { dragged, barred, press, place } = useTreeDrag(pane, layer, host, ids, order.working);
  host.current = {
    flat: ids,
    rtl,
    /**
     * What keeps a row from being dragged now.
     *
     * @returns {string|null} Which, or null.
     */
    bar: /* @__PURE__ */ __name(() => {
      if (!offered || order.covered()) {
        return "silent";
      }
      return order.held() ? "moves" : null;
    }, "bar"),
    /**
     * Give the row the focus, which it keeps wherever it lands. What was said last goes, or the same words would not be read
     * again.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    began: /* @__PURE__ */ __name((id) => {
      order.say("");
      pane.current?.querySelector(`[data-key="${id}"]`)?.focus({ preventScroll: true });
    }, "began"),
    ended: nothing,
    select: describe,
    /**
     * Put the row where it was let go of, unless something opened over the page, or is being written, by then.
     *
     * @param {number} id The competency.
     * @param {object} where Between which two.
     * @returns {void}
     */
    drop: /* @__PURE__ */ __name((id, where) => {
      const other = takenBy(ids, id, where);
      if (other !== null && !order.covered() && !order.held()) {
        order.place(id, other);
      }
    }, "drop"),
    /**
     * Say that the drag was given up.
     *
     * @returns {void}
     */
    cancelled: /* @__PURE__ */ __name(() => order.say(labels.hubv2_movecancelled), "cancelled")
  };
  const source = competencies.find(({ id }) => id === dragged?.id);
  const follows = /* @__PURE__ */ __name(() => {
    if (dragged && source) {
      return /* @__PURE__ */ jsxDEV(
        DragLayer,
        {
          labels,
          layerRef: layer,
          place,
          refused: false,
          copy: { name: source.shortname, band: bandOf(source.bgcolor), children: 0 },
          words: placeWords(labels, dragged.target)
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/plans/RowDrag.tsx",
          lineNumber: 211,
          columnNumber: 20
        }
      );
    }
    return barred ? /* @__PURE__ */ jsxDEV(
      DragLayer,
      {
        labels,
        layerRef: layer,
        place,
        refused: false,
        copy: null,
        words: labels.hubv2_moving
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/RowDrag.tsx",
        lineNumber: 215,
        columnNumber: 25
      }
    ) : null;
  }, "follows");
  return {
    dragged: dragged?.id ?? null,
    line: dragged?.target.kind === "place" ? dragged.target.line?.row ?? null : null,
    offered,
    press,
    layer: follows()
  };
}, "useRowDrag");
export {
  orderOf,
  takenBy,
  useRowDrag
};
//# sourceMappingURL=RowDrag.dev.js.map
