var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The window of a deletion, of a competency or of a structure: what is about to be lost, or why it is kept.
 *
 * It is there from the press on, saying that what the deletion involves is being checked, and stays while it is carried out. One
 * window changes, with the focus in it: on its title as it opens and whenever it asks again with another number, so that a second
 * Enter agrees to nothing new, and on its title when the button that had it goes.
 *
 * What becomes of it is said in one line that lives as long as the window: words put in the page together with the element that
 * announces them are often not read. As it opens the title says enough.
 *
 * @module     local_dimensions/hubv2/DeletionQuestion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import { commitWords, lossWords, refusalOf } from "./deletion";
import { isOut, mayLeave } from "./deletionsteps";
import { QuestionFrame } from "./Question";
import { fill } from "./strings";
const PLAIN = { reasons: [], after: [], warnings: [] };
const saidOf = /* @__PURE__ */ __name((labels, { subject, deletion }, ways) => {
  const { kind, name } = subject;
  const { step, involved, changed, words } = deletion;
  const title = fill(labels.hubv2_delete_title, name);
  if (step === "refused") {
    const why = words ? { lead: words, reasons: [], advice: [] } : refusalOf(labels, kind, involved);
    return {
      title: fill(labels.hubv2_delete_blocked_title, name),
      lead: why.lead,
      reasons: why.reasons,
      warnings: [],
      after: ways.hide ? [...why.advice, labels.hubv2_delete_blocked_hide] : why.advice
    };
  }
  if (step === "checking" || step === "unread" || !involved) {
    return { ...PLAIN, title, lead: step === "unread" ? labels.hubv2_delete_unread : labels.hubv2_delete_checking };
  }
  return {
    ...PLAIN,
    title,
    lead: lossWords(labels, kind, involved.below),
    warnings: [changed ? labels.hubv2_delete_changed : "", involved.parentrule ? labels.hubv2_delete_parentrule : ""].filter((line) => line !== "")
  };
}, "saidOf");
const lineOf = /* @__PURE__ */ __name((labels, step, said) => {
  if (step === "deleting") {
    return labels.hubv2_delete_doing;
  }
  if (step === "unanswered") {
    return labels.hubv2_delete_unanswered;
  }
  const { title, lead, reasons, after, warnings } = said;
  return [...step === "refused" ? [`${title}.`] : [], lead, ...reasons, ...after, ...warnings].join(" ");
}, "lineOf");
const Foot = /* @__PURE__ */ __name(({ labels, layer, ways, line, onAgree, onDismiss, onLeaveFor }) => {
  const { subject, deletion: { step, involved } } = layer;
  const out = isOut(step);
  const { hide, see } = ways;
  const isover = step === "refused" || step === "unanswered";
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { className: step === "unanswered" ? "local-dimensions-hubv2-window-status" : "visually-hidden", role: "status", children: line }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
      lineNumber: 125,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "d-flex flex-wrap gap-2 me-auto", children: [
      /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: step === "refused" ? "btn btn-primary" : "btn btn-outline-secondary",
          "aria-disabled": mayLeave(step) ? void 0 : true,
          onClick: onDismiss,
          children: isover ? labels["core:closebuttontitle"] : labels["core:cancel"]
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
          lineNumber: 129,
          columnNumber: 17
        }
      ),
      see ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: () => onLeaveFor(see), children: labels.hubv2_delete_seeuse }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
        lineNumber: 134,
        columnNumber: 21
      }) : null,
      hide ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: () => onLeaveFor(hide), children: labels.hubv2_fw_hide }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
        lineNumber: 139,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
      lineNumber: 128,
      columnNumber: 13
    }),
    step === "asks" || out ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-danger", "aria-disabled": out ? true : void 0, onClick: onAgree, children: [
      out ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm me-2", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
        lineNumber: 146,
        columnNumber: 28
      }) : /* @__PURE__ */ jsxDEV("i", { className: "fa fa-trash me-2", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
        lineNumber: 147,
        columnNumber: 27
      }),
      commitWords(labels, subject.kind, involved?.below ?? 0)
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
      lineNumber: 145,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
    lineNumber: 124,
    columnNumber: 9
  });
}, "Foot");
const DeletionQuestion = /* @__PURE__ */ __name(({ onLostFocus, onAgain, ...props }) => {
  const { labels, layer, onDismiss } = props;
  const { step, changed, involved } = layer.deletion;
  const heading = useRef(null);
  const ways = step === "refused" ? layer.subject.ways(involved) : { hide: null, see: null };
  const said = saidOf(labels, layer, ways);
  const line = lineOf(labels, step, said);
  const [told, setTold] = useState("");
  const opened = useRef(step);
  const asksagain = step === "asks" && changed;
  useEffect(() => {
    if (opened.current !== step) {
      opened.current = step;
      setTold(line);
    }
  }, [step, line]);
  useEffect(() => {
    if (asksagain) {
      heading.current?.focus();
    }
  }, [asksagain]);
  return /* @__PURE__ */ jsxDEV(
    QuestionFrame,
    {
      labels,
      title: said.title,
      warnings: said.warnings,
      busy: !mayLeave(step),
      headingRef: heading,
      onDismiss,
      onLostFocus,
      foot: /* @__PURE__ */ jsxDEV(Foot, { ...props, ways, line: told }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
        lineNumber: 188,
        columnNumber: 67
      }),
      children: [
        /* @__PURE__ */ jsxDEV("p", { className: step === "checking" ? "local-dimensions-hubv2-question-wait" : "mb-0", children: [
          step === "checking" ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
            lineNumber: 190,
            columnNumber: 40
          }) : null,
          said.lead
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
          lineNumber: 189,
          columnNumber: 13
        }),
        step === "unread" ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary align-self-start", onClick: onAgain, children: labels.hubv2_insights_retry }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
          lineNumber: 194,
          columnNumber: 17
        }) : null,
        said.reasons.length > 0 ? /* @__PURE__ */ jsxDEV("ul", { children: said.reasons.map((reason) => /* @__PURE__ */ jsxDEV("li", { children: reason }, reason, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
          lineNumber: 198,
          columnNumber: 74
        })) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
          lineNumber: 198,
          columnNumber: 40
        }) : null,
        said.after.map((sentence) => /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: sentence }, sentence, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
          lineNumber: 199,
          columnNumber: 43
        }))
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/DeletionQuestion.tsx",
      lineNumber: 187,
      columnNumber: 9
    }
  );
}, "DeletionQuestion");
var DeletionQuestion_default = DeletionQuestion;
export {
  DeletionQuestion_default as default
};
//# sourceMappingURL=DeletionQuestion.dev.js.map
