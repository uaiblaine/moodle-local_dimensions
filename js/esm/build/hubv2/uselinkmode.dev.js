var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The mode in which a press links two (linkmode.ts), carried out: what each act says, selects, writes or opens, and where the focus
 * is as it ends.
 *
 * It is held in a ref beside the state, since a key pressed twice before React draws has to find what the first one did. It is the
 * only one that has a relation written from a press, from a line drawn between two cards or from a hit of the search.
 *
 * It begins once no move is out, as whatever opens something does, and lets go of what a press meant until then: the new parent
 * that was being picked, the picks, the rectangle. The first chosen is selected, so that the panel says whom it is related to; the
 * second is not. One a line is drawn from is selected once the line has come to something.
 *
 * It is over once the structure has no competency left, which others may take while it is on: nobody is left to press.
 *
 * A hit of the search may be in a branch nobody has opened: what it says of the competency is kept, since the tree has no name or
 * place of it.
 *
 * @module     local_dimensions/hubv2/uselinkmode
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { linkSays, refusalOf, step, verdictOf } from "./linkmode";
import { fill } from "./strings";
const OFF = { mode: null, name: null, last: "", refused: null };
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
  const acts = useMemo(() => {
    const at = /* @__PURE__ */ __name(() => host.current, "at");
    const take = /* @__PURE__ */ __name((act) => {
      const { mode: before, name: name2, last: last2 } = held.current;
      const { mode: mode2, does } = step(before, act, at().facts());
      const first = mode2?.first ?? null;
      const called = first === null || first === before?.first ? name2 : at().nameOf(first);
      const again = mode2?.last === void 0 || mode2.last === before?.last ? last2 : at().nameOf(mode2.last);
      held.current = { mode: mode2, name: first === null ? null : called, last: again, refused: null };
      return does;
    }, "take");
    const says = /* @__PURE__ */ __name(() => linkSays(labels, held.current.name, at().way(), searchOf(held.current.mode) !== null), "says");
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
        case "refuse":
          held.current = { ...held.current, refused: refusalOf(labels, does.why) };
          at().say(held.current.refused);
          break;
        case "say":
          at().say(says());
          break;
        default:
          break;
      }
    }, "carry");
    const land = /* @__PURE__ */ __name((does, from) => {
      if (does?.does === "write" || does?.does === "line") {
        at().select(does.a, "map");
      }
      carry(does, from);
    }, "land");
    const over = /* @__PURE__ */ __name(() => {
      at().say(labels.hubv2_relate_off);
      at().release();
    }, "over");
    const draw = /* @__PURE__ */ __name(() => setState(held.current), "draw");
    return {
      /**
       * Whether it is on.
       *
       * @returns {boolean} Whether it is.
       */
      on: /* @__PURE__ */ __name(() => held.current.mode !== null, "on"),
      /**
       * Who is chosen.
       *
       * @returns {number|null} The competency, null for none.
       */
      first: /* @__PURE__ */ __name(() => held.current.mode?.first ?? null, "first"),
      /**
       * Everyone it holds.
       *
       * @returns {Array} The competencies.
       */
      holds: /* @__PURE__ */ __name(() => {
        const { first, last: last2, before } = held.current.mode ?? { first: null };
        return [first, last2, before].filter((id) => typeof id === "number");
      }, "holds"),
      /**
       * Begin, with one chosen or nobody, once no move is out.
       *
       * @param {number|null} first The competency.
       * @returns {void}
       */
      begin: /* @__PURE__ */ __name((first = null) => at().afterwards(() => {
        const does = take({ act: "begin", kind: "relate", first });
        if (does?.does !== "begun") {
          return;
        }
        const words = [at().clear(), labels.hubv2_relate_on, ...does.first === null ? [] : [says()]];
        draw();
        at().start(does.first);
        at().say(words.filter((part) => part !== "").join(" "));
      }), "begin"),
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
       * What an item is to the mode now.
       *
       * @param {number} id The item.
       * @returns {object|null} The verdict, null while the mode is off.
       */
      verdict: /* @__PURE__ */ __name((id) => held.current.mode && verdictOf(held.current.mode, id, at().facts()), "verdict"),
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
       * Open the search.
       *
       * @returns {void}
       */
      search: /* @__PURE__ */ __name(() => {
        typed.current = "";
        take({ act: "search" });
        draw();
      }, "search"),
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
        const drawn = searchOf(held.current.mode) === "line";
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
       * Take an Escape.
       *
       * @returns {void}
       */
      back: /* @__PURE__ */ __name(() => {
        const does = take({ act: "back" });
        draw();
        if (does?.does === "ended") {
          over();
        } else {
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
        if (does && !quiet) {
          over();
        }
      }, "end")
    };
  }, [labels, host]);
  const { mode, name, last, refused } = state;
  const on = mode !== null;
  useEffect(() => {
    if (empty && on) {
      acts.end();
    }
  }, [empty, on, acts]);
  return {
    ...acts,
    mode,
    name,
    refused,
    chosen: mode?.first ?? null,
    searching: searchOf(mode),
    again: mode?.last !== void 0 && mode.first === null && !mode.search ? last : null
  };
}, "useLinkMode");
export {
  useLinkMode
};
//# sourceMappingURL=uselinkmode.dev.js.map
