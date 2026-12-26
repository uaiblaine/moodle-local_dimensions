var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the structures' list holds: the rows read so far, each once, and the numbers that go with them.
 *
 * A row acted on is changed in place and stays, even one that the server would no longer list, until the next reading: what
 * undoes it is on it, and so is the focus. So the rows are not a prefix of the server's list, and the next page starts from
 * what the server would list of them. A total that is not the one expected says that somebody else changed the list
 * meanwhile: the rows are then read again from the first, since a page would pass over one or repeat it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/structurelist
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const PAGE = 50;
const PAGE_MOST = 100;
const answers = /* @__PURE__ */ __name((list, asked) => list !== null && list.asked.text === asked.text && list.asked.withhidden === asked.withhidden && list.asked.currentid === asked.currentid, "answers");
const begin = /* @__PURE__ */ __name((asked, page) => ({ ...page, asked }), "begin");
const isListed = /* @__PURE__ */ __name((asked, item) => item.visible || asked.withhidden || item.id === asked.currentid, "isListed");
const nextFrom = /* @__PURE__ */ __name((list) => list.items.filter((item) => isListed(list.asked, item)).length, "nextFrom");
const left = /* @__PURE__ */ __name((list) => Math.max(0, list.total - nextFrom(list)), "left");
const rowCount = /* @__PURE__ */ __name((list) => list.items.length + left(list), "rowCount");
const grow = /* @__PURE__ */ __name((list, page) => {
  const known = new Set(list.items.map((item) => item.id));
  if (page.total !== list.total || page.items.length === 0 || page.items.some((item) => known.has(item.id))) {
    return null;
  }
  return { ...list, ...page, items: [...list.items, ...page.items] };
}, "grow");
const change = /* @__PURE__ */ __name((list, id, visible) => {
  const before = list.items.find((item) => item.id === id);
  if (!before || before.visible === visible) {
    return list;
  }
  const after = { ...before, visible };
  const more = visible ? -1 : 1;
  return {
    ...list,
    items: list.items.map((item) => item.id === id ? after : item),
    total: list.total + Number(isListed(list.asked, after)) - Number(isListed(list.asked, before)),
    hidden: list.hidden + more,
    hiddenmatching: list.hiddenmatching + more
  };
}, "change");
const unlistedMatches = /* @__PURE__ */ __name((list) => list.asked.text === "" || list.asked.withhidden ? 0 : Math.max(0, list.hiddenmatching - list.items.filter((item) => !item.visible && item.canmanage).length), "unlistedMatches");
const shownIn = /* @__PURE__ */ __name((asked, page) => page.items.find((item) => item.id === asked.currentid) ?? (asked.text === "" ? "gone" : null), "shownIn");
export {
  PAGE,
  PAGE_MOST,
  answers,
  begin,
  change,
  grow,
  left,
  nextFrom,
  rowCount,
  shownIn,
  unlistedMatches
};
//# sourceMappingURL=structurelist.dev.js.map
