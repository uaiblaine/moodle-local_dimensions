var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Which of the workspace's views is drawn, and whether pressing one keeps it.
 *
 * The one chosen on a page wide enough is the person's: the tab, the address and the preference follow it. A workspace too narrow
 * for its panes side by side shows one of them at a time, and what is pressed there is written nowhere: it lasts for the visit
 * (panelstate.ts), and a page made wide again shows what was chosen there.
 *
 * The inline editor lives in the outline with the words typed in it. A width that changes does not take the outline from under
 * it: the view waits for it to close. A press on another view does, as it always did.
 *
 * @module     local_dimensions/hubv2/useview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FRAMEWORK_ID } from "./graph";
import { keepMapLeft, keepView, keptView, mapLeft, mapStood } from "./panelstate";
import { siteBarHeight } from "./scroller";
import { LAYOUT_EVENT, isLayout, panesOf } from "./selection";
const drawnLayout = /* @__PURE__ */ __name((chosen, narrow, stacked, holds = false) => {
  const next = stacked ? narrow ?? (chosen === "both" ? "outline" : chosen) : chosen;
  return holds && next === "map" ? "outline" : next;
}, "drawnLayout");
const useKeptView = /* @__PURE__ */ __name(() => {
  const [view, setView] = useState(keptView);
  useEffect(() => keepView(view), [view]);
  const keep = useCallback((change) => setView((current) => ({ ...current, ...change })), []);
  return { view, keep };
}, "useKeptView");
const useStackedRoom = /* @__PURE__ */ __name((root, room) => {
  const [width, setWidth] = useState(room);
  useLayoutEffect(() => {
    const whole = root.current;
    if (!whole) {
      return void 0;
    }
    const measure = /* @__PURE__ */ __name(() => setWidth(whole.clientWidth), "measure");
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(whole);
    return () => observer.disconnect();
  }, [root]);
  return width;
}, "useStackedRoom");
const useSiteBar = /* @__PURE__ */ __name((stacked, expanded, width) => useMemo(() => stacked && !expanded && width > 0 ? siteBarHeight() : 0, [stacked, expanded, width]), "useSiteBar");
const useView = /* @__PURE__ */ __name((options) => {
  const { opened, stacked, holds, narrow } = options;
  const [chosen, setChosen] = useState(isLayout(opened) ? opened : "map");
  const latest = useRef(options);
  latest.current = options;
  const layout = drawnLayout(chosen, narrow, stacked, holds);
  const pressed = useRef(false);
  const turned = useRef(false);
  const press = useCallback((next) => {
    pressed.current = true;
    if (!panesOf(next).outline) {
      latest.current.letGo();
    }
  }, []);
  useEffect(() => {
    const onLayout = /* @__PURE__ */ __name((event) => {
      const next = event.detail?.layout;
      if (isLayout(next)) {
        press(next);
        setChosen(next);
      }
    }, "onLayout");
    document.addEventListener(LAYOUT_EVENT, onLayout);
    return () => document.removeEventListener(LAYOUT_EVENT, onLayout);
  }, [press]);
  const { map } = panesOf(layout);
  useLayoutEffect(() => () => {
    turned.current = !pressed.current;
  }, [map]);
  useLayoutEffect(() => {
    pressed.current = false;
  });
  const switchTo = useCallback((next) => {
    const { stacked: narrowly, keep, show } = latest.current;
    if (narrowly) {
      if (next !== "both") {
        press(next);
        keep({ narrow: next });
      }
      return;
    }
    show(next).catch(() => {
      press(next);
      setChosen(next);
    });
  }, [press]);
  const returns = useCallback(() => latest.current.stacked || turned.current, []);
  return { chosen, layout, switchTo, returns };
}, "useView");
const isElsewhere = /* @__PURE__ */ __name((was, current, of) => was.current !== current || (was.of ?? "") !== of, "isElsewhere");
const useMapLeft = /* @__PURE__ */ __name((facts) => {
  const { frameworkid, subscribe } = facts;
  const latest = useRef(facts);
  latest.current = facts;
  const keep = useCallback((view) => {
    const { rests, isWhole, current, shape, of } = latest.current;
    if (shape !== null && rests()) {
      keepMapLeft({ frameworkid, view, current: current(), shape, whole: isWhole?.(view), of: of?.() });
    }
  }, [frameworkid]);
  useEffect(() => subscribe(keep), [subscribe, keep]);
  useEffect(() => keep(latest.current.read()));
  return useCallback(() => {
    const { returns, shape, current, of } = latest.current;
    const was = returns() ? mapLeft(frameworkid, shape) : null;
    return was && { view: was.view, stood: mapStood(), follow: isElsewhere(was, current(), of?.() ?? ""), whole: was.whole };
  }, [frameworkid]);
}, "useMapLeft");
const shapeLeft = /* @__PURE__ */ __name((frameworkid, shape, current, of = "") => {
  const was = mapLeft(frameworkid, shape);
  return was && {
    view: was.view,
    stood: null,
    follow: current !== FRAMEWORK_ID && isElsewhere(was, current, of),
    whole: was.whole
  };
}, "shapeLeft");
export {
  drawnLayout,
  shapeLeft,
  useKeptView,
  useMapLeft,
  useSiteBar,
  useStackedRoom,
  useView
};
//# sourceMappingURL=useview.dev.js.map
