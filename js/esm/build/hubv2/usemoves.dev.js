var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The workspace's one door to a move: it binds moves.ts to the server, the lane, the tree, the words, the offer to undo and
 * the focus.
 *
 * One thing at a time. A move being written and an open layer never exist together: a move starts only while nothing is
 * open, and what opens something or writes waits here for the lane to be empty (afterwards()) and reads what it needs only
 * then. The question about a rule is no wait: the move ends, "Move to" opens filled in, and its answer is another move, read
 * again from the start. The moves asked for after it stand aside until it is answered or let go of, and come after its answer: one
 * of them could have a question of its own, and may have none left once that rule is gone.
 *
 * The tree is drawn once, when the server has answered, from what was read after the writes. Until then the row stays where
 * it was and says that it is moving, in words after a second.
 *
 * While writes are out the browser asks before the page is left, since core keeps the calls already done. A page brought
 * back from memory lets go of the lane, as core never settles what it left behind, and reads the move that was out again.
 *
 * What was asked for while a move is being written is carried out after it, in the order it was asked. Only one of those that
 * open something can have the person's attention, and it is the last one: they went on to it from the others.
 *
 * What went wrong is told until the person closes it. The tab drawn again takes the message with it, so whoever draws it asks
 * for the words (failure()) and hands them on.
 *
 * A relation made or undone (userelations.ts) goes through run() too, shares the message and the one offer to undo.
 *
 * What changes an order or a parent and is not a single move (a step, a new competency, the dock's run) goes through run(),
 * in the same lane. The state of a move lives in this page alone; nothing of it is stored.
 *
 * @module     local_dimensions/hubv2/usemoves
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
import { notifyError } from "./amd";
import { specOf, spokenShortcut } from "./commands";
import { createLane } from "./lane";
import { outcomeWords } from "./move";
import { isRefusal, offerEvent, readAgain, runMove, undoAsk } from "./moves";
import { track } from "./pending";
import { pairName } from "./relationlines";
import { readForMove, sendMoves } from "./repository";
import { fill, fillObject } from "./strings";
import { isRelation, offerAfter, takesUndoKey } from "./undo";
const SILENCE = 1e3;
const offersUndo = /* @__PURE__ */ __name(({ undo, notice }, held) => undo && (notice ? notice.may?.() !== false : !held), "offersUndo");
const dialogueKey = /* @__PURE__ */ __name((question) => question ? `ask-${question.ask.id}-${question.rules.map((rule) => rule.id).join("-")}` : "menu", "dialogueKey");
const unsent = /* @__PURE__ */ __name((ask) => ({
  ask,
  rules: [],
  was: { parent: ask.from, index: -1, after: null, before: null, total: 0 },
  position: typeof ask.place.position === "number" ? ask.place.position : -1
}), "unsent");
const askToStay = /* @__PURE__ */ __name((event) => {
  event.preventDefault();
  event.returnValue = true;
}, "askToStay");
const useMoves = /* @__PURE__ */ __name((labels, frameworkid, mac, host) => {
  const [out, setOut] = useState(null);
  const [toast, setToast] = useState(null);
  const [question, setQuestion] = useState(null);
  const [working, setWorking] = useState(false);
  const [moves] = useState(() => {
    const lane = createLane(() => setWorking(false));
    let offer = null;
    let written = 0;
    let asked = null;
    const aside = /* @__PURE__ */ new Map();
    let flight = null;
    let waiting = [];
    let current = null;
    let shown = null;
    let serial = 0;
    let timer = 0;
    let pace = "";
    const at = /* @__PURE__ */ __name(() => host.current, "at");
    const show = /* @__PURE__ */ __name((next) => {
      current = next;
      setOut(next);
    }, "show");
    const post = /* @__PURE__ */ __name((next) => {
      shown = next;
      setToast(next);
    }, "post");
    const standing = /* @__PURE__ */ __name(() => {
      if (!shown?.failed) {
        return shown?.standing ?? [];
      }
      const { serial: number, text, said, flight: lost } = shown;
      const before = shown.standing.filter((item) => item.said !== said || item.flight);
      return [...before, { serial: number, text, said, flight: lost }];
    }, "standing");
    const leave = /* @__PURE__ */ __name((left) => {
      const last = left[left.length - 1];
      post(last ? { ...last, failed: true, undo: false, standing: left.slice(0, -1) } : null);
    }, "leave");
    const ask = /* @__PURE__ */ __name((next) => {
      if (next) {
        at().clear();
      }
      asked = next;
      setQuestion(next);
    }, "ask");
    const goOn = /* @__PURE__ */ __name(() => {
      const turns = [...aside.values()];
      aside.clear();
      turns.forEach((turn) => turn());
    }, "goOn");
    const mark = /* @__PURE__ */ __name((id, place) => {
      window.clearTimeout(timer);
      show({ id, place, words: "" });
    }, "mark");
    const rest2 = /* @__PURE__ */ __name(() => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeunload", askToStay);
      flight = null;
      show(null);
    }, "rest");
    const answered = /* @__PURE__ */ __name((work) => work.catch((error) => {
      throw isRefusal(error) ? error : new Error(labels.hubv2_move_noanswer);
    }), "answered");
    const depsOf = /* @__PURE__ */ __name((live) => ({
      live,
      /**
       * Read competencies and pages of children.
       *
       * @param {object} wanted What to read.
       * @returns {Promise} Resolves with the answers.
       */
      read: /* @__PURE__ */ __name((wanted) => answered(readForMove(frameworkid, wanted)), "read"),
      /**
       * Send core's calls on a competency.
       *
       * @param {number} id The competency.
       * @param {Array} calls The calls.
       * @returns {Promise} Resolves once they ran.
       */
      send: /* @__PURE__ */ __name((id, calls) => answered(sendMoves(id, calls)), "send"),
      /**
       * Wait.
       *
       * @param {number} time How long, in milliseconds.
       * @returns {Promise} Resolves after it.
       */
      wait: /* @__PURE__ */ __name((time) => new Promise((resolve) => {
        window.setTimeout(resolve, time);
      }), "wait"),
      /**
       * Note the move whose writes begin, and have the browser ask before the page is left.
       *
       * @param {object} next The move.
       * @returns {void}
       */
      onsend: /* @__PURE__ */ __name((next) => {
        flight = next;
        window.addEventListener("beforeunload", askToStay);
      }, "onsend"),
      /**
       * Say how far a move of more than one request is.
       *
       * @param {object} progress How far.
       * @returns {void}
       */
      onprogress: /* @__PURE__ */ __name(({ done, calls, requests }) => {
        if (requests < 2 || !current) {
          return;
        }
        const words = fillObject(labels.hubv2_bulk_move_progress, { position: String(done + 1), total: String(calls) });
        if (current.words === "") {
          pace = words;
        } else {
          show({ ...current, words });
        }
      }, "onprogress")
    }), "depsOf");
    const held = /* @__PURE__ */ __name(() => {
      if (!at().taken()) {
        return false;
      }
      const words = labels.hubv2_move_held;
      if (!shown?.failed) {
        serial++;
        post({
          undo: false,
          flight: null,
          ...shown?.notice ? null : shown,
          text: words,
          said: words,
          tail: "",
          failed: false,
          serial,
          standing: standing()
        });
      }
      at().say(words);
      return true;
    }, "held");
    const inLane2 = /* @__PURE__ */ __name((job, id) => {
      setWorking(true);
      return track("move", lane.run(async (live) => {
        const deps = depsOf(live);
        try {
          return await job({
            live,
            mark,
            /**
             * Whether nothing has the person's attention.
             *
             * @returns {boolean} Whether nothing has.
             */
            free: /* @__PURE__ */ __name(() => asked === null && !held(), "free"),
            /**
             * Move one competency.
             *
             * @param {object} next The move.
             * @returns {Promise} Resolves with the outcome.
             */
            fly: /* @__PURE__ */ __name((next) => {
              if (next.created !== void 0) {
                flight = unsent(next);
              }
              return runMove(next, deps);
            }, "fly")
          });
        } finally {
          if (live()) {
            rest2();
          }
        }
      }, id));
    }, "inLane");
    const say = /* @__PURE__ */ __name((words, undo, lost) => {
      serial++;
      post({ ...words, serial, undo, flight: lost, standing: standing() });
      const keys = spokenShortcut(specOf("undomove").shortcut, mac);
      at().say(undo ? `${words.said} ${fill(labels.hubv2_undo_key, keys)}` : words.said);
    }, "say");
    const settle = /* @__PURE__ */ __name(async (next, outcome, name) => {
      const wrote2 = flight !== null;
      offer = offerAfter(offer, offerEvent(next, outcome));
      if (outcome.kind === "ask") {
        ask({ ask: next, rules: outcome.rules, name });
        return;
      }
      if ("placed" in outcome && outcome.placed) {
        const joined = outcome.placed.node.parentid !== next.from;
        await at().land(outcome.placed, joined);
        if (joined) {
          at().changed();
        }
      }
      const words = outcomeWords(
        labels,
        next,
        outcome,
        wrote2,
        (id) => at().nameOf(id) || (id === next.id ? name : ""),
        at().names(next.id)
      );
      if (outcome.kind === "gone" && outcome.remove.length > 0) {
        at().drop(outcome.remove);
      }
      if (words) {
        say(
          words,
          offer !== null && (outcome.kind === "moved" || outcome.kind === "partly"),
          outcome.kind === "unknown" ? outcome.flight : null
        );
      }
    }, "settle");
    const carry = /* @__PURE__ */ __name((next, work, left = []) => {
      leave(left);
      at().say("");
      const name = at().nameOf(next.id);
      const go = /* @__PURE__ */ __name(() => inLane2(async (tools) => {
        if (asked !== null) {
          return { turn: new Promise((resolve) => {
            aside.set(next, () => resolve(go()));
          }) };
        }
        mark(next.id, next.place);
        pace = labels.hubv2_moving;
        timer = window.setTimeout(() => {
          if (current && tools.live()) {
            show({ ...current, words: pace });
            at().say(pace);
          }
        }, SILENCE);
        const outcome = await work(tools);
        window.clearTimeout(timer);
        if (tools.live()) {
          await settle(next, outcome, name);
        }
        return null;
      }, next.id).then((left2) => left2?.turn), "go");
      return go().catch(notifyError);
    }, "carry");
    const again2 = /* @__PURE__ */ __name((lost) => carry(lost.ask, (tools) => {
      const deps = depsOf(tools.live);
      flight = lost;
      return readAgain(lost, deps);
    }, standing().filter((item) => item.flight !== lost)), "again");
    const wrote = /* @__PURE__ */ __name((placed = [], pair) => {
      written++;
      offer = offerAfter(offer, { kind: "wrote" });
      if (shown?.undo && !shown.notice) {
        leave(standing());
      }
      const over = /* @__PURE__ */ __name((lost) => "ask" in lost ? placed.includes(lost.ask.id) : pair !== void 0 && pairName(lost.a, lost.b) === pairName(pair.a, pair.b), "over");
      const unread = /* @__PURE__ */ __name((item) => item.flight && over(item.flight) ? { ...item, flight: null } : item, "unread");
      if (shown && (placed.length > 0 || pair)) {
        post({ ...unread(shown), standing: shown.standing.map(unread) });
      }
    }, "wrote");
    const undoable = /* @__PURE__ */ __name(() => offer !== null && !lane.busy() && at().undoHeld?.() !== true, "undoable");
    const giveFocus = /* @__PURE__ */ __name((id) => {
      if (at().focusPlace() !== "list") {
        at().focus(id);
      }
    }, "giveFocus");
    const forget2 = /* @__PURE__ */ __name((lost) => leave(standing().filter((item) => item.flight !== lost)), "forget");
    return {
      again: again2,
      forget: forget2,
      inLane: inLane2,
      undoable,
      wrote,
      busy: lane.busy,
      /**
       * Whether a competency's own move is out, or stands aside.
       *
       * @param {number} id The competency.
       * @returns {boolean} Whether it does.
       */
      holds: /* @__PURE__ */ __name((id) => lane.holds(id) || [...aside.keys()].some((other) => other.id === id), "holds"),
      whenQuiet: lane.whenEmpty,
      /**
       * Move a competency.
       *
       * @param {object} next The move.
       * @returns {Promise} Resolves once told; never rejects.
       */
      move: /* @__PURE__ */ __name((next) => carry(next, ({ fly }) => fly(next)), "move"),
      /**
       * Undo the last thing done, where it still can be, and not while a dialogue asked for is on its way: what it asks about
       * was counted without the move.
       *
       * @returns {void}
       */
      undo: /* @__PURE__ */ __name(() => {
        if (offer === null || !undoable() || held()) {
          return;
        }
        if (isRelation(offer)) {
          const { a, b, made, names } = offer;
          giveFocus(a);
          at().relate({ a, b, on: !made, undoing: true, names });
          return;
        }
        const next = undoAsk(at().tree(), offer);
        giveFocus(next.id);
        carry(next, ({ fly }) => fly(next));
      }, "undo"),
      /**
       * Do something once the lane is empty.
       *
       * @param {Function} task What to do.
       * @param {boolean} opens Whether it opens something for the person.
       * @returns {void}
       */
      afterwards: /* @__PURE__ */ __name((task, opens = true) => {
        if (!lane.busy()) {
          task();
          return;
        }
        const first = waiting.length === 0;
        waiting = [...waiting.filter((other) => !opens || !other.opens), { task, opens }];
        if (!first) {
          return;
        }
        lane.whenEmpty().then(() => {
          const tasks = waiting;
          waiting = [];
          tasks.filter((other) => asked === null || !other.opens).forEach((other) => other.task());
          return null;
        }).catch(notifyError);
      }, "afterwards"),
      /**
       * Say how a move of a job's own ended.
       *
       * @param {object} words The words.
       * @param {object|null} lost The move to read again.
       * @returns {void}
       */
      tell: /* @__PURE__ */ __name((words, lost = null) => say(words, false, lost), "tell"),
      /**
       * Which write was the last to begin.
       *
       * @returns {number} Its number.
       */
      stamp: /* @__PURE__ */ __name(() => written, "stamp"),
      /**
       * Say what became of a relation, and offer it back. Of what was written since, it takes neither the offer nor the
       * button: it is only told to who listens then.
       *
       * @param {object} words The words.
       * @param {number|null} since The stamp of its own write, null for none.
       * @param {object} facts What gives it back, and what reads it again.
       * @returns {void}
       */
      related: /* @__PURE__ */ __name((words, since, { undo, lost }) => {
        if (since === written) {
          offer = offerAfter(offer, { kind: "moved", undo });
          say(words, undo !== null, lost);
        } else if (shown?.undo && !words.failed) {
          at().say(words.said);
        } else {
          say(words, false, lost);
        }
      }, "related"),
      /**
       * Say what became of something else than a move. What it undoes is its own, so the move's offer ends with it.
       *
       * @param {object} words The words.
       * @param {object} notice What its button undoes, and where the focus goes.
       * @returns {void}
       */
      notify: /* @__PURE__ */ __name((words, notice) => {
        wrote();
        serial++;
        post({ ...words, serial, undo: notice.undo !== null, flight: null, notice, standing: standing() });
        at().say(words.said);
      }, "notify"),
      /**
       * Say how far a run of several is, in one message for the whole run.
       *
       * @param {string|null} words The words, null once it is over.
       * @returns {void}
       */
      going: /* @__PURE__ */ __name((words) => {
        if (words === null) {
          if (shown?.going) {
            leave(standing());
          }
          return;
        }
        serial += shown?.going ? 0 : 1;
        post({
          text: words,
          said: words,
          failed: false,
          serial,
          undo: false,
          flight: null,
          going: true,
          standing: standing()
        });
        at().say(words);
      }, "going"),
      /**
       * What went wrong and was not closed yet.
       *
       * @returns {string|null} The words.
       */
      failure: /* @__PURE__ */ __name(() => standing().map(({ said }) => said).join(" ") || null, "failure"),
      /**
       * Close the message, or its newest words alone. How far a run is stays: it is the only sign of it.
       *
       * @param {boolean} whole Whether what went wrong before goes too.
       * @returns {void}
       */
      closeToast: /* @__PURE__ */ __name((whole = true) => {
        if (!whole) {
          leave(standing());
        } else if (shown?.going && shown.standing.length > 0) {
          post({ ...shown, standing: [] });
        } else {
          post(null);
        }
      }, "closeToast"),
      /**
       * Take the question away. What stood aside for it goes on: behind the answer, which is on its way when this is over,
       * else at once, or the page could be drawn anew before it does.
       *
       * @param {string} end How it ended.
       * @returns {void}
       */
      closeQuestion: /* @__PURE__ */ __name((end = "answered") => {
        const left = asked;
        ask(null);
        if (left && end === "unanswered") {
          const words = fill(labels.hubv2_move_not, left.name);
          say({ text: words, said: words, failed: false, whole: true }, false, null);
        }
        if (end === "answered") {
          Promise.resolve().then(goOn).catch(notifyError);
        } else {
          goOn();
        }
      }, "closeQuestion"),
      /**
       * Whether Ctrl+Z (Cmd+Z) is the workspace's now.
       *
       * @returns {boolean} Whether to undo.
       */
      takesKey: /* @__PURE__ */ __name(() => undoable() && takesUndoKey(offer, at().focusPlace(), at().layerOpen()), "takesKey"),
      /**
       * Let go of everything the page was waiting for when it was left, and read the move that was out again.
       *
       * @returns {void}
       */
      resume: /* @__PURE__ */ __name(() => {
        const lost = flight;
        waiting = [];
        lane.empty();
        if (shown?.going) {
          leave(standing());
        }
        rest2();
        if (lost) {
          again2(lost);
        }
      }, "resume")
    };
  });
  useEffect(() => {
    const onKey = /* @__PURE__ */ __name((event) => {
      const undoes = event.key.toLowerCase() === "z" && (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey;
      if (undoes && !event.defaultPrevented && moves.takesKey()) {
        event.preventDefault();
        moves.undo();
      }
    }, "onKey");
    const onShow = /* @__PURE__ */ __name((event) => {
      if (event.persisted) {
        moves.resume();
      }
    }, "onShow");
    document.addEventListener("keydown", onKey);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("pageshow", onShow);
    };
  }, [moves]);
  const { inLane, again, forget, ...rest } = moves;
  return {
    ...rest,
    out,
    toast,
    question,
    working,
    /**
     * Read a move, or a relation, again whose end is not known.
     *
     * @param {object} lost Which.
     * @returns {void}
     */
    again: /* @__PURE__ */ __name((lost) => {
      if ("ask" in lost) {
        again(lost).catch(notifyError);
      } else {
        forget(lost);
        host.current?.readRelation(lost);
      }
    }, "again"),
    run: inLane
  };
}, "useMoves");
export {
  SILENCE,
  dialogueKey,
  offersUndo,
  useMoves
};
//# sourceMappingURL=usemoves.dev.js.map
