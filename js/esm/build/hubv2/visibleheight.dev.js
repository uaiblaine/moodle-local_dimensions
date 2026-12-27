var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How tall the window really is, for what must stay whole in it: a dialogue's foot, the hits of a search.
 *
 * A phone lays its keyboard over the page, and its browser's bars too, without making the window of the page's layout any
 * shorter: what is fixed to that window's foot is then under them. What is in sight is the visual viewport, which a pinch makes
 * small as well, with nothing covered. Its height times its scale is the same for a pinch and less for a keyboard.
 *
 * Dialog.tsx and Popover.tsx call it, which hold fields. A menu has none, and keeps the layout's window. How low the window is for
 * a dialogue is measured here too, and not by a media query: that one reads the layout's window, which a keyboard leaves as tall.
 *
 * @module     local_dimensions/hubv2/visibleheight
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
const WINDOW = "--local-dimensions-hubv2-window";
const LOW = "local-dimensions-hubv2-scrim--low";
const LEAST = "local-dimensions-hubv2-scrim--least";
const UP_TO = [[LOW, 30], [LEAST, 15]];
const markLow = /* @__PURE__ */ __name((veil, height) => {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return UP_TO.filter(([name, most]) => {
    const before = veil.classList.contains(name);
    return veil.classList.toggle(name, height <= most * rem) !== before;
  }).length > 0;
}, "markLow");
const inSight = /* @__PURE__ */ __name(() => {
  const view = window.visualViewport;
  if (!view) {
    return { height: window.innerHeight, top: 0 };
  }
  const pinched = Math.abs(view.scale - 1) > 0.01;
  return {
    height: Math.round(Math.min(window.innerHeight, view.height * view.scale)),
    top: pinched ? 0 : Math.round(view.offsetTop)
  };
}, "inSight");
const useInSight = /* @__PURE__ */ __name((told) => {
  const latest = useRef(told);
  latest.current = told;
  useLayoutEffect(() => {
    const view = window.visualViewport;
    if (!view) {
      return void 0;
    }
    let frame = 0;
    const onChange = /* @__PURE__ */ __name(() => {
      if (frame === 0) {
        frame = window.requestAnimationFrame(() => {
          frame = 0;
          latest.current(inSight());
        });
      }
    }, "onChange");
    latest.current(inSight());
    view.addEventListener("resize", onChange);
    view.addEventListener("scroll", onChange);
    return () => {
      window.cancelAnimationFrame(frame);
      view.removeEventListener("resize", onChange);
      view.removeEventListener("scroll", onChange);
    };
  }, []);
}, "useInSight");
const REST = 250;
const useBroughtBack = /* @__PURE__ */ __name((bring, patient = false) => {
  const latest = useRef(bring);
  latest.current = bring;
  const waits = useRef({ frame: 0, rest: 0 });
  const leave = useCallback(() => {
    window.cancelAnimationFrame(waits.current.frame);
    window.clearTimeout(waits.current.rest);
    waits.current = { frame: 0, rest: 0 };
  }, []);
  const wait = useCallback(() => {
    window.clearTimeout(waits.current.rest);
    waits.current.rest = window.setTimeout(() => {
      waits.current.rest = 0;
      latest.current();
    }, REST);
  }, []);
  useEffect(() => {
    document.addEventListener("pointerdown", leave, true);
    return () => {
      document.removeEventListener("pointerdown", leave, true);
      leave();
    };
  }, [leave]);
  return {
    ask: useCallback(() => {
      wait();
      if (!patient) {
        window.cancelAnimationFrame(waits.current.frame);
        waits.current.frame = window.requestAnimationFrame(() => {
          waits.current.frame = 0;
          latest.current();
        });
      }
    }, [wait, patient]),
    moved: useCallback(() => {
      if (waits.current.rest !== 0) {
        wait();
      }
    }, [wait])
  };
}, "useBroughtBack");
const useBackOverKeyboard = /* @__PURE__ */ __name((bring) => {
  const { ask, moved } = useBroughtBack(bring, true);
  const tall = useRef(0);
  useInSight(({ height }) => {
    if (height < tall.current) {
      ask();
    } else {
      moved();
    }
    tall.current = height;
  });
}, "useBackOverKeyboard");
export {
  LEAST,
  LOW,
  REST,
  WINDOW,
  inSight,
  markLow,
  useBackOverKeyboard,
  useBroughtBack,
  useInSight
};
//# sourceMappingURL=visibleheight.dev.js.map
