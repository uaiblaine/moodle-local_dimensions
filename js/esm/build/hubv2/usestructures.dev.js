var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What is done to a structure, any of those the person manages, and to the structures of a context: the one way to each,
 * for the bar's menu, the structures' list, the tree's first row and its card, and the hub that has none (EmptyHub.tsx).
 *
 * The form opens in the workspace's own window, and a new structure in the same one; the import and the question before a
 * deletion are the Structures tab's (amd/src/central/frameworks.js). Every write asks for the right again, in the context the
 * structure lives in.
 *
 * Only what the tab must be drawn again for draws it: an edit of the structure shown, and another one to show. Hiding one
 * changes it where it stands, and the message about it undoes it. The writes of that go one after another, each to the state
 * that was asked for, so that a second press while the first is out ends where the person left it.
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
import { isRefusal } from "./moves";
import { track } from "./pending";
import { setFrameworkVisibility } from "./repository";
import { fill } from "./strings";
const FRAMEWORK_FORM_CLASS = "local_dimensions\\form\\framework_dynamic_form";
const GONE = ["framework_gone", "invalidrecord"];
const SECTIONS = { fwlevels: "taxonomies[1]", fwscale: "scaleid" };
const isGone = /* @__PURE__ */ __name((error) => isRefusal(error) && GONE.includes(String(error.errorcode)), "isGone");
const useStructures = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  const [run] = useState(() => {
    let writing = null;
    const say = /* @__PURE__ */ __name((words, type = "success") => {
      load("local_dimensions/central/toast").then((toast) => toast.add(words, { type })).catch(notifyError);
    }, "say");
    const tellGone = /* @__PURE__ */ __name((id) => {
      const { labels, over } = latest.current;
      if (over && over.shownid === id) {
        over.gone();
      } else {
        say(labels.framework_gone, "warning");
        over?.relist();
      }
    }, "tellGone");
    const write = /* @__PURE__ */ __name(async (target, visible, undoing) => {
      latest.current.over?.wrote();
      try {
        await setFrameworkVisibility(target.id, visible);
      } catch (error) {
        if (isGone(error)) {
          tellGone(target.id);
        } else if (isRefusal(error)) {
          await notifyError(error);
          await latest.current.over?.reread();
        } else {
          await tellUnknown(target);
        }
        return;
      }
      const { labels, over } = latest.current;
      over?.changed(target.id, visible);
      const words = fill(visible ? labels.hubv2_fw_nowvisible : labels.hubv2_fw_nowhidden, target.shortname);
      over?.notify(
        target.id,
        { text: words, said: words, failed: false },
        undoing ? null : () => setVisibility(target, !visible, true)
      );
    }, "write");
    const tellUnknown = /* @__PURE__ */ __name(async (target) => {
      const { labels, over } = latest.current;
      const lost = fill(labels.hubv2_fw_visibilityunknown, target.shortname);
      const words = await Promise.resolve(over?.reread()).then(() => lost, () => `${lost} ${labels.hubv2_unread}`);
      over?.notify(target.id, { text: words, said: words, failed: true }, null);
    }, "tellUnknown");
    const setVisibility = /* @__PURE__ */ __name((target, visible, undoing = false) => {
      writing = track("framework", (writing ?? Promise.resolve()).then(() => write(target, visible, undoing))).catch(notifyError);
    }, "setVisibility");
    const openForm = /* @__PURE__ */ __name(async (target, section, from) => {
      const [frameworks, toast] = await Promise.all([
        load("local_dimensions/central/frameworks"),
        load("local_dimensions/central/toast")
      ]);
      if (latest.current.formOpen()) {
        return;
      }
      frameworks.listenForScale();
      const { labels, structures: { contextid, canscalespage, scalesurl } } = latest.current;
      latest.current.openForm({
        formclass: FRAMEWORK_FORM_CLASS,
        title: target ? labels.central_frameworks_edit : labels.central_frameworks_new,
        args: target ? { id: target.id } : { id: 0, contextid },
        section,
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
                lineNumber: 242,
                columnNumber: 25
              }),
              labels.central_frameworks_openscales
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/usestructures.tsx",
            lineNumber: 240,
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
            tellGone(target.id);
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
          const { root, places, over } = latest.current;
          if (!root.current) {
            return;
          }
          if (!target) {
            places.show(Number(answer?.frameworkid ?? 0), { from: "structure" });
          } else if (over && over.shownid === target.id) {
            over.again(from);
          }
        }, "saved")
      });
    }, "openForm");
    const remove = /* @__PURE__ */ __name(async (target) => {
      const frameworks = await load("local_dimensions/central/frameworks");
      if (!await frameworks.confirmDelete({ id: target.id, name: target.shortname })) {
        return;
      }
      const { labels, places, over } = latest.current;
      say(labels.hubv2_fw_deleted);
      if (over && over.shownid === target.id) {
        places.show(0, { from: "structure" });
      } else {
        over?.relist();
      }
    }, "remove");
    const others = /* @__PURE__ */ __name(async (id, target) => {
      const frameworks = await load("local_dimensions/central/frameworks");
      const { labels, structures: { contextid }, places, over } = latest.current;
      if (id === "fwimport") {
        await frameworks.importFramework(contextid, (made) => places.show(made, { from: "structure" }));
      } else if (id === "fwexport" && target) {
        await frameworks.exportFramework(target.id);
      } else if (id === "fwduplicate" && target) {
        await frameworks.duplicate(target.id);
        say(labels.hubv2_fw_duplicated);
        over?.relist();
      } else if (id === "fwdelete" && target) {
        await remove(target);
      }
    }, "others");
    return (id, target, from) => {
      if ((id === "fwhide" || id === "fwshow") && target) {
        setVisibility(target, id === "fwshow");
        return;
      }
      const forms = id === "fwnew" || (id === "fwedit" || id in SECTIONS) && target !== null;
      const work = forms ? openForm(id === "fwnew" ? null : target, SECTIONS[id], from) : others(id, target);
      (id === "fwdelete" ? work : track("framework", work)).catch((error) => target && isGone(error) ? tellGone(target.id) : notifyError(error)).catch(notifyError);
    };
  });
  return run;
}, "useStructures");
export {
  FRAMEWORK_FORM_CLASS,
  isGone,
  useStructures
};
//# sourceMappingURL=usestructures.dev.js.map
