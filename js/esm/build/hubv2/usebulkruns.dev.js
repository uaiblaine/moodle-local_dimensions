var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the bulk dock does to the competencies picked, and the appearance of one: the window or the dialogue of each action, its
 * run, and how it ends.
 *
 * What was acted on is let go of and nothing else, since more may have been picked meanwhile: after a move the ones moved, those
 * that were there already and every pick inside them, as they were when it began; after a deletion each as it leaves the tree. An
 * appearance moves and deletes nothing, so its picks stay, for the next field.
 *
 * A set that core refuses because one of it is gone is not refused for good: what is left is read again (whatisleft.ts), what is
 * gone leaves the tree and the picks and is told, and the rest goes on. Nothing is said to be gone while nothing of the structure
 * can be read. One that somebody moved meanwhile is put where it is now or, where the tree has not read that branch, leaves the
 * tree and the picks, and is told too: nothing is written or deleted that the tree does not have, since the window and the
 * question would not have named it.
 *
 * What a deletion involves is read again on the press, before the first is deleted: nothing brings back what goes, and the person
 * agreed to what the question says. When that is something else by then nothing is deleted, and the question asks again. It can be
 * closed until then, since nothing is written.
 *
 * One run at a time. A move stands in the lane (usemoves.ts), where the other actions wait for it. A deletion and an appearance do
 * not, so busy() tells of them: the registry then disables the dock's actions, and the tab is not drawn again under them.
 *
 * A late answer closes only the window that asked for it, and is told where the person is.
 *
 * @module     local_dimensions/hubv2/usebulkruns
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef, useState } from "react";
import { notifyError } from "./amd";
import { nextPlace } from "./blockplace";
import {
  APPEARANCE_FIELDS,
  appearanceOutcome,
  deleteEach,
  deleteOutcome,
  deletionSummary,
  isSameLoss,
  moveOutcome,
  movePlan,
  pickedWithin,
  topmost
} from "./bulk";
import { ruleNotes } from "./move";
import { askFrom, isRefusal, moveAsk, reasonOf } from "./moves";
import { track } from "./pending";
import { browse, deleteChecks, deleteCompetency, getNodes, setAppearance } from "./repository";
import { fill, fillCount, fillObject } from "./strings";
import { ROOT, isBranchOld, putFresh, removeNode, replaceNode, settleMove } from "./tree";
import { whatIsLeft } from "./whatisleft";
const CHECK_BATCH = 20;
const useBulkRuns = /* @__PURE__ */ __name((labels, frameworkid, several, moves, host) => {
  const [layer, setLayer] = useState(null);
  const layerRef = useRef(null);
  const [working, setWorking] = useState(false);
  const out = useRef(0);
  const serial = useRef(0);
  const { pickedRef, release } = several;
  const at = /* @__PURE__ */ __name(() => host.current, "at");
  const show = /* @__PURE__ */ __name((next) => {
    layerRef.current = next;
    setLayer(next);
  }, "show");
  const close = /* @__PURE__ */ __name(() => {
    show(null);
    at().mark([]);
  }, "close");
  const run = /* @__PURE__ */ __name(async (work) => {
    out.current++;
    setWorking(true);
    try {
      return await track("bulk", work());
    } finally {
      out.current--;
      setWorking(out.current > 0);
    }
  }, "run");
  const anything = /* @__PURE__ */ __name(async () => (await browse(frameworkid, ROOT, 0, 1)).total > 0, "anything");
  const readNodes = /* @__PURE__ */ __name((ids) => getNodes(frameworkid, ids), "readNodes");
  const look = /* @__PURE__ */ __name((ids) => whatIsLeft(ids, readNodes, anything).catch(() => null), "look");
  const forget = /* @__PURE__ */ __name(async (gone, fresh = []) => {
    if (gone.length > 0) {
      const { nodes } = at().tree();
      release(gone);
      await at().drop(gone, fresh.filter(({ id, parentid }) => nodes[id]?.parentid !== parentid));
    }
  }, "forget");
  const isShown = /* @__PURE__ */ __name((id) => at().tree().nodes[id] !== void 0, "isShown");
  const isStill = /* @__PURE__ */ __name((id) => isShown(id) && pickedRef.current.ids.includes(id), "isStill");
  const tellFailure = /* @__PURE__ */ __name((words, lost = null) => moves.tell({ text: words, said: words, failed: true }, lost), "tellFailure");
  const tellDone = /* @__PURE__ */ __name((words) => moves.notify({ text: words, said: words, failed: false }, { undo: null, back: at().back }), "tellDone");
  const goneWords = /* @__PURE__ */ __name((gone, away, more) => {
    if (!more && away === 0) {
      return labels.hubv2_bulk_gone_all;
    }
    return [fillCount(labels, "hubv2_bulk_gone", gone), ...away > 0 ? [fillCount(labels, "hubv2_bulk_away", away)] : []].join(" ");
  }, "goneWords");
  const readDeletion = /* @__PURE__ */ __name(async (asked) => {
    let checks = [];
    let current = asked;
    let { gone, away } = asked;
    show(current);
    let rest = asked.ids;
    while (rest.length > 0) {
      const batch = rest.slice(0, CHECK_BATCH);
      try {
        const answers = await track("bulk", deleteChecks(batch));
        checks = checks.concat(batch.map((id, index) => ({ id, name: at().nameOf(id), check: answers[index] ?? null })));
        rest = rest.slice(batch.length);
      } catch (error) {
        const left = isRefusal(error) ? await track("bulk", look(batch)) : null;
        if (layerRef.current !== current) {
          return null;
        }
        if (!left || left.gone.length === 0) {
          throw error;
        }
        gone += left.gone.length;
        const others = checks.length + rest.length - left.gone.length;
        await track("bulk", forget(left.gone, left.fresh));
        rest = rest.filter((id) => !left.gone.includes(id) && isStill(id));
        checks = checks.filter(({ id }) => isStill(id));
        away += others - checks.length - rest.length;
        if (layerRef.current === current) {
          current = { ...current, ids: [...checks.map(({ id }) => id), ...rest], gone, away };
          show(current);
        }
      }
      if (layerRef.current !== current) {
        return null;
      }
    }
    checks = checks.filter(({ id }) => isStill(id));
    if (checks.length === 0) {
      close();
      tellFailure(goneWords(gone, away, false));
      return null;
    }
    return { ...current, ids: checks.map(({ id }) => id), summary: deletionSummary(labels, checks), busy: false };
  }, "readDeletion");
  const ask = /* @__PURE__ */ __name((asked) => {
    show(asked);
    at().mark(asked.summary?.allowed ?? []);
  }, "ask");
  const unread = /* @__PURE__ */ __name((error) => {
    close();
    notifyError(error);
  }, "unread");
  const putAppearance = /* @__PURE__ */ __name((answers) => {
    const names = APPEARANCE_FIELDS;
    at().commit((current) => answers.reduce((next, item) => {
      const known = next.nodes[item.id];
      if (!known) {
        return next;
      }
      const fresh = { ...known };
      item.fields.filter((field) => names.includes(field.name)).forEach((field) => {
        fresh[field.name] = field.value;
      });
      return replaceNode(next, fresh);
    }, current));
  }, "putAppearance");
  const putAgain = /* @__PURE__ */ __name((nodes) => {
    const tree = at().tree();
    const here = nodes.filter((node) => tree.nodes[node.id]?.parentid === node.parentid);
    const old = here.filter((node) => isBranchOld(tree, node)).map(({ id }) => id);
    at().commit((current) => here.reduce((next, node) => next.nodes[node.id] ? putFresh(next, node) : next, current));
    if (old.length > 0) {
      at().reread(old).catch(notifyError);
    }
  }, "putAgain");
  const refused = /* @__PURE__ */ __name(async (ids, one, words, isopen) => {
    const left = await look(ids);
    if (!left) {
      return words;
    }
    putAgain(left.fresh);
    if (left.gone.length === 0) {
      return words;
    }
    const name = at().nameOf(ids[0]);
    await forget(left.gone, left.fresh);
    const still = left.fresh.map(({ id }) => id).filter(isStill);
    const told = goneWords(left.gone.length, left.fresh.length - still.length, still.length > 0);
    const asked = layerRef.current;
    if (isopen() && asked?.kind === "appearance") {
      show(still.length > 0 ? { ...asked, ids: still } : null);
    }
    if (still.length > 0) {
      return [told, labels.hubv2_bulk_gone_retry].join(" ");
    }
    tellFailure(one ? fill(labels.hubv2_move_gone, name) : told);
    return null;
  }, "refused");
  const dress = /* @__PURE__ */ __name((fields) => run(async () => {
    const asked = layerRef.current;
    if (asked?.kind !== "appearance") {
      return null;
    }
    const { one } = asked;
    const ids = asked.ids.filter(isShown);
    const name = at().nameOf(ids[0]);
    const isopen = /* @__PURE__ */ __name(() => layerRef.current?.kind === "appearance" && layerRef.current.serial === asked.serial, "isopen");
    moves.wrote();
    try {
      const answer = await setAppearance(frameworkid, ids, fields);
      putAppearance(answer.competencies);
      if (isopen()) {
        show(null);
      }
      const done = one && answer.changed.length > 0 ? fill(labels.hubv2_appearance_saved, name) : appearanceOutcome(labels, answer.changed.length, fields.map((field) => field.name));
      tellDone(done);
      at().settled(one ? "appearance" : "bulkappearance");
      return null;
    } catch (error) {
      const said = reasonOf(error) || labels.hubv2_bulk_appearance_unknown;
      const words = isRefusal(error) ? await refused(ids, one, said, isopen) : await at().afterSilence(labels.hubv2_bulk_appearance_unknown, async () => {
        const left = await whatIsLeft(ids, readNodes, () => Promise.resolve(false));
        putAgain(left?.fresh ?? []);
      });
      if (words !== null && !isopen()) {
        tellFailure(words);
        return null;
      }
      return words;
    }
  }), "dress");
  const stopWords = /* @__PURE__ */ __name((outcome, target) => {
    const elsewhere = labels.hubv2_bulk_move_why_elsewhere;
    switch (outcome.kind) {
      case "moved":
      case "same":
        return null;
      case "partly":
        return outcome.at.parent === target ? null : outcome.reason || elsewhere;
      case "ask":
        return ruleNotes(labels, outcome.rules).join(" ");
      case "inside":
        return labels.hubv2_moveinvalid;
      case "gone":
        return outcome.what === "parent" ? labels.hubv2_bulk_move_why_parent : labels.hubv2_bulk_move_why_gone;
      case "lost":
        return labels.hubv2_bulk_move_why_lost;
      case "not":
      case "unknown":
        return outcome.reason;
      default:
        return elsewhere;
    }
  }, "stopWords");
  const move = /* @__PURE__ */ __name((place, agreed) => {
    close();
    const { parent } = place;
    const { ids } = pickedRef.current;
    const plan = place.position === "last" ? movePlan(at().tree(), ids, parent) : { move: topmost(at().tree(), ids), skipped: [] };
    const acted = new Map([...plan.move, ...plan.skipped].map((id) => [id, pickedWithin(at().tree(), ids, id)]));
    const names = new Map(plan.move.map((id) => [id, at().nameOf(id)]));
    const nameOf = /* @__PURE__ */ __name((id) => names.get(id) ?? at().nameOf(id), "nameOf");
    moves.wrote(plan.move);
    moves.run(async ({ fly, live, mark }) => {
      const result = { moved: 0, skipped: plan.skipped.length, along: 0, astray: 0, refused: null, left: 0 };
      let stopped = null;
      let lost = null;
      let before = null;
      const stood = new Map(plan.move.map((id) => [id, at().tree().nodes[id]?.parentid]));
      for (let index = 0; index < plan.move.length && stopped === null; index++) {
        const id = plan.move[index];
        moves.going(fillObject(labels.hubv2_bulk_move_progress, {
          position: String(index + 1),
          total: String(plan.move.length)
        }));
        const spot = nextPlace(place, before, index);
        mark(id, spot);
        const outcome = await fly(moveAsk(at().tree(), id, spot, agreed) ?? askFrom(at().tree(), id, stood.get(id) ?? ROOT, spot, agreed));
        if (!live()) {
          return;
        }
        const reason = stopWords(outcome, parent);
        if ("placed" in outcome && outcome.placed) {
          const { placed } = outcome;
          at().commit((current) => settleMove(current, placed));
        } else if (outcome.kind === "gone" && outcome.remove.length > 0) {
          at().drop(outcome.remove.slice(0, 1));
        }
        if (reason === null) {
          result.moved++;
          result.along += (acted.get(id)?.length ?? 1) - 1;
          result.astray += outcome.kind === "partly" ? 1 : 0;
          before = id;
        } else {
          stopped = index;
          lost = outcome.kind === "unknown" ? outcome.flight : null;
          result.refused = { name: nameOf(id), reason: lost ? null : reason };
          result.left = plan.move.length - index - 1;
        }
      }
      at().deselect();
      const done = [...plan.skipped, ...stopped === null ? plan.move : plan.move.slice(0, stopped)];
      release(done.flatMap((id) => acted.get(id) ?? []));
      if (result.moved > 0) {
        at().settled("bulkmove");
      }
      const words = moveOutcome(labels, result);
      if (result.refused || result.astray > 0) {
        tellFailure(words, lost);
      } else {
        tellDone(words);
      }
    }).catch(notifyError).finally(() => moves.going(null));
  }, "move");
  const remove = /* @__PURE__ */ __name(() => {
    const asked = layerRef.current;
    if (asked?.kind !== "delete" || asked.busy || !asked.summary || asked.summary.allowed.length === 0) {
      return;
    }
    const agreed = asked.summary;
    readDeletion({ ...asked, busy: true, changed: false }).then((now) => {
      if (now?.summary && isSameLoss(agreed, now.summary) && now.gone === asked.gone) {
        carryOut(now.summary);
      } else if (now) {
        ask({ ...now, changed: true });
      }
      return void 0;
    }).catch(unread);
  }, "remove");
  const carryOut = /* @__PURE__ */ __name((summary) => {
    close();
    moves.wrote();
    run(async () => {
      const { nodes } = at().tree();
      const { allowed } = summary;
      let [turn, first] = [0, true];
      const { deleted, refused: kept, lost, left } = await deleteEach(allowed, (id) => {
        turn++;
        moves.going(fillObject(
          labels.hubv2_bulk_delete_progress,
          { position: String(turn), total: String(allowed.length) }
        ));
        return deleteCompetency(id);
      }, (id) => {
        if (first) {
          first = false;
          at().stepAside(allowed);
        }
        release(pickedWithin(at().tree(), pickedRef.current.ids, id));
        at().commit((current) => removeNode(current, id));
      });
      const missing = kept.length > 0 ? (await look(kept))?.gone ?? [] : [];
      await forget(missing);
      const refusals = kept.filter((id) => !missing.includes(id));
      const tried = lost === null ? deleted : [...deleted, lost];
      const parents = [...new Set(tried.map((id) => nodes[id]?.parentid ?? ROOT))];
      const told = deleteOutcome(labels, {
        deleted: deleted.length,
        gone: missing.length,
        left: left.length,
        kept: [...summary.refused.map((item) => item.name), ...refusals.map((id) => nodes[id]?.shortname ?? "")],
        lost: lost === null ? null : nodes[lost]?.shortname ?? ""
      });
      const words = await at().afterSilence(told, () => at().reread(parents));
      if (tried.length > 0) {
        at().settled("bulkdelete");
      }
      if (kept.length > 0 || lost !== null || words !== told) {
        tellFailure(words);
      } else {
        tellDone(words);
      }
    }).catch(notifyError).finally(() => moves.going(null));
  }, "carryOut");
  return {
    layer,
    close,
    working,
    dress,
    move,
    remove,
    /**
     * Whether an appearance or a deletion is being written.
     *
     * @returns {boolean} Whether one is.
     */
    busy: /* @__PURE__ */ __name(() => out.current > 0, "busy"),
    /**
     * Open the appearance's window.
     *
     * @param {Array} ids The competencies.
     * @param {boolean} one Whether it is of one, from its menu.
     * @returns {void}
     */
    openAppearance: /* @__PURE__ */ __name((ids, one) => {
      serial.current++;
      show({ kind: "appearance", serial: serial.current, ids, one });
    }, "openAppearance"),
    /**
     * Open the move's dialogue.
     *
     * @returns {void}
     */
    openMove: /* @__PURE__ */ __name(() => show({ kind: "move" }), "openMove"),
    /**
     * Ask for core's reasons, and open the deletion's dialogue meanwhile.
     *
     * @returns {void}
     */
    openDeletion: /* @__PURE__ */ __name(() => {
      readDeletion({
        kind: "delete",
        ids: topmost(at().tree(), pickedRef.current.ids),
        summary: null,
        gone: 0,
        away: 0,
        busy: false,
        changed: false
      }).then((asked) => {
        if (asked) {
          ask(asked);
        }
        return void 0;
      }).catch(unread);
    }, "openDeletion")
  };
}, "useBulkRuns");
export {
  CHECK_BATCH,
  useBulkRuns
};
//# sourceMappingURL=usebulkruns.dev.js.map
