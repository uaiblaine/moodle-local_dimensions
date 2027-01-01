var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What linking two does, as a choice of one: they are related, or the first is given another parent (linkmode.ts). The Design
 * System's segmented control, with one Tab stop and the arrows, which choose as they go, as those of a radio group do.
 *
 * A kind that is no choice of the person's here has no segment; one that is new gets its row in KINDS.
 *
 * @module     local_dimensions/hubv2/LinkKinds
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const KINDS = [
  { kind: "relate", label: "hubv2_relate_short", icon: "fa-share-nodes" },
  { kind: "parent", label: "hubv2_reparent", icon: "fa-sitemap" }
];
const STEPS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
const LinkKinds = /* @__PURE__ */ __name(({ labels, rtl, kind, onKind }) => {
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    const step = STEPS[event.key];
    if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    const across = rtl && (event.key === "ArrowLeft" || event.key === "ArrowRight") ? 0 - step : step;
    const at = (KINDS.findIndex((other) => other.kind === kind) + across + KINDS.length) % KINDS.length;
    event.currentTarget.querySelectorAll('[role="radio"]')[at].focus();
    onKind(KINDS[at].kind);
  }, "onKeyDown");
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      role: "radiogroup",
      "aria-label": labels.hubv2_link_kinds,
      "data-region": "link-kinds",
      className: "local-dimensions-central-viewswitch local-dimensions-hubv2-linkkinds",
      onKeyDown,
      children: KINDS.map((segment) => /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": segment.kind === kind,
          tabIndex: segment.kind === kind ? 0 : -1,
          "data-kind": segment.kind,
          className: "local-dimensions-central-viewswitch-cell",
          onClick: () => onKind(segment.kind),
          children: [
            /* @__PURE__ */ jsxDEV("i", { className: `fa ${segment.icon}`, "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinkKinds.tsx",
              lineNumber: 75,
              columnNumber: 21
            }),
            labels[segment.label]
          ]
        },
        segment.kind,
        true,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkKinds.tsx",
          lineNumber: 72,
          columnNumber: 17
        }
      ))
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinkKinds.tsx",
      lineNumber: 69,
      columnNumber: 9
    }
  );
}, "LinkKinds");
var LinkKinds_default = LinkKinds;
export {
  LinkKinds_default as default
};
//# sourceMappingURL=LinkKinds.dev.js.map
