var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What is said in the place of children that are not read: how many the next page brings, that they are on their way, or that
 * they were lost. One answer for the tree's row and the map's card, on screen and in the item's name.
 *
 * @module     local_dimensions/hubv2/morewords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill, fillCount } from "./strings";
const moreWords = /* @__PURE__ */ __name((labels, unread, busy, pagesize) => {
  const { remaining, failed, of } = unread;
  const whole = remaining === 0;
  if (busy) {
    const line2 = whole ? fill(labels.hubv2_branch_opening, of) : labels["core:loading"];
    return { state: "busy", line: line2, action: "", name: line2 };
  }
  if (failed) {
    const line2 = whole ? fill(labels.hubv2_branch_failed, of) : labels.hubv2_more_failed;
    const action2 = labels.hubv2_insights_retry;
    return { state: "failed", line: line2, action: action2, name: `${line2} ${action2}` };
  }
  const line = fillCount(labels, "hubv2_outline_remaining", remaining);
  const action = fill(labels.hubv2_loadmore, String(Math.min(remaining, pagesize)));
  return { state: "more", line, action, name: `${action}, ${line}` };
}, "moreWords");
export {
  moreWords
};
//# sourceMappingURL=morewords.dev.js.map
