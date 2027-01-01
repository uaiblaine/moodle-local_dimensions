var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The button that opens or closes a card's children: what it is called, which way it points, and where it stands. On a board
 * nothing closes, so one is there only for children that are not read, which come under it.
 *
 * It is on the card for as long as it can be pressed there (cardstep.opensOnCard()), and the current card's is in the toolbar at
 * the map's foot from then on.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/cardopens
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { opensOnCard } from "./cardstep";
import { cardCount } from "./graph";
import { fill, fillCount } from "./strings";
const chevron = /* @__PURE__ */ __name((expanded, rtl) => expanded !== rtl ? "fa-chevron-left" : "fa-chevron-right", "chevron");
const CHEVRON_UNDER = "fa-chevron-down";
const isOpenable = /* @__PURE__ */ __name(({ node, place, unread, expanded, top }) => node.haschildren && top !== true && (place === void 0 || unread === true && !expanded), "isOpenable");
const opensLabel = /* @__PURE__ */ __name((labels, { node, expanded, childcount }) => {
  const count = cardCount(node, childcount);
  const name = fill(labels[expanded ? "hubv2_collapse" : "hubv2_expand"], node.shortname);
  return count === null ? name : `${name}, ${fillCount(labels, "hubv2_children", count)}`;
}, "opensLabel");
const farOpens = /* @__PURE__ */ __name((labels, data, facts, toggle) => {
  const { step, coarse, rtl, onrow = false, busy } = facts;
  if (!data || !isOpenable(data) || busy || (data.place === "row" ? onrow : opensOnCard(step, coarse))) {
    return null;
  }
  return {
    label: opensLabel(labels, data),
    count: cardCount(data.node, data.childcount),
    expanded: data.expanded,
    icon: data.place === void 0 ? chevron(data.expanded, rtl) : CHEVRON_UNDER,
    /**
     * Open or close them.
     *
     * @returns {void}
     */
    run: /* @__PURE__ */ __name(() => toggle(data.node.id), "run")
  };
}, "farOpens");
export {
  CHEVRON_UNDER,
  chevron,
  farOpens,
  isOpenable,
  opensLabel
};
//# sourceMappingURL=cardopens.dev.js.map
