var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What lies over the Learning plans tab: the menu of the open template or of a competency, the windows, a narrow page's sheet and
 * the questions. What is open is the workspace's to say (uselayers.ts); each thing here is drawn of what it is about, and a window
 * whose competency went closes and says so.
 *
 * @module     local_dimensions/plans/Overlays
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import ShortcutsWindow from "../hubv2/ShortcutsWindow";
import { fill } from "../hubv2/strings";
import { isScoped, offeredKinds, withheldLines } from "../hubv2/usage";
import UsageWindow from "../hubv2/UsageWindow";
import { PlanSheet } from "./Foot";
import { WHERE, keyGroups } from "./keys";
import PositionWindow from "./PositionWindow";
import { drawnDetail } from "./store";
import WorkMenu from "./WorkMenu";
const Position = /* @__PURE__ */ __name(({ labels, state, layers, notice, order, toHome }) => {
  const { layer, close } = layers;
  const asked = layer?.kind === "position" ? layer : null;
  const drawn = drawnDetail(state);
  const own = asked !== null && drawn?.detail.template.id === asked.templateid && !drawn.waiting;
  const competencies = drawn?.detail.competencies ?? [];
  const there = competencies.some(({ id }) => id === asked?.id);
  const ends = asked !== null && !(own && there);
  const told = useRef({ asked, own, notice });
  told.current = { asked, own, notice };
  useEffect(() => {
    if (ends) {
      const { asked: gone, own: here, notice: to } = told.current;
      close("position");
      if (here && gone) {
        to.tell({ text: fill(labels.hubplans_notin, gone.name) });
      }
    }
  }, [ends, close, labels]);
  return asked && !ends ? /* @__PURE__ */ jsxDEV(
    PositionWindow,
    {
      labels,
      competencies,
      id: asked.id,
      onMove: (spot) => order.place(asked.id, spot),
      onClose: () => close("position"),
      onLostFocus: toHome
    },
    asked.id,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
      lineNumber: 97,
      columnNumber: 9
    }
  ) : null;
}, "Position");
const Overlays = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    state,
    layers,
    viewer,
    stop,
    uses,
    actions,
    sheet,
    onSheetClose,
    onSheetReturn,
    panelname,
    toHome,
    questions
  } = props;
  const { layer, close } = layers;
  const { mac, rtl } = viewer;
  const competency = drawnDetail(state)?.detail.competencies.find(({ id }) => id === state.competency);
  const { access, cells } = uses.state;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      WorkMenu,
      {
        labels,
        state,
        menu: layer?.kind === "work" ? layer.menu : null,
        stop,
        rtl,
        mac,
        actions,
        onClose: () => close("work")
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
        lineNumber: 117,
        columnNumber: 13
      }
    ),
    sheet ? /* @__PURE__ */ jsxDEV(PlanSheet, { labels, state, nameRef: panelname, onClose: onSheetClose, onReturn: onSheetReturn, children: sheet }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
      lineNumber: 120,
      columnNumber: 17
    }) : null,
    layer?.kind === "keys" ? /* @__PURE__ */ jsxDEV(
      ShortcutsWindow,
      {
        labels,
        viewer,
        groups: keyGroups(viewer),
        where: WHERE,
        onClose: () => close("keys"),
        onLostFocus: toHome
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
        lineNumber: 125,
        columnNumber: 17
      }
    ) : null,
    layer?.kind === "usage" && competency ? /* @__PURE__ */ jsxDEV(
      UsageWindow,
      {
        labels,
        rtl,
        competency,
        kind: layer.of,
        kinds: offeredKinds(access),
        withheld: withheldLines(access),
        scoped: isScoped(access),
        counts: Object.fromEntries(offeredKinds(access).map((one) => [one, cells[one]?.list ?? null])),
        onCount: uses.confirm,
        onAccess: uses.tell,
        onClose: () => close("usage"),
        onLostFocus: () => panelname.current?.focus()
      },
      competency.id,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
        lineNumber: 129,
        columnNumber: 17
      }
    ) : null,
    /* @__PURE__ */ jsxDEV(Position, { ...props }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
      lineNumber: 135,
      columnNumber: 13
    }),
    questions
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
    lineNumber: 116,
    columnNumber: 9
  });
}, "Overlays");
var Overlays_default = Overlays;
export {
  Overlays_default as default
};
//# sourceMappingURL=Overlays.dev.js.map
