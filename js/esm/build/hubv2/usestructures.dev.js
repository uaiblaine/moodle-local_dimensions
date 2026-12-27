var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What is done to a structure, any of those the person manages, and to the structures of a context: the one way to each,
 * for the bar's menu, the structures' list, the tree's first row and its card, and the hub that has none (EmptyHub.tsx).
 *
 * The form opens in the workspace's own window, and a new structure and the import in the same one, and a deletion in its question
 * (usedeletion.ts). Every write asks for the right again, in the context the structure lives in.
 *
 * An import may take minutes, and its window can be left. One that ends while it is open leads to the structure; one that ends
 * after leads nowhere, and is told: in the page, and of the structure shown in the workspace's message, with the way to see it as
 * it is now.
 *
 * Only what the tab must be drawn again for draws it: an edit of the structure shown, and another one to show. Hiding one
 * changes it where it stands, and the message about it undoes it. The writes of that go one after another, each to the state
 * that was asked for, so that a second press while the first is out ends where the person left it. The tab is not drawn again
 * while one is out (useWrites()): it would show the structure as it was before.
 *
 * What is told of one goes with the workspace it was asked in. When the person is on the way elsewhere as the answer comes, it
 * is told in the page instead, and leads nowhere (useplace.ts leaving()).
 *
 * The lists are as old as their reading, so any of these may meet a structure that somebody else deleted. That is said as it
 * is, and whatever still names it is read again.
 *
 * @module     local_dimensions/hubv2/usestructures
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef, useState } from "react";
import { load, notifyError } from "./amd";
import { helpsToHide, involvedOfStructure } from "./deletion";
import { escapeHtml } from "./html";
import { leaveImport } from "./importing";
import { isGone, isRefusal } from "./moves";
import { track } from "./pending";
import { deleteStructure, setFrameworkVisibility, structureDeleteCheck } from "./repository";
import ScaleOfForm from "./ScaleOfForm";
import { fill, fillObject } from "./strings";
const FRAMEWORK_FORM_CLASS = "local_dimensions\\form\\framework_dynamic_form";
const IMPORT_FORM_CLASS = "local_dimensions\\form\\import_framework_dynamic_form";
const IMPORT_ROWS = ["editor", "separator", "encoding", "update"];
const SECTIONS = { fwlevels: "taxonomies[1]", fwscale: "scaleid" };
const useWrites = /* @__PURE__ */ __name(() => {
  const [working, setWorking] = useState(false);
  const last = useRef(null);
  return {
    working,
    /**
     * Whether any is out.
     *
     * @returns {boolean} Whether one is.
     */
    busy: /* @__PURE__ */ __name(() => last.current !== null, "busy"),
    /**
     * Write once those before it are over.
     *
     * @param {Function} write Writes and tells it.
     * @returns {void}
     */
    queue: /* @__PURE__ */ __name((write) => {
      const turn = track("framework", (last.current ?? Promise.resolve()).then(write)).catch(notifyError).then(() => {
        if (last.current === turn) {
          last.current = null;
          setWorking(false);
        }
        return void 0;
      });
      last.current = turn;
      setWorking(true);
    }, "queue")
  };
}, "useWrites");
const useStructures = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  const [run] = useState(() => {
    const say = /* @__PURE__ */ __name((words, how = { type: "success" }) => {
      load("local_dimensions/central/toast").then((toast) => toast.add(words, how)).catch(notifyError);
    }, "say");
    const tellGone = /* @__PURE__ */ __name(({ id, shortname }) => {
      const { labels, places, over } = latest.current;
      const leaving = places.leaving();
      if (over && over.shownid === id && !leaving) {
        over.gone();
      } else {
        say(leaving ? `${escapeHtml(shortname)}: ${labels.framework_gone}` : labels.framework_gone, { type: "warning" });
        over?.relist();
      }
    }, "tellGone");
    const tell = /* @__PURE__ */ __name(({ id }, words, failed, undo) => {
      const { places, over } = latest.current;
      if (places.leaving()) {
        say(escapeHtml(words), failed ? { type: "danger", autohide: false } : { type: "success" });
      } else {
        over?.notify(id, { text: words, said: words, failed }, undo);
      }
    }, "tell");
    const write = /* @__PURE__ */ __name(async (target, visible, undoing) => {
      latest.current.over?.wrote();
      try {
        await setFrameworkVisibility(target.id, visible);
      } catch (error) {
        if (isGone(error)) {
          tellGone(target);
        } else if (isRefusal(error)) {
          await notifyError(error);
          await reread();
        } else {
          await tellUnknown(target, fill(latest.current.labels.hubv2_fw_visibilityunknown, target.shortname));
        }
        return;
      }
      const { labels, over } = latest.current;
      over?.changed(target.id, visible);
      tell(
        target,
        fill(visible ? labels.hubv2_fw_nowvisible : labels.hubv2_fw_nowhidden, target.shortname),
        false,
        undoing ? null : () => setVisibility(target, !visible, true)
      );
    }, "write");
    const reread = /* @__PURE__ */ __name(async () => latest.current.places.leaving() ? void 0 : latest.current.over?.reread(), "reread");
    const tellUnknown = /* @__PURE__ */ __name(async (target, lost) => {
      const { labels, places } = latest.current;
      const wasleaving = places.leaving();
      const words = await reread().then(() => lost, () => `${lost} ${labels.hubv2_unread}`);
      if (wasleaving || !latest.current.places.leaving()) {
        tell(target, words, true, null);
      }
    }, "tellUnknown");
    const setVisibility = /* @__PURE__ */ __name((target, visible, undoing = false) => {
      latest.current.over?.writes.queue(() => write(target, visible, undoing));
    }, "setVisibility");
    const openForm = /* @__PURE__ */ __name(async (target, section, from) => {
      const toast = await load("local_dimensions/central/toast");
      if (latest.current.formOpen()) {
        return;
      }
      const { labels, structures: { contextid, canscalespage, scalesurl } } = latest.current;
      latest.current.openForm({
        formclass: FRAMEWORK_FORM_CLASS,
        title: target ? labels.central_frameworks_edit : labels.central_frameworks_new,
        args: target ? { id: target.id } : { id: 0, contextid },
        section,
        /**
         * What the form's "Configure scale" opens.
         *
         * @param {HTMLElement} host The element core draws the form in.
         * @returns {object} It.
         */
        beside: /* @__PURE__ */ __name((host2) => /* @__PURE__ */ jsxDEV(ScaleOfForm, { labels, host: host2 }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/usestructures.tsx",
          lineNumber: 323,
          columnNumber: 35
        }), "beside"),
        links: canscalespage ? /* @__PURE__ */ jsxDEV(
          "a",
          {
            className: "btn btn-link p-0 local-dimensions-hubv2-window-link",
            href: scalesurl,
            target: "_blank",
            rel: "noopener noreferrer",
            children: [
              /* @__PURE__ */ jsxDEV("i", { className: "fa fa-external-link me-1", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/usestructures.tsx",
                lineNumber: 327,
                columnNumber: 25
              }),
              labels.central_frameworks_openscales
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/usestructures.tsx",
            lineNumber: 325,
            columnNumber: 21
          }
        ) : void 0,
        /**
         * Say that it is gone, when that is why its form is not drawn.
         *
         * @param {*} error What the request rejected with.
         * @returns {boolean} Whether it was said.
         */
        unread: /* @__PURE__ */ __name((error) => {
          const gone = target !== null && isGone(error);
          if (gone) {
            tellGone(target);
          }
          return gone;
        }, "unread"),
        /**
         * Say so, and show what the page shows of it: a new structure, or the one shown again. Another one is in no
         * more of the page than the list, which reads its rows again as it opens.
         *
         * @param {*} answer The server's answer.
         * @returns {void}
         */
        saved: /* @__PURE__ */ __name((answer) => {
          toast.add(labels.central_frameworks_saved).catch(notifyError);
          const { places, over } = latest.current;
          if (places.leaving()) {
            return;
          }
          if (!target) {
            places.show(
              Number(answer?.frameworkid ?? 0),
              { from: "structure", led: true }
            );
          } else if (over && over.shownid === target.id) {
            over.again(from);
          }
        }, "saved")
      });
    }, "openForm");
    const imported = /* @__PURE__ */ __name((answer, late) => {
      const { labels, places, over } = latest.current;
      const { frameworkid, competencycount } = answer ?? {};
      const made = Number(frameworkid ?? 0);
      const done = fillObject(labels.central_frameworks_import_done, { count: String(Number(competencycount ?? 0)) });
      if (!late) {
        say(done);
        if (!places.leaving()) {
          places.show(made, { from: "structure", led: true });
        }
        return;
      }
      if (over && over.shownid === made && !places.leaving()) {
        const words = `${done} ${labels.hubv2_import_updated}`;
        over.notify(made, { text: words, said: words, failed: false }, () => over.again(null), labels.hubv2_import_show);
      } else {
        say(over ? `${done} ${labels.hubv2_import_inlist}` : done, { type: "success", autohide: false });
      }
    }, "imported");
    const openImport = /* @__PURE__ */ __name(() => {
      const tellLost = /* @__PURE__ */ __name(() => say(latest.current.labels.hubv2_import_lost, { type: "danger", autohide: false }), "tellLost");
      const { labels, structures: { contextid } } = latest.current;
      if (latest.current.formOpen()) {
        return;
      }
      latest.current.openForm({
        formclass: IMPORT_FORM_CLASS,
        title: labels.central_frameworks_import_title,
        args: { contextid },
        submit: labels["core:import"],
        fits: true,
        rows: IMPORT_ROWS,
        words: {
          sending: labels.central_frameworks_importing,
          waiting: labels.hubv2_import_waiting,
          leavetitle: labels.hubv2_import_leave_title,
          leave: labels.hubv2_import_leave,
          lost: labels.hubv2_import_lost,
          refusedlate: labels.hubv2_import_refusedlate
        },
        /**
         * Keep the list saying that it goes on.
         *
         * @returns {Function} Call it once it ended.
         */
        onLeft: /* @__PURE__ */ __name(() => leaveImport(tellLost), "onLeft"),
        saved: imported
      });
    }, "openImport");
    const remove = /* @__PURE__ */ __name((target) => {
      const { id, shortname: name, visible } = target;
      latest.current.over?.askDeletion({
        kind: "structure",
        name,
        /**
         * Read whether core would delete it, and how many competencies it has. Where the one shown is used is read as well
         * when that keeps it, and its way out is there once it is known.
         *
         * @returns {Promise} Resolves with what it involves.
         */
        check: /* @__PURE__ */ __name(() => structureDeleteCheck(id).then((answer) => {
          const { over } = latest.current;
          if (!answer.candelete && over?.shownid === id) {
            over.readUse();
          }
          return involvedOfStructure(answer);
        }), "check"),
        /**
         * Delete it.
         *
         * @returns {Promise} Resolves with core's answer.
         */
        remove: /* @__PURE__ */ __name(() => deleteStructure(id), "remove"),
        /**
         * Say that core is about to be asked.
         *
         * @returns {void}
         */
        wrote: /* @__PURE__ */ __name(() => latest.current.over?.wrote(), "wrote"),
        /**
         * Hiding it, and the lens over the one shown: another one's competencies are nowhere on the page.
         *
         * @param {object|null} involved What the server says of it.
         * @returns {object} The ways out.
         */
        ways: /* @__PURE__ */ __name((involved) => {
          const { over } = latest.current;
          return {
            hide: helpsToHide("structure", involved, visible) ? () => setVisibility(target, false) : null,
            see: over && over.shownid === id && involved?.candelete === false ? over.seeUse() : null
          };
        }, "ways"),
        /**
         * Say so, and show another in its place, or read the list again.
         *
         * @returns {void}
         */
        done: /* @__PURE__ */ __name(() => {
          const { labels, places, over } = latest.current;
          say(labels.hubv2_fw_deleted);
          if (over && over.shownid === id && !places.leaving()) {
            places.show(0, { from: "structure", led: true });
          } else {
            over?.relist();
          }
        }, "done"),
        /**
         * Say that somebody else deleted it.
         *
         * @returns {void}
         */
        gone: /* @__PURE__ */ __name(() => tellGone(target), "gone"),
        /**
         * Say that nobody answered.
         *
         * @returns {Promise} Resolves once told.
         */
        unknown: /* @__PURE__ */ __name(() => tellUnknown(target, fill(latest.current.labels.hubv2_delete_unknown, name)), "unknown"),
        /**
         * Tell why it was not deleted.
         *
         * @param {string} words The words.
         * @returns {void}
         */
        tell: /* @__PURE__ */ __name((words) => tell(target, words, true, null), "tell")
      });
    }, "remove");
    const others = /* @__PURE__ */ __name(async (id, target) => {
      const frameworks = await load("local_dimensions/central/frameworks");
      const { labels, over } = latest.current;
      if (id === "fwexport" && target) {
        await frameworks.exportFramework(target.id);
      } else if (id === "fwduplicate" && target) {
        await frameworks.duplicate(target.id);
        say(labels.hubv2_fw_duplicated);
        over?.relist();
      }
    }, "others");
    return (id, target, from) => {
      if ((id === "fwhide" || id === "fwshow") && target) {
        setVisibility(target, id === "fwshow");
        return;
      }
      if (id === "fwimport") {
        openImport();
        return;
      }
      if (id === "fwdelete") {
        if (target) {
          remove(target);
        }
        return;
      }
      const forms = id === "fwnew" || (id === "fwedit" || id in SECTIONS) && target !== null;
      const work = forms ? openForm(id === "fwnew" ? null : target, SECTIONS[id], from) : others(id, target);
      track("framework", work).catch((error) => target && isGone(error) ? tellGone(target) : notifyError(error)).catch(notifyError);
    };
  });
  return run;
}, "useStructures");
export {
  FRAMEWORK_FORM_CLASS,
  IMPORT_FORM_CLASS,
  useStructures,
  useWrites
};
//# sourceMappingURL=usestructures.dev.js.map
