var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The one message of the Learning plans tab, as MoveToast.tsx draws it: what was done, with "Undo" or with a way to it, or what
 * went wrong.
 *
 * There is one offer to undo, of the last thing done. It ends with another message, with any later write of the page (end()), and
 * as the message goes: after its time, or closed. What went wrong is the exception: until it is closed it stands over what is told
 * after it, or until who told it knows more (forget()). Nothing else is stored, and no message opens anything.
 *
 * What is long on its way is told too (wait()), for as long as it is.
 *
 * @module     local_dimensions/plans/usenotice
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useMemo, useRef, useState } from "react";
const standingOf = /* @__PURE__ */ __name((toast) => {
  if (!toast?.failed) {
    return toast?.standing ?? [];
  }
  const { serial, text, said } = toast;
  return [...toast.standing.filter((item) => item.said !== said), { serial, text, said, flight: null }];
}, "standingOf");
const leftOf = /* @__PURE__ */ __name(({ standing }) => {
  const last = standing[standing.length - 1];
  return last ? { ...last, failed: true, undo: false, standing: standing.slice(0, -1) } : null;
}, "leftOf");
const useNotice = /* @__PURE__ */ __name((announce) => {
  const [toast, setToast] = useState(null);
  const shown = useRef(null);
  const way = useRef(null);
  const count = useRef(0);
  const writes = useRef(0);
  const say = useRef(announce);
  useEffect(() => {
    say.current = announce;
  });
  const ways = useMemo(() => {
    const post = /* @__PURE__ */ __name((next) => {
      shown.current = next;
      setToast(next);
    }, "post");
    const take = /* @__PURE__ */ __name((run) => {
      const toast2 = shown.current;
      way.current = null;
      post(leftOf(toast2));
      toast2.notice?.back();
      run();
    }, "take");
    const offer = /* @__PURE__ */ __name(() => shown.current?.notice?.undo ?? null, "offer");
    return {
      /**
       * Tell something, in the place of what was told.
       *
       * @param {object} telling What.
       * @returns {number} The message's number.
       */
      tell: /* @__PURE__ */ __name(({ text, more, failed = false, undo, way: leads, back = /* @__PURE__ */ __name(() => void 0, "back") }) => {
        const said = more ? `${text} ${more}` : text;
        way.current = leads?.go ?? null;
        post({
          text,
          said,
          failed,
          whole: true,
          serial: ++count.current,
          flight: null,
          undo: undo !== void 0 || leads !== void 0,
          notice: { undo: undo ?? null, back, ...leads ? { way: leads.word } : {} },
          standing: standingOf(shown.current)
        });
        say.current(said);
        return count.current;
      }, "tell"),
      /**
       * Take a message away, wherever it stands.
       *
       * @param {number} serial Its number.
       * @returns {void}
       */
      forget: /* @__PURE__ */ __name((serial) => {
        const { current: toast2 } = shown;
        if (toast2?.serial === serial) {
          post(leftOf(toast2));
        } else if (toast2?.standing.some((item) => item.serial === serial)) {
          post({ ...toast2, standing: toast2.standing.filter((item) => item.serial !== serial) });
        }
      }, "forget"),
      /**
       * Say that something is long on its way.
       *
       * @param {string} text The words.
       * @returns {void}
       */
      wait: /* @__PURE__ */ __name((text) => {
        way.current = null;
        post({
          text,
          said: text,
          failed: false,
          going: true,
          whole: true,
          serial: ++count.current,
          flight: null,
          undo: false,
          standing: standingOf(shown.current)
        });
        say.current(text);
      }, "wait"),
      /**
       * It is no longer: what went wrong before is left.
       *
       * @returns {void}
       */
      waited: /* @__PURE__ */ __name(() => {
        if (shown.current?.going) {
          post(leftOf(shown.current));
        }
      }, "waited"),
      /**
       * End the offer to undo; the words stay for their time.
       *
       * @returns {number} The number of the write that ends it.
       */
      end: /* @__PURE__ */ __name(() => {
        if (shown.current?.notice && offer()) {
          post({ ...shown.current, undo: false, notice: { ...shown.current.notice, undo: null } });
        }
        return ++writes.current;
      }, "end"),
      /**
       * Whether nothing was written since.
       *
       * @param {number} write The number of a write.
       * @returns {boolean} Whether it is the last one.
       */
      isLast: /* @__PURE__ */ __name((write) => write === writes.current, "isLast"),
      /**
       * Do what the message's button does.
       *
       * @returns {void}
       */
      press: /* @__PURE__ */ __name(() => {
        const run = offer() ?? way.current;
        if (run) {
          take(run);
        }
      }, "press"),
      /**
       * Close it, with what went wrong before.
       *
       * @returns {void}
       */
      close: /* @__PURE__ */ __name(() => {
        const back = shown.current?.notice?.back;
        way.current = null;
        post(null);
        back?.();
      }, "close"),
      /**
       * Take what was told for long enough away.
       *
       * @returns {void}
       */
      told: /* @__PURE__ */ __name(() => {
        if (shown.current) {
          way.current = null;
          post(leftOf(shown.current));
        }
      }, "told"),
      /**
       * Undo the last thing done.
       *
       * @returns {boolean} Whether there was anything to undo.
       */
      undo: /* @__PURE__ */ __name(() => {
        const run = offer();
        if (run) {
          take(run);
        }
        return run !== null;
      }, "undo")
    };
  }, []);
  return useMemo(() => ({ toast, ...ways }), [toast, ways]);
}, "useNotice");
export {
  useNotice
};
//# sourceMappingURL=usenotice.dev.js.map
