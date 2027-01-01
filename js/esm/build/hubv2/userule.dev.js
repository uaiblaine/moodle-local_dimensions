var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * A competency's rule, from the press to its end: what is read before it is shown, the one write, and its Undo.
 *
 * The window (RuleWindow.tsx) opens on what the server has now, never on the tree's copy, and is written over only while that is
 * still so: core has no revision and no lock for a competency, and takes a list of children with one missing. So the rule and its
 * children are read again right before the write; when either is another by then nothing is written, and the window has it to show.
 * When what is asked for is there already, it is saved, and by somebody else: there is nothing to take back.
 * Between that reading and the write a moment is left, which nothing here can close.
 *
 * A write nobody answered is looked for in what the server has. When it is not there it may still come, so what was sent is kept:
 * found by the next reading, it is this window's own and no change of somebody else's.
 *
 * "Gone" is said only when something else of the structure was read (repository.childrenOf()).
 *
 * The window can be left once a save has been out for long. What became of it is told where the person is, and moves nobody. Each
 * window has its number, so a late answer closes no other.
 *
 * Core has no way back from a rule: the three fields there were are written again, over the rule that was saved and no other, and
 * points only over the children they were given to. A rule that was taken away stays none when a child comes, so the rule says
 * nothing of it.
 *
 * @module     local_dimensions/hubv2/userule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef, useState } from "react";
