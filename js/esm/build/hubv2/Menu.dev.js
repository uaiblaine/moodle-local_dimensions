var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * A menu of the workspace: a node's actions, the outline's display options, or the lens.
 *
 * The fleet Design System's menu (menu.md): an icon before every action, a check box before every
 * on/off choice, a tick after the one in force of a few, separators between groups, the destructive item last, shortcuts at
 * the line's end.
 * The ARIA Menu pattern: role menu, one item holding the tab stop, the keys of menukeys.ts, Escape, Tab or
 * a press outside closes it and gives the focus back to what opened it (the caller's onClose).
 *
 * It is drawn in a layer of its own on the page's body, fixed to the viewport under its anchor's real
 * bottom (menukeys.placeMenu), so neither the map nor the outline, both of which clip what overflows them,
 * can cut it. In a window too low for it, it scrolls, and what the arrows reach is brought into sight, as is the active item when
 * the window gets another height. One opened by a right
 * click hangs from the pointer's place on its anchor instead, and follows it as the page scrolls. React still delivers its events
 * through the workspace.
 *
 * @module     local_dimensions/hubv2/Menu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Fragment as Fragment2, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ariaShortcut, iconClass, shortcutCaps } from "./commands";
import Keys from "./Keys";
import { firstActive, menuKey, placeAtPoint, placeMenu } from "./menukeys";
import { scrollToShow } from "./outlinerows";
import { WINDOW } from "./visibleheight";
const TYPE_AHEAD_PAUSE = 500;
const boxOf = /* @__PURE__ */ __name((element) => {
  const rect = element.getBoundingClientRect();
  return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
}, "boxOf");
const itemClass = /* @__PURE__ */ __name((item) => item.danger ? "local-dimensions-hubv2-menu-item local-dimensions-hubv2-menu-item--danger" : "local-dimensions-hubv2-menu-item", "itemClass");
const roleOf = /* @__PURE__ */ __name((item) => {
  if (item.radio) {
    return "menuitemradio";
  }
  return item.checkbox ? "menuitemcheckbox" : "menuitem";
}, "roleOf");
const blocksOf = /* @__PURE__ */ __name((items) => items.reduce((blocks, item, index) => {
  const last = blocks[blocks.length - 1];
  return item.radio !== void 0 && last?.radio === item.radio ? [...blocks.slice(0, -1), { ...last, items: [...last.items, item] }] : [...blocks, { radio: item.radio, first: index, items: [item] }];
}, []), "blocksOf");
const Glyph = /* @__PURE__ */ __name(({ item }) => {
  if (item.checkbox) {
    return /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-menu-box", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-check" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
      lineNumber: 159,
      columnNumber: 85
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
      lineNumber: 159,
      columnNumber: 16
    });
  }
  return item.radio && !item.icon ? null : /* @__PURE__ */ jsxDEV("i", { className: `${iconClass(item)} local-dimensions-hubv2-menu-icon`, "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
    lineNumber: 162,
    columnNumber: 11
  });
}, "Glyph");
const Menu = /* @__PURE__ */ __name((props) => {
  const { label, items, groups = {}, anchor, at, pane, rtl, mac, first, name, onRun, onOut, onClose } = props;
  const [active, setActive] = useState(() => {
    const asked = items.findIndex((item) => item.id === first);
    return asked >= 0 ? asked : firstActive(items.map((item) => ({ label: item.label, disabled: !!item.disabled, checked: !!item.radio && !!item.checked })));
  });
  const [place, setPlace] = useState({ left: 0, top: 0 });
  const box = useRef(null);
  const buttons = useRef([]);
  const typed = useRef({ text: "", at: 0 });
  const latest = useRef({ onClose, anchor, at, pane, rtl, active });
  latest.current = { onClose, anchor, at, pane, rtl, active };
  const showActive = useCallback(() => {
    const { active: index } = latest.current;
    const menu = box.current;
    const item = buttons.current[index];
    if (!menu || !item) {
      return;
    }
    const top = index === 0 ? 0 : item.offsetTop;
    menu.scrollTop = scrollToShow(top, item.offsetTop + item.offsetHeight - top, menu.scrollTop, menu.clientHeight) ?? menu.scrollTop;
  }, []);
  const position = useCallback((event) => {
    const { anchor: from, at: point, pane: around, rtl: backwards } = latest.current;
    const element = box.current;
    if (!element || event?.target === element) {
      return;
    }
    if (!from.isConnected) {
      latest.current.onClose(false);
      return;
    }
    const view = { width: window.innerWidth, height: window.innerHeight };
    element.style.setProperty(WINDOW, `${view.height}px`);
    const size = { width: element.offsetWidth, height: element.offsetHeight };
    const frombox = boxOf(from);
    const placement = point ? placeAtPoint({ x: frombox.left + point.x, y: frombox.top + point.y }, size, view, backwards) : placeMenu(frombox, size, view, around ? boxOf(around) : null, backwards);
    setPlace({ left: placement.left, top: placement.top });
    if (event?.type === "resize") {
      showActive();
    }
  }, [showActive]);
  useLayoutEffect(() => {
    position();
  }, [position, items.length, anchor, at]);
  useEffect(() => {
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [position]);
  useEffect(() => {
    const onPointer = /* @__PURE__ */ __name((event) => {
      const target = event.target;
      const from = latest.current.anchor;
      if (target && (box.current?.contains(target) || from instanceof HTMLButtonElement && from.contains(target))) {
        return;
      }
      latest.current.onClose(true);
    }, "onPointer");
    document.addEventListener("pointerdown", onPointer, true);
    return () => document.removeEventListener("pointerdown", onPointer, true);
  }, []);
  const holder = items[active]?.id;
  useEffect(() => {
    buttons.current[active]?.focus({ preventScroll: true });
    showActive();
  }, [active, holder, showActive]);
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    let query = "";
    if (event.key.length === 1 && event.key !== " ") {
      const previous = typed.current;
      query = event.timeStamp - previous.at > TYPE_AHEAD_PAUSE ? event.key : previous.text + event.key;
      typed.current = { text: query, at: event.timeStamp };
    }
    const step = menuKey(
      items.map((item) => ({ label: item.label, disabled: !!item.disabled, opens: !!item.opens })),
      active,
      event,
      query,
      { rtl, inner: onOut !== void 0 }
    );
    if (!step.handled) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (step.close) {
      onClose(false);
      return;
    }
    if (step.out) {
      onOut?.();
      return;
    }
    if (step.run !== null) {
      onRun(items[step.run].id);
      return;
    }
    setActive(step.active);
  }, "onKeyDown");
  const button = /* @__PURE__ */ __name((item, index) => /* @__PURE__ */ jsxDEV(
    "button",
    {
      ref: (element) => {
        buttons.current[index] = element;
      },
      type: "button",
      className: itemClass(item),
      role: roleOf(item),
      tabIndex: index === active ? 0 : -1,
      "aria-checked": item.checkbox || item.radio ? !!item.checked : void 0,
      "aria-disabled": item.disabled ? true : void 0,
      "aria-haspopup": item.opens,
      "aria-keyshortcuts": item.shortcut ? ariaShortcut(item.shortcut, mac) : void 0,
      onClick: () => {
        setActive(index);
        if (!item.disabled) {
          onRun(item.id);
        }
      },
      children: [
        /* @__PURE__ */ jsxDEV(Glyph, { item }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
          lineNumber: 340,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-menu-label", children: item.label }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
          lineNumber: 341,
          columnNumber: 13
        }),
        item.hint ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
          " ",
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-menu-hint", children: item.hint }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
            lineNumber: 342,
            columnNumber: 33
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
          lineNumber: 342,
          columnNumber: 26
        }) : null,
        item.radio && item.checked ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-check local-dimensions-hubv2-menu-tick", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
          lineNumber: 344,
          columnNumber: 17
        }) : null,
        item.shortcut ? /* @__PURE__ */ jsxDEV(Keys, { caps: shortcutCaps(item.shortcut, mac) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
          lineNumber: 346,
          columnNumber: 30
        }) : null,
        item.opens ? /* @__PURE__ */ jsxDEV(
          "i",
          {
            className: "fa fa-chevron-right local-dimensions-hubv2-chevron local-dimensions-hubv2-menu-opens",
            "aria-hidden": "true"
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
            lineNumber: 348,
            columnNumber: 17
          }
        ) : null
      ]
    },
    item.id,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
      lineNumber: 320,
      columnNumber: 9
    }
  ), "button");
  return createPortal(
    /* @__PURE__ */ jsxDEV(
      "div",
      {
        ref: box,
        className: "local-dimensions-hubv2-menu",
        role: "menu",
        "data-menu": name,
        "aria-label": label,
        style: place,
        onKeyDown,
        children: blocksOf(items).map(({ radio, first: first2, items: block }) => {
          const group = radio === void 0 ? void 0 : groups[radio];
          const drawn = block.map((item, index) => button(item, first2 + index));
          return /* @__PURE__ */ jsxDEV(Fragment2, { children: [
            block[0].separator ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-menu-sep", role: "separator" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
              lineNumber: 369,
              columnNumber: 47
            }) : null,
            block[0].heading ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-menu-head", "aria-hidden": "true", children: block[0].heading }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
              lineNumber: 371,
              columnNumber: 29
            }) : null,
            group?.heading ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-menu-head", "aria-hidden": "true", children: group.label }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
              lineNumber: 374,
              columnNumber: 29
            }) : null,
            group ? /* @__PURE__ */ jsxDEV("div", { role: "group", "aria-label": group.label, children: drawn }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
              lineNumber: 376,
              columnNumber: 34
            }) : drawn
          ] }, block[0].id, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
            lineNumber: 368,
            columnNumber: 21
          });
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Menu.tsx",
        lineNumber: 355,
        columnNumber: 9
      }
    ),
    document.body
  );
}, "Menu");
var Menu_default = Menu;
export {
  Menu_default as default
};
//# sourceMappingURL=Menu.dev.js.map
