var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What stands in the workspace's place: the bar with the names the server knows and the way out, and under it grey blocks in the
 * shape of the panes with what is said of the wait, or what is said once the wait is over in vain.
 *
 * The page's template draws the same tree before any script runs (templates/central/workspace_skeleton.mustache), and this one
 * takes its place: tests/fixtures/hub_frames.json holds the two equal, or the page would move as the script comes. The words that
 * say that the wait is long, or over, are in the tree from the start and shown by an attribute of the tab's region
 * (amd/src/central/context.js watchWorkspace()): a script that never comes could not write them.
 *
 * @module     local_dimensions/hubv2/Skeleton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Fragment as Fragment2 } from "react";
const ROWS = 8;
const COLUMNS = [4, 3];
const NUMBERS = 3;
const SECTIONS = 2;
const ITEMS = 5;
const times = /* @__PURE__ */ __name((count, thing) => Array.from({ length: count }, (_, index) => /* @__PURE__ */ jsxDEV(Fragment2, { children: thing }, index, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
  lineNumber: 62,
  columnNumber: 47
})), "times");
const WORD = "local-dimensions-hubv2-frameword";
const BLOCK = /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block" }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
  lineNumber: 67,
  columnNumber: 15
});
const LINE = /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
  lineNumber: 68,
  columnNumber: 14
});
const MARK = /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-mark" }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
  lineNumber: 69,
  columnNumber: 14
});
const Blocks = /* @__PURE__ */ __name(({ frame }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-frameblocks local-dimensions-sk", "aria-hidden": "true", "aria-busy": "true", children: [
  frame.outline ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-frametree", children: times(ROWS, /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framerow", children: [
    MARK,
    LINE
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
    lineNumber: 81,
    columnNumber: 30
  })) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
    lineNumber: 80,
    columnNumber: 13
  }) : null,
  frame.map ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framemap", children: COLUMNS.map((cards, index) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framecolumn", children: times(cards, /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framecard", children: [
    MARK,
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framelines", children: [
      LINE,
      LINE
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
      lineNumber: 90,
      columnNumber: 39
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
    lineNumber: 89,
    columnNumber: 29
  })) }, index, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
    lineNumber: 87,
    columnNumber: 21
  })) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
    lineNumber: 85,
    columnNumber: 13
  }) : null,
  frame.work ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framemiddle", children: [
    LINE,
    LINE,
    times(ITEMS, /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-frameitem", children: [
      MARK,
      LINE
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
      lineNumber: 100,
      columnNumber: 31
    }))
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
    lineNumber: 98,
    columnNumber: 13
  }) : null,
  frame.panel ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framepanel", children: [
    LINE,
    LINE,
    LINE,
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framenumbers", children: times(NUMBERS, BLOCK) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
      lineNumber: 106,
      columnNumber: 17
    }),
    times(SECTIONS, /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framesection", children: [
      LINE,
      LINE
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
      lineNumber: 107,
      columnNumber: 34
    }))
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
    lineNumber: 104,
    columnNumber: 13
  }) : null,
  frame.rail ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framerail" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
    lineNumber: 110,
    columnNumber: 23
  }) : null,
  frame.none ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framenone", children: [
    BLOCK,
    LINE,
    LINE
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
    lineNumber: 111,
    columnNumber: 23
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
  lineNumber: 78,
  columnNumber: 5
}), "Blocks");
const Skeleton = /* @__PURE__ */ __name(({ wayout, frame, place, children }) => {
  const widths = {
    ...frame.outlinewidth ? { "--local-dimensions-hubv2-outline-width": `${frame.outlinewidth}px` } : {},
    ...frame.panelwidth ? { "--local-dimensions-hubv2-panel-width": `${frame.panelwidth}px` } : {}
  };
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: place,
      style: widths,
      className: `local-dimensions-hubv2-layout local-dimensions-hubv2-frame local-dimensions-hubv2-frame-${frame.layout}`,
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framebar", children: [
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-framename local-dimensions-hubv2-framename-context", children: [
            /* @__PURE__ */ jsxDEV("i", { className: `fa ${frame.contexticon}`, "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
              lineNumber: 131,
              columnNumber: 21
            }),
            /* @__PURE__ */ jsxDEV("span", { className: WORD, children: frame.context }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
              lineNumber: 132,
              columnNumber: 21
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
            lineNumber: 130,
            columnNumber: 17
          }),
          frame.none ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
            frame.work ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-framename local-dimensions-hubv2-framename-structure", children: /* @__PURE__ */ jsxDEV("span", { className: WORD, children: frame.structure }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
              lineNumber: 138,
              columnNumber: 33
            }) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
              lineNumber: 137,
              columnNumber: 29
            }),
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-framefind local-dimensions-sk", "aria-hidden": "true", children: BLOCK }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
              lineNumber: 141,
              columnNumber: 25
            }),
            frame.work ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-framename local-dimensions-hubv2-framename-view", children: [
              /* @__PURE__ */ jsxDEV("span", { className: `${WORD} ${WORD}-wide`, children: frame.view }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
                lineNumber: 144,
                columnNumber: 33
              }),
              /* @__PURE__ */ jsxDEV("span", { className: `${WORD} ${WORD}-narrow`, children: frame.narrowview }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
                lineNumber: 145,
                columnNumber: 33
              })
            ] }, void 0, true, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
              lineNumber: 143,
              columnNumber: 29
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
            lineNumber: 135,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("a", { className: "local-dimensions-hubv2-frameway", href: wayout.url, title: wayout.label, children: wayout.label }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
            lineNumber: 150,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
          lineNumber: 129,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-framebody", children: children ?? /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-framesaid", role: "status", children: [
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-framewait", children: wayout.waiting }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
              lineNumber: 156,
              columnNumber: 29
            }),
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-frameslow", children: wayout.slow }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
              lineNumber: 157,
              columnNumber: 29
            }),
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-framelost", children: wayout.lost }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
              lineNumber: 158,
              columnNumber: 29
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
            lineNumber: 155,
            columnNumber: 25
          }),
          /* @__PURE__ */ jsxDEV(Blocks, { frame }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
            lineNumber: 160,
            columnNumber: 25
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
          lineNumber: 154,
          columnNumber: 21
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
          lineNumber: 152,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Skeleton.tsx",
      lineNumber: 127,
      columnNumber: 9
    }
  );
}, "Skeleton");
var Skeleton_default = Skeleton;
export {
  Skeleton_default as default
};
//# sourceMappingURL=Skeleton.dev.js.map
