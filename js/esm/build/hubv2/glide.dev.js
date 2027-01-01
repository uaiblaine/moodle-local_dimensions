var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where the cards of the map and its view are while they go from one place to another: a card that was drawn goes from where it
 * was, and one that comes starts where the nearest card over it was. A card that is held stays where it is on the screen: the view
 * takes back what the card moves by, at every moment, whatever way the view is on besides. Where nobody pressed one it is the
 * current card, or that in the middle of what is seen: a change never leaves an empty map where cards were in sight.
 *
 * Pure: Jest pins it without a DOM. The frames are useglide.ts's.
 *
 * @module     local_dimensions/hubv2/glide
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const GLIDE = { arrangement: 320, branch: 200 };
const eased = /* @__PURE__ */ __name((part) => 1 - (1 - part) ** 3, "eased");
const samePlaces = /* @__PURE__ */ __name((one, other) => {
  for (const key in one) {
    const [was, now] = [one[key], other[key]];
    if (!now || was.x !== now.x || was.y !== now.y) {
      return false;
    }
  }
  for (const key in other) {
    if (!(key in one)) {
      return false;
    }
  }
  return true;
}, "samePlaces");
const startsOf = /* @__PURE__ */ __name((places, to, parentOf) => {
  let moves = false;
  const starts = Object.fromEntries(Object.keys(to).map((key) => {
    let over = key;
    while (over !== null && !(over in places)) {
      over = parentOf(over);
    }
    const { x, y } = over === null ? to[key] : places[over];
    moves ||= x !== to[key].x || y !== to[key].y;
    return [key, { x, y }];
  }));
  return moves ? starts : null;
}, "startsOf");
const pointBetween = /* @__PURE__ */ __name((from, to, at) => ({ x: from.x + (to.x - from.x) * at, y: from.y + (to.y - from.y) * at }), "pointBetween");
const between = /* @__PURE__ */ __name((from, to, at) => Object.fromEntries(Object.keys(from).map((key) => [key, pointBetween(from[key], to[key], at)])), "between");
const heldView = /* @__PURE__ */ __name(({ x, y, zoom }, from, to) => ({ x: x - (to.x - from.x) * zoom, y: y - (to.y - from.y) * zoom, zoom }), "heldView");
const viewBetween = /* @__PURE__ */ __name((from, to, at, held) => {
  if (at === 1 && !held) {
    return to;
  }
  const end = held ? heldView(to, held.to, held.from) : to;
  const view = { ...pointBetween(from, end, at), zoom: from.zoom + (end.zoom - from.zoom) * at };
  return held ? heldView(view, held.from, held.now) : view;
}, "viewBetween");
const middleOf = /* @__PURE__ */ __name(({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2 }), "middleOf");
const isSeen = /* @__PURE__ */ __name((box, sight) => {
  const { x, y } = middleOf(box);
  return x >= sight.x && x <= sight.x + sight.width && y >= sight.y && y <= sight.y + sight.height;
}, "isSeen");
const movedBetween = /* @__PURE__ */ __name((was, is) => {
  const placesIn = /* @__PURE__ */ __name((one, other) => {
    const [places, counts] = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
    one.forEach((over, key) => {
      if (other.get(key) === over) {
        places.set(key, counts.get(over) ?? 0);
        counts.set(over, (counts.get(over) ?? 0) + 1);
      }
    });
    return places;
  }, "placesIn");
  const [before, after] = [placesIn(was, is), placesIn(is, was)];
  return (key) => {
    for (let over = key; over !== null; over = was.get(over) ?? null) {
      if (is.has(over) && (!after.has(over) || before.get(over) !== after.get(over))) {
        return true;
      }
    }
    return false;
  };
}, "movedBetween");
const anchorOf = /* @__PURE__ */ __name((boxes, sight, current, moved) => {
  if (current !== null && !moved(current) && boxes[current] && isSeen(boxes[current], sight)) {
    return current;
  }
  const middle = middleOf(sight);
  let [nearest, least] = [null, Infinity];
  for (const key in boxes) {
    const box = boxes[key];
    const touches = box.x < sight.x + sight.width && box.x + box.width > sight.x && box.y < sight.y + sight.height && box.y + box.height > sight.y && !moved(key);
    const { x, y } = middleOf(box);
    const far = touches ? Math.hypot(x - middle.x, y - middle.y) : Infinity;
    if (far < least) {
      [nearest, least] = [key, far];
    }
  }
  return nearest;
}, "anchorOf");
const heirOf = /* @__PURE__ */ __name((key, boxes, to, parentOf, sight) => {
  const place = boxes[key];
  let over = key;
  while (over !== null && !(over in to)) {
    over = parentOf(over);
  }
  if (over === null || !place) {
    return null;
  }
  const own = boxes[over];
  const { x, y } = own && sight && isSeen(own, sight) ? own : place;
  return { key: over, start: { x, y } };
}, "heirOf");
export {
  GLIDE,
  anchorOf,
  between,
  eased,
  heirOf,
  heldView,
  isSeen,
  movedBetween,
  pointBetween,
  samePlaces,
  startsOf,
  viewBetween
};
//# sourceMappingURL=glide.dev.js.map
