var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * A form of core's in a window of the workspace's, in place of core_form/modalform.
 *
 * The window is React's: its frame (Window.tsx), its buttons and the question before something typed is lost. The form
 * is core's, whatever fields a site has added to it: React draws one empty element for it, once, and never looks inside
 * (formhost.ts). Any class of core_form\dynamic_form can be shown; nothing here knows what it edits. What a form needs beside it,
 * as the window that configures a scale, its owner draws (`beside`), and what it says while it waits may be its owner's too
 * (`words`).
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
import { clearRefusals, focusRefused } from "./formdom";
import { hostForm } from "./formhost";
import { closing } from "./formphase";
import { escapeHtml } from "./html";
import { isRefusal, reasonOf } from "./moves";
import { track } from "./pending";
import { tellOnceFree } from "./untold";
import Window from "./Window";
const SKELETON = ["parent", "name", "idnumber", "editor", "scale", "more"];
const statusOf = /* @__PURE__ */ __name((labels, phase, before, words) => {
  switch (phase) {
    case "loading":
    case "redrawing":
      return labels.hubv2_form_loading;
    case "saving":
      return words?.sending ?? labels.hubv2_form_saving;
    case "unanswered":
      return words?.waiting ?? labels.hubv2_form_unanswered;
    default:
      return before === "loading" || before === "redrawing" ? labels.hubv2_form_ready : "";
  }
}, "statusOf");
const report = /* @__PURE__ */ __name((reason) => {
  notifyError(reason).catch(() => null);
}, "report");
const sayLate = /* @__PURE__ */ __name((words, how = {}) => {
  tellOnceFree(() => {
    load("local_dimensions/central/toast").then((toast) => toast.add(escapeHtml(words), { type: "danger", ...how })).catch(notifyError);
  });
}, "sayLate");
const wordsOf = /* @__PURE__ */ __name((words, ticked) => words?.ticked && ticked ? { ...words, waiting: words.ticked.waiting, leave: words.ticked.leave } : words, "wordsOf");
const FormWindow = /* @__PURE__ */ __name((props) => {
  const { labels, title, links, submit, fits, rows = SKELETON, beside, onLostFocus } = props;
  const latest = useRef(props);
  latest.current = props;
  const place = useRef(null);
  const hosted = useRef(null);
  const asking = useRef(false);
  const [ticked, setTicked] = useState(false);
  const words = wordsOf(props.words, ticked);
  const question = useAskToLeave(labels, words && { title: words.leavetitle, body: words.leave });
  const ended = useRef(null);
  const [host, setHost] = useState(null);
  const [failure, setFailure] = useState("");
  const alert = useRef(null);
  const [phase, setPhase] = useState("loading");
  const before = useRef("loading");
  const [status, setStatus] = useState("");
  useEffect(() => {
    setStatus(statusOf(labels, phase, before.current, wordsOf(latest.current.words, ticked)));
    before.current = phase;
  }, [labels, phase]);
  useEffect(() => {
    alert.current?.scrollIntoView?.({ block: "nearest" });
  }, [failure]);
  useEffect(() => {
    let gone = false;
    const opening = document.activeElement;
    let at = "loading";
    const end = /* @__PURE__ */ __name(() => {
      ended.current?.();
      ended.current = null;
    }, "end");
    const tellFailure = /* @__PURE__ */ __name((here, late) => {
      if (gone) {
        sayLate(late, { autohide: false });
      } else {
        setFailure(here);
      }
    }, "tellFailure");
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
          if (next === "saving" && at !== "saving" && latest.current.words && place.current) {
            const { box } = latest.current.words.ticked ?? {};
            setFailure("");
            setTicked(box !== void 0 && place.current.querySelector(`input[type="checkbox"][name="${box}"]:checked`) !== null);
            clearRefusals(place.current);
          }
          at = next;
          if (next === "ready") {
            question.answered().then((wasopen) => {
              const form = wasopen ? place.current?.querySelector("form") : null;
              return form && focusRefused(form);
            }).catch(notifyError);
          }
        }, "phase"),
        /**
         * Hand the server's answer on.
         *
         * @param {*} answer The answer.
         * @returns {void}
         */
        saved: /* @__PURE__ */ __name((answer) => {
          end();
          latest.current.onSaved(answer, gone);
        }, "saved"),
        /**
         * Tell why a save came to nothing: the server's own words, or that nobody knows.
         *
         * @param {*} error What the request was rejected with.
         * @returns {void}
         */
        failed: /* @__PURE__ */ __name((error) => {
          const { words: own } = latest.current;
          end();
          if (!own) {
            report(error);
          } else if (!isRefusal(error)) {
            tellFailure(own.lost, own.lost);
          } else {
            tellFailure(reasonOf(error), `${own.refusedlate} ${reasonOf(error)}`);
          }
        }, "failed"),
        /**
         * Say that what the person stopped waiting for was not saved, and why when the form has words of its own.
         *
         * @param {string} reason What the refused form says first.
         * @returns {void}
         */
        refusedlate: /* @__PURE__ */ __name((reason) => {
          const { words: own } = latest.current;
          end();
          if (own) {
            sayLate(`${own.refusedlate} ${reason}`.trim(), { autohide: false });
          } else {
            sayLate(labels.hubv2_form_refusedlate);
          }
        }, "refusedlate")
      });
      await hosted.current.drawn;
      if (!gone) {
        setHost(place.current);
      }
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
    if (hosted.current?.phase() === "unanswered") {
      ended.current = latest.current.onLeft?.() ?? null;
    }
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
  const isshown = phase === "unanswered" || sent && words !== void 0;
  const frame = /* @__PURE__ */ jsxDEV(
    Window,
    {
      labels,
      title,
      busy: phase === "saving",
      fits,
      width: fits ? "medium" : void 0,
      onDismiss: dismiss,
      onLostFocus,
      foot: /* @__PURE__ */ jsxDEV(Fragment, { children: [
        links,
        /* @__PURE__ */ jsxDEV(
          "span",
          {
            className: isshown ? "local-dimensions-hubv2-window-status" : "visually-hidden",
            role: "status",
            children: status
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
            lineNumber: 391,
            columnNumber: 21
          }
        ),
        /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", "aria-disabled": saving, onClick: dismiss, children: labels["core:cancel"] }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
          lineNumber: 393,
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
                lineNumber: 398,
                columnNumber: 33
              }) : null,
              submit ?? labels["core:savechanges"]
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
            lineNumber: 396,
            columnNumber: 21
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
        lineNumber: 389,
        columnNumber: 17
      }),
      children: [
        failure ? /* @__PURE__ */ jsxDEV("div", { ref: alert, className: "alert alert-danger", role: "alert", children: failure }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
          lineNumber: 403,
          columnNumber: 24
        }) : null,
        phase === "loading" ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-sk local-dimensions-hubv2-window-sk", "aria-hidden": "true", children: rows.map((row) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-window-skrow", children: [
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-window-sklabel", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
            lineNumber: 409,
            columnNumber: 33
          }) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
            lineNumber: 408,
            columnNumber: 29
          }),
          /* @__PURE__ */ jsxDEV("span", { className: `local-dimensions-sk-block local-dimensions-hubv2-window-skfield${row === "editor" ? " local-dimensions-hubv2-window-skfield--tall" : ""}` }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
            lineNumber: 411,
            columnNumber: 29
          })
        ] }, row, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
          lineNumber: 407,
          columnNumber: 25
        })) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
          lineNumber: 405,
          columnNumber: 17
        }) : null,
        /* @__PURE__ */ jsxDEV("div", { ref: place, className: "modal-form-dialogue" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
          lineNumber: 419,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
      lineNumber: 386,
      columnNumber: 9
    }
  );
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    frame,
    host && beside ? beside(host, phase === "ready") : null,
    question.layer
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
    lineNumber: 422,
    columnNumber: 12
  });
}, "FormWindow");
var FormWindow_default = FormWindow;
export {
  FormWindow_default as default,
  statusOf
};
//# sourceMappingURL=FormWindow.dev.js.map
