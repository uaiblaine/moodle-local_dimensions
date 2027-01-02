var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The focus of whoever waits on the way out, the one thing in the frame that takes it (Skeleton.tsx), as that frame goes: the
 * page's own gives way to this script's, and this one to the workspace, or to the words that say that it did not come.
 *
 * What goes with the focus leaves it on the page's body, and a screen reader at the top of the page. It is given to the same link,
 * to the tab's region, as the page's script does with its own line (amd/src/central/context.js focusPane()), or to the button that
 * loads the page again. Somebody who has moved on meanwhile keeps it.
 *
 * @module     local_dimensions/hubv2/useframefocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { TAB_REGION } from "./tabregion";
const WAY = ".local-dimensions-hubv2-frameway";
const BUTTON = '[data-region="hub-fallen"] button';
const stageOf = /* @__PURE__ */ __name((words, lost) => {
  if (words) {
    return "workspace";
  }
  return lost ? "lost" : "frame";
}, "stageOf");
const onWayOut = /* @__PURE__ */ __name(() => document.activeElement?.matches(WAY) ?? false, "onWayOut");
const useFrameFocus = /* @__PURE__ */ __name((place, stage) => {
  const [came] = useState(onWayOut);
  const stood = useRef(came);
  const region = useRef(null);
  useLayoutEffect(() => {
    const free = document.activeElement === null || document.activeElement === document.body;
    const gives = stood.current && free;
    stood.current = false;
    if (!gives) {
      return;
    }
    if (stage === "workspace") {
      region.current?.setAttribute("tabindex", "-1");
    }
    const target = {
      frame: place.current?.querySelector(WAY),
      lost: region.current?.querySelector(BUTTON),
      workspace: region.current
    }[stage];
    target?.focus({ preventScroll: true });
  }, [place, stage]);
  return useCallback(() => {
    stood.current = onWayOut() && (place.current?.contains(document.activeElement) ?? false);
    region.current = place.current?.closest(TAB_REGION) ?? null;
  }, [place]);
}, "useFrameFocus");
export {
  stageOf,
  useFrameFocus
};
//# sourceMappingURL=useframefocus.dev.js.map
