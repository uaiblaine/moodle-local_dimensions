var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the legend of a lens says, on the map or at the tree's foot, and what is announced once a lens is on.
 *
 * Every total is of the whole framework. An entry without one explains a look and counts nothing: the answer names the children
 * a points rule counts and not those of a rule of all children.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/legendview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { lensAction, specOf } from "./commands";
import {
  BUCKET_CLASSES,
  BUCKET_LABELS,
  BUCKET_REACH,
  LENS_LABELS,
  MARK_CLASSES,
  MARK_REACH,
  MEASURE_LABELS,
  relationsLegend,
  rulesLegend,
  usageLegend,
  usageNotice
} from "./lenses";
import { fill } from "./strings";
const NUMBER = { icon: "", dashed: false };
const LIST_LABELS = {
  usage: ["hubv2_lens_list_usage", "hubv2_lens_unusedlist"],
  rules: ["hubv2_lens_list_rules", "hubv2_lens_rulelist"],
  relations: ["hubv2_lens_list_relations", "hubv2_lens_pairs"]
};
const listing = /* @__PURE__ */ __name((labels, lens, count) => {
  const [button, title] = LIST_LABELS[lens];
  return { label: labels[button], title: fill(labels[title], String(count)), count };
}, "listing");
const usageBody = /* @__PURE__ */ __name((labels, index, measure) => {
  const lines = usageLegend(index, measure);
  const unused = lines.find((line) => line.bucket === "unused")?.count ?? 0;
  return {
    entries: lines.map(({ bucket, count }) => ({
      key: bucket,
      swatch: BUCKET_CLASSES[bucket],
      reach: BUCKET_REACH[bucket],
      line: null,
      label: labels[BUCKET_LABELS[bucket]],
      count,
      row: bucket === "unused" ? { icon: "", dashed: true } : NUMBER
    })),
    notice: usageNotice(labels, index.answer.usagelevel),
    list: unused > 0 ? listing(labels, "usage", unused) : null
  };
}, "usageBody");
const rulesBody = /* @__PURE__ */ __name((labels, index, drawn) => {
  const total = index.answer.rules.length;
  if (total === 0) {
    return { entries: [], notice: labels.hubv2_lens_rules_empty, list: null };
  }
  const counts = rulesLegend(index);
  return {
    entries: [
      {
        key: "fire",
        swatch: MARK_CLASSES.ruled,
        reach: MARK_REACH.ruled,
        line: null,
        label: labels.hubv2_lens_rule_with,
        count: counts.fire,
        row: { icon: "fa-diagram-project", dashed: false }
      },
      {
        key: "cannotfire",
        swatch: MARK_CLASSES.cannotfire,
        reach: MARK_REACH.cannotfire,
        line: null,
        label: labels.hubv2_lens_rule_cannotfire,
        count: counts.cannotfire,
        row: { icon: "fa-triangle-exclamation", dashed: false }
      },
      {
        key: "counted",
        swatch: MARK_CLASSES.counted,
        reach: MARK_REACH.counted,
        line: drawn === "columns" ? "solid" : null,
        label: labels.hubv2_lens_rule_counts,
        count: null,
        row: null
      },
      {
        key: "without",
        swatch: MARK_CLASSES.quiet,
        reach: MARK_REACH.quiet,
        line: null,
        label: labels.hubv2_lens_rule_without,
        count: counts.without,
        row: NUMBER
      }
    ],
    notice: "",
    list: listing(labels, "rules", total)
  };
}, "rulesBody");
const relationsBody = /* @__PURE__ */ __name((labels, index, away, drawn) => {
  const total = index.answer.pairs.length;
  if (total === 0) {
    return { entries: [], notice: labels.hubv2_lens_pairs_empty, list: null };
  }
  const counts = relationsLegend(index);
  return {
    entries: [
      {
        key: "related",
        swatch: MARK_CLASSES.related,
        reach: MARK_REACH.related,
        line: null,
        label: labels.hubv2_lens_related,
        count: counts.related,
        row: { icon: "fa-share-nodes", dashed: false }
      },
      { key: "pairs", swatch: "", reach: 0, line: "dashed", label: labels.hubv2_lens_pairline, count: total, row: null },
      // How many lines that is says nothing: one may stand for several pairs.
      ...away ? [{
        key: "away",
        swatch: "",
        reach: 0,
        line: "dotted",
        label: labels.hubv2_lens_pairaway,
        count: null,
        row: null
      }] : [],
      {
        key: "unrelated",
        swatch: MARK_CLASSES.quiet,
        reach: MARK_REACH.quiet,
        line: null,
        label: labels.hubv2_lens_unrelated,
        count: counts.unrelated,
        row: NUMBER
      }
    ],
    notice: drawn === "board" ? labels.hubv2_board_lines : "",
    list: listing(labels, "relations", total)
  };
}, "relationsBody");
const NOTHING = { entries: [], notice: "", list: null };
const bodyOf = /* @__PURE__ */ __name((labels, lens, index, measure, away, drawn) => {
  if (lens === "usage") {
    return usageBody(labels, index, measure);
  }
  return lens === "rules" ? rulesBody(labels, index, drawn) : relationsBody(labels, index, away, drawn);
}, "bodyOf");
const statusOf = /* @__PURE__ */ __name((state) => {
  if (state.status === "failed") {
    return "failed";
  }
  return state.index ? "ready" : "reading";
}, "statusOf");
const lensLegend = /* @__PURE__ */ __name((labels, lens, state, measure, away = false, drawn = "columns") => {
  if (lens === "none") {
    return null;
  }
  const measured = lens === "usage" && state.index?.answer.usagelevel !== "none";
  const title = labels[measured ? MEASURE_LABELS[measure] : LENS_LABELS[lens]];
  return {
    title,
    about: measured ? fill(labels.hubv2_lens_usageof, title) : "",
    ...state.index ? bodyOf(labels, lens, state.index, measure, away, drawn) : NOTHING,
    status: statusOf(state)
  };
}, "lensLegend");
const listsNothing = /* @__PURE__ */ __name((index, view) => index !== null && !view?.list, "listsNothing");
const legendSaid = /* @__PURE__ */ __name((labels, lens, view) => {
  const entries = (view?.entries ?? []).filter((entry) => entry.count !== null).map((entry) => `${entry.label}: ${entry.count}`).join(", ");
  return [labels[specOf(lensAction(lens)).label], view?.about ?? "", entries, view?.notice ?? ""].filter((part) => part !== "").join(". ");
}, "legendSaid");
export {
  legendSaid,
  lensLegend,
  listsNothing
};
//# sourceMappingURL=legendview.dev.js.map
