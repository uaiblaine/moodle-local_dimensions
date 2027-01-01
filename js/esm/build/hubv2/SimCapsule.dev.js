var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What says that a press marks a competency in a simulation, for whom the simulation holds, what the last mark led to, and the way
 * out.
 *
 * Its first line is never cut: a rule does not do the same to somebody who is rated already, so without it every answer would be
 * wrong for them, and it says that nothing is saved. Under it stands what follows, the result first and each name cut by itself;
 * all of it is in the tooltip, and was heard. Why a press marked nobody takes that place until the next one, and so does that the
 * page has something new to show, until something is marked again.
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
import { useEffect, useState } from "react";
import Capsule, { LOW_CAPSULE } from "./Capsule";
import { hintWords, plain } from "./simwords";
import SimList from "./SimList";
import { useKeysLast } from "./uselastinput";
const SAYS = "local-dimensions-hubv2-capsule-says local-dimensions-hubv2-capsule-follows";
const REFUSED = "local-dimensions-hubv2-capsule-says local-dimensions-hubv2-capsule-says--refused";
const useWaitTold = /* @__PURE__ */ __name((waits, last) => {
  const [since, setSince] = useState(null);
  useEffect(() => {
    setSince((known) => waits ? known ?? { last } : null);
  }, [waits, last]);
  return waits && since !== null && since.last === last;
}, "useWaitTold");
const Sentence = /* @__PURE__ */ __name(({ words }) => words.map(({ text, name }, at) => name ? /* @__PURE__ */ jsxDEV("bdi", { className: "local-dimensions-hubv2-capsule-name", children: text }, at, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
  lineNumber: 97,
  columnNumber: 7
}) : /* @__PURE__ */ jsxDEV("span", { children: text }, at, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
  lineNumber: 97,
  columnNumber: 84
})), "Sentence");
const SimCapsule = /* @__PURE__ */ __name((props) => {
  const { labels, place, mode, says, whole, refused, of, waits, low, input, onClear, onDone, onRoom, list } = props;
  const keys = useKeysLast(input);
  const told = useWaitTold(waits, mode.last);
  const news = refused ?? (told ? labels.hubv2_sim_waiting : null);
  const words = says ?? hintWords(labels, of, keys);
  const none = mode.marks.length === 0;
  return /* @__PURE__ */ jsxDEV(
    Capsule,
    {
      label: labels.hubv2_sim,
      region: "sim-capsule",
      place,
      classes: low ? `local-dimensions-hubv2-capsule--sim ${LOW_CAPSULE}` : "local-dimensions-hubv2-capsule--sim",
      next: ['[data-action="link-done"]'],
      onRoom,
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-capsule-words", children: [
          /* @__PURE__ */ jsxDEV("p", { "data-region": "sim-about", dir: "auto", className: "local-dimensions-hubv2-capsule-about", children: [
            /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_sim_whom }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
              lineNumber: 119,
              columnNumber: 21
            }),
            " \xB7 ",
            /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_sim_notsaved }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
              lineNumber: 119,
              columnNumber: 64
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
            lineNumber: 118,
            columnNumber: 17
          }),
          news === null ? /* @__PURE__ */ jsxDEV("p", { "data-region": "sim-says", dir: "auto", className: SAYS, title: whole || plain(words), children: /* @__PURE__ */ jsxDEV(Sentence, { words }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
            lineNumber: 123,
            columnNumber: 25
          }) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
            lineNumber: 122,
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
                  lineNumber: 128,
                  columnNumber: 25
                }),
                " ",
                /* @__PURE__ */ jsxDEV("span", { children: news }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
                  lineNumber: 128,
                  columnNumber: 84
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
              lineNumber: 126,
              columnNumber: 21
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
          lineNumber: 116,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-capsule-acts", children: [
          /* @__PURE__ */ jsxDEV(SimList, { labels, ...list }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
            lineNumber: 133,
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
                  lineNumber: 138,
                  columnNumber: 21
                }),
                /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_sim_clear }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
                  lineNumber: 139,
                  columnNumber: 21
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
              lineNumber: 135,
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
                  lineNumber: 144,
                  columnNumber: 21
                }),
                /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-capsule-leaveshort", children: labels.hubv2_sim_leaveshort }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
                  lineNumber: 145,
                  columnNumber: 21
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
              lineNumber: 142,
              columnNumber: 17
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
          lineNumber: 132,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/SimCapsule.tsx",
      lineNumber: 113,
      columnNumber: 9
    }
  );
}, "SimCapsule");
var SimCapsule_default = SimCapsule;
export {
  SimCapsule_default as default
};
//# sourceMappingURL=SimCapsule.dev.js.map
