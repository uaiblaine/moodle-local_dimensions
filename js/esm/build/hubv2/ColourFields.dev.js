var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The two colour fields of one of the plugin's forms: a swatch and a way to clear beside each, and the contrast panel.
 *
 * The form places it itself (local\colour_fields, templates/colour_fields.mustache) and core's react_autoinit mounts it
 * wherever the form is drawn: the workspace's window, core's own dialogue in the classic list and in the Learning plans
 * tab. It is a root of its own, not part of the workspace, so it is served by its own file and not by the bundle.
 *
 * The fields are core's and stay where core drew them. React draws in empty elements put beside them, reads what they
 * hold and writes in them as a person would: the focus, the value, then the events of a change. So the form's own watch
 * for changes, and the question before something is lost, see a colour chosen here as they see one typed.
 *
 * @module     local_dimensions/hubv2/ColourFields
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useReducer, useRef } from "react";
import { createPortal } from "react-dom";
import ContrastPanel from "./ContrastPanel";
import { channels, normalise } from "./contrast";
const PARTS = ["background", "text"];
const NOTHING = {
  background: { value: "", colour: "", refused: false },
  text: { value: "", colour: "", refused: false }
};
const readField = /* @__PURE__ */ __name((before, value, left) => {
  const colour = normalise(value);
  if (colour !== "" || value.trim() === "") {
    return { value, colour, refused: false };
  }
  return { value, colour: before.colour, refused: left || before.refused && before.value === value };
}, "readField");
const forPicker = /* @__PURE__ */ __name((colour) => `#${(channels(colour) ?? [0, 0, 0]).map((channel) => channel.toString(16).padStart(2, "0")).join("")}`, "forPicker");
const write = /* @__PURE__ */ __name((input, value) => {
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}, "write");
const beside = /* @__PURE__ */ __name((input, where, name) => {
  const element = document.createElement("span");
  element.className = name;
  if (where === "end") {
    input.parentElement?.append(element);
  } else {
    input.insertAdjacentElement(where, element);
  }
  return element;
}, "beside");
const ColourFields = /* @__PURE__ */ __name(({ background, text, labels }) => {
  const root = useRef(null);
  const id = useId();
  const fields = useRef({});
  const readings = useRef(NOTHING);
  const [, draw] = useReducer((count) => count + 1, 0);
  useEffect(() => {
    const form = root.current?.closest("form");
    const letgo = new AbortController();
    const found = {};
    Object.entries({ background, text }).forEach(([part, name]) => {
      const input = form?.elements.namedItem(name);
      if (!(input instanceof HTMLInputElement) || input.disabled || input.readOnly) {
        return;
      }
      const key = part;
      found[key] = {
        input,
        before: beside(input, "beforebegin", "local-dimensions-colour-before"),
        after: beside(input, "afterend", "local-dimensions-colour-after"),
        below: beside(input, "end", "local-dimensions-colour-below")
      };
      const read = /* @__PURE__ */ __name((left) => {
        readings.current = { ...readings.current, [key]: readField(readings.current[key], input.value, left) };
        draw();
      }, "read");
      input.addEventListener("input", () => read(false), { signal: letgo.signal });
      input.addEventListener("change", () => read(true), { signal: letgo.signal });
      read(true);
    });
    fields.current = found;
    return () => {
      letgo.abort();
      Object.values(found).forEach(({ before, after, below }) => [before, after, below].forEach((element) => element.remove()));
    };
  }, [background, text]);
  const wrong = PARTS.filter((part) => readings.current[part].refused).join(" ");
  useEffect(() => {
    const described = PARTS.filter((part) => wrong.includes(part)).map((part) => {
      const input = fields.current[part]?.input;
      const own = input?.getAttribute("aria-describedby") ?? null;
      input?.setAttribute("aria-describedby", [own, `${id}-${part}`].filter(Boolean).join(" "));
      return { input, own };
    });
    return () => described.forEach(({ input, own }) => {
      if (own === null) {
        input?.removeAttribute("aria-describedby");
      } else {
        input?.setAttribute("aria-describedby", own);
      }
    });
  }, [wrong, id]);
  const both = fields.current.background && fields.current.text;
  const pair = { background: readings.current.background.colour, text: readings.current.text.colour };
  return /* @__PURE__ */ jsxDEV("div", { ref: root, children: [
    PARTS.map((part) => {
      const field = fields.current[part];
      if (!field) {
        return null;
      }
      const { colour, value, refused } = readings.current[part];
      const shown = normalise(value);
      return [
        createPortal(
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-colour-pick", children: [
            /* @__PURE__ */ jsxDEV(
              "input",
              {
                type: "color",
                className: "local-dimensions-colour-input",
                "aria-label": labels[`pick${part}`],
                value: forPicker(colour),
                onChange: (event) => write(field.input, event.target.value)
              },
              void 0,
              false,
              {
                fileName: "public/local/dimensions/js/esm/src/hubv2/ColourFields.tsx",
                lineNumber: 207,
                columnNumber: 29
              }
            ),
            /* @__PURE__ */ jsxDEV(
              "span",
              {
                className: shown === "" ? "local-dimensions-colour-swatch local-dimensions-colour-swatch--empty" : "local-dimensions-colour-swatch",
                style: shown === "" ? void 0 : { backgroundColor: shown }
              },
              void 0,
              false,
              {
                fileName: "public/local/dimensions/js/esm/src/hubv2/ColourFields.tsx",
                lineNumber: 209,
                columnNumber: 29
              }
            )
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ColourFields.tsx",
            lineNumber: 205,
            columnNumber: 25
          }),
          field.before,
          `${part}-pick`
        ),
        createPortal(
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: value === "" ? "local-dimensions-colour-clear local-dimensions-colour-clear--idle" : "local-dimensions-colour-clear",
              "aria-label": labels[`clear${part}`],
              onClick: () => {
                field.input.focus();
                write(field.input, "");
              },
              children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/ColourFields.tsx",
                lineNumber: 226,
                columnNumber: 29
              })
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/ColourFields.tsx",
              lineNumber: 218,
              columnNumber: 25
            }
          ),
          field.after,
          `${part}-clear`
        ),
        createPortal(
          /* @__PURE__ */ jsxDEV("span", { id: `${id}-${part}`, role: "status", children: refused ? labels.invalid : "" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ColourFields.tsx",
            lineNumber: 232,
            columnNumber: 25
          }),
          field.below,
          `${part}-refused`
        )
      ];
    }),
    both ? /* @__PURE__ */ jsxDEV(
      ContrastPanel,
      {
        labels,
        pairs: [pair],
        onApply: (part, colour) => {
          const input = fields.current[part]?.input;
          if (input) {
            input.focus();
            write(input, colour);
          }
        }
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ColourFields.tsx",
        lineNumber: 239,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ColourFields.tsx",
    lineNumber: 195,
    columnNumber: 9
  });
}, "ColourFields");
var ColourFields_default = ColourFields;
export {
  ColourFields_default as default,
  readField
};
//# sourceMappingURL=ColourFields.dev.js.map
