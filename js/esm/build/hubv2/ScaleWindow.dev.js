var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * "Configure scale": which value a competency gets when it is completed, the default, and which values count as proficient.
 *
 * It saves nothing: "Apply" hands the marks to the form that asked, which saves them. Core stores no scale without both, so a
 * column without a mark is told under the table, and its first control has the focus. A default that is not proficient, and marks
 * changed on a scale that ratings were given on, are told and left to the person: core allows both.
 *
 * The values are core's, read as the window opens; the marks are those the form holds, and none for another scale.
 *
 * @module     local_dimensions/hubv2/ScaleWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { notifyError } from "./amd";
import { useAskToLeave } from "./askleave";
import { track } from "./pending";
import { scaleValues } from "./repository";
import { configOf, isSameMarks, marksOf, missingMarks, weakDefault } from "./scalefacts";
import { fill } from "./strings";
import Window from "./Window";
const SKELETON = ["one", "two", "three", "four"];
const GROUP = "local-dimensions-hubv2-scaledefault";
const FAULTS = { "default": "hubv2_scale_nodefault", proficient: "hubv2_scale_noproficient" };
const isWeak = /* @__PURE__ */ __name((values, { chosen, proficient }) => proficient.length > 0 && weakDefault((values ?? []).map((value) => ({
  ...value,
  isdefault: value.id === chosen,
  proficient: proficient.includes(value.id)
}))) !== null, "isWeak");
const Table = /* @__PURE__ */ __name(({ labels, id, values, marks, told, onChange }) => {
  const wrong = /* @__PURE__ */ __name((column) => ({
    className: told.includes(column) ? "form-check-input is-invalid" : "form-check-input",
    "aria-invalid": told.includes(column) ? true : void 0,
    "aria-describedby": told.includes(column) ? `${id}-wrong-${column}` : void 0
  }), "wrong");
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("table", { className: "table-reboot local-dimensions-hubv2-scaletable", children: [
      /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("th", { scope: "col", children: labels.central_frameworks_scalevalue }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 116,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV("th", { scope: "col", children: labels.central_frameworks_scaledefault }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 117,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV("th", { scope: "col", children: labels.central_frameworks_scaleproficient }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 118,
          columnNumber: 25
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
        lineNumber: 115,
        columnNumber: 21
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
        lineNumber: 114,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("tbody", { children: values.map((value, index) => /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("th", { scope: "row", children: /* @__PURE__ */ jsxDEV("bdi", { children: value.name }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 124,
          columnNumber: 45
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 124,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV("td", { children: /* @__PURE__ */ jsxDEV("label", { className: "local-dimensions-hubv2-rulecheck", children: /* @__PURE__ */ jsxDEV(
          "input",
          {
            type: "radio",
            name: GROUP,
            id: index === 0 ? `${id}-default` : void 0,
            checked: marks.chosen === value.id,
            "aria-label": fill(labels.hubv2_scale_default_of, value.name),
            ...wrong("default"),
            onChange: () => onChange({ ...marks, chosen: value.id })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
            lineNumber: 127,
            columnNumber: 37
          }
        ) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 126,
          columnNumber: 33
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 125,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV("td", { children: /* @__PURE__ */ jsxDEV("label", { className: "local-dimensions-hubv2-rulecheck", children: /* @__PURE__ */ jsxDEV(
          "input",
          {
            type: "checkbox",
            id: index === 0 ? `${id}-proficient` : void 0,
            checked: marks.proficient.includes(value.id),
            "aria-label": fill(labels.hubv2_scale_proficient_of, value.name),
            ...wrong("proficient"),
            onChange: ({ target: { checked } }) => onChange({ ...marks, proficient: checked ? [...marks.proficient, value.id] : marks.proficient.filter((one) => one !== value.id) })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
            lineNumber: 135,
            columnNumber: 37
          }
        ) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 134,
          columnNumber: 33
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 133,
          columnNumber: 29
        })
      ] }, value.id, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
        lineNumber: 123,
        columnNumber: 25
      })) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
        lineNumber: 121,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
      lineNumber: 113,
      columnNumber: 13
    }),
    told.length > 0 ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-scalewrong", children: told.map((column) => /* @__PURE__ */ jsxDEV("p", { id: `${id}-wrong-${column}`, className: "local-dimensions-hubv2-rulewrong mb-0", children: labels[FAULTS[column]] }, column, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
      lineNumber: 150,
      columnNumber: 25
    })) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
      lineNumber: 148,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
    lineNumber: 111,
    columnNumber: 9
  });
}, "Table");
const ScaleWindow = /* @__PURE__ */ __name((props) => {
  const { labels, scaleid, name, config, inuse, onApply, onClose, onLostFocus } = props;
  const id = useId();
  const [opened] = useState(() => marksOf(config, scaleid));
  const [marks, setMarks] = useState(opened);
  const [values, setValues] = useState(null);
  const [failed, setFailed] = useState(false);
  const [status, setStatus] = useState("");
  const [told, setTold] = useState([]);
  const [aim, setAim] = useState(null);
  const body = useRef(null);
  const asking = useRef(false);
  const question = useAskToLeave(labels);
  const read = useCallback(() => {
    setFailed(false);
    setStatus(labels["core:loading"]);
    track("scale", scaleValues(scaleid)).then((answer) => {
      setValues(answer);
      setStatus("");
      return void 0;
    }, () => {
      setFailed(true);
      setStatus(labels.hubv2_scale_unread);
    }).catch(notifyError);
  }, [labels, scaleid]);
  useEffect(read, []);
  useEffect(() => {
    if (aim) {
      document.getElementById(`${id}-${aim.column}`)?.focus();
    }
  }, [aim, id]);
  const retry = /* @__PURE__ */ __name(() => {
    body.current?.focus();
    read();
  }, "retry");
  const changed = !isSameMarks(marks, opened);
  const change = /* @__PURE__ */ __name((next) => {
    const missing = missingMarks(next);
    setMarks(next);
    setStatus(isWeak(values, next) ? labels.hubv2_scale_notproficient : "");
    setTold((columns) => columns.filter((column) => missing.includes(column)));
  }, "change");
  const lines = values ? [
    ...isWeak(values, marks) ? [labels.hubv2_scale_notproficient] : [],
    ...inuse ? [labels.hubv2_scale_inuse] : []
  ] : [];
  const apply = /* @__PURE__ */ __name(() => {
    if (!values) {
      return;
    }
    const missing = missingMarks(marks);
    setTold(missing);
    if (missing.length > 0) {
      setAim({ column: missing[0] });
    } else if (changed) {
      onApply(configOf(scaleid, values, marks));
    } else {
      onClose();
    }
  }, "apply");
  const dismiss = /* @__PURE__ */ __name(() => {
    if (asking.current) {
      return;
    }
    if (!changed) {
      onClose();
      return;
    }
    asking.current = true;
    question.ask(false).then((leave) => leave ? onClose() : void 0).finally(() => {
      asking.current = false;
    }).catch(notifyError);
  }, "dismiss");
  const frame = /* @__PURE__ */ jsxDEV(
    Window,
    {
      labels,
      title: fill(labels.hubv2_scale_title, name),
      busy: false,
      fits: true,
      width: "small",
      onDismiss: dismiss,
      onLostFocus,
      warningid: `${id}-loss`,
      warning: lines.length > 0 ? lines.map((line) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-noteline", children: line }, line, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
        lineNumber: 281,
        columnNumber: 17
      })) : null,
      foot: /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", role: "status", children: status }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 285,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: dismiss, children: labels["core:cancel"] }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 286,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "btn btn-primary",
            "aria-disabled": values ? void 0 : true,
            "aria-describedby": lines.length > 0 ? `${id}-loss` : void 0,
            onClick: apply,
            children: labels["core:apply"]
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
            lineNumber: 287,
            columnNumber: 21
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
        lineNumber: 284,
        columnNumber: 17
      }),
      children: /* @__PURE__ */ jsxDEV("div", { ref: body, tabIndex: -1, children: [
        failed ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-rulefailed", children: [
          /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: labels.hubv2_scale_unread }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
            lineNumber: 296,
            columnNumber: 25
          }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary btn-sm", onClick: retry, children: labels.hubv2_insights_retry }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
            lineNumber: 297,
            columnNumber: 25
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 295,
          columnNumber: 21
        }) : null,
        !failed && !values ? /* @__PURE__ */ jsxDEV(Skeleton, {}, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 302,
          columnNumber: 39
        }) : null,
        values ? /* @__PURE__ */ jsxDEV(Table, { labels, id, values, marks, told, onChange: change }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
          lineNumber: 303,
          columnNumber: 27
        }) : null
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
        lineNumber: 293,
        columnNumber: 13
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
      lineNumber: 278,
      columnNumber: 9
    }
  );
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    frame,
    question.layer
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
    lineNumber: 307,
    columnNumber: 12
  });
}, "ScaleWindow");
const Skeleton = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-sk local-dimensions-hubv2-window-sk", "aria-hidden": "true", children: SKELETON.map((row) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-window-skrow", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-window-skfield" }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
  lineNumber: 319,
  columnNumber: 17
}) }, row, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
  lineNumber: 318,
  columnNumber: 13
})) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleWindow.tsx",
  lineNumber: 316,
  columnNumber: 5
}), "Skeleton");
var ScaleWindow_default = ScaleWindow;
export {
  ScaleWindow_default as default
};
//# sourceMappingURL=ScaleWindow.dev.js.map
