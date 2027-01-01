var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What says that a press marks a competency in a simulation, for whom the simulation holds, what the last mark led to, and the way
 * out.
 *
 * Its first line is never cut: a rule does not do the same to somebody who is rated already, so without it every answer would be
 * wrong for them, and it says that the marks are not saved. Under it stands what follows, the result first and each name cut by
 * itself; all of it is in the tooltip, and was heard. On a low map and in a low window, where a line is short, the first says both
 * in fewer words, and the second what came of it alone, whose that is last. Why a press marked nobody takes that place until the
 * next one, or until that is not so any more, and so does that the page has something new to show, until something is marked
 * again.
 *
 * Its buttons are the list of what follows (SimList.tsx), what takes every mark off, and the way out.
 *
 * The way out never says that anything is completed, which here would read as completing the competency.
 *
 * It says nothing to a screen reader by itself: the workspace's live region says each sentence, once.
 *
 * @module     local_dimensions/hubv2/SimCapsule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Fragment as Fragment2, useEffect, useState } from "react";
import Capsule, { LOW_CAPSULE } from "./Capsule";
import { hintWords, plainAll } from "./simwords";
import SimList from "./SimList";
import { useKeysLast } from "./uselastinput";
const SLIM = "local-dimensions-hubv2-capsule--slim";
const SAYS = "local-dimensions-hubv2-capsule-says local-dimensions-hubv2-capsule-follows";
const REFUSED = "local-dimensions-hubv2-capsule-says local-dimensions-hubv2-capsule-says--refused";
const useWaitTold = /* @__PURE__ */ __name((waits, last) => {
  const [since, setSince] = useState(null);
  useEffect(() => {
    setSince((known) => waits ? known ?? { last } : null);
  }, [waits, last]);
  return waits && since !== null && since.last === last;
}, "useWaitTold");
const Sentences = /* @__PURE__ */ __name(({ all }) => all.map((words, which) => /* @__PURE__ */ jsxDEV(Fragment2, { children: [
  which === 0 ? null : " ",
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-capsule-sentence", children: words.map(({ text, name }, at) => name ? /* @__PURE__ */ jsxDEV("bdi", { className: "local-dimensions-hubv2-capsule-name", children: text }, at, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
    lineNumber: 110,
    columnNumber: 19
  }) : /* @__PURE__ */ jsxDEV("span", { children: text }, at, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
    lineNumber: 110,
    columnNumber: 96
  })) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
    lineNumber: 108,
    columnNumber: 9
  })
] }, which, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
  lineNumber: 106,
  columnNumber: 5
})), "Sentences");
const sentencesOf = /* @__PURE__ */ __name(({ labels, says, brief, of, low }, keys) => {
  const few = low ? brief && [brief] : says;
  return few ?? [low && !keys ? [{ text: labels.hubv2_sim_press, name: false }] : hintWords(labels, low ? null : of, keys)];
}, "sentencesOf");
const SimCapsule = /* @__PURE__ */ __name((props) => {
  const { labels, place, mode, whole, refused, waits, low, slim = false, input, onClear, onDone, onRoom, list } = props;
  const keys = useKeysLast(input);
  const told = useWaitTold(waits, mode.last);
  const news = refused ?? (told ? labels.hubv2_sim_waiting : null);
  const sentences = sentencesOf(props, keys);
  const none = mode.marks.length === 0;
  return /* @__PURE__ */ jsxDEV(
    Capsule,
    {
      label: labels.hubv2_sim,
      region: "sim-capsule",
      place,
      next: ['[data-action="link-done"]'],
      onRoom,
      classes: ["local-dimensions-hubv2-capsule--sim", ...low ? [LOW_CAPSULE] : [], ...slim ? [SLIM] : []].join(" "),
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-capsule-words", children: [
          /* @__PURE__ */ jsxDEV("p", { "data-region": "sim-about", dir: "auto", className: "local-dimensions-hubv2-capsule-about", children: low ? /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_sim_brief_about }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
            lineNumber: 147,
            columnNumber: 28
          }) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
            /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_sim_whom }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
              lineNumber: 148,
              columnNumber: 29
            }),
            " \xB7 ",
            /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_sim_notsaved }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
              lineNumber: 148,
              columnNumber: 72
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
            lineNumber: 148,
            columnNumber: 27
          }) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
            lineNumber: 146,
            columnNumber: 17
          }),
          news === null ? /* @__PURE__ */ jsxDEV("p", { "data-region": "sim-says", dir: "auto", className: SAYS, title: whole || plainAll(sentences), children: /* @__PURE__ */ jsxDEV(Sentences, { all: sentences }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
            lineNumber: 152,
            columnNumber: 25
          }) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
            lineNumber: 151,
            columnNumber: 21
          }) : /* @__PURE__ */ jsxDEV(
            "p",
            {
              "data-region": "sim-says",
              className: refused === null ? "local-dimensions-hubv2-capsule-says" : REFUSED,
              title: news,
              children: [
                /* @__PURE__ */ jsxDEV("i", { className: "fa fa-circle-info", "aria-hidden": "true" }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
                  lineNumber: 157,
                  columnNumber: 25
                }),
                " ",
                /* @__PURE__ */ jsxDEV("span", { children: news }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
                  lineNumber: 157,
                  columnNumber: 84
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
              lineNumber: 155,
              columnNumber: 21
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
          lineNumber: 144,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-capsule-acts", children: [
          /* @__PURE__ */ jsxDEV(SimList, { labels, ...list }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
            lineNumber: 162,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              "data-action": "sim-clear",
              "aria-disabled": none || void 0,
              title: labels.hubv2_sim_clear,
              className: "btn btn-outline-secondary local-dimensions-hubv2-capsule-find",
              "aria-label": labels.hubv2_sim_clear,
              onClick: onClear,
              children: [
                /* @__PURE__ */ jsxDEV("i", { className: "fa fa-rotate-left", "aria-hidden": "true" }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
                  lineNumber: 167,
                  columnNumber: 21
                }),
                /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_sim_clear }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
                  lineNumber: 168,
                  columnNumber: 21
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
              lineNumber: 164,
              columnNumber: 17
            }
          ),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              "data-action": "link-done",
              className: "btn btn-outline-secondary",
              title: labels.hubv2_sim_leave,
              "aria-label": labels.hubv2_sim_leave,
              onClick: onDone,
              children: [
                /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-capsule-leave", children: labels.hubv2_sim_leave }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
                  lineNumber: 173,
                  columnNumber: 21
                }),
                /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-capsule-leaveshort", children: labels.hubv2_sim_leaveshort }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
                  lineNumber: 174,
                  columnNumber: 21
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
              lineNumber: 171,
              columnNumber: 17
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
          lineNumber: 161,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
      lineNumber: 142,
      columnNumber: 9
    }
  );
}, "SimCapsule");
var SimCapsule_default = SimCapsule;
export {
  SimCapsule_default as default
};
//# sourceMappingURL=SimCapsule.dev.js.map
