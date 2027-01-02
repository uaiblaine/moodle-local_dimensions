var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What a page too narrow for the panes side by side shows of them: the list, or the page of one template with the panel as a sheet
 * over it. And where the focus goes as one takes the other's place.
 *
 * The page is turned to a template by who chose it there, and to no other: once another one is open by itself, since that one went
 * or was made, the list is shown again, with it in sight.
 *
 * A page that becomes narrow shows the one of the two that was acted in last. One that is loaded again shows what it showed, when
 * the same template is open: this browser's tab keeps that and nothing else does.
 *
 * @module     local_dimensions/plans/usenarrow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { scrollerOf, siteBarHeight } from "../hubv2/scroller";
import { NONE } from "./store";
const TURNED_KEY = "local_dimensions_plans_turned";
const BACK = '[data-action="back-to-list"]';
const TEMPLATE = '[data-region="template"]';
const turnedLast = /* @__PURE__ */ __name(() => {
  try {
    return Number(window.sessionStorage.getItem(TURNED_KEY)) || NONE;
  } catch {
    return NONE;
  }
}, "turnedLast");
const keepTurned = /* @__PURE__ */ __name((id) => {
  try {
    window.sessionStorage.setItem(TURNED_KEY, String(id));
  } catch {
  }
}, "keepTurned");
const useNarrow = /* @__PURE__ */ __name((host) => {
  const { stacked, open } = host;
  const latest = useRef(host);
  latest.current = host;
  const [to, setTo] = useState(turnedLast);
  const [sheet, setSheet] = useState(false);
  const acted = useRef(to === open ? "template" : "list");
  const [was, setWas] = useState(stacked);
  if (was !== stacked) {
    setWas(stacked);
    if (stacked) {
      setTo(acted.current === "template" ? open : NONE);
    }
  } else if (stacked && to !== NONE && to !== open) {
    setTo(NONE);
  }
  const turned = stacked && open !== NONE && to === open;
  const drawn = useRef(turned);
  useEffect(() => {
    if (stacked) {
      keepTurned(turned ? open : NONE);
    }
    if (!turned) {
      setSheet(false);
    }
  }, [stacked, turned, open]);
  useLayoutEffect(() => {
    if (drawn.current === turned) {
      return;
    }
    drawn.current = turned;
    const { root: { current: root }, name, list, open: id } = latest.current;
    if (!stacked || !root) {
      return;
    }
    if (!turned) {
      list.bring(id, null);
      return;
    }
    const scroller = scrollerOf(root);
    const over = root.getBoundingClientRect().top - (root.contains(scroller) ? 0 : siteBarHeight());
    if (root.contains(scroller)) {
      scroller.scrollTo?.({ top: 0, behavior: "instant" });
    } else if (over < 0) {
      scroller.scrollBy?.({ top: over, behavior: "instant" });
    }
    if (!root.querySelector(TEMPLATE)?.contains(document.activeElement)) {
      (name.current ?? root.querySelector(BACK))?.focus({ preventScroll: true });
    }
  }, [turned, stacked]);
  return {
    turned,
    sheet: sheet && turned,
    setSheet,
    toTemplate: useCallback((id) => {
      acted.current = "template";
      if (latest.current.stacked) {
        setTo(id);
      }
    }, []),
    toList: useCallback(() => {
      acted.current = "list";
      setTo(NONE);
    }, []),
    actIn: useCallback((pane) => {
      acted.current = pane;
    }, [])
  };
}, "useNarrow");
export {
  TURNED_KEY,
  useNarrow
};
//# sourceMappingURL=usenarrow.dev.js.map
