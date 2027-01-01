var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The mode in which a press links two (linkmode.ts), carried out: what each act says, selects, writes or opens, and where the focus
 * is as it ends. And the one in which a press marks competencies to see what follows (simmode.ts), which takes its place at once
 * and gives it up at once: a press means one thing at a time.
 *
 * It is held in a ref beside the state, since a key pressed twice before React draws has to find what the first one did. It is the
 * only one that has a relation written, or a competency given another parent, from a press, from a line drawn between two cards
 * or from a hit of the search.
 *
 * It begins once no move is out, as whatever opens something does, and lets go of what a press meant until then: the picks, the
 * rectangle. Another kind of it takes its place at once. The first chosen is selected, so that the panel says whom it is related
 * to; the second is not. One a line is drawn from is selected once the line has come to something.
 *
 * A move takes its time, and the next one is asked for meanwhile: what lands of it takes nobody who went on back to it (wentOn()).
 *
 * It is over once the structure has no competency left, which others may take while it is on: nobody is left to press.
 *
 * A hit of the search may be in a branch nobody has opened: what it says of the competency is kept, since the tree has no name or
 * place of it.
 *
 * The marks are kept for the visit, here and nowhere else: a slip that ends the simulation costs nothing, and whoever leaves it to
 * change a rule finds them again. One is gone with its competency alone.
 *
 * @module     local_dimensions/hubv2/uselinkmode
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { competencyKey } from "./graph";
import { KIND_WORDS, linkSays, pressStep, refusalOf, refusedWith, stillRefused, verdictOf } from "./linkmode";
import { stillUnmarked, unmarkedFor } from "./simmode";
import { keepMarks } from "./simulation";
import { fill } from "./strings";
import { ROOT } from "./tree";
const OFF = { mode: null, name: null, last: "", refused: null };
const pairingOf = /* @__PURE__ */ __name((mode) => mode?.kind === "simulate" ? null : mode, "pairingOf");
const searchOf = /* @__PURE__ */ __name((mode) => {
  if (!mode?.search) {
    return null;
  }
  return mode.before === void 0 ? "button" : "line";
}, "searchOf");
const useLinkMode = /* @__PURE__ */ __name((labels, host, empty = false) => {
  const [state, setState] = useState(OFF);
  const held = useRef(OFF);
  const hits = useRef(/* @__PURE__ */ new Map());
  const typed = useRef("");
  const kept = useRef([]);
  const count = useRef(0);
  const sent = useRef(/* @__PURE__ */ new Map());
  const chosenthen = useRef(null);
  const acts = useMemo(() => {
    const at = /* @__PURE__ */ __name(() => host.current, "at");
    const take = /* @__PURE__ */ __name((act) => {
      const { mode: was, name: name2, last: last2 } = held.current;
      const { mode: next, does } = pressStep(was, act, at().facts());
      kept.current = next?.kind === "simulate" ? next.marks : kept.current;
      const [before, mode2] = [pairingOf(was), pairingOf(next)];
      chosenthen.current = refusedWith(act, before, mode2);
      count.current += act.act !== "gone" && (next !== was || does !== null) ? 1 : 0;
      const first = mode2?.first ?? null;
      const called = first === null || first === before?.first ? name2 : at().nameOf(first);
      const again = mode2?.last === void 0 || mode2.last === before?.last ? last2 : at().nameOf(mode2.last);
      held.current = { mode: next, name: first === null ? null : called, last: again, refused: null };
      return does;
    }, "take");
    const says = /* @__PURE__ */ __name(() => {
      const { mode: mode2, name: name2 } = held.current;
      if (mode2?.kind === "simulate") {
        return at().simulation?.heard(mode2) ?? "";
      }
      return linkSays(labels, mode2?.kind ?? "relate", name2, at().way(), searchOf(mode2) !== null);
    }, "says");
    const places = /* @__PURE__ */ __name((id) => at().afterwards(() => {
      const mode2 = pairingOf(held.current.mode);
      if (!mode2?.search || mode2.first !== id) {
        return;
      }
      if (at().facts().parentOf(id) === null) {
        acts2.closed();
        return;
      }
      at().places(id);
    }), "places");
    const note = /* @__PURE__ */ __name((id, focused) => {
      sent.current.set(id, { acts: count.current, focused });
    }, "note");
    const refuse = /* @__PURE__ */ __name((refused2) => {
      held.current = { ...held.current, refused: refused2 };
      at().say(refused2.words);
    }, "refuse");
    const carry = /* @__PURE__ */ __name((does, from) => {
      switch (does?.does) {
        case "choose":
          at().select(does.id, from);
          at().say(says());
          break;
        case "letgo":
          at().say(fill(labels.hubv2_link_letgo, at().nameOf(does.id)));
          break;
        case "write":
          at().write(does.a, does.b);
          break;
        case "line":
          if (!at().open(does.a, does.b, from)) {
            carry(take({ act: "unlined", a: does.a, b: does.b }), from);
          }
          break;
        case "move":
          note(does.id, at().focused());
          at().move(does.id, does.parent);
          if (held.current.mode === null) {
            at().release();
          }
          break;
        case "places":
          places(does.id);
          break;
        case "refuse":
          refuse({
            marks: false,
            id: does.id,
            why: does.why,
            of: chosenthen.current,
            words: refusalOf(labels, does.why, at().nameOf(does.id))
          });
          break;
        case "say":
        case "marked":
          at().say(says());
          break;
        case "unmarked":
          refuse({
            marks: true,
            id: does.id,
            why: does.why,
            of: null,
            words: unmarkedFor(labels, does.why, at().nameOf(does.id))
          });
          break;
        case "cleared":
          at().say(labels.hubv2_sim_cleared);
          break;
        default:
          break;
      }
    }, "carry");
    const land = /* @__PURE__ */ __name((does, from) => {
      if (does?.does === "write" || does?.does === "line") {
        at().select(does.a, "map");
      } else if (does?.does === "places") {
        at().select(does.id, "map");
      }
      carry(does, from);
    }, "land");
    const over = /* @__PURE__ */ __name((does) => {
      if (does?.does !== "ended" && does?.does !== "simulated") {
        return false;
      }
      at().say(does.does === "ended" ? labels[KIND_WORDS[does.kind].off] : labels.hubv2_sim_off);
      at().release();
      return true;
    }, "over");
    const draw = /* @__PURE__ */ __name(() => setState(held.current), "draw");
    const acts2 = {
      /**
       * Let go of what the last press was refused for once that is not so any more, whatever ended it: a rule that was saved,
       * a newer reading, a mark that went, a move that landed.
       *
       * @returns {void}
       */
      settle: /* @__PURE__ */ __name(() => {
        const { mode: mode2, refused: refused2 } = held.current;
        if (!mode2 || !refused2) {
          return;
        }
        const facts = at().facts();
        const still = mode2.kind === "simulate" ? refused2.marks && stillUnmarked(mode2, refused2, facts) : !refused2.marks && stillRefused(mode2, refused2, facts);
        if (!still) {
          held.current = { ...held.current, refused: null };
          draw();
        }
      }, "settle"),
      /**
       * Whether it is on.
       *
       * @returns {boolean} Whether it is.
       */
      on: /* @__PURE__ */ __name(() => held.current.mode !== null, "on"),
      /**
       * Whether a press marks.
       *
       * @returns {boolean} Whether it does.
       */
      marking: /* @__PURE__ */ __name(() => held.current.mode?.kind === "simulate", "marking"),
      /**
       * Whether a press marks, and none has since it began.
       *
       * @returns {boolean} Whether that is so.
       */
      unpressed: /* @__PURE__ */ __name(() => held.current.mode?.kind === "simulate" && held.current.mode.last === null, "unpressed"),
      /**
       * Its kind.
       *
       * @returns {string|null} The kind, null while it is off.
       */
      kindNow: /* @__PURE__ */ __name(() => pairingOf(held.current.mode)?.kind ?? null, "kindNow"),
      /**
       * Who is chosen.
       *
       * @returns {number|null} The competency, null for none.
       */
      first: /* @__PURE__ */ __name(() => pairingOf(held.current.mode)?.first ?? null, "first"),
      /**
       * Everyone it holds.
       *
       * @returns {Array} The competencies.
       */
      holds: /* @__PURE__ */ __name(() => {
        const { first, last: last2, before } = pairingOf(held.current.mode) ?? { first: null };
        return [first, last2, before].filter((id) => typeof id === "number");
      }, "holds"),
      /**
       * Begin, with one chosen or nobody, once no move is out.
       *
       * @param {number|null} first The competency.
       * @param {string} kind The kind.
       * @param {boolean} once Whether it is for one link alone.
       * @returns {void}
       */
      begin: /* @__PURE__ */ __name((first = null, kind = "relate", once = false) => at().afterwards(() => {
        const does = take({ act: "begin", kind, first, once });
        if (does?.does !== "begun") {
          return;
        }
        at().clear();
        draw();
        at().start(does.first);
        at().say([labels[KIND_WORDS[kind].on], ...does.first === null ? [] : [says()]].join(" "));
      }), "begin"),
      /**
       * Go over to another kind, with nobody chosen. The focus stays on what was pressed for it.
       *
       * @param {string} kind The kind.
       * @returns {void}
       */
      turn: /* @__PURE__ */ __name((kind) => {
        if (take({ act: "kind", kind })) {
          at().clear();
          at().say(labels[KIND_WORDS[kind].on]);
        }
        draw();
      }, "turn"),
      /**
       * Take a press on an item.
       *
       * @param {number} id The competency, ROOT for the structure.
       * @param {string} from The pane.
       * @param {boolean} echo Whether it is the press before it once more.
       * @returns {boolean} Whether it was the mode's.
       */
      press: /* @__PURE__ */ __name((id, from, echo = false) => {
        if (held.current.mode === null) {
          return false;
        }
        if (!echo) {
          carry(take({ act: "press", id }), from);
          draw();
        }
        return true;
      }, "press"),
      /**
       * Choose the first of the last pair again.
       *
       * @returns {void}
       */
      another: /* @__PURE__ */ __name(() => {
        carry(take({ act: "another" }), at().pane());
        draw();
      }, "another"),
      /**
       * Take a press on the structure: the top level is what the one chosen gets. The button that asked for it goes with the
       * choice, so the competency has the focus, as after a place given in "Move to": from the choice of the kind, which is
       * what is left there, the next arrow would go over to relating.
       *
       * @returns {void}
       */
      toRoot: /* @__PURE__ */ __name(() => {
        const does = take({ act: "press", id: ROOT });
        carry(does, at().pane());
        draw();
        if (does?.does === "move") {
          at().start(does.id);
          note(does.id, competencyKey(does.id));
        }
      }, "toRoot"),
      /**
       * What an item is to the mode now.
       *
       * @param {number} id The item.
       * @returns {object|null} The verdict, null while the mode is off.
       */
      verdict: /* @__PURE__ */ __name((id) => {
        const mode2 = pairingOf(held.current.mode);
        return mode2 && verdictOf(mode2, id, at().facts());
      }, "verdict"),
      /**
       * Begin a line from an item.
       *
       * @param {number} id The item.
       * @returns {boolean} Whether one is drawn: an item that cannot be chosen has none, and says why.
       */
      draw: /* @__PURE__ */ __name((id) => {
        const does = take({ act: "draw", id });
        carry(does, "map");
        draw();
        return does?.does === "draw";
      }, "draw"),
      /**
       * End the line on an item, or on nothing, which opens the search.
       *
       * @param {number|null} id The item, null for none.
       * @returns {void}
       */
      drop: /* @__PURE__ */ __name((id) => {
        typed.current = "";
        land(take(id === null ? { act: "search" } : { act: "drop", id }), "map");
        draw();
      }, "drop"),
      /**
       * Give the line up.
       *
       * @returns {void}
       */
      giveUp: /* @__PURE__ */ __name(() => {
        carry(take({ act: "giveup" }), "map");
        draw();
      }, "giveUp"),
      /**
       * Open the search, or "Move to" in its place.
       *
       * @returns {void}
       */
      search: /* @__PURE__ */ __name(() => {
        typed.current = "";
        carry(take({ act: "search" }), at().pane());
        draw();
      }, "search"),
      /**
       * A competency was given a place in "Move to", which the focus goes back from to the competency.
       *
       * @param {number} id The competency.
       * @returns {void}
       */
      placed: /* @__PURE__ */ __name((id) => {
        take({ act: "placed", id });
        note(id, competencyKey(id));
        draw();
      }, "placed"),
      /**
       * Go back from "Move to" to the panes, to pick the parent of the competency there.
       *
       * @param {number} id The competency.
       * @returns {void}
       */
      pick: /* @__PURE__ */ __name((id) => {
        if (held.current.mode?.kind !== "parent") {
          acts2.begin(id, "parent", true);
          return;
        }
        const does = take({ act: "pick", id });
        draw();
        at().start(id);
        carry(does, at().pane());
        draw();
      }, "pick"),
      /**
       * Whether the person has gone on since they asked for a move. While the mode is off a move lands as any other does.
       *
       * @param {number} id The competency.
       * @returns {boolean} Whether they have.
       */
      wentOn: /* @__PURE__ */ __name((id) => {
        const [was, focused, mode2] = [sent.current.get(id), at().focused(), pairingOf(held.current.mode)];
        sent.current.delete(id);
        if (mode2 === null) {
          return false;
        }
        return was === void 0 ? mode2.first !== null && mode2.first !== id : was.acts !== count.current || focused !== null && focused !== was.focused;
      }, "wentOn"),
      /**
       * Who has the focus once something is about a competency.
       *
       * @param {number} id The competency.
       * @returns {number} It, or the child that is chosen.
       */
      goesOnFrom: /* @__PURE__ */ __name((id) => {
        const mode2 = pairingOf(held.current.mode);
        return (mode2?.kind === "parent" ? mode2.first : null) ?? id;
      }, "goesOnFrom"),
      /**
       * What is typed in the search.
       *
       * @returns {string} The text.
       */
      typed: /* @__PURE__ */ __name(() => typed.current, "typed"),
      /**
       * Keep it.
       *
       * @param {string} text The text.
       * @returns {void}
       */
      type: /* @__PURE__ */ __name((text) => {
        typed.current = text;
      }, "type"),
      /**
       * Take a hit.
       *
       * @param {object} item The hit.
       * @returns {void}
       */
      hit: /* @__PURE__ */ __name((item) => {
        hits.current = new Map([...hits.current, [item.id, item]]);
        const drawn = searchOf(pairingOf(held.current.mode)) === "line";
        (drawn ? land : carry)(take({ act: "hit", id: item.id }), at().pane());
        draw();
      }, "hit"),
      /**
       * Close the search.
       *
       * @returns {void}
       */
      closed: /* @__PURE__ */ __name(() => {
        carry(take({ act: "closed" }), at().pane());
        draw();
      }, "closed"),
      /**
       * What a hit said of a competency.
       *
       * @param {number} id The competency.
       * @returns {object|null} The hit, null for one that was none.
       */
      known: /* @__PURE__ */ __name((id) => hits.current.get(id) ?? null, "known"),
      /**
       * A relation was undone from its line.
       *
       * @param {Array} pair The two.
       * @returns {void}
       */
      undone: /* @__PURE__ */ __name((pair) => {
        take({ act: "undone", pair });
        draw();
      }, "undone"),
      /**
       * The line was closed with nothing done.
       *
       * @returns {void}
       */
      left: /* @__PURE__ */ __name(() => {
        carry(take({ act: "left" }), "map");
        draw();
      }, "left"),
      /**
       * Some are not there any more. What tells it is whoever found out.
       *
       * @param {Array} ids The competencies.
       * @returns {void}
       */
      gone: /* @__PURE__ */ __name((ids) => {
        take({ act: "gone", ids });
        draw();
      }, "gone"),
      /**
       * Some could not be found where one above them moved to.
       *
       * @param {Array} ids The competencies.
       * @returns {void}
       */
      lost: /* @__PURE__ */ __name((ids) => {
        const [mode2, { name: name2 }] = [pairingOf(held.current.mode), held.current];
        acts2.gone(ids);
        if (mode2 && mode2.first !== null && ids.includes(mode2.first)) {
          at().say(fill(labels.hubv2_link_letgo, name2 ?? ""));
        }
      }, "lost"),
      /**
       * Say again what is to be done now: what was pressed was meant for what had gone from there.
       *
       * @returns {void}
       */
      remind: /* @__PURE__ */ __name(() => at().say(says()), "remind"),
      /**
       * Begin to simulate, once no move is out. What is heard of how it is used comes first, then that marks are back.
       *
       * @returns {void}
       */
      simulate: /* @__PURE__ */ __name(() => at().afterwards(() => {
        if (take({ act: "simulate", marks: kept.current })?.does !== "simulating") {
          return;
        }
        at().clear();
        draw();
        at().simulation?.begun();
        at().start(null);
        at().say([labels.hubv2_sim_on, says()].filter((words) => words !== "").join(" "));
      }), "simulate"),
      /**
       * Take every mark off. The focus stays on what was pressed for it.
       *
       * @returns {void}
       */
      clearMarks: /* @__PURE__ */ __name(() => {
        carry(take({ act: "clear" }), at().pane());
        draw();
      }, "clearMarks"),
      /**
       * Let go of the marks of competencies that are gone, and of those that were below them, whether it is on or not.
       *
       * @param {Array} gone The competencies the server says are gone.
       * @param {object} before The tree as it was.
       * @returns {void}
       */
      forget: /* @__PURE__ */ __name((gone, before) => {
        const marks = keepMarks(kept.current, gone, before);
        const lost = kept.current.filter((id) => !marks.includes(id));
        if (lost.length === 0) {
          return;
        }
        kept.current = marks;
        if (held.current.mode?.kind === "simulate") {
          acts2.gone(lost);
          if (marks.length === 0) {
            at().say(labels.hubv2_sim_cleared);
          }
        }
      }, "forget"),
      /**
       * Take an Escape.
       *
       * @returns {void}
       */
      back: /* @__PURE__ */ __name(() => {
        const does = take({ act: "back" });
        draw();
        if (!over(does)) {
          carry(does, "map");
        }
      }, "back"),
      /**
       * End it.
       *
       * @param {boolean} quiet Whether nothing is said, nor the focus given anywhere.
       * @returns {void}
       */
      end: /* @__PURE__ */ __name((quiet = false) => {
        const does = take({ act: "end" });
        draw();
        if (!quiet) {
          over(does);
        }
      }, "end")
    };
    return acts2;
  }, [labels, host]);
  const { name, last, refused } = state;
  const on = state.mode !== null;
  const mode = pairingOf(state.mode);
  useEffect(() => {
    if (empty && on) {
      acts.end();
    }
  }, [empty, on, acts]);
  useLayoutEffect(() => acts.settle());
  return {
    ...acts,
    mode,
    simulating: state.mode?.kind === "simulate" ? state.mode : null,
    kind: mode?.kind ?? null,
    name,
    refused: refused?.words ?? null,
    chosen: mode?.first ?? null,
    searching: searchOf(mode),
    again: mode?.last !== void 0 && mode.first === null && !mode.search ? last : null
  };
}, "useLinkMode");
export {
  useLinkMode
};
//# sourceMappingURL=uselinkmode.dev.js.map
