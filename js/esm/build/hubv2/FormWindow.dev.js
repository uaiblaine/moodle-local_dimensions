var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * A form of core's in a window of the workspace's, in place of core_form/modalform.
 *
 * The window is React's: its frame (Window.tsx), its buttons and the question before something typed is lost. The form
 * is core's, whatever fields a site has added to it: React draws one empty element for it, once, and never looks inside
 * (formhost.ts). Any class of core_form\dynamic_form can be shown; nothing here knows what it edits.
 *
 * What it is doing is said in one line that lives as long as it does: words put in the page together with the element
 * that announces them are often not read.
 *
 * @module     local_dimensions/hubv2/FormWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import { load, notifyError } from "./amd";
import { useAskToLeave } from "./askleave";
import { firstRefused } from "./formdom";
import { hostForm } from "./formhost";
import { closing } from "./formphase";
import { track } from "./pending";
import Window from "./Window";
const SKELETON = ["parent", "name", "idnumber", "editor", "scale", "more"];
const statusOf = /* @__PURE__ */ __name((labels, phase, before) => {
  switch (phase) {
    case "loading":
    case "redrawing":
      return labels.hubv2_form_loading;
    case "saving":
      return labels.hubv2_form_saving;
    case "unanswered":
      return labels.hubv2_form_unanswered;
    default:
      return before === "loading" || before === "redrawing" ? labels.hubv2_form_ready : "";
  }
}, "statusOf");
const report = /* @__PURE__ */ __name((reason) => {
  notifyError(reason).catch(() => null);
}, "report");
const sayRefused = /* @__PURE__ */ __name((words) => {
  load("local_dimensions/central/toast").then((toast) => toast.add(words, { type: "danger" })).catch(notifyError);
}, "sayRefused");
const FormWindow = /* @__PURE__ */ __name((props) => {
  const { labels, title, links, onLostFocus } = props;
  const latest = useRef(props);
  latest.current = props;
  const place = useRef(null);
  const hosted = useRef(null);
  const asking = useRef(false);
  const question = useAskToLeave(labels);
  const [phase, setPhase] = useState("loading");
  const before = useRef("loading");
  const [status, setStatus] = useState("");
  useEffect(() => {
    setStatus(statusOf(labels, phase, before.current));
    before.current = phase;
  }, [labels, phase]);
  useEffect(() => {
    let gone = false;
    const opening = document.activeElement;
    const draw = /* @__PURE__ */ __name(async () => {
      const [DynamicForm, checker] = await Promise.all([load("core_form/dynamicform"), load("core_form/changechecker")]);
      if (gone || !place.current) {
        return;
      }
      const { formclass, args, section } = latest.current;
      hosted.current = hostForm(place.current, { DynamicForm, checker }, { formclass, args }, {
        /**
         * Take the form's phase. An answer that comes under the question whether to wait for it takes the question's place;
         * the field it is about had no focus to take under it.
         *
         * @param {string} next The phase.
         * @returns {void}
         */
        phase: /* @__PURE__ */ __name((next) => {
          setPhase(next);
          if (next === "ready") {
            question.answered().then((wasopen) => {
              const form = wasopen ? place.current?.querySelector("form") : null;
              return form && firstRefused(form)?.focus();
            }).catch(notifyError);
          }
        }, "phase"),
        /**
         * Hand the server's answer on.
         *
         * @param {*} answer The answer.
         * @returns {void}
         */
        saved: /* @__PURE__ */ __name((answer) => latest.current.onSaved(answer), "saved"),
        failed: report,
        /**
         * Say that what the person stopped waiting for was not saved.
         *
         * @returns {void}
         */
        refusedlate: /* @__PURE__ */ __name(() => sayRefused(labels.hubv2_form_refusedlate), "refusedlate")
      });
      await hosted.current.drawn;
      if (section && !gone && document.activeElement === opening) {
        hosted.current?.openAt(section);
      }
    }, "draw");
    track("form", draw()).catch((error) => {
      if (!gone) {
        latest.current.onClose();
        if (!latest.current.onUnread?.(error)) {
          report(error);
        }
      }
    });
    return () => {
      gone = true;
      hosted.current?.stop();
    };
  }, []);
  const leave = /* @__PURE__ */ __name(() => {
    hosted.current?.forget();
    latest.current.onClose();
  }, "leave");
  const ask = /* @__PURE__ */ __name(async (unanswered) => {
    asking.current = true;
    try {
      if (await question.ask(unanswered)) {
        leave();
      }
    } finally {
      asking.current = false;
    }
  }, "ask");
  const dismiss = /* @__PURE__ */ __name(() => {
    const form = hosted.current;
    const answer = closing(form?.phase() ?? "loading", asking.current, form?.changed() ?? false);
    if (answer === "close") {
      leave();
    } else if (answer !== "stay") {
      ask(answer === "askunanswered").catch(notifyError);
    }
  }, "dismiss");
  const saving = phase === "saving" ? true : void 0;
  const sent = phase === "saving" || phase === "unanswered";
  const frame = /* @__PURE__ */ jsxDEV(
    Window,
    {
      labels,
      title,
      busy: phase === "saving",
      onDismiss: dismiss,
      onLostFocus,
      foot: /* @__PURE__ */ jsxDEV(Fragment, { children: [
        links,
        /* @__PURE__ */ jsxDEV(
          "span",
          {
            className: phase === "unanswered" ? "local-dimensions-hubv2-window-status" : "visually-hidden",
            role: "status",
            children: status
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
            lineNumber: 256,
            columnNumber: 21
          }
        ),
        /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", "aria-disabled": saving, onClick: dismiss, children: labels["core:cancel"] }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
          lineNumber: 258,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "btn btn-primary",
            "aria-disabled": phase === "ready" ? void 0 : true,
            onClick: () => hosted.current?.submit(),
            children: [
              sent ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm me-2", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
                lineNumber: 263,
                columnNumber: 33
              }) : null,
              labels["core:savechanges"]
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
            lineNumber: 261,
            columnNumber: 21
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
        lineNumber: 254,
        columnNumber: 17
      }),
      children: [
        phase === "loading" ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-sk local-dimensions-hubv2-window-sk", "aria-hidden": "true", children: SKELETON.map((row) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-window-skrow", children: [
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-window-sklabel", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
            lineNumber: 273,
            columnNumber: 33
          }) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
            lineNumber: 272,
            columnNumber: 29
          }),
          /* @__PURE__ */ jsxDEV("span", { className: `local-dimensions-sk-block local-dimensions-hubv2-window-skfield${row === "editor" ? " local-dimensions-hubv2-window-skfield--tall" : ""}` }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
            lineNumber: 275,
            columnNumber: 29
          })
        ] }, row, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
          lineNumber: 271,
          columnNumber: 25
        })) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
          lineNumber: 269,
          columnNumber: 17
        }) : null,
        /* @__PURE__ */ jsxDEV("div", { ref: place, className: "modal-form-dialogue" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
          lineNumber: 283,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
      lineNumber: 252,
      columnNumber: 9
    }
  );
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    frame,
    question.layer
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
    lineNumber: 286,
    columnNumber: 12
  });
}, "FormWindow");
var FormWindow_default = FormWindow;
export {
  FormWindow_default as default,
  statusOf
};
//# sourceMappingURL=FormWindow.dev.js.map
