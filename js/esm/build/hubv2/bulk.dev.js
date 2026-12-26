var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the bulk dock's three actions decide before they ask the server: which competencies an action acts on, in
 * which order, what the appearance window sends, what the delete confirmation says, and the words of each outcome. What runs
 * them is usebulkruns.ts.
 *
 * A move and a delete act on the picked competencies none of whose ancestors is picked too (topmost): core moves and
 * deletes a competency with its descendants, so a descendant would move twice or be deleted with its ancestor. The
 * order is the tree's (depth first, the server's sort), so the same set always runs in the same order. The server
 * decides every write again; these decisions only keep the dock from asking what it knows core refuses.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/bulk
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { normalise } from "./contrast";
import { blockedReasons } from "./deletion";
import { isRefusal } from "./moves";
import { fill, fillCount, fillObject } from "./strings";
import { ROOT, ancestors, isWithin } from "./tree";
const BULK_MAX = 200;
const PREVIEW_NAMES = 5;
const APPEARANCE_FIELDS = ["bgcolor", "textcolor", "tag1", "tag2", "type"];
const FIELD_LABELS = {
  bgcolor: "custombgcolor",
  textcolor: "customtextcolor",
  tag1: "tag1",
  tag2: "tag2",
  type: "type"
};
const COLOUR_FIELDS = ["bgcolor", "textcolor"];
const appearancePayload = /* @__PURE__ */ __name((choices) => {
  const entries = [];
  for (const name of APPEARANCE_FIELDS) {
    const choice = choices[name];
    if (choice.mode === "clear") {
      entries.push({ name, action: "clear", value: "" });
    } else if (choice.mode === "set") {
      const value = COLOUR_FIELDS.includes(name) ? normalise(choice.value) : choice.value;
      if (value === "") {
        return null;
      }
      entries.push({ name, action: "set", value });
    }
  }
  return entries;
}, "appearancePayload");
const treeOrder = /* @__PURE__ */ __name((tree) => {
  const ids = [];
  const walk = /* @__PURE__ */ __name((parent) => {
    (tree.branches[parent]?.ids ?? []).forEach((id) => {
      if (tree.nodes[id]) {
        ids.push(id);
        walk(id);
      }
    });
  }, "walk");
  walk(ROOT);
  return ids;
}, "treeOrder");
const topmost = /* @__PURE__ */ __name((tree, ids) => {
  const picked = new Set(ids);
  return treeOrder(tree).filter((id) => picked.has(id) && !ancestors(tree, id).some((above) => picked.has(above)));
}, "topmost");
const pickedWithin = /* @__PURE__ */ __name((tree, ids, id) => ids.filter((other) => isWithin(tree, other, id)), "pickedWithin");
const movePlan = /* @__PURE__ */ __name((tree, ids, target) => {
  const subjects = topmost(tree, ids);
  return {
    move: subjects.filter((id) => tree.nodes[id].parentid !== target),
    skipped: subjects.filter((id) => tree.nodes[id].parentid === target)
  };
}, "movePlan");
const preview = /* @__PURE__ */ __name((names) => ({ shown: names.slice(0, PREVIEW_NAMES), more: Math.max(0, names.length - PREVIEW_NAMES) }), "preview");
const deletionSummary = /* @__PURE__ */ __name((labels, checks) => {
  const summary = { allowed: [], descendants: 0, refused: [], parentrule: false };
  checks.forEach(({ id, name, check }) => {
    if (check && check.candelete) {
      summary.allowed.push(id);
      summary.descendants += check.descendants;
      summary.parentrule = summary.parentrule || check.parenthasrule;
    } else {
      summary.refused.push({ id, name, reasons: check ? blockedReasons(labels, check) : [] });
    }
  });
  return summary;
}, "deletionSummary");
const isSameLoss = /* @__PURE__ */ __name((asked, now) => asked.descendants === now.descendants && asked.parentrule === now.parentrule && asked.allowed.length === now.allowed.length && asked.allowed.every((id) => now.allowed.includes(id)), "isSameLoss");
const dockCount = /* @__PURE__ */ __name((labels, count, hidden) => {
  const picked = fillCount(labels, "hubv2_bulk_selected", count);
  return hidden > 0 ? `${picked} ${fillCount(labels, "hubv2_bulk_notshown", hidden)}` : picked;
}, "dockCount");
const appearanceOutcome = /* @__PURE__ */ __name((labels, changed, names) => {
  if (changed === 0) {
    return labels.hubv2_bulk_appearance_none;
  }
  if (names.length !== 1) {
    return fillCount(labels, "hubv2_bulk_appearance_done", changed);
  }
  const template = changed === 1 ? labels.hubv2_bulk_appearance_done_field_one : labels.hubv2_bulk_appearance_done_field;
  return fillObject(template, { field: labels[FIELD_LABELS[names[0]]], count: String(changed) });
}, "appearanceOutcome");
const moveOutcome = /* @__PURE__ */ __name((labels, result) => {
  const parts = [fillCount(labels, "hubv2_bulk_move_done", result.moved)];
  if (result.along > 0) {
    parts.push(fillCount(labels, "hubv2_bulk_move_went", result.along));
  }
  if (result.astray > 0) {
    parts.push(fillCount(labels, "hubv2_bulk_move_astray", result.astray));
  }
  if (result.skipped > 0) {
    parts.push(fillCount(labels, "hubv2_bulk_move_skipped", result.skipped));
  }
  if (result.refused) {
    const { name, reason } = result.refused;
    if (reason) {
      parts.push(fillObject(labels.hubv2_bulk_move_refused, { name, reason }));
    } else {
      parts.push(fill(reason === null ? labels.hubv2_move_unknown : labels.hubv2_move_not, name));
    }
    if (result.left > 0) {
      parts.push(fillCount(labels, "hubv2_bulk_move_left", result.left));
    }
  }
  return parts.join(" ");
}, "moveOutcome");
const deleteEach = /* @__PURE__ */ __name(async (ids, remove, ondeleted) => {
  const run = { deleted: [], refused: [], lost: null, left: [] };
  for (const [index, id] of ids.entries()) {
    try {
      if (await remove(id) === false) {
        run.refused.push(id);
        continue;
      }
    } catch (error) {
      if (isRefusal(error)) {
        run.refused.push(id);
        continue;
      }
      return { ...run, lost: id, left: ids.slice(index + 1) };
    }
    run.deleted.push(id);
    ondeleted(id);
  }
  return run;
}, "deleteEach");
const deleteOutcome = /* @__PURE__ */ __name((labels, result) => {
  const { deleted, kept, gone, lost, left } = result;
  const parts = [fillCount(labels, "hubv2_bulk_delete_done", deleted)];
  if (kept.length > 0) {
    parts.push(fill(labels.hubv2_bulk_delete_kept, kept.join(", ")));
  }
  if (gone > 0) {
    parts.push(fillCount(labels, "hubv2_bulk_gone", gone));
  }
  if (lost !== null) {
    parts.push(fill(labels.hubv2_delete_unknown, lost));
  }
  if (left > 0) {
    parts.push(fillCount(labels, "hubv2_bulk_move_left", left));
  }
  return parts.join(" ");
}, "deleteOutcome");
export {
  APPEARANCE_FIELDS,
  BULK_MAX,
  COLOUR_FIELDS,
  FIELD_LABELS,
  PREVIEW_NAMES,
  appearanceOutcome,
  appearancePayload,
  deleteEach,
  deleteOutcome,
  deletionSummary,
  dockCount,
  isSameLoss,
  moveOutcome,
  movePlan,
  pickedWithin,
  preview,
  topmost,
  treeOrder
};
//# sourceMappingURL=bulk.dev.js.map
