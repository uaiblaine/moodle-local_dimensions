var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The network of relations: who is on it, and where each stands.
 *
 * On it are the competencies that are related to another, whatever the tree has open, and no parent. What relations join is a
 * group, and a group is laid in columns: in the middle whoever has the most relations, and everybody else as many columns away
 * as they are steps away, or fewer where a long group is folded. What the group falls into without its middle goes whole to one
 * side or the other. A relation joins two competencies that are as many steps away or one step apart, and two on different
 * sides are never related, or they would be of one part: so a line stays in its column or goes to the next one, and runs under
 * no card.
 *
 * Everybody sees the same drawing of the same relations. Whatever has no order of its own takes the structure's, never the one the
 * relations came in, and only what every engine works out alike is used: + - * /, Math.sqrt() and comparisons.
 *
 * It has no direction, so nothing of it is mirrored in a language written from right to left.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/network
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { competencyKey } from "./graph";
import { CARD, GRID } from "./layout";
import { pairName, pairOf } from "./relationlines";
const NETWORK_MAX = 120;
const NETWORK = {
  width: CARD.width,
  height: 88,
  column: GRID.columnWidth,
  row: GRID.rowHeight,
  across: 96,
  down: 72,
  shape: 1.6
};
const PASSES = 8;
const LONGEST = 7;
const eachOnce = /* @__PURE__ */ __name((pairs) => [...new Map(pairs.filter(([a, b]) => a !== b).map((pair) => [pairName(...pair), pairOf(...pair)])).values()], "eachOnce");
const neighboursOf = /* @__PURE__ */ __name((ids, pairs) => {
  const place = new Map(ids.map((id, index) => [id, index]));
  const others = new Map(ids.map((id) => [id, []]));
  pairs.filter((pair) => pair.every((id) => place.has(id))).forEach(([a, b]) => {
    others.get(a).push(b);
    others.get(b).push(a);
  });
  others.forEach((list) => list.sort((one, other) => place.get(one) - place.get(other)));
  return others;
}, "neighboursOf");
const stepsFrom = /* @__PURE__ */ __name((start, neighbours, may = () => true) => {
  const seen = /* @__PURE__ */ new Set([start]);
  const steps = [];
  for (let front = [start]; front.length > 0; ) {
    steps.push(front);
    const next = [];
    front.forEach((id) => neighbours.get(id)?.forEach((other) => {
      if (!seen.has(other) && may(other)) {
        seen.add(other);
        next.push(other);
      }
    }));
    front = next;
  }
  return steps;
}, "stepsFrom");
const groupsOf = /* @__PURE__ */ __name((ids, neighbours) => {
  const groupof = /* @__PURE__ */ new Map();
  const groups = [];
  ids.forEach((id) => {
    if (!groupof.has(id)) {
      const group = [];
      groups.push(group);
      stepsFrom(id, neighbours).flat().forEach((other) => groupof.set(other, group));
    }
    groupof.get(id)?.push(id);
  });
  return groups;
}, "groupsOf");
const byWay = /* @__PURE__ */ __name((one, other) => {
  const at = one.findIndex((id, index) => id !== other[index]);
  return at < 0 || at >= other.length ? one.length - other.length : one[at] - other[at];
}, "byWay");
const nearestTo = /* @__PURE__ */ __name((centre, groups, neighbours, wayTo) => {
  const way = wayTo(centre);
  const common = new Map(groups.map((group) => [group, group.reduce((most, id) => {
    const other = wayTo(id);
    const parts = way.findIndex((above, index) => above !== other[index]);
    return Math.max(most, parts < 0 ? way.length : parts);
  }, 0)]));
  const own = groups.find((group) => group.includes(centre));
  const others = groups.filter((group) => group !== own).sort((one, other) => common.get(other) - common.get(one));
  const steps = new Map(stepsFrom(centre, neighbours).flatMap((step, away) => step.map((id) => [id, away])));
  const drawn = new Set([...own].sort((one, other) => steps.get(one) - steps.get(other)).slice(0, NETWORK_MAX));
  others.forEach((group) => {
    if (drawn.size + group.length <= NETWORK_MAX) {
      group.forEach((id) => drawn.add(id));
    }
  });
  return drawn;
}, "nearestTo");
const networkItems = /* @__PURE__ */ __name((pairs, above, { only, centre }) => {
  const wayTo = /* @__PURE__ */ __name((id) => [...above.get(id) ?? [], id], "wayTo");
  const isInside = /* @__PURE__ */ __name((id) => only === null || wayTo(id).includes(only), "isInside");
  const all = eachOnce(pairs);
  const ways = new Map(all.filter((pair) => pair.some(isInside)).flat().map((id) => [id, wayTo(id)]));
  const related = [...ways.keys()].sort((one, other) => byWay(ways.get(one), ways.get(other)));
  const neighbours = neighboursOf(related, all);
  const isWhole = related.length <= NETWORK_MAX;
  const middle = centre !== null && ways.has(centre) ? centre : related[0];
  const drawn = isWhole ? new Set(related) : nearestTo(middle, groupsOf(related, neighbours), neighbours, wayTo);
  const ids = related.filter((id) => drawn.has(id));
  const between = all.filter(([a, b]) => drawn.has(a) && drawn.has(b));
  return {
    ids,
    groups: groupsOf(ids, neighboursOf(ids, between)),
    pairs: between,
    outside: new Set(ids.filter((id) => !isInside(id))),
    shown: ids.length,
    total: related.length,
    centre: isWhole ? null : middle
  };
}, "networkItems");
const foldedBy = /* @__PURE__ */ __name((steps, most) => {
  const columns = [];
  steps.forEach((step) => {
    const last = columns[columns.length - 1];
    if (last && last.flat().length + step.length <= most) {
      last.push(step);
    } else {
      columns.push([step]);
    }
  });
  return columns.map((column, index) => index % 2 === 0 ? column : column.reverse());
}, "foldedBy");
const columnsOf = /* @__PURE__ */ __name((group, neighbours) => {
  const count = /* @__PURE__ */ __name((id) => neighbours.get(id).length, "count");
  const middle = group.reduce((most, id) => count(id) > count(most) ? id : most);
  const taken = /* @__PURE__ */ new Set();
  const parts = [];
  neighbours.get(middle).forEach((id) => {
    if (!taken.has(id)) {
      const part = stepsFrom(id, neighbours, (other) => other !== middle).flat();
      part.forEach((other) => taken.add(other));
      parts.push(part);
    }
  });
  const [atend, atstart] = [/* @__PURE__ */ new Set(), /* @__PURE__ */ new Set()];
  parts.sort((one, other) => other.length - one.length).forEach((part) => {
    const side = atend.size <= atstart.size ? atend : atstart;
    part.forEach((id) => side.add(id));
  });
  const place = new Map(group.map((id, index) => [id, index]));
  const [end, start] = [atend, atstart].map((side) => stepsFrom(middle, neighbours, (id) => side.has(id)).slice(1).map((step) => step.sort((one, other) => place.get(one) - place.get(other))));
  for (let most = 0; ; most++) {
    const [after, before] = [foldedBy(end, most), foldedBy(start, most)];
    const columns = [...before.reverse(), [[middle]], ...after];
    const tallest = columns.reduce((tall, column) => Math.max(tall, column.flat().length), 0);
    if (columns.length <= Math.max(LONGEST, tallest)) {
      return { columns, middle: before.length };
    }
  }
}, "columnsOf");
const inOrder = /* @__PURE__ */ __name(({ columns, middle }, neighbours) => {
  const laid = columns.map((column) => column.map((step) => [...step]));
  const stepof = new Map(laid.flat().flatMap((step) => step.map((id) => [id, step])));
  const height = /* @__PURE__ */ new Map();
  const settle = /* @__PURE__ */ __name((column) => {
    const ids = column.flat();
    ids.forEach((id, row) => height.set(id, row - (ids.length - 1) / 2));
  }, "settle");
  laid.forEach(settle);
  const order = laid.map((column, index) => index).sort((one, other) => Math.abs(one - middle) - Math.abs(other - middle));
  for (let pass = 0; pass < PASSES; pass++) {
    (pass % 2 === 0 ? order : [...order].reverse()).forEach((index) => laid[index].forEach((step) => {
      const mean = new Map(step.map((id) => {
        const others = neighbours.get(id).filter((other) => stepof.get(other) !== step);
        const sum = others.reduce((total, other) => total + height.get(other), 0);
        return [id, others.length > 0 ? sum / others.length : height.get(id)];
      }));
      step.sort((one, other) => mean.get(one) - mean.get(other));
      settle(laid[index]);
    }));
  }
  return laid.map((column) => column.flat());
}, "inOrder");
const networkLayout = /* @__PURE__ */ __name((ids, pairs) => {
  const neighbours = neighboursOf(ids, eachOnce(pairs));
  const groups = groupsOf(ids, neighbours).map((group) => {
    const columns = inOrder(columnsOf(group, neighbours), neighbours);
    const tallest = columns.reduce((most, column) => Math.max(most, column.length), 0);
    return {
      columns,
      tallest,
      width: (columns.length - 1) * NETWORK.column + NETWORK.width,
      height: (tallest - 1) * NETWORK.row + NETWORK.height
    };
  });
  const area = groups.reduce((sum, { width, height }) => sum + (width + NETWORK.across) * (height + NETWORK.down), 0);
  const wide = groups.reduce((most, { width }) => Math.max(most, width), Math.sqrt(area * NETWORK.shape));
  const boxes = {};
  let [x, y, tall] = [0, 0, 0];
  groups.forEach(({ columns, tallest, width, height }) => {
    if (x > 0 && x + width > wide) {
      [x, y, tall] = [0, y + tall + NETWORK.down, 0];
    }
    columns.forEach((column, across) => column.forEach((id, row) => {
      boxes[competencyKey(id)] = {
        x: x + across * NETWORK.column,
        y: y + (row + (tallest - column.length) / 2) * NETWORK.row,
        width: NETWORK.width,
        height: NETWORK.height
      };
    }));
    x += width + NETWORK.across;
    tall = Math.max(tall, height);
  });
  return { boxes, columns: groups.map(({ columns }) => columns) };
}, "networkLayout");
export {
  NETWORK,
  NETWORK_MAX,
  networkItems,
  networkLayout
};
//# sourceMappingURL=network.dev.js.map
