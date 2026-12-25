var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The uses of a competency in words, under the panel's numbers and in the usage window: a name each, a link to its page
 * where it has one, and what tells it from another of the same name.
 *
 * A link opens another tab, as the classic list's do, and says so. The table keeps its roles written out: on a narrow page
 * the stylesheet lays its rows out as blocks, and a table that is not drawn as one loses the roles its elements imply.
 *
 * @module     local_dimensions/hubv2/UsageRows
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const COLUMNS = {
  courses: ["central_usage_col_course", "central_usage_col_shortname"],
  activities: ["central_usage_col_activity", "central_usage_col_course"],
  templates: ["hubv2_usage_col_template", "central_usage_col_status"]
};
const UseName = /* @__PURE__ */ __name(({ labels, row }) => row.url === "" ? /* @__PURE__ */ jsxDEV("bdi", { children: row.name }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
  lineNumber: 46,
  columnNumber: 105
}) : /* @__PURE__ */ jsxDEV("a", { href: row.url, target: "_blank", rel: "noopener noreferrer", children: [
  /* @__PURE__ */ jsxDEV("bdi", { children: row.name }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
    lineNumber: 48,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("i", { className: "fa fa-arrow-up-right-from-square local-dimensions-hubv2-newtab", "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
    lineNumber: 49,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
    " ",
    labels["core:opensinnewwindow"]
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
    lineNumber: 50,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
  lineNumber: 47,
  columnNumber: 5
}), "UseName");
const UseDetail = /* @__PURE__ */ __name(({ labels, kind, row, whole }) => {
  if (kind === "templates") {
    return /* @__PURE__ */ jsxDEV("span", { className: row.visible ? "local-dimensions-hubv2-status local-dimensions-hubv2-status--success" : "local-dimensions-hubv2-status", children: labels[row.visible ? "tool_lp:visible" : "tool_lp:hidden"] }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
      lineNumber: 69,
      columnNumber: 13
    });
  }
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    whole && kind === "activities" ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("bdi", { children: row.course }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
        lineNumber: 78,
        columnNumber: 49
      }),
      " "
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
      lineNumber: 78,
      columnNumber: 47
    }) : null,
    /* @__PURE__ */ jsxDEV("bdi", { className: "local-dimensions-hubv2-useshort", children: row.code }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
      lineNumber: 79,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
    lineNumber: 77,
    columnNumber: 9
  });
}, "UseDetail");
const UsageTable = /* @__PURE__ */ __name(({ labels, kind, rows, label, sort }) => {
  const [name, detail] = COLUMNS[kind];
  return (
    // Boost frames the cells of every table that has neither its own class nor this one.
    /* @__PURE__ */ jsxDEV(
      "table",
      {
        role: "table",
        "aria-label": label,
        "aria-busy": sort?.busy ? true : void 0,
        className: "table-reboot local-dimensions-hubv2-usetable",
        children: [
          /* @__PURE__ */ jsxDEV("thead", { role: "rowgroup", children: /* @__PURE__ */ jsxDEV("tr", { role: "row", children: [
            /* @__PURE__ */ jsxDEV("th", { role: "columnheader", scope: "col", "aria-sort": sort?.order, children: sort ? sort.head : labels[name] }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
              lineNumber: 110,
              columnNumber: 21
            }),
            /* @__PURE__ */ jsxDEV("th", { role: "columnheader", scope: "col", children: labels[detail] }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
              lineNumber: 111,
              columnNumber: 21
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
            lineNumber: 109,
            columnNumber: 17
          }) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
            lineNumber: 108,
            columnNumber: 13
          }),
          /* @__PURE__ */ jsxDEV("tbody", { role: "rowgroup", children: rows.map((row) => /* @__PURE__ */ jsxDEV("tr", { role: "row", "data-id": row.id, children: [
            /* @__PURE__ */ jsxDEV("td", { role: "cell", children: /* @__PURE__ */ jsxDEV(UseName, { labels, row }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
              lineNumber: 117,
              columnNumber: 41
            }) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
              lineNumber: 117,
              columnNumber: 25
            }),
            /* @__PURE__ */ jsxDEV("td", { role: "cell", children: /* @__PURE__ */ jsxDEV(UseDetail, { labels, kind, row, whole: true }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
              lineNumber: 118,
              columnNumber: 41
            }) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
              lineNumber: 118,
              columnNumber: 25
            })
          ] }, row.id, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
            lineNumber: 116,
            columnNumber: 21
          })) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
            lineNumber: 114,
            columnNumber: 13
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
        lineNumber: 106,
        columnNumber: 9
      }
    )
  );
}, "UsageTable");
const UsageLines = /* @__PURE__ */ __name(({ labels, kind, rows }) => /* @__PURE__ */ jsxDEV("ul", { className: "local-dimensions-hubv2-uselines list-unstyled mb-0", children: rows.map((row) => /* @__PURE__ */ jsxDEV("li", { "data-id": row.id, children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-usename", children: /* @__PURE__ */ jsxDEV(UseName, { labels, row }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
    lineNumber: 136,
    columnNumber: 66
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
    lineNumber: 136,
    columnNumber: 17
  }),
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-usedetail", children: /* @__PURE__ */ jsxDEV(UseDetail, { labels, kind, row, whole: false }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
    lineNumber: 138,
    columnNumber: 21
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
    lineNumber: 137,
    columnNumber: 17
  })
] }, row.id, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
  lineNumber: 135,
  columnNumber: 13
})) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
  lineNumber: 133,
  columnNumber: 5
}), "UsageLines");
const UsageSkeleton = /* @__PURE__ */ __name(({ labels, lines }) => /* @__PURE__ */ jsxDEV("div", { "aria-busy": "true", children: [
  /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-sk local-dimensions-hubv2-usesk", "aria-hidden": "true", children: Array.from({ length: lines }, (unused, line) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, line, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
    lineNumber: 155,
    columnNumber: 17
  })) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
    lineNumber: 153,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: labels.hubv2_usage_loading }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
    lineNumber: 158,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/UsageRows.tsx",
  lineNumber: 152,
  columnNumber: 5
}), "UsageSkeleton");
export {
  COLUMNS,
  UsageLines,
  UsageSkeleton,
  UsageTable,
  UseDetail,
  UseName
};
//# sourceMappingURL=UsageRows.dev.js.map
