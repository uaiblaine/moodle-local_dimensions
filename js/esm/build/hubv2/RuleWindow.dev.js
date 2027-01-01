var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * "Set the rule": when the children of a competency complete it, and what happens then.
 *
 * The rule is read first, then what it does, then the points. Everything waits for "Save changes", and what was typed stays until
 * it is stored: over a refusal, over a server that does not answer, and over what somebody else changed meanwhile. That is shown
 * before it is written over: the fields nobody touched here take it, and it is told by name, since a row may be out of sight
 * (carryDraft()). What a select shows is always among what it offers, or the browser would show another choice than is sent.
 * What is wrong is said on its field at the press, and the focus goes to the first; the words go as
 * the field is mended.
 *
 * The points are text fields: a number field answers nothing for a text it cannot read, which would be taken for 0, and the mouse's
 * wheel changes it.
 *
 * What the children give is drawn at each key, in sight in the footer however many they are, and said once a field is left. One
 * line says what the window does; it lives as long as the window, since words put in the page with the element that announces them
 * are often not read. A warning that a choice brings is said in it too, and is what its control is described by.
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
import { PREVIEW_NAMES } from "./bulk";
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
const NO_EFFECT = { value: OUTCOME.none, label: "tool_lp:competencyoutcome_none" };
const EFFECTS = [
  { value: OUTCOME.evidence, label: "tool_lp:competencyoutcome_evidence" },
  { value: OUTCOME.recommend, label: "tool_lp:competencyoutcome_recommend" },
  { value: OUTCOME.complete, label: "tool_lp:competencyoutcome_complete" }
];
const fieldsOf = /* @__PURE__ */ __name((wrong) => [...wrong.needed ? ["needed"] : [], ...wrong.points], "fieldsOf");
const described = /* @__PURE__ */ __name((...ids) => ids.filter(Boolean).join(" ") || void 0, "described");
const ChildRow = memo(({ labels, id, child, name, isfresh, points, required, wrong, locked, onPoints, onRequired, onLeave }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  /* @__PURE__ */ jsxDEV("tr", { className: wrong ? "local-dimensions-hubv2-rulerow-wrong" : void 0, children: [
    /* @__PURE__ */ jsxDEV("th", { scope: "row", children: [
      /* @__PURE__ */ jsxDEV("span", { children: name }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 138,
        columnNumber: 17
      }),
      isfresh ? /* @__PURE__ */ jsxDEV("span", { id: `${id}-new`, className: "local-dimensions-hubv2-status local-dimensions-hubv2-status--info", children: labels.hubv2_rule_new }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 140,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 137,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("td", { children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-ruleword", "aria-hidden": "true", children: labels["tool_lp:points"] }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 146,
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
          "aria-describedby": described(wrong && `${id}-wrong`, isfresh && `${id}-new`),
          onChange: (event) => onPoints(child, event.target.value),
          onBlur: onLeave
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 147,
          columnNumber: 17
        }
      )
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 145,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("td", { children: /* @__PURE__ */ jsxDEV("label", { className: "local-dimensions-hubv2-rulecheck", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-ruleword", "aria-hidden": "true", children: labels["core:required"] }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 155,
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
          lineNumber: 156,
          columnNumber: 21
        }
      )
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 154,
      columnNumber: 17
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 153,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 136,
    columnNumber: 9
  }),
  wrong ? /* @__PURE__ */ jsxDEV("tr", { children: [
    /* @__PURE__ */ jsxDEV("td", { colSpan: 2, id: `${id}-wrong`, className: "local-dimensions-hubv2-rulewrong", children: labels.hubv2_rule_fault_points }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 164,
      columnNumber: 17
    }),
    /* @__PURE__ */ jsxDEV("td", {}, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 167,
      columnNumber: 17
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 163,
    columnNumber: 13
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
  lineNumber: 135,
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
      lineNumber: 190,
      columnNumber: 24
    }) : null,
    words
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 188,
    columnNumber: 9
  });
}, "Sum");
const sumWords = /* @__PURE__ */ __name((labels, draft) => {
  const sum = draft.rule === POINTS ? sumOf(draft) : null;
  return sum ? fillObject(labels.hubv2_rule_sum, { gives: String(sum.gives), needed: String(sum.needed) }) : "";
}, "sumWords");
const Foot = /* @__PURE__ */ __name(({ labels, sumid, lossid, phase, status, draft, ready, onCancel, onCommit }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  draft && phase !== "unanswered" ? /* @__PURE__ */ jsxDEV(Sum, { labels, id: sumid, draft }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 225,
    columnNumber: 44
  }) : null,
  /* @__PURE__ */ jsxDEV("span", { className: phase === "unanswered" ? "local-dimensions-hubv2-window-status" : "visually-hidden", role: "status", children: status }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 226,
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
      lineNumber: 229,
      columnNumber: 9
    }
  ),
  /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "btn btn-primary",
      "aria-disabled": ready ? void 0 : true,
      "aria-describedby": lossid,
      onClick: onCommit,
      children: [
        phase === "saving" || phase === "unanswered" ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm me-2", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 236,
          columnNumber: 19
        }) : null,
        labels["core:savechanges"]
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 233,
      columnNumber: 9
    }
  )
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
  lineNumber: 224,
  columnNumber: 5
}), "Foot");
const Changed = /* @__PURE__ */ __name(({ id, lines }) => lines === null ? null : /* @__PURE__ */ jsxDEV(
  "div",
  {
    id,
    tabIndex: -1,
    className: "local-dimensions-hubv2-dialog-note local-dimensions-hubv2-rulechanged",
    "data-region": "rule-changed",
    children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 251,
        columnNumber: 9
      }),
      /* @__PURE__ */ jsxDEV("div", { children: lines.map((line, index) => /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: line }, index, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 253,
        columnNumber: 41
      })) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 252,
        columnNumber: 9
      })
    ]
  },
  void 0,
  true,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 249,
    columnNumber: 5
  }
), "Changed");
const LOSSES = { rule: "hubv2_rule_erases", points: "hubv2_rule_erasespoints" };
const offeredRules = /* @__PURE__ */ __name(({ draft: { other }, reading: { node, rule: { ruletype }, children } }, modules) => {
  const barren = children.length === 0;
  const others = [...ruletype ? [{ type: ruletype, name: node.rulelabel }] : [], ...other && !barren ? [other] : []];
  return [...modules.filter(({ type }) => !barren || type === ruletype), ...others.filter(({ type }, index) => modules.every((module) => module.type !== type) && others.findIndex((one) => one.type === type) === index)];
}, "offeredRules");
const effectWarning = /* @__PURE__ */ __name((labels, { draft, reading: { node, children } }, scale) => {
  if (draft.rule === "" || children.length === 0) {
    return "";
  }
  const weak = draft.outcome === OUTCOME.complete ? weakDefault(valuesOf(node, scale)) : null;
  return draft.outcome === OUTCOME.none && labels.hubv2_rule_none || (weak === null ? "" : fill(labels.hubv2_rule_notproficient, weak));
}, "effectWarning");
const lossWarning = /* @__PURE__ */ __name((labels, { draft, reading: { rule } }) => {
  const loss = erases(draft, rule);
  return loss ? labels[LOSSES[loss]] : "";
}, "lossWarning");
const lineOf = /* @__PURE__ */ __name((labels, label, all) => {
  const rest = all.length - PREVIEW_NAMES;
  return all.length === 0 ? [] : [fill(
    label,
    [...all.slice(0, PREVIEW_NAMES), ...rest > 0 ? [fill(labels.hubv2_bulk_more, String(rest))] : []].join("; ")
  )];
}, "lineOf");
const changedLines = /* @__PURE__ */ __name((labels, view, { draft, came, went, taken, over }, modules) => {
  const { opened: stored, reading: { children } } = view;
  const names = new Map(children.map(({ id, shortname }) => [id, shortname]));
  const words = /* @__PURE__ */ __name((field) => {
    switch (field.of) {
      case "rule":
        return `${labels.hubv2_rule_which}: ${offeredRules(view, modules).find(({ type }) => type === stored.rule)?.name ?? labels.managecompetencies_norule}`;
      case "outcome":
        return `${labels.hubv2_rule_then}: ${labels[[NO_EFFECT, ...EFFECTS].find(({ value }) => value === stored.outcome)?.label ?? NO_EFFECT.label]}`;
      case "needed":
        return `${labels.hubv2_rule_needed}: ${stored.needed}`;
      case "points":
        return `${fill(labels["tool_lp:pointsgivenfor"], names.get(field.child) ?? "")}: ${stored.points[field.child]}`;
      default:
        return `${fill(labels["tool_lp:aisrequired"], names.get(field.child) ?? "")}: ${stored.required[field.child] ? labels["core:yes"] : labels["core:no"]}`;
    }
  }, "words");
  const ispointless = /* @__PURE__ */ __name((child) => draft.rule === POINTS && draft.points[child] === "0", "ispointless");
  const kept = canSave(view) ? labels.hubv2_rule_changed_kept : labels.hubv2_rule_changed_had;
  return [
    // Without children nothing that was typed has a place.
    [labels.hubv2_rule_changed, ...children.length > 0 || canSave(view) ? [kept] : []].join(" "),
    ...lineOf(labels, labels.hubv2_rule_came_points, came.filter(ispointless).map((child) => names.get(child) ?? "")),
    ...lineOf(
      labels,
      labels.hubv2_rule_came,
      came.filter((child) => !ispointless(child)).map((child) => names.get(child) ?? "")
    ),
    ...went.length > 0 ? [fill(labels.hubv2_rule_left, went.map(({ shortname }) => shortname).join(", "))] : [],
    ...lineOf(labels, labels.hubv2_rule_changed_taken, taken.map(words)),
    ...lineOf(labels, labels.hubv2_rule_changed_over, over.map(words))
  ];
}, "changedLines");
const canSave = /* @__PURE__ */ __name((view) => {
  if (!view) {
    return false;
  }
  const { draft, reading: { children, rule } } = view;
  return (children.length > 0 || draft.rule === "") && changesRule(draft, children, rule);
}, "canSave");
const Note = /* @__PURE__ */ __name(({ id, children }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dialog-note", children: [
  /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 396,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("div", { id, children }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 397,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
  lineNumber: 395,
  columnNumber: 5
}), "Note");
const RuleWindow = /* @__PURE__ */ __name((props) => {
  const { labels, name, modules, scale, simulating = false, onRead, onSave, onClose, onLostFocus } = props;
  const id = useId();
  const [phase, setPhase] = useState("loading");
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState(null);
  const [refusal, setRefusal] = useState("");
  const [told, setTold] = useState([]);
  const [status, setStatus] = useState("");
  const [aim, setAim] = useState(null);
  const latest = useRef({ view, phase, scale, onRead });
  latest.current = { view, phase, scale, onRead };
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
      const draft = openDraft(reading.rule, reading.children, reading.node.rulelabel);
      setView({ reading, opened: draft, draft, fresh: unlisted(reading.rule, reading.children), changed: null });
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
    const [before, after] = [now, { ...now, draft }].map((one) => [
      effectWarning(labels, one, latest.current.scale),
      lossWarning(labels, one)
    ]);
    if (before.join() !== after.join()) {
      setStatus(after.filter((words) => words !== "" && !before.includes(words)).join(" "));
    }
  }, [labels]);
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
      const { opened, draft, reading: seen, fresh } = before;
      const stored = openDraft(now.rule, now.children, now.node.rulelabel);
      const carried = carryDraft(opened, draft, seen.children, { stored, children: now.children });
      const here = new Set(now.children.map((child) => child.id));
      const next = {
        reading: now,
        opened: stored,
        draft: carried.draft,
        fresh: [...fresh.filter((child) => here.has(child)), ...carried.came],
        changed: null
      };
      return { ...next, changed: changedLines(labels, next, carried, modules) };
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
    setView((now) => now && { ...now, changed: null });
    patience.current = window.setTimeout(() => {
      setPhase("unanswered");
      setStatus(labels.hubv2_form_unanswered);
    }, PATIENCE);
    onSave(configOf(draft, reading.children, reading.rule), reading).then(async (end) => {
      window.clearTimeout(patience.current);
      if (end) {
        await question.answered();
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
  const warning = [simulating ? labels.hubv2_sim_rulereal : "", view ? lossWarning(labels, view) : ""].filter((words) => words !== "").join(" ");
  const frame = /* @__PURE__ */ jsxDEV(
    Window,
    {
      labels,
      title: fill(labels.hubv2_rule_title, name),
      busy: phase === "saving",
      fits: true,
      onDismiss: dismiss,
      onLostFocus,
      warning: warning || null,
      warningid: `${id}-loss`,
      foot: /* @__PURE__ */ jsxDEV(
        Foot,
        {
          labels,
          sumid: `${id}-sum`,
          lossid: warning ? `${id}-loss` : void 0,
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
          lineNumber: 590,
          columnNumber: 17
        }
      ),
      children: [
        refusal ? /* @__PURE__ */ jsxDEV("div", { ref: refused, className: "alert alert-danger", role: "alert", children: refusal }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 594,
          columnNumber: 24
        }) : null,
        /* @__PURE__ */ jsxDEV(Changed, { id: `${id}-changed`, lines: view?.changed ?? null }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 595,
          columnNumber: 13
        }),
        failed ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-rulefailed", children: [
          /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: labels.hubv2_rule_unread }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
            lineNumber: 598,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary btn-sm", onClick: read, children: labels.hubv2_insights_retry }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
            lineNumber: 599,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 597,
          columnNumber: 17
        }) : null,
        !failed && !view ? /* @__PURE__ */ jsxDEV(Skeleton, {}, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 604,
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
            lineNumber: 606,
            columnNumber: 17
          }
        ) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 588,
      columnNumber: 9
    }
  );
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    frame,
    question.layer
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 612,
    columnNumber: 12
  });
}, "RuleWindow");
const Skeleton = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-sk local-dimensions-hubv2-window-sk", "aria-hidden": "true", children: SKELETON.map((row) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-window-skrow", children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-window-sklabel", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 625,
    columnNumber: 21
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 624,
    columnNumber: 17
  }),
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-window-skfield" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 627,
    columnNumber: 17
  })
] }, row, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
  lineNumber: 623,
  columnNumber: 13
})) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
  lineNumber: 621,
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
        lineNumber: 655,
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
          lineNumber: 656,
          columnNumber: 17
        }
      ),
      wrong ? /* @__PURE__ */ jsxDEV("span", { id: `${needed}-wrong`, className: "local-dimensions-hubv2-rulewrong", children: wrong === "short" && sum ? fillObject(
        labels.hubv2_rule_fault_short,
        { gives: String(sum.gives), needed: String(sum.needed) }
      ) : labels.hubv2_rule_fault_needed }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 662,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 654,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("table", { className: "table-reboot local-dimensions-hubv2-ruletable", children: [
      /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("th", { scope: "col", children: labels.hubv2_rule_child }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 672,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV("th", { scope: "col", children: labels["tool_lp:points"] }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 673,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV("th", { scope: "col", children: labels["core:required"] }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 674,
          columnNumber: 25
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 671,
        columnNumber: 21
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 670,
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
          lineNumber: 679,
          columnNumber: 25
        }
      )) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 677,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 669,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 653,
    columnNumber: 9
  });
}, "Points");
const Fields = /* @__PURE__ */ __name((props) => {
  const { labels, id, view, modules, scale, onChange } = props;
  const { draft, reading: { rule: stored, children } } = view;
  const barren = children.length === 0;
  const effects = draft.outcome === OUTCOME.none || stored.ruletype && stored.ruleoutcome === OUTCOME.none ? [NO_EFFECT, ...EFFECTS] : EFFECTS;
  const ruled = draft.rule !== "" && !barren;
  const warning = effectWarning(labels, view, scale);
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-rulefields", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-lookfield", children: [
        /* @__PURE__ */ jsxDEV("label", { htmlFor: `${id}-rule`, children: labels.hubv2_rule_which }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 708,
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
                lineNumber: 711,
                columnNumber: 25
              }),
              offeredRules(view, modules).map(({ type, name }) => /* @__PURE__ */ jsxDEV("option", { value: type, children: name }, type, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
                lineNumber: 712,
                columnNumber: 76
              }))
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
            lineNumber: 709,
            columnNumber: 21
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 707,
        columnNumber: 17
      }),
      ruled ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-lookfield", children: [
        /* @__PURE__ */ jsxDEV("label", { htmlFor: `${id}-then`, children: labels.hubv2_rule_then }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
          lineNumber: 717,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV(
          "select",
          {
            id: `${id}-then`,
            className: "form-select",
            value: draft.outcome,
            "aria-describedby": warning ? `${id}-effect` : void 0,
            onChange: ({ target: { value } }) => onChange((now) => ({ ...now, outcome: Number(value) })),
            children: effects.map(({ value, label }) => /* @__PURE__ */ jsxDEV("option", { value, children: labels[label] }, value, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
              lineNumber: 721,
              columnNumber: 62
            }))
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
            lineNumber: 718,
            columnNumber: 25
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
        lineNumber: 716,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 706,
      columnNumber: 13
    }),
    barren ? /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: labels.central_rule_nochildren }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 726,
      columnNumber: 23
    }) : null,
    warning ? /* @__PURE__ */ jsxDEV(Note, { id: `${id}-effect`, children: warning }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 727,
      columnNumber: 24
    }) : null,
    ruled && draft.rule === POINTS ? /* @__PURE__ */ jsxDEV(Points, { ...props }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 728,
      columnNumber: 47
    }) : null,
    ruled ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-rulelater", children: labels.hubv2_rule_later }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
      lineNumber: 729,
      columnNumber: 22
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/RuleWindow.tsx",
    lineNumber: 705,
    columnNumber: 9
  });
}, "Fields");
var RuleWindow_default = RuleWindow;
export {
  RuleWindow_default as default
};
//# sourceMappingURL=RuleWindow.dev.js.map
