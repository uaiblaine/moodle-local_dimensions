var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Hiding a template and showing it, with the offer to undo that.
 *
 * The row and the title change at once, marked busy. Then the service writes, the template is read again, and the message says what
 * it is now, by that reading. The writes of one template go one after the other, and only the last thing the page wrote is told.
 * Before an undo writes, the template is read: what somebody else made of it meanwhile is theirs, and is left.
 *
 * A write that is refused puts the row back. One that nobody answered may be done or not, so the message says that it is not known,
 * and the row what is read next.
 *
 * Core's hourly task gives a plan to every member of a template's cohorts who has none, whatever the reason, once the template is
 * visible and was changed: a message about one that is shown says so where that can be.
 *
 * @module     local_dimensions/plans/usevisibility
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useMemo, useRef } from "react";
import { notifyError } from "../hubv2/amd";
import { isMac, spokenShortcut } from "../hubv2/commands";
import { isRefusal } from "../hubv2/moves";
import { track } from "../hubv2/pending";
import { fill } from "../hubv2/strings";
import { getTemplate, setVisibility } from "./repository";
import { placeOf } from "./store";
const GONE = "template_gone";
const visibilityWords = /* @__PURE__ */ __name((labels, name, visible, detail) => {
  if (!visible) {
    return fill(labels.hubplans_nowhidden, name);
  }
  const gives = detail !== null && detail.counts.cohorts > 0 && !detail.template.past;
  return fill(labels.hubplans_nowvisible, name) + (gives ? ` ${labels.hubplans_cohortsget}` : "");
}, "visibilityWords");
const createVisibility = /* @__PURE__ */ __name((at) => {
  let writes = 0;
  const stands = /* @__PURE__ */ __name(async ({ id, name }, visible) => {
    const { plans, notice, labels } = at();
    try {
      const answer = await getTemplate(id, placeOf(plans.now().list.asked.scope));
      if (answer.found && answer.template.visible !== visible) {
        return true;
      }
      if (answer.found) {
        notice.tell({ text: fill(labels.hubplans_notundone, name), failed: true });
      }
    } catch (error) {
      notifyError(error);
    }
    return false;
  }, "stands");
  const write = /* @__PURE__ */ __name((template, visible, undoing) => {
    const { id, name } = template;
    const serial = ++writes;
    const { plans, notice, labels, back, hold = /* @__PURE__ */ __name((task) => task, "hold") } = at();
    const turn = notice.end();
    plans.change({ type: "flies", id, visible, serial });
    const toRow = /* @__PURE__ */ __name(() => {
      back(id);
    }, "toRow");
    const undo = /* @__PURE__ */ __name(() => write(template, !visible, true), "undo");
    const go = /* @__PURE__ */ __name(async (live) => {
      if (undoing && !await stands(template, visible)) {
        plans.change({ type: "landed", id, serial, visible: null });
        await plans.readTemplate(id, true);
        return;
      }
      if (!live()) {
        return;
      }
      let done = false;
      try {
        done = (await setVisibility(id, visible)).success;
      } catch (error) {
        if (isRefusal(error)) {
          plans.change({ type: "landed", id, serial, visible: null });
          if (error.errorcode !== GONE) {
            notifyError(error);
          }
          await plans.readTemplate(id, true);
          return;
        }
        at().notice.tell({ text: fill(labels.hubplans_visibility_unknown, name), failed: true, back: toRow });
        await plans.readTemplate(id, true);
        plans.change({ type: "landed", id, serial, visible: null });
        plans.wrote();
        return;
      }
      plans.change({ type: "landed", id, serial, visible: done ? visible : null });
      plans.wrote();
      const outcome = await plans.readTemplate(id, true);
      if (outcome.kind === "gone" || !at().notice.isLast(turn) || !live()) {
        return;
      }
      const detail = outcome.kind === "read" ? outcome.detail : null;
      const now = detail?.template.visible ?? visible;
      at().notice.tell({
        text: visibilityWords(labels, detail?.template.shortname ?? name, now, detail),
        back: toRow,
        ...undoing || now !== visible ? {} : {
          undo,
          more: fill(labels.hubv2_undo_key, spokenShortcut({ key: "Z", mod: true }, isMac()))
        }
      });
    }, "go");
    hold(track("planvisibility", plans.laneOf(id).run(go, id))).catch(notifyError);
  }, "write");
  return (template, visible) => write(template, visible, false);
}, "createVisibility");
const useVisibility = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  return useMemo(() => createVisibility(() => latest.current), []);
}, "useVisibility");
export {
  useVisibility,
  visibilityWords
};
//# sourceMappingURL=usevisibility.dev.js.map
