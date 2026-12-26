var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How the keyboard walks a list of a popover: the context's, one button a row, and the structures', whose rows have their own
 * buttons after the name.
 *
 * The list is a grid with one Tab stop: a screen reader keeps the arrows for itself in a list of buttons, and hands them on in
 * a grid. Down and Up change the row and stay in the column, on the name where the row has no such button; the arrows sideways
 * walk a row's own buttons, the other way round in a page written right to left. Nothing wraps: the list may be a page of many.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/pickgrid
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const enterGrid = /* @__PURE__ */ __name((rows, key) => key.key === "ArrowDown" && !key.altKey && rows > 0 ? { row: 0, column: 0 } : null, "enterGrid");
const gridStep = /* @__PURE__ */ __name((widths, at, key, rtl) => {
  if (key.altKey || key.ctrlKey || key.metaKey || key.shiftKey) {
    return null;
  }
  const inRow = /* @__PURE__ */ __name((row) => ({ to: "cell", cell: { row, column: at.column < widths[row] ? at.column : 0 } }), "inRow");
  const last = widths.length - 1;
  const forward = rtl ? "ArrowLeft" : "ArrowRight";
  switch (key.key) {
    case "ArrowDown":
      return inRow(Math.min(at.row + 1, last));
    case "ArrowUp":
      return at.row === 0 ? { to: "search" } : inRow(at.row - 1);
    case "Home":
      return inRow(0);
    case "End":
      return inRow(last);
    case "ArrowLeft":
    case "ArrowRight": {
      const column = at.column + (key.key === forward ? 1 : -1);
      return { to: "cell", cell: { row: at.row, column: Math.max(0, Math.min(column, widths[at.row] - 1)) } };
    }
    default:
      return null;
  }
}, "gridStep");
export {
  enterGrid,
  gridStep
};
//# sourceMappingURL=pickgrid.dev.js.map
