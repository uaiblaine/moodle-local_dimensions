var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Which cards have a finger on them, and what each showed as it came down. A browser tells every move of a finger to the element it
 * came down on, and to nobody once that has left the page: the map would stop under a finger that took its card past the edge of a
 * large one, or that pinched a card on the words, the box or the button a smaller zoom takes off it. And the map would never hear
 * that it was lifted. So the card stays, and as it was. A mouse is heard by the window.
 *
 * @module     local_dimensions/hubv2/usefingers
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
const CARD_NODE = ".react-flow__node";
const NONE = /* @__PURE__ */ new Map();
const useFingers = /* @__PURE__ */ __name((canvas, step) => {
  const [cards, setCards] = useState(NONE);
  const now = useRef(step);
  now.current = step;
  useEffect(() => {
    const box = canvas.current;
    if (!box) {
      return void 0;
    }
    const down = /* @__PURE__ */ new Map();
    const press = /* @__PURE__ */ __name(({ pointerType, pointerId, target }) => {
      const key = pointerType === "touch" ? target.closest(CARD_NODE)?.dataset.id : void 0;
      if (key !== void 0) {
        const other = [...down.values()].find(([card]) => card === key);
        down.set(pointerId, other ?? [key, now.current]);
        setCards(new Map(down.values()));
      }
    }, "press");
    const lift = /* @__PURE__ */ __name(({ pointerId }) => {
      if (down.delete(pointerId)) {
        setCards(down.size === 0 ? NONE : new Map(down.values()));
      }
    }, "lift");
    box.addEventListener("pointerdown", press, true);
    window.addEventListener("pointerup", lift, true);
    window.addEventListener("pointercancel", lift, true);
    return () => {
      box.removeEventListener("pointerdown", press, true);
      window.removeEventListener("pointerup", lift, true);
      window.removeEventListener("pointercancel", lift, true);
      setCards(NONE);
    };
  }, [canvas]);
  return cards;
}, "useFingers");
export {
  CARD_NODE,
  useFingers
};
//# sourceMappingURL=usefingers.dev.js.map
