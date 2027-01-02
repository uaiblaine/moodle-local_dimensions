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
import LinksWindow from "../hubv2/LinksWindow";
import ShortcutsWindow from "../hubv2/ShortcutsWindow";
import { fill } from "../hubv2/strings";
import { isScoped, offeredKinds, withheldLines } from "../hubv2/usage";
import UsageWindow from "../hubv2/UsageWindow";
import { PlanSheet } from "./Foot";
import { WHERE, keyGroups } from "./keys";
import AddWindow from "./AddWindow";
import PositionWindow from "./PositionWindow";
import { drawnDetail } from "./store";
import WorkMenu from "./WorkMenu";
const useStillThere = /* @__PURE__ */ __name(({ labels, state, notice }, asked, onClose) => {
  const drawn = drawnDetail(state);
  const own = asked !== null && (drawn?.detail.template.id ?? 0) === (asked.templateid ?? state.detail.id) && !drawn?.waiting;
  const there = drawn?.detail.competencies.some(({ id }) => id === asked?.id) ?? false;
  const ends = asked !== null && !(own && there);
  const told = useRef({ asked, own, notice, onClose });
  told.current = { asked, own, notice, onClose };
  useEffect(() => {
    if (ends) {
      const { asked: gone, own: here, notice: to, onClose: close } = told.current;
      close();
      if (here && gone) {
        to.tell({ text: fill(labels.hubplans_notin, gone.name) });
      }
    }
  }, [ends, labels]);
  return asked !== null && !ends;
}, "useStillThere");
const LinksOver = /* @__PURE__ */ __name((props) => {
  const { labels, viewer: { rtl }, uses, links: { layer, close }, outcomes: { courseoutcomes, moduleoutcomes }, back } = props;
  return useStillThere(props, layer, close) && layer ? /* @__PURE__ */ jsxDEV(
    LinksWindow,
    {
      labels,
      rtl,
      name: layer.name,
      session: layer.session,
      access: uses.state.access,
      courseoutcomes,
      moduleoutcomes,
      first: layer.first,
      note: labels.hubplans_links_everywhere,
      onClose: close,
      onLostFocus: () => back(layer.id)
    },
    layer.serial,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
      lineNumber: 123,
      columnNumber: 9
    }
  ) : null;
}, "LinksOver");
const AddOver = /* @__PURE__ */ __name(({ labels, viewer: { rtl }, uses, adding: { layer }, toHome }) => layer ? /* @__PURE__ */ jsxDEV(
  AddWindow,
  {
    labels,
    rtl,
    access: uses.state.access.courses,
    ...layer.given,
    onLostFocus: toHome
  },
  layer.serial,
  false,
  {
    fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
    lineNumber: 136,
    columnNumber: 5
  }
) : null, "AddOver");
const Position = /* @__PURE__ */ __name((props) => {
  const { labels, state, layers: { layer, close }, order, toHome } = props;
  const asked = layer?.kind === "position" ? layer : null;
  const end = /* @__PURE__ */ __name(() => close("position"), "end");
  return useStillThere(props, asked, end) && asked ? /* @__PURE__ */ jsxDEV(
    PositionWindow,
    {
      labels,
      competencies: drawnDetail(state)?.detail.competencies ?? [],
      id: asked.id,
      onMove: (spot) => order.place(asked.id, spot),
      onClose: end,
      onLostFocus: toHome
    },
    asked.id,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
      lineNumber: 156,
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
    by,
    uses,
    courses,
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
        by,
        rtl,
        mac,
        actions,
        onClose: () => close("work")
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
        lineNumber: 176,
        columnNumber: 13
      }
    ),
    sheet ? /* @__PURE__ */ jsxDEV(PlanSheet, { labels, state, nameRef: panelname, onClose: onSheetClose, onReturn: onSheetReturn, children: sheet }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
      lineNumber: 179,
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
        lineNumber: 184,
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
        onCount: (kind, count) => {
          uses.confirm(kind, count);
          if (kind === "courses") {
            courses.take(competency.id, count.total);
          }
        },
        onAccess: uses.tell,
        onClose: () => close("usage"),
        onLostFocus: () => panelname.current?.focus()
      },
      competency.id,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
        lineNumber: 188,
        columnNumber: 17
      }
    ) : null,
    /* @__PURE__ */ jsxDEV(Position, { ...props }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
      lineNumber: 199,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(LinksOver, { ...props }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
      lineNumber: 200,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(AddOver, { ...props }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
      lineNumber: 201,
      columnNumber: 13
    }),
    questions
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Overlays.tsx",
    lineNumber: 175,
    columnNumber: 9
  });
}, "Overlays");
var Overlays_default = Overlays;
export {
  Overlays_default as default
};
//# sourceMappingURL=Overlays.dev.js.map
