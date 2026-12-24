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
 * @module     local_dimensions/hubv2/FormWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import { load, notifyError } from "./amd";
import { hostForm } from "./formhost";
import { closing } from "./formphase";
import { track } from "./pending";
import Window from "./Window";
const report = /* @__PURE__ */ __name((reason) => {
  notifyError(reason).catch(() => null);
}, "report");
const FormWindow = /* @__PURE__ */ __name((props) => {
  const { labels, title, onLostFocus } = props;
  const latest = useRef(props);
  latest.current = props;
  const place = useRef(null);
  const hosted = useRef(null);
  const asking = useRef(false);
  const [phase, setPhase] = useState("loading");
  useEffect(() => {
    let gone = false;
    track("form", Promise.all([load("core_form/dynamicform"), load("core_form/changechecker")]).then(([DynamicForm, checker]) => {
      if (gone || !place.current) {
        return void 0;
      }
      const { formclass, args } = latest.current;
      hosted.current = hostForm(place.current, { DynamicForm, checker }, { formclass, args }, {
        phase: setPhase,
        /**
         * Hand the server's answer on.
         *
         * @param {*} answer The answer.
         * @returns {void}
         */
        saved: /* @__PURE__ */ __name((answer) => latest.current.onSaved(answer), "saved"),
        failed: report
      });
      return hosted.current.drawn;
    })).catch((error) => {
      if (!gone) {
        latest.current.onClose();
        report(error);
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
  const ask = /* @__PURE__ */ __name(async () => {
    asking.current = true;
    try {
      const question = await load("local_dimensions/central/question");
      if (await question.askSave(
        labels.hubv2_form_unsaved_title,
        `<p>${labels.hubv2_form_unsaved}</p>`,
        labels.hubv2_form_discard
      )) {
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
    } else if (answer === "ask") {
      ask().catch(notifyError);
    }
  }, "dismiss");
  const saving = phase === "saving" ? true : void 0;
  return /* @__PURE__ */ jsxDEV(
    Window,
    {
      labels,
      title,
      busy: phase === "saving",
      onDismiss: dismiss,
      onLostFocus,
      foot: /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", "aria-disabled": saving, onClick: dismiss, children: labels["core:cancel"] }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
          lineNumber: 161,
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
              saving ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm me-2", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
                lineNumber: 166,
                columnNumber: 35
              }) : null,
              labels["core:savechanges"]
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
            lineNumber: 164,
            columnNumber: 21
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
        lineNumber: 160,
        columnNumber: 17
      }),
      children: [
        phase === "loading" ? /* @__PURE__ */ jsxDEV("div", { "aria-busy": "true", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-sk local-dimensions-hubv2-window-sk", "aria-hidden": "true", children: [
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
              lineNumber: 174,
              columnNumber: 25
            }),
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-window-skfield" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
              lineNumber: 175,
              columnNumber: 25
            }),
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
              lineNumber: 176,
              columnNumber: 25
            }),
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-window-skfield" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
              lineNumber: 177,
              columnNumber: 25
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
            lineNumber: 173,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", role: "status", children: labels.hubv2_form_loading }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
            lineNumber: 179,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
          lineNumber: 172,
          columnNumber: 17
        }) : null,
        /* @__PURE__ */ jsxDEV("div", { ref: place, className: "modal-form-dialogue" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
          lineNumber: 184,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/FormWindow.tsx",
      lineNumber: 158,
      columnNumber: 9
    }
  );
}, "FormWindow");
var FormWindow_default = FormWindow;
export {
  FormWindow_default as default
};
//# sourceMappingURL=FormWindow.dev.js.map