import { notifyError } from "./amd";
import { isGone, isRefusal, reasonOf } from "./moves";
import { track } from "./pending";
import { childrenOf, updateRule } from "./repository";
import { NO_RULE, isSameChildren, isSameRule, isStillOf, ruleOf } from "./rulefacts";
import { fill } from "./strings";
import { useWhenGone } from "./whengone";
const useRule = /* @__PURE__ */ __name((labels, frameworkid, moves, host) => {
  const [layer, setLayer] = useState(null);
  const layerRef = useRef(null);
  const [working, setWorking] = useState(false);
  const out = useRef(0);
  const serial = useRef(0);
  const unanswered = useRef(null);
  const whenGone = useWhenGone(layer);
  const at = /* @__PURE__ */ __name(() => host.current, "at");
  const show = /* @__PURE__ */ __name((next) => {
    layerRef.current = next;
    setLayer(next);
  }, "show");
  const isOpen = /* @__PURE__ */ __name((asked) => layerRef.current?.serial === asked.serial, "isOpen");
  const close = /* @__PURE__ */ __name(async (asked) => {
    if (isOpen(asked)) {
      const gone = whenGone();
      show(null);
      await gone;
    }
  }, "close");
  const look = /* @__PURE__ */ __name(async (id) => {
    const { answer: { found, node }, children, readable } = await childrenOf(frameworkid, id);
    if (found && node) {
      return { kind: "read", reading: { node, rule: ruleOf(node), children } };
    }
    return { kind: readable ? "gone" : "unread" };
  }, "look");
  const leaveGone = /* @__PURE__ */ __name(async (asked) => {
    await close(asked);
    at().gone(asked.id, asked.name);
  }, "leaveGone");
  const tell = /* @__PURE__ */ __name((...words) => {
    const text = words.join(" ");
    moves.tell({ text, said: text, failed: true });
  }, "tell");
  const tellDone = /* @__PURE__ */ __name(({ id, name }, label, undo) => {
    const words = fill(label, name);
    moves.notify({ text: words, said: words, failed: false }, {
      undo,
      /**
       * Give the competency's item the focus.
       *
       * @returns {void}
       */
      back: /* @__PURE__ */ __name(() => at().back(id), "back")
    });
  }, "tellDone");
  const write = /* @__PURE__ */ __name(async (asked, config) => {
    moves.wrote();
    try {
      await updateRule(asked.id, config);
      return { kind: "stored" };
    } catch (error) {
      if (isRefusal(error)) {
        return isGone(error) ? { kind: "gone" } : { kind: "refused", words: reasonOf(error) };
      }
    }
    const found = await look(asked.id).catch(() => ({ kind: "unread" }));
    if (found.kind === "gone") {
      return { kind: "gone" };
    }
    const words = fill(labels.hubv2_rule_unknown, asked.name);
    if (found.kind === "unread") {
      return { kind: "unknown", words: `${words} ${labels.hubv2_unread}` };
    }
    at().put(found.reading.node);
    return isSameRule(found.reading.rule, config) ? { kind: "stored" } : { kind: "unknown", words };
  }, "write");
  const takeBack = /* @__PURE__ */ __name(async (asked, saved, before) => {
    await moves.whenQuiet();
    const failed = fill(labels.hubv2_rule_notputback, asked.name);
    let found;
    try {
      found = await look(asked.id);
    } catch (error) {
      tell(failed, isRefusal(error) ? reasonOf(error) : labels.hubv2_unread);
      return;
    }
    if (found.kind === "unread") {
      tell(failed, labels.hubv2_unread);
      return;
    }
    if (found.kind === "read") {
      const { node, rule, children } = found.reading;
      const issaved = isSameRule(rule, saved);
      if (!issaved || !isStillOf(before.rule, before.children, children)) {
        at().put(node);
        tell(fill(issaved ? labels.hubv2_rule_notundone_children : labels.hubv2_rule_notundone, asked.name));
        return;
      }
    }
    const end = found.kind === "gone" ? found : await write(asked, before.rule);
    if (end.kind === "gone") {
      at().gone(asked.id, asked.name);
    } else if (end.kind === "stored") {
      tellDone(asked, labels.hubv2_rule_undone, null);
      await at().reread(asked.id);
    } else {
      tell(...end.kind === "refused" ? [failed, end.words] : [end.words]);
    }
  }, "takeBack");
  const run = /* @__PURE__ */ __name((work) => {
    out.current++;
    setWorking(true);
    return track("rule", work()).finally(() => {
      out.current--;
      setWorking(out.current > 0);
    });
  }, "run");
  const tellSaved = /* @__PURE__ */ __name(async (asked, saved, before) => {
    await close(asked);
    const putBack = /* @__PURE__ */ __name(() => {
      run(() => takeBack(asked, saved, before)).catch(notifyError);
    }, "putBack");
    tellDone(asked, labels.hubv2_rule_saved, before.rule.ruletype ? putBack : null);
    await at().reread(asked.id);
  }, "tellSaved");
  const answerWith = /* @__PURE__ */ __name((asked, end, late) => {
    if (isOpen(asked)) {
      return end;
    }
    tell(late);
    return null;
  }, "answerWith");
  const store = /* @__PURE__ */ __name(async (asked, config, over) => {
    const notsaved = fill(labels.hubv2_rule_notsaved, asked.name);
    await moves.whenQuiet();
    let found;
    try {
      found = await look(asked.id);
    } catch (error) {
      const words = isRefusal(error) ? reasonOf(error) : labels.hubv2_rule_unsaved;
      return answerWith(
        asked,
        { kind: "told", words },
        `${notsaved} ${isRefusal(error) ? words : labels.hubv2_unread}`
      );
    }
    if (found.kind === "gone") {
      await leaveGone(asked);
      return null;
    }
    if (found.kind === "unread") {
      return answerWith(asked, { kind: "told", words: labels.hubv2_rule_unsaved }, `${notsaved} ${labels.hubv2_unread}`);
    }
    const { reading } = found;
    const own = unanswered.current?.serial === asked.serial && isSameRule(reading.rule, unanswered.current.sent) ? unanswered.current : null;
    if (isSameRule(reading.rule, config) && isStillOf(config, over.children, reading.children)) {
      await tellSaved(asked, config, own?.before ?? { rule: NO_RULE, children: [] });
      return null;
    }
    if (!own && !isSameRule(reading.rule, over.rule) || !isSameChildren(reading.children, over.children)) {
      at().put(reading.node);
      unanswered.current = unanswered.current && { ...unanswered.current, before: reading };
      return answerWith(asked, { kind: "changed", reading }, fill(labels.hubv2_rule_notsaved_changed, asked.name));
    }
    const before = own?.before ?? reading;
    const end = await write(asked, config);
    switch (end.kind) {
      case "stored":
        await tellSaved(asked, config, before);
        return null;
      case "gone":
        await leaveGone(asked);
        return null;
      case "refused":
        return answerWith(asked, { kind: "told", words: end.words }, `${notsaved} ${end.words}`);
      default:
        unanswered.current = { serial: asked.serial, sent: config, before };
        return answerWith(asked, { kind: "told", words: end.words }, end.words);
    }
  }, "store");
  return {
    layer,
    working,
    /**
     * Whether a window is open.
     *
     * @returns {boolean} Whether one is.
     */
    open: /* @__PURE__ */ __name(() => layerRef.current !== null, "open"),
    /**
     * Whether a rule is being written.
     *
     * @returns {boolean} Whether one is.
     */
    busy: /* @__PURE__ */ __name(() => out.current > 0, "busy"),
    /**
     * Open the window of a competency's rule. A second press while one is open does nothing.
     *
     * @param {object} node The competency.
     * @returns {void}
     */
    ask: /* @__PURE__ */ __name(({ id, shortname }) => {
      if (layerRef.current === null) {
        show({ serial: ++serial.current, id, name: shortname });
      }
    }, "ask"),
    /**
     * Close the window. What it sent goes on.
     *
     * @returns {void}
     */
    close: /* @__PURE__ */ __name(() => show(null), "close"),
    /**
     * Read what the window shows.
     *
     * @returns {Promise} Resolves with it, null when there is none to show; never rejects.
     */
    read: /* @__PURE__ */ __name(async () => {
      const asked = layerRef.current;
      const found = await track("rule", look(asked.id)).catch(() => ({ kind: "unread" }));
      if (found.kind === "gone" && isOpen(asked)) {
        await leaveGone(asked);
      }
      if (found.kind !== "read") {
        return null;
      }
      at().seen(found.reading.node);
      return found.reading;
    }, "read"),
    /**
     * Store a rule.
     *
     * @param {object} config The rule.
     * @param {object} over What the window shows, which it is written over.
     * @returns {Promise} Resolves with what the window has to show, null for nothing.
     */
    save: /* @__PURE__ */ __name((config, over) => {
      const asked = layerRef.current;
      return asked ? run(() => store(asked, config, over)) : Promise.resolve(null);
    }, "save")
  };
}, "useRule");
export {
  useRule
};
//# sourceMappingURL=userule.dev.js.map
