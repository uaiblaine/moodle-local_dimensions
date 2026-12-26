var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * "Set the rule": when the children of a competency complete it, and what happens then.
 *
 * The rule is read first, then what it does, then the points. Everything waits for "Save changes", and what was typed stays until
 * it is stored: over a refusal, over a server that does not answer, and over what somebody else changed meanwhile, which is shown
 * before it is written over. What is wrong is said on its field at the press, and the focus goes to the first; the words go as
 * the field is mended.
 *
 * The points are text fields: a number field answers nothing for a text it cannot read, which would be taken for 0, and the mouse's
 * wheel changes it.
 *
 * What the children give is drawn at each key, in sight in the footer however many they are, and said once a field is left. One
 * line says what the window does; it lives as long as the window, since words put in the page with the element that announces them
 * are often not read.
 *
 * Each child's row is drawn by itself: there may be hundreds, and a key changes one.
 *
 * @module     local_dimensions/hubv2/RuleWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { memo, useCallback, useEffect, useId, useRef, useState } from "react";
import { notifyError } from "./amd";
import { useAskToLeave } from "./askleave";
import { PATIENCE, closing } from "./formphase";
import {
  OUTCOME,
  POINTS,
  carryDraft,
  changesRule,
  configOf,
  erases,
  faults,
  isEdited,
  openDraft,
  sumOf,
  unlisted
} from "./rulefacts";
import { valuesOf, weakDefault } from "./scalefacts";
import { fill, fillObject } from "./strings";
import Window from "./Window";
const SKELETON = ["rule", "needed", "one", "two", "three", "four"];
const EFFECTS = [
  { value: OUTCOME.evidence, label: "tool_lp:competencyoutcome_evidence" },
  { value: OUTCOME.recommend, label: "tool_lp:competencyoutcome_recommend" },
  { value: OUTCOME.complete, label: "tool_lp:competencyoutcome_complete" }
];
const fieldsOf = /* @__PURE__ */ __name((wrong) => [...wrong.needed ? ["needed"] : [], ...wrong.points], "fieldsOf");
const ChildRow = memo(({ labels, id, child, name, isfresh, points, required, wrong, locked, onPoints, onRequired, onLeave }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  /* @__PURE__ */ jsxDEV("tr", { className: wrong ? "local-dimensions-hubv2-rulerow-wrong" : void 0, children: [
    /* @__PURE__ */ jsxDEV("th", { scope: "row", children: [
      /* @__PURE__ */ jsxDEV("span", { children: name }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 119,
        columnNumber: 17
      }),
      isfresh ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status local-dimensions-hubv2-status--info", children: labels.hubv2_rule_new }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 121,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 118,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("td", { children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-ruleword", "aria-hidden": "true", children: labels["tool_lp:points"] }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 127,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV(
        "input",
        {
          id,
          type: "text",
          dir: "ltr",
          inputMode: "numeric",
          autoComplete: "off",
          value: points,
          readOnly: locked,
          className: wrong ? "form-control is-invalid" : "form-control",
          "aria-invalid": wrong ? true : void 0,
          "aria-label": fill(labels["tool_lp:pointsgivenfor"], name),
          "aria-describedby": wrong ? `${id}-wrong` : void 0,
          onChange: (event) => onPoints(child, event.target.value),
          onBlur: onLeave
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 128,
          columnNumber: 17
        }
      )
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 126,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("td", { children: /* @__PURE__ */ jsxDEV("label", { className: "local-dimensions-hubv2-rulecheck", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-ruleword", "aria-hidden": "true", children: labels["core:required"] }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 135,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV(
        "input",
        {
          type: "checkbox",
          className: "form-check-input",
          checked: required,
          "aria-label": fill(labels["tool_lp:aisrequired"], name),
          onChange: (event) => onRequired(child, event.target.checked)
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 136,
          columnNumber: 21
        }
      )
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 134,
      columnNumber: 17
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 133,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 117,
    columnNumber: 9
  }),
  wrong ? /* @__PURE__ */ jsxDEV("tr", { children: [
    /* @__PURE__ */ jsxDEV("td", { colSpan: 2, id: `${id}-wrong`, className: "local-dimensions-hubv2-rulewrong", children: labels.hubv2_rule_fault_points }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 144,
      columnNumber: 17
    }),
    /* @__PURE__ */ jsxDEV("td", {}, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 147,
      columnNumber: 17
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 143,
    columnNumber: 13
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
  lineNumber: 116,
  columnNumber: 5
}));
ChildRow.displayName = "ChildRow";
const Sum = /* @__PURE__ */ __name(({ labels, id, draft }) => {
  const words = sumWords(labels, draft);
  const sum = sumOf(draft);
  if (words === "" || !sum) {
    return null;
  }
  const isshort = sum.gives < sum.needed;
  return /* @__PURE__ */ jsxDEV("span", { id, className: isshort ? "local-dimensions-hubv2-rulesum local-dimensions-hubv2-rulesum--short" : "local-dimensions-hubv2-rulesum", "data-region": "rule-sum", children: [
    isshort ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 170,
      columnNumber: 24
    }) : null,
    words
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 168,
    columnNumber: 9
  });
}, "Sum");
const sumWords = /* @__PURE__ */ __name((labels, draft) => {
  const sum = draft.rule === POINTS ? sumOf(draft) : null;
  return sum ? fillObject(labels.hubv2_rule_sum, { gives: String(sum.gives), needed: String(sum.needed) }) : "";
}, "sumWords");
const Foot = /* @__PURE__ */ __name(({ labels, sumid, phase, status, draft, ready, onCancel, onCommit }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  draft && phase !== "unanswered" ? /* @__PURE__ */ jsxDEV(Sum, { labels, id: sumid, draft }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 202,
    columnNumber: 44
  }) : null,
  /* @__PURE__ */ jsxDEV("span", { className: phase === "unanswered" ? "local-dimensions-hubv2-window-status" : "visually-hidden", role: "status", children: status }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 203,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "btn btn-outline-secondary",
      "aria-disabled": phase === "saving" ? true : void 0,
      onClick: onCancel,
      children: labels["core:cancel"]
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 206,
      columnNumber: 9
    }
  ),
  /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-primary", "aria-disabled": ready ? void 0 : true, onClick: onCommit, children: [
    phase === "saving" || phase === "unanswered" ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm me-2", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 212,
      columnNumber: 19
    }) : null,
    labels["core:savechanges"]
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 210,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
  lineNumber: 201,
  columnNumber: 5
}), "Foot");
const Changed = /* @__PURE__ */ __name(({ labels, id, went }) => went === null ? null : /* @__PURE__ */ jsxDEV(
  "div",
  {
    id,
    tabIndex: -1,
    className: "local-dimensions-hubv2-dialog-note local-dimensions-hubv2-rulechanged",
    "data-region": "rule-changed",
    children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 227,
        columnNumber: 9
      }),
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: labels.hubv2_rule_changed }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 229,
          columnNumber: 13
        }),
        went.length > 0 ? /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: fill(labels.hubv2_rule_left, went.join(", ")) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 230,
          columnNumber: 32
        }) : null
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 228,
        columnNumber: 9
      })
    ]
  },
  void 0,
  true,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 225,
    columnNumber: 5
  }
), "Changed");
const LOSSES = { rule: "hubv2_rule_erases", points: "hubv2_rule_erasespoints" };
const canSave = /* @__PURE__ */ __name((view) => {
  if (!view) {
    return false;
  }
  const { draft, reading: { children, rule } } = view;
  return (children.length > 0 || draft.rule === "") && changesRule(draft, children, rule);
}, "canSave");
const Note = /* @__PURE__ */ __name(({ children }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dialog-note", children: [
  /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 260,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("div", { children }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 261,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
  lineNumber: 259,
  columnNumber: 5
}), "Note");
const RuleWindow = /* @__PURE__ */ __name((props) => {
  const { labels, name, modules, scale, onRead, onSave, onClose, onLostFocus } = props;
  const id = useId();
  const [phase, setPhase] = useState("loading");
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState(null);
  const [refusal, setRefusal] = useState("");
  const [told, setTold] = useState([]);
  const [status, setStatus] = useState("");
  const [aim, setAim] = useState(null);
  const latest = useRef({ view, phase, onRead });
  latest.current = { view, phase, onRead };
  const asking = useRef(false);
  const question = useAskToLeave(labels);
  const patience = useRef(0);
  const refused = useRef(null);
  useEffect(() => () => window.clearTimeout(patience.current), []);
  const read = useCallback(() => {
    setFailed(false);
    setStatus(labels.hubv2_form_loading);
    latest.current.onRead().then((reading) => {
      if (!reading) {
        setFailed(true);
        setStatus(labels.hubv2_rule_unread);
        return null;
      }
      const draft = openDraft(reading.rule, reading.children);
      setView({ reading, opened: draft, draft, fresh: unlisted(reading.rule, reading.children), went: null });
      setPhase("ready");
      setStatus(reading.children.length > 0 ? labels.hubv2_form_ready : labels.central_rule_nochildren);
      return null;
    }).catch(notifyError);
  }, [labels]);
  useEffect(read, []);
  useEffect(() => {
    if (aim) {
      document.getElementById(aim.id)?.focus();
    }
  }, [aim]);
  useEffect(() => {
    refused.current?.scrollIntoView?.({ block: "nearest" });
  }, [refusal]);
  const change = useCallback((next) => {
    const { view: now, phase: at } = latest.current;
    if (!now || at !== "ready") {
      return;
    }
    const draft = next(now.draft);
    latest.current = { ...latest.current, view: { ...now, draft } };
    setView(latest.current.view);
    const wrong = fieldsOf(faults(draft));
    setTold((fields) => fields.every((field) => wrong.includes(field)) ? fields : fields.filter((field) => wrong.includes(field)));
  }, []);
  const onPoints = useCallback((child, text) => change((draft) => ({ ...draft, points: { ...draft.points, [child]: text } })), [change]);
  const onRequired = useCallback((child, on) => change((draft) => ({ ...draft, required: { ...draft.required, [child]: on } })), [change]);
  const onLeave = useCallback(() => {
    const { view: now, phase: at } = latest.current;
    const words = now && at === "ready" ? sumWords(labels, now.draft) : "";
    if (words !== "" && isEdited(now?.opened, now?.draft)) {
      setStatus(words);
    }
  }, [labels]);
  const ready = phase === "ready" && canSave(view);
  const takeEnd = /* @__PURE__ */ __name((end) => {
    setPhase("ready");
    setStatus("");
    if (end.kind === "told") {
      setRefusal(end.words);
      return;
    }
    const { reading: now } = end;
    setView((before) => {
      const { draft: typed, reading: seen, fresh } = before;
      const { draft: next, came, went } = carryDraft(typed, seen.children, now.children);
      const here = new Set(now.children.map((child) => child.id));
      return {
        reading: now,
        opened: openDraft(now.rule, now.children),
        draft: next,
        fresh: [...fresh.filter((child) => here.has(child)), ...came],
        went: went.map((child) => child.shortname)
      };
    });
    setAim({ id: `${id}-changed` });
  }, "takeEnd");
  const commit = /* @__PURE__ */ __name(() => {
    if (!ready || !view) {
      return;
    }
    const { draft, reading } = view;
    const wrong = fieldsOf(faults(draft));
    setTold(wrong);
    if (wrong.length > 0) {
      setAim({ id: `${id}-${wrong[0]}` });
      return;
    }
    setPhase("saving");
    setStatus(labels.hubv2_form_saving);
    setRefusal("");
    setView((now) => now && { ...now, went: null });
    patience.current = window.setTimeout(() => {
      setPhase("unanswered");
      setStatus(labels.hubv2_form_unanswered);
    }, PATIENCE);
    onSave(configOf(draft, reading.children, reading.rule), reading).then((end) => {
      window.clearTimeout(patience.current);
      if (end) {
        takeEnd(end);
      }
      return null;
    }).catch(notifyError);
  }, "commit");
  const dismiss = /* @__PURE__ */ __name(() => {
    const answer = closing(phase, asking.current, view !== null && isEdited(view.opened, view.draft));
    if (answer === "close") {
      onClose();
    } else if (answer !== "stay") {
      asking.current = true;
      question.ask(answer === "askunanswered").then((leave) => leave ? onClose() : void 0).finally(() => {
        asking.current = false;
      }).catch(notifyError);
    }
  }, "dismiss");
  const loss = view ? erases(view.draft, view.reading.rule) : null;
  const frame = /* @__PURE__ */ jsxDEV(
    Window,
    {
      labels,
      title: fill(labels.hubv2_rule_title, name),
      busy: phase === "saving",
      fits: true,
      onDismiss: dismiss,
      onLostFocus,
      warning: loss ? labels[LOSSES[loss]] : null,
      foot: /* @__PURE__ */ jsxDEV(
        Foot,
        {
          labels,
          sumid: `${id}-sum`,
          phase,
          status,
          ready,
          onCancel: dismiss,
          onCommit: commit,
          draft: view && view.reading.children.length > 0 ? view.draft : null
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 444,
          columnNumber: 17
        }
      ),
      children: [
        refusal ? /* @__PURE__ */ jsxDEV("div", { ref: refused, className: "alert alert-danger", role: "alert", children: refusal }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 447,
          columnNumber: 24
        }) : null,
        /* @__PURE__ */ jsxDEV(Changed, { labels, id: `${id}-changed`, went: view?.went ?? null }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 448,
          columnNumber: 13
        }),
        failed ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-rulefailed", children: [
          /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: labels.hubv2_rule_unread }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
            lineNumber: 451,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary btn-sm", onClick: read, children: labels.hubv2_insights_retry }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
            lineNumber: 452,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 450,
          columnNumber: 17
        }) : null,
        !failed && !view ? /* @__PURE__ */ jsxDEV(Skeleton, {}, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 457,
          columnNumber: 33
        }) : null,
        view ? /* @__PURE__ */ jsxDEV(
          Fields,
          {
            labels,
            id,
            view,
            modules,
            scale,
            told,
            locked: phase === "unanswered",
            onChange: change,
            onPoints,
            onRequired,
            onLeave
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
            lineNumber: 459,
            columnNumber: 17
          }
        ) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 442,
      columnNumber: 9
    }
  );
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    frame,
    question.layer
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 465,
    columnNumber: 12
  });
}, "RuleWindow");
const Skeleton = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-sk local-dimensions-hubv2-window-sk", "aria-hidden": "true", children: SKELETON.map((row) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-window-skrow", children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-window-sklabel", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 478,
    columnNumber: 21
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 477,
    columnNumber: 17
  }),
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-window-skfield" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 480,
    columnNumber: 17
  })
] }, row, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
  lineNumber: 476,
  columnNumber: 13
})) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
  lineNumber: 474,
  columnNumber: 5
}), "Skeleton");
const Points = /* @__PURE__ */ __name(({ labels, id, view, told, locked, onChange, onPoints, onRequired, onLeave }) => {
  const { draft, reading: { children }, fresh } = view;
  const wrong = told.includes("needed") ? faults(draft).needed : null;
  const sum = sumOf(draft);
  const needed = `${id}-needed`;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-lookfield", children: [
      /* @__PURE__ */ jsxDEV("label", { htmlFor: needed, children: labels.hubv2_rule_needed }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 508,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV(
        "input",
        {
          id: needed,
          type: "text",
          dir: "ltr",
          inputMode: "numeric",
          autoComplete: "off",
          value: draft.needed,
          readOnly: locked,
          "aria-invalid": wrong ? true : void 0,
          className: `form-control local-dimensions-hubv2-ruleneeded${wrong ? " is-invalid" : ""}`,
          "aria-describedby": wrong ? `${needed}-wrong` : `${id}-sum`,
          onChange: ({ target: { value } }) => onChange((now) => ({ ...now, needed: value })),
          onBlur: onLeave
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 509,
          columnNumber: 17
        }
      ),
      wrong ? /* @__PURE__ */ jsxDEV("span", { id: `${needed}-wrong`, className: "local-dimensions-hubv2-rulewrong", children: wrong === "short" && sum ? fillObject(
        labels.hubv2_rule_fault_short,
        { gives: String(sum.gives), needed: String(sum.needed) }
      ) : labels.hubv2_rule_fault_needed }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 515,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 507,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("table", { className: "table-reboot local-dimensions-hubv2-ruletable", children: [
      /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("th", { scope: "col", children: labels.hubv2_rule_child }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 525,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV("th", { scope: "col", children: labels["tool_lp:points"] }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 526,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV("th", { scope: "col", children: labels["core:required"] }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 527,
          columnNumber: 25
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 524,
        columnNumber: 21
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 523,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("tbody", { children: children.map((child) => /* @__PURE__ */ jsxDEV(
        ChildRow,
        {
          labels,
          id: `${id}-${child.id}`,
          child: child.id,
          name: child.shortname,
          isfresh: fresh.includes(child.id),
          points: draft.points[child.id] ?? "",
          required: draft.required[child.id] ?? false,
          wrong: told.includes(child.id),
          locked,
          onPoints,
          onRequired,
          onLeave
        },
        child.id,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 532,
          columnNumber: 25
        }
      )) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 530,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 522,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 506,
    columnNumber: 9
  });
}, "Points");
const Fields = /* @__PURE__ */ __name((props) => {
  const { labels, id, view: { draft, reading: { node, rule: stored, children } }, modules, scale, onChange } = props;
  const barren = children.length === 0;
  const known = modules.some(({ type }) => type === stored.ruletype);
  const offered = [
    ...modules.filter(({ type }) => !barren || type === stored.ruletype),
    ...stored.ruletype && !known ? [{ type: stored.ruletype, name: node.rulelabel }] : []
  ];
  const effects = stored.ruletype && stored.ruleoutcome === OUTCOME.none ? [{ value: OUTCOME.none, label: "tool_lp:competencyoutcome_none" }, ...EFFECTS] : EFFECTS;
  const ruled = draft.rule !== "" && !barren;
  const weak = draft.outcome === OUTCOME.complete ? weakDefault(valuesOf(node, scale)) : null;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-rulefields", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-lookfield", children: [
        /* @__PURE__ */ jsxDEV("label", { htmlFor: `${id}-rule`, children: labels.hubv2_rule_which }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 566,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV(
          "select",
          {
            id: `${id}-rule`,
            className: "form-select",
            value: draft.rule,
            onChange: ({ target: { value } }) => onChange((now) => ({ ...now, rule: value })),
            children: [
              /* @__PURE__ */ jsxDEV("option", { value: "", children: labels.managecompetencies_norule }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
                lineNumber: 569,
                columnNumber: 25
              }),
              offered.map(({ type, name }) => /* @__PURE__ */ jsxDEV("option", { value: type, children: name }, type, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
                lineNumber: 570,
                columnNumber: 56
              }))
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
            lineNumber: 567,
            columnNumber: 21
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 565,
        columnNumber: 17
      }),
      ruled ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-lookfield", children: [
        /* @__PURE__ */ jsxDEV("label", { htmlFor: `${id}-then`, children: labels.hubv2_rule_then }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 575,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV(
          "select",
          {
            id: `${id}-then`,
            className: "form-select",
            value: draft.outcome,
            onChange: ({ target: { value } }) => onChange((now) => ({ ...now, outcome: Number(value) })),
            children: effects.map(({ value, label }) => /* @__PURE__ */ jsxDEV("option", { value, children: labels[label] }, value, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
              lineNumber: 578,
              columnNumber: 62
            }))
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
            lineNumber: 576,
            columnNumber: 25
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 574,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 564,
      columnNumber: 13
    }),
    barren ? /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: labels.central_rule_nochildren }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 583,
      columnNumber: 23
    }) : null,
    ruled && draft.outcome === OUTCOME.none ? /* @__PURE__ */ jsxDEV(Note, { children: labels.hubv2_rule_none }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 584,
      columnNumber: 56
    }) : null,
    ruled && weak !== null ? /* @__PURE__ */ jsxDEV(Note, { children: fill(labels.hubv2_rule_notproficient, weak) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 585,
      columnNumber: 39
    }) : null,
    ruled && draft.rule === POINTS ? /* @__PURE__ */ jsxDEV(Points, { ...props }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 586,
      columnNumber: 47
    }) : null,
    ruled ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-rulelater", children: labels.hubv2_rule_later }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 587,
      columnNumber: 22
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 563,
    columnNumber: 9
  });
}, "Fields");
var RuleWindow_default = RuleWindow;
export {
  RuleWindow_default as default
};
//# sourceMappingURL=RuleWindow.dev.js.map
