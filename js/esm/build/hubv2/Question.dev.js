var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * A question: a small window that says what is about to happen and has one way on.
 *
 * The focus is on its title and its words are read after it (D135): no button has the focus, so an Enter pressed out of habit
 * answers nothing. Escape, the cross and a press on the veil are "no".
 *
 * What it warns of stands right over its buttons, outside the part that scrolls. Every word is drawn as text, so a name goes into
 * it as it is.
 *
 * The frame is one for the questions with two answers (usequestion.ts) and for a deletion (DeletionQuestion.tsx).
 *
 * @module     local_dimensions/hubv2/Question
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId, useRef } from "react";
import Dialog from "./Dialog";
import { useHeldDialogue } from "./heldfocus";
const QuestionFrame = /* @__PURE__ */ __name((props) => {
  const { labels, title, warnings = [], busy = false, headingRef, onDismiss, onLostFocus, foot, children } = props;
  const own = useRef(null);
  const heading = headingRef ?? own;
  const held = useHeldDialogue(() => heading.current);
  const id = useId();
  return /* @__PURE__ */ jsxDEV(
    Dialog,
    {
      labelledby: `${id}-title`,
      describedby: warnings.length > 0 ? `${id}-body ${id}-note` : `${id}-body`,
      className: "local-dimensions-hubv2-dialog local-dimensions-hubv2-question",
      initialFocus: heading,
      returnTo: "opener",
      onClose: onDismiss,
      onLostFocus,
      held,
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dialog-head", children: [
          /* @__PURE__ */ jsxDEV(
            "h2",
            {
              id: `${id}-title`,
              ref: heading,
              tabIndex: -1,
              className: "local-dimensions-hubv2-dialog-title",
              "data-region": "title",
              children: title
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
              lineNumber: 82,
              columnNumber: 17
            }
          ),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "local-dimensions-hubv2-iconbtn",
              "aria-label": labels["core:closebuttontitle"],
              "aria-disabled": busy ? true : void 0,
              onClick: onDismiss,
              children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
                lineNumber: 86,
                columnNumber: 21
              })
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
              lineNumber: 84,
              columnNumber: 17
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
          lineNumber: 81,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { id: `${id}-body`, className: "local-dimensions-hubv2-dialog-body", children }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
          lineNumber: 89,
          columnNumber: 13
        }),
        warnings.length > 0 ? /* @__PURE__ */ jsxDEV("div", { id: `${id}-note`, className: "local-dimensions-hubv2-dialog-note local-dimensions-hubv2-dialog-loss", children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
            lineNumber: 92,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("div", { children: warnings.map((line) => /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: line }, line, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
            lineNumber: 93,
            columnNumber: 50
          })) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
            lineNumber: 93,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
          lineNumber: 91,
          columnNumber: 17
        }) : null,
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dialog-foot", children: foot }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
          lineNumber: 96,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
      lineNumber: 78,
      columnNumber: 9
    }
  );
}, "QuestionFrame");
const Question = /* @__PURE__ */ __name(({ labels, asked, onAnswer, onLostFocus }) => /* @__PURE__ */ jsxDEV(QuestionFrame, { labels, title: asked.title, onDismiss: () => onAnswer(false), onLostFocus, foot: /* @__PURE__ */ jsxDEV(Fragment, { children: [
  /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: () => onAnswer(false), children: asked.no ?? labels["core:cancel"] }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
    lineNumber: 118,
    columnNumber: 13
  }),
  /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: asked.danger ? "btn btn-danger" : "btn btn-primary",
      onClick: () => onAnswer(true),
      children: asked.yes
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
      lineNumber: 121,
      columnNumber: 13
    }
  )
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
  lineNumber: 117,
  columnNumber: 9
}), children: /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: asked.body }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
  lineNumber: 125,
  columnNumber: 9
}) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Question.tsx",
  lineNumber: 116,
  columnNumber: 5
}), "Question");
var Question_default = Question;
export {
  QuestionFrame,
  Question_default as default
};
//# sourceMappingURL=Question.dev.js.map
