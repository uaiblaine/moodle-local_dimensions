var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What is written on the map of what a board does not show, and why its columns are what they are: a person who sees 104 of 2,001
 * has to be told so, and how to have the rest from where the board is seen; that it goes on past the map; and that the columns of a
 * structure with one domain are no domains. And what a screen reader is told of the
 * keys, which are not those of the tree where nothing closes.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/boardnote
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fillObject } from "./strings";
const briefOf = /* @__PURE__ */ __name((labels, some, cut, one) => some || cut && labels.hubv2_board_cut || (one ? labels.hubv2_board_onedomain_short : ""), "briefOf");
const boardNote = /* @__PURE__ */ __name((labels, { plan, held, shown, total, small = false, cut = false }) => {
  if (plan === null || plan.onedomain === null && !held && !cut) {
    return null;
  }
  const some = held && total !== null ? { shown: String(shown), total: String(total) } : null;
  return {
    text: [
      ...plan.onedomain === null ? [] : [labels.hubv2_board_onedomain],
      ...some ? [fillObject(labels.hubv2_board_some, some)] : [],
      // From where it is a crowd of blocks nobody opens one, and on a phone a third sentence would cover them.
      ...held && !cut ? [small ? labels.hubv2_board_held_small : labels.hubv2_board_held] : [],
      ...cut ? [labels.hubv2_board_cut] : []
    ].join(" "),
    brief: briefOf(labels, some ? fillObject(labels.hubv2_board_some_short, some) : "", cut, plan.onedomain !== null),
    waits: false
  };
}, "boardNote");
const waitNote = /* @__PURE__ */ __name((words) => words === "" ? null : { text: words, brief: "", waits: true }, "waitNote");
const PRESSES = { selects: "hubv2_a11y_select", pairs: "hubv2_a11y_choose", marks: "hubv2_a11y_mark" };
const walkWords = /* @__PURE__ */ __name((labels, drawn, press = null) => [{
  columns: `${labels.hubv2_a11y_node} ${labels.hubv2_a11y_blocks}`,
  board: labels.hubv2_a11y_board,
  network: labels.hubv2_a11y_network
}[drawn], labels[PRESSES[press ?? "selects"]]].join(" "), "walkWords");
export {
  boardNote,
  waitNote,
  walkWords
};
//# sourceMappingURL=boardnote.dev.js.map
