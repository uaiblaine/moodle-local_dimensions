var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Asking a question with two answers, one at a time.
 *
 * The answer is given once the question is out of the page and the focus is back where it was: what a yes leads to, a form, an
 * editor, the end of the window that asked, comes after that. A question whose window goes away is answered no, and so is one that
 * is asked while another is open.
 *
 * Whoever asks draws `layer` beside its own window, never inside it (dialogstack.ts).
 *
 * @module     local_dimensions/hubv2/usequestion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { createElement, useEffect, useRef, useState } from "react";
import { notifyError } from "./amd";
import Question from "./Question";
import { useWhenGone } from "./whengone";
const useQuestion = /* @__PURE__ */ __name((labels, onLostFocus = () => void 0) => {
  const [asked, setAsked] = useState(null);
  const waiting = useRef(null);
  const whenGone = useWhenGone(asked);
  useEffect(() => () => {
    waiting.current?.give(false);
    waiting.current = null;
  }, []);
  const take = /* @__PURE__ */ __name((yes) => {
    const asker = waiting.current;
    if (!asker || asker.answered) {
      return;
    }
    asker.answered = true;
    whenGone().then(() => {
      if (waiting.current === asker) {
        waiting.current = null;
        asker.give(yes);
      }
      return void 0;
    }).catch(notifyError);
    setAsked(null);
  }, "take");
  return {
    /**
     * Ask.
     *
     * @param {object} next What to say.
     * @returns {Promise} Resolves with whether the answer was yes; never rejects.
     */
    ask: /* @__PURE__ */ __name((next) => {
      if (waiting.current) {
        return Promise.resolve(false);
      }
      return new Promise((resolve) => {
        waiting.current = { give: resolve, answered: false };
        setAsked(next);
      });
    }, "ask"),
    /**
     * Take the open one away.
     *
     * @returns {void}
     */
    drop: /* @__PURE__ */ __name(() => take(false), "drop"),
    layer: asked ? createElement(Question, { labels, asked, onAnswer: take, onLostFocus }) : null,
    /**
     * Whether one is open.
     *
     * @returns {boolean} Whether it is.
     */
    open: /* @__PURE__ */ __name(() => waiting.current !== null, "open")
  };
}, "useQuestion");
export {
  useQuestion
};
//# sourceMappingURL=usequestion.dev.js.map
