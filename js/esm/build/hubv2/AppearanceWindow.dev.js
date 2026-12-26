var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * "Set appearance…": the five fields of a competency's appearance, for several at once from the bulk dock and for one from its
 * menu, beside the panel that measures how readable the colours are (the fleet Design System's contrast-panel.md, D212).
 *
 * Of several, a field is left as each has it until a value or "Clear" is chosen, and says what they have now and how many lose a
 * value to the choice. Of one, each field opens on what the competency has. Only what was changed is sent, all or nothing
 * (appearancechoice.ts); nothing of it can be undone, so the window is its own confirmation. The images are each competency's own
 * and are in the full form, which the window of one leads to.
 *
 * The panel measures each competency as it would be saved. Its list keeps its order while a colour is typed or dragged, and is put
 * in order once the colour is settled: the field is left, Enter is pressed, the browser's picker is closed, a suggestion applied.
 *
 * While it is written nothing closes it; once nobody has answered for long it can be left, knowing that it may still go through.
 *
 * @module     local_dimensions/hubv2/AppearanceWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useRef, useState } from "react";
import { notifyError } from "./amd";
import {
  KEEP_ALL,
  PART_FIELDS,
  changesOf,
  chosenValue,
  inOrder,
  measuredOf,
  nowOf,
  optionsOfOne,
  orderOf,
  valueOf,
  writesOver
} from "./appearancechoice";
import { useAskToLeave } from "./askleave";
import { BULK_MAX, FIELD_LABELS, PREVIEW_NAMES } from "./bulk";
import { forPicker, readField } from "./ColourFields";
import { normalise } from "./contrast";
import ContrastPanel from "./ContrastPanel";
import { closing } from "./formphase";
import PickedNames from "./PickedNames";
import { PATIENCE } from "./repository";
import { fill, fillCount, fillObject } from "./strings";
import Window from "./Window";
const PARTS = ["background", "text"];
const SELECTS = ["tag1", "tag2", "type"];
const SWATCHES = 5;
const panelLabels = /* @__PURE__ */ __name((labels) => ({
  heading: labels.contrast_heading,
  standard: labels.contrast_wcagversion,
  ratio: labels.contrast_ratio,
  missing: labels.contrast_missing,
  excellent: labels.contrast_excellent,
  pass: labels.contrast_pass,
  attention: labels.contrast_attention,
  fail: labels.contrast_fail,
  meansexcellent: labels.contrast_means_excellent,
  meanspass: labels.contrast_means_pass,
  meansattention: labels.contrast_means_attention,
  meansfail: labels.hubv2_bulk_contrast_low,
  aa: labels.contrast_wcag_aa,
  aaa: labels.contrast_wcag_aaa,
  min: labels.contrast_min,
  suggest: labels.contrast_suggest_heading,
  suggesttext: labels.contrast_suggest_text,
  suggestbackground: labels.contrast_suggest_bg,
  apply: labels.contrast_apply,
  applytext: labels.contrast_apply_text,
  applybackground: labels.contrast_apply_bg,
  decsep: labels["core_langconfig:decsep"]
}), "panelLabels");
const severalLabels = /* @__PURE__ */ __name((labels) => ({
  lowest: labels.contrast_lowest,
  passing: labels.contrast_passing,
  suggestall: labels.contrast_suggest_heading_all,
  noneserves: labels.contrast_none_serves,
  setone: labels.contrast_set_one,
  nonemeasured: labels.contrast_none_measured
}), "severalLabels");
const PART_WORDS = {
  background: { pick: "contrast_pick_bg", clear: "contrast_clear_bg" },
  text: { pick: "contrast_pick_text", clear: "contrast_clear_text" }
};
const ColourInput = /* @__PURE__ */ __name(({ labels, part, id, describedby, reading, clears, fieldRef, onType }) => {
  const picker = useRef(null);
  const latest = useRef(onType);
  latest.current = onType;
  useEffect(() => {
    const element = picker.current;
    const onChange = /* @__PURE__ */ __name(() => latest.current(element?.value ?? "", true), "onChange");
    element?.addEventListener("change", onChange);
    return () => element?.removeEventListener("change", onChange);
  }, []);
  const { value, colour, refused } = reading;
  const shown = normalise(value);
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-lookcolour", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-colour-pick", children: [
        /* @__PURE__ */ jsxDEV(
          "input",
          {
            ref: picker,
            type: "color",
            className: "local-dimensions-colour-input",
            "aria-label": labels[PART_WORDS[part].pick],
            value: forPicker(colour),
            onInput: (event) => onType(event.currentTarget.value, false),
            onChange: () => void 0
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
            lineNumber: 154,
            columnNumber: 21
          }
        ),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-colour-swatch", children: /* @__PURE__ */ jsxDEV(
          "span",
          {
            className: shown === "" ? "local-dimensions-colour-fill local-dimensions-colour-fill--none" : "local-dimensions-colour-fill",
            style: shown === "" ? void 0 : { backgroundColor: shown }
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
            lineNumber: 160,
            columnNumber: 25
          }
        ) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
          lineNumber: 159,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
        lineNumber: 153,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV(
        "input",
        {
          ref: fieldRef,
          id,
          type: "text",
          dir: "ltr",
          value,
          maxLength: 7,
          autoComplete: "off",
          spellCheck: false,
          className: refused ? "form-control local-dimensions-colour-refused" : "form-control",
          "aria-label": clears ? void 0 : labels[FIELD_LABELS[PART_FIELDS[part]]],
          "aria-invalid": refused ? true : void 0,
          "aria-describedby": describedby,
          onChange: (event) => onType(event.target.value, false),
          onBlur: (event) => onType(event.target.value, true),
          onKeyDown: (event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onType(event.currentTarget.value, true);
            }
          }
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
          lineNumber: 165,
          columnNumber: 17
        }
      ),
      clears ? /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: value === "" ? "local-dimensions-colour-clear local-dimensions-colour-clear--idle" : "local-dimensions-colour-clear",
          "aria-label": labels[PART_WORDS[part].clear],
          onClick: () => {
            fieldRef.current?.focus();
            onType("", true);
          },
          children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
            lineNumber: 186,
            columnNumber: 25
          })
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
          lineNumber: 179,
          columnNumber: 21
        }
      ) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
      lineNumber: 152,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-lookerror", role: "status", children: refused ? labels.contrast_invalid_help : "" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
      lineNumber: 190,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
    lineNumber: 151,
    columnNumber: 9
  });
}, "ColourInput");
const NowLine = /* @__PURE__ */ __name(({ labels, id, nodes, name, value }) => {
  const { values, none } = nowOf(nodes, name);
  const colours = name === "bgcolor" || name === "textcolor";
  const drawn = values.slice(0, colours ? SWATCHES : PREVIEW_NAMES);
  const lost = writesOver(nodes, name, value);
  const words = /* @__PURE__ */ __name((entry) => fillObject(labels.hubv2_bulk_now_on, { value: entry.value, count: String(entry.count) }), "words");
  const parts = colours && drawn.length > 0 ? [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-looknow-colours", children: drawn.map((entry) => /* @__PURE__ */ jsxDEV("span", { title: words(entry), children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-swatch", style: { backgroundColor: entry.value }, "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
        lineNumber: 219,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: `${words(entry)}, ` }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
        lineNumber: 220,
        columnNumber: 21
      })
    ] }, entry.value, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
      lineNumber: 218,
      columnNumber: 17
    })) }, "colours", false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
      lineNumber: 216,
      columnNumber: 9
    })
  ] : drawn.map((entry) => /* @__PURE__ */ jsxDEV("bdi", { children: words(entry) }, entry.value, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
    lineNumber: 224,
    columnNumber: 30
  }));
  if (values.length > drawn.length) {
    parts.push(/* @__PURE__ */ jsxDEV("span", { children: fill(labels.hubv2_bulk_more, String(values.length - drawn.length)) }, "more", false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
      lineNumber: 226,
      columnNumber: 20
    }));
  }
  if (none > 0) {
    parts.push(/* @__PURE__ */ jsxDEV("span", { children: fill(labels.hubv2_bulk_now_none, String(none)) }, "none", false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
      lineNumber: 229,
      columnNumber: 20
    }));
  }
  const [before, after] = labels.hubv2_bulk_now.split("{$a}");
  return /* @__PURE__ */ jsxDEV("p", { id, className: "local-dimensions-hubv2-looknow", children: [
    before,
    parts.flatMap((part, index) => index === 0 ? [part] : [", ", part]),
    after,
    lost > 0 ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-looklost", children: fillCount(labels, value === "" ? "hubv2_bulk_removes" : "hubv2_bulk_replaces", lost) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
      lineNumber: 238,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
    lineNumber: 233,
    columnNumber: 9
  });
}, "NowLine");
const givenOf = /* @__PURE__ */ __name((one, choices, readings) => {
  const [background, text] = PARTS.map((part) => {
    if (one) {
      return readings[part].colour;
    }
    const { mode } = choices[PART_FIELDS[part]];
    return mode === "clear" ? "" : mode === "set" && readings[part].colour || null;
  });
  return { background, text };
}, "givenOf");
const openingReadings = /* @__PURE__ */ __name((node) => {
  const [background, text] = PARTS.map((part) => {
    const colour = node ? valueOf(node, PART_FIELDS[part]) : "";
    return { value: colour, colour, refused: false };
  });
  return { background, text };
}, "openingReadings");
const refusedWords = /* @__PURE__ */ __name((labels, parts, readings) => {
  const wrong = parts.filter((part) => readings[part].refused);
  if (wrong.length === 2) {
    return labels.contrast_invalid_both;
  }
  return wrong.length === 0 ? void 0 : labels[wrong[0] === "text" ? "contrast_invalid_text" : "contrast_invalid_bg"];
}, "refusedWords");
const Lacking = /* @__PURE__ */ __name(({ labels, subjects, all }) => subjects.length === 0 ? null : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-looklacking", children: [
  all ? null : /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: fillCount(labels, "contrast_unmeasured", subjects.length) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
    lineNumber: 308,
    columnNumber: 27
  }),
  /* @__PURE__ */ jsxDEV(PickedNames, { labels, rows: subjects.map(({ node, shown }) => ({ id: node.id, name: node.shortname, shown })) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
    lineNumber: 309,
    columnNumber: 13
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
  lineNumber: 306,
  columnNumber: 9
}), "Lacking");
const Foot = /* @__PURE__ */ __name(({ labels, phase, words, ready, onFullForm, onCancel, onCommit }) => {
  const saving = phase === "saving" ? true : void 0;
  const status = { saving: labels.hubv2_form_saving, unanswered: labels.hubv2_form_unanswered };
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    onFullForm ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "btn btn-link p-0 local-dimensions-hubv2-window-link",
        "aria-disabled": saving,
        onClick: onFullForm,
        children: labels.hubv2_appearance_fullform
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
        lineNumber: 328,
        columnNumber: 17
      }
    ) : null,
    /* @__PURE__ */ jsxDEV(
      "span",
      {
        className: phase === "unanswered" ? "local-dimensions-hubv2-window-status" : "visually-hidden",
        role: "status",
        children: status[phase] ?? ""
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
        lineNumber: 333,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", "aria-disabled": saving, onClick: onCancel, children: labels["core:cancel"] }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
      lineNumber: 335,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-primary", "aria-disabled": ready ? void 0 : true, onClick: onCommit, children: [
      status[phase] ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm me-2", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
        lineNumber: 339,
        columnNumber: 34
      }) : null,
      words
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
      lineNumber: 338,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
    lineNumber: 326,
    columnNumber: 9
  });
}, "Foot");
const AppearanceWindow = /* @__PURE__ */ __name((props) => {
  const { labels, subjects, one, options, onCommit, onClose, onFullForm, onLostFocus } = props;
  const nodes = subjects.map(({ node: node2 }) => node2);
  const node = one ? nodes[0] ?? null : null;
  const id = useId();
  const [choices, setChoices] = useState(KEEP_ALL);
  const [readings, setReadings] = useState(() => openingReadings(node));
  const [phase, setPhase] = useState("ready");
  const [refusal, setRefusal] = useState("");
  const asking = useRef(false);
  const question = useAskToLeave(labels);
  const patience = useRef(0);
  const backgroundfield = useRef(null);
  const textfield = useRef(null);
  const fields = { background: backgroundfield, text: textfield };
  const parts = PARTS.filter((part) => one || choices[PART_FIELDS[part]].mode === "set");
  const entries = changesOf(choices, node, options);
  const changed = entries === null || entries.length > 0;
  const toomany = nodes.length > BULK_MAX;
  const ready = entries !== null && entries.length > 0 && !toomany && phase === "ready" && nodes.length > 0;
  const { measured, unmeasured } = measuredOf(nodes, givenOf(one, choices, readings));
  const [order, setOrder] = useState(() => orderOf(measured));
  const listed = inOrder(measured, order);
  useEffect(() => () => window.clearTimeout(patience.current), []);
  const told = useRef(null);
  useEffect(() => {
    told.current?.scrollIntoView?.({ block: "nearest" });
  }, [refusal]);
  const choose = /* @__PURE__ */ __name((name, choice) => {
    const next = { ...choices, [name]: choice };
    setChoices(next);
    return next;
  }, "choose");
  const type = /* @__PURE__ */ __name((part, value, settled) => {
    const typed = { ...readings, [part]: readField(readings[part], value, settled) };
    const next = choose(PART_FIELDS[part], one && value.trim() === "" ? { mode: "clear" } : { mode: "set", value });
    setReadings(typed);
    if (settled) {
      setOrder(orderOf(measuredOf(nodes, givenOf(one, next, typed)).measured));
    }
  }, "type");
  const turn = /* @__PURE__ */ __name((part, mode) => {
    const next = choose(
      PART_FIELDS[part],
      mode === "set" ? { mode: "set", value: readings[part].value } : { mode: mode === "clear" ? "clear" : "keep" }
    );
    setOrder(orderOf(measuredOf(nodes, givenOf(one, next, readings)).measured));
  }, "turn");
  const commit = /* @__PURE__ */ __name(() => {
    if (!ready || entries === null) {
      return;
    }
    setPhase("saving");
    setRefusal("");
    patience.current = window.setTimeout(() => setPhase("unanswered"), PATIENCE);
    onCommit(entries).then(async (words) => {
      window.clearTimeout(patience.current);
      await question.answered();
      setRefusal(words ?? "");
      setPhase("ready");
      return null;
    }).catch(notifyError);
  }, "commit");
  const leaveFor = /* @__PURE__ */ __name((go) => {
    const answer = closing(phase, asking.current, changed);
    if (answer === "close") {
      go();
    } else if (answer !== "stay") {
      asking.current = true;
      question.ask(answer === "askunanswered").then((leave) => leave ? go() : void 0).finally(() => {
        asking.current = false;
      }).catch(notifyError);
    }
  }, "leaveFor");
  const colourField = /* @__PURE__ */ __name((part) => {
    const name = PART_FIELDS[part];
    const { mode } = choices[name];
    const own = `${id}-${name}`;
    const input = /* @__PURE__ */ jsxDEV(
      ColourInput,
      {
        labels,
        part,
        id: one ? own : `${own}-code`,
        describedby: `${own}-now`,
        reading: readings[part],
        clears: one,
        fieldRef: fields[part],
        onType: (value, settled) => type(part, value, settled)
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
        lineNumber: 480,
        columnNumber: 13
      }
    );
    return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-lookfield", children: [
      /* @__PURE__ */ jsxDEV("label", { htmlFor: own, children: labels[FIELD_LABELS[name]] }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
        lineNumber: 486,
        columnNumber: 17
      }),
      one ? input : /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV(
          "select",
          {
            id: own,
            className: "form-select",
            value: mode,
            "aria-describedby": `${own}-now`,
            onChange: (event) => turn(part, event.target.value),
            children: [
              /* @__PURE__ */ jsxDEV("option", { value: "keep", children: labels.hubv2_bulk_keep }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
                lineNumber: 491,
                columnNumber: 29
              }),
              /* @__PURE__ */ jsxDEV("option", { value: "set", children: labels.hubv2_bulk_setcolour }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
                lineNumber: 492,
                columnNumber: 29
              }),
              /* @__PURE__ */ jsxDEV("option", { value: "clear", children: labels.hubv2_bulk_clearvalue }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
                lineNumber: 493,
                columnNumber: 29
              })
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
            lineNumber: 489,
            columnNumber: 25
          }
        ),
        mode === "set" ? input : null,
        /* @__PURE__ */ jsxDEV(
          NowLine,
          {
            labels,
            id: `${own}-now`,
            nodes,
            name,
            value: chosenValue(name, choices[name], options)
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
            lineNumber: 496,
            columnNumber: 25
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
        lineNumber: 488,
        columnNumber: 21
      })
    ] }, part, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
      lineNumber: 485,
      columnNumber: 13
    });
  }, "colourField");
  const selectField = /* @__PURE__ */ __name((name) => {
    const choice = choices[name];
    const own = `${id}-${name}`;
    const listing = node ? optionsOfOne(options[name], node[name], labels.hubv2_appearance_notset) : [
      { key: "keep", label: labels.hubv2_bulk_keep },
      { key: "clear", label: labels.hubv2_bulk_clearvalue },
      ...options[name].map((label, index) => ({ key: `o${index + 1}`, label }))
    ];
    return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-lookfield", children: [
      /* @__PURE__ */ jsxDEV("label", { htmlFor: own, children: labels[FIELD_LABELS[name]] }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
        lineNumber: 519,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV(
        "select",
        {
          id: own,
          className: "form-select",
          value: choice.mode === "set" ? `o${choice.value}` : choice.mode,
          "aria-describedby": one ? void 0 : `${own}-now`,
          onChange: ({ target: { value } }) => {
            const mode = value === "clear" ? "clear" : "keep";
            choose(name, value.startsWith("o") ? { mode: "set", value: value.slice(1) } : { mode });
          },
          children: listing.map(({ key, label }) => /* @__PURE__ */ jsxDEV("option", { value: key, children: label }, key, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
            lineNumber: 526,
            columnNumber: 52
          }))
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
          lineNumber: 520,
          columnNumber: 17
        }
      ),
      one ? null : /* @__PURE__ */ jsxDEV(
        NowLine,
        {
          labels,
          id: `${own}-now`,
          nodes,
          name,
          value: chosenValue(name, choice, options)
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
          lineNumber: 529,
          columnNumber: 21
        }
      )
    ] }, name, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
      lineNumber: 518,
      columnNumber: 13
    });
  }, "selectField");
  const lacking = new Set(unmeasured.map((other) => other.id));
  const title = node ? fill(labels.hubv2_appearance_title, node.shortname) : fillCount(labels, "hubv2_bulk_appearance_title", nodes.length);
  const frame = /* @__PURE__ */ jsxDEV(
    Window,
    {
      labels,
      title,
      busy: phase === "saving",
      fits: true,
      onDismiss: () => leaveFor(onClose),
      onLostFocus,
      foot: /* @__PURE__ */ jsxDEV(
        Foot,
        {
          labels,
          phase,
          ready,
          words: one ? labels["core:savechanges"] : fillCount(labels, "hubv2_bulk_appearance_commit", nodes.length),
          onFullForm: one && onFullForm ? () => leaveFor(onFullForm) : null,
          onCancel: () => leaveFor(onClose),
          onCommit: commit
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
          lineNumber: 542,
          columnNumber: 17
        }
      ),
      children: [
        refusal ? /* @__PURE__ */ jsxDEV("div", { ref: told, className: "alert alert-danger", role: "alert", children: refusal }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
          lineNumber: 547,
          columnNumber: 24
        }) : null,
        toomany ? /* @__PURE__ */ jsxDEV("div", { className: "alert alert-warning", children: fill(labels.hubv2_bulk_toomany, String(BULK_MAX)) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
          lineNumber: 548,
          columnNumber: 24
        }) : null,
        one ? null : /* @__PURE__ */ jsxDEV("p", { children: labels.hubv2_bulk_appearance_intro }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
          lineNumber: 549,
          columnNumber: 27
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-colour-layout", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-colour-column", children: PARTS.map(colourField) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
            lineNumber: 551,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-colour-panel", children: /* @__PURE__ */ jsxDEV(
            ContrastPanel,
            {
              labels: panelLabels(labels),
              pairs: listed.map(({ pair }) => pair),
              refused: refusedWords(labels, parts, readings),
              several: one ? void 0 : {
                labels: severalLabels(labels),
                names: listed.map((item) => item.node.shortname),
                parts,
                unmeasured: /* @__PURE__ */ jsxDEV(
                  Lacking,
                  {
                    labels,
                    all: measured.length === 0,
                    subjects: subjects.filter((subject) => lacking.has(subject.node.id))
                  },
                  void 0,
                  false,
                  {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
                    lineNumber: 559,
                    columnNumber: 41
                  }
                )
              },
              onApply: (part, colour) => {
                fields[part].current?.focus();
                type(part, colour, true);
              }
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
              lineNumber: 553,
              columnNumber: 21
            }
          ) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
            lineNumber: 552,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-colour-column", children: SELECTS.map(selectField) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
            lineNumber: 567,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
          lineNumber: 550,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-lookimages", children: labels.hubv2_appearance_images }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
          lineNumber: 569,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
      lineNumber: 540,
      columnNumber: 9
    }
  );
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    frame,
    question.layer
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/AppearanceWindow.tsx",
    lineNumber: 572,
    columnNumber: 12
  });
}, "AppearanceWindow");
var AppearanceWindow_default = AppearanceWindow;
export {
  AppearanceWindow_default as default
};
//# sourceMappingURL=AppearanceWindow.dev.js.map
