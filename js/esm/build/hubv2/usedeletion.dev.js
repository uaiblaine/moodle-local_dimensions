var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * A deletion, of a competency or of a structure, from the press to its end (deletionsteps.ts).
 *
 * One window at a time. It is there from the press on, and stays until core has answered, so that a refusal stands where the
 * question was; it goes before what was deleted leaves the page, so that the focus is back on the row, and goes on
 * from there to its neighbour.
 *
 * A window can be left once its deletion has been out for long. What the person agreed to goes on, and what became of it is told
 * where they are (`tell`), the server's refusal and a deletion that was not made included. Its late answers change nothing of a
 * window opened since: each window has its number.
 *
 * What is being deleted counts as something written (`working`), whether its window is open or not.
 *
 * @module     local_dimensions/hubv2/usedeletion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef, useState } from "react";
import { notifyError } from "./amd";
import { isSameDeletion, refusalOf } from "./deletion";
import { OPENING, isOut, mayLeave, nextDeletion } from "./deletionsteps";
import { PATIENCE } from "./formphase";
import { isGone, isRefusal, reasonOf } from "./moves";
import { track } from "./pending";
import { fill } from "./strings";
import { useWhenGone } from "./whengone";
const useDeletion = /* @__PURE__ */ __name((labels) => {
  const [layer, setLayer] = useState(null);
  const layerRef = useRef(null);
  const [working, setWorking] = useState(false);
  const out = useRef(0);
  const serial = useRef(0);
  const whenGone = useWhenGone(layer);
  const show = /* @__PURE__ */ __name((next) => {
    const { subject } = next ?? layerRef.current;
    layerRef.current = next;
    setLayer(next);
    subject.mark?.(next !== null && (next.deletion.step === "asks" || isOut(next.deletion.step)));
  }, "show");
  const isOpen = /* @__PURE__ */ __name((asked) => layerRef.current?.serial === asked.serial, "isOpen");
  const happens = /* @__PURE__ */ __name((asked, happening) => {
    const current = layerRef.current;
    if (!current || !isOpen(asked)) {
      return false;
    }
    show({ ...current, deletion: nextDeletion(current.deletion, happening) });
    return true;
  }, "happens");
  const close = /* @__PURE__ */ __name(async (asked) => {
    if (isOpen(asked)) {
      const gone = whenGone();
      show(null);
      await gone;
    }
  }, "close");
  const failed = /* @__PURE__ */ __name(async (asked, error, isagreed) => {
    const { subject } = asked;
    if (!isagreed && !isOpen(asked)) {
      return;
    }
    if (isGone(error)) {
      await close(asked);
      subject.gone();
    } else if (isRefusal(error)) {
      refused(asked, null, reasonOf(error));
    } else if (!happens(asked, { type: "lost" })) {
      subject.tell(fill(labels.hubv2_delete_not_checked, subject.name));
    }
  }, "failed");
  const refused = /* @__PURE__ */ __name((asked, involved, words) => {
    const { kind, name, tell } = asked.subject;
    if (!happens(asked, { type: "refused", involved, words })) {
      const { lead, reasons } = refusalOf(labels, kind, involved);
      tell([`${fill(labels.hubv2_delete_blocked_title, name)}.`, ...words ? [words] : [lead, ...reasons]].join(" "));
    }
  }, "refused");
  const check = /* @__PURE__ */ __name((asked) => {
    track("deletion", asked.subject.check()).then((involved) => {
      happens(asked, { type: "checked", involved });
      return void 0;
    }, (error) => failed(asked, error, false)).catch(notifyError);
  }, "check");
  const carryOut = /* @__PURE__ */ __name(async (asked, agreed) => {
    const { subject } = asked;
    let now;
    try {
      now = await subject.check();
    } catch (error) {
      await failed(asked, error, true);
      return;
    }
    if (!isSameDeletion(agreed, now)) {
      if (!now.candelete) {
        refused(asked, now, "");
      } else if (!happens(asked, { type: "checked", involved: now })) {
        subject.tell(fill(labels.hubv2_delete_not_changed, subject.name));
      }
      return;
    }
    subject.wrote();
    let deleted = false;
    try {
      deleted = await subject.remove();
    } catch (error) {
      if (isRefusal(error)) {
        await failed(asked, error, true);
        return;
      }
      await close(asked);
      await subject.unknown();
      return;
    }
    if (!deleted) {
      refused(asked, await subject.check().catch(() => null), "");
      return;
    }
    await close(asked);
    await subject.done(agreed);
  }, "carryOut");
  return {
    layer,
    /**
     * Whether a window is open.
     *
     * @returns {boolean} Whether one is.
     */
    open: /* @__PURE__ */ __name(() => layerRef.current !== null, "open"),
    working,
    /**
     * Whether one is being deleted.
     *
     * @returns {boolean} Whether one is.
     */
    busy: /* @__PURE__ */ __name(() => out.current > 0, "busy"),
    /**
     * Open the window at once, and check what the deletion involves. A second press while one is open does nothing.
     *
     * @param {object} subject What is deleted.
     * @returns {void}
     */
    ask: /* @__PURE__ */ __name((subject) => {
      if (layerRef.current === null) {
        const asked = { serial: ++serial.current, subject, deletion: OPENING };
        show(asked);
        check(asked);
      }
    }, "ask"),
    /**
     * Check again what nobody answered.
     *
     * @returns {void}
     */
    again: /* @__PURE__ */ __name(() => {
      const asked = layerRef.current;
      if (asked?.deletion.step === "unread") {
        happens(asked, { type: "again" });
        check(asked);
      }
    }, "again"),
    /**
     * Delete what the window names, once.
     *
     * @returns {void}
     */
    agree: /* @__PURE__ */ __name(() => {
      const asked = layerRef.current;
      const agreed = asked?.deletion.involved;
      if (!asked || !agreed || asked.deletion.step !== "asks") {
        return;
      }
      happens(asked, { type: "agreed" });
      const patience = window.setTimeout(() => happens(asked, { type: "waited" }), PATIENCE);
      out.current++;
      setWorking(true);
      track("deletion", carryOut(asked, agreed)).catch(notifyError).finally(() => {
        window.clearTimeout(patience);
        out.current--;
        setWorking(out.current > 0);
      });
    }, "agree"),
    /**
     * Close the window, unless what it asked about is being deleted.
     *
     * @returns {void}
     */
    dismiss: /* @__PURE__ */ __name(() => {
      const asked = layerRef.current;
      if (asked && mayLeave(asked.deletion.step)) {
        close(asked).catch(notifyError);
      }
    }, "dismiss"),
    /**
     * Close the window and do something in its place.
     *
     * @param {Function} act What to do.
     * @returns {void}
     */
    leaveFor: /* @__PURE__ */ __name((act) => {
      const asked = layerRef.current;
      if (asked) {
        close(asked).then(act).catch(notifyError);
      }
    }, "leaveFor")
  };
}, "useDeletion");
export {
  useDeletion
};
//# sourceMappingURL=usedeletion.dev.js.map
