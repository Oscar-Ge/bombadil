import type { ActionGenerator } from "@antithesishq/bombadil";
import {
  actions,
  type ActionTemplate,
  extract,
  weighted,
} from "@antithesishq/bombadil/browser";

/** Relative weights for moving focus with `keyboardNavigation`. */
export interface KeyboardNavigationOptions {
  /** Tab moves focus forward. Defaults to 4. Set to 0 to omit it. */
  tabWeight?: number;
  /** Shift+Tab moves focus backward. Defaults to 1. Set to 0 to omit it. */
  shiftTabWeight?: number;
}

const keyboardContext = extract(({ document, window }) => {
  const active = document.activeElement;
  // A menu or popover can open while focus stays on its trigger.
  const overlays = document.querySelectorAll(
    "dialog[open], [role=dialog], [role=alertdialog], " +
      "[role=menu], [role=listbox], [popover]:popover-open",
  );
  return {
    tag: active?.tagName ?? "",
    type: active?.getAttribute("type")?.toLowerCase() ?? "",
    role: active?.getAttribute("role") ?? "",
    overlay: Array.from(overlays).some(
      (el) =>
        el.getClientRects().length > 0 &&
        window.getComputedStyle(el).visibility !== "hidden",
    ),
  };
});

const activationRoles = [
  "button", "checkbox", "link", "menuitem", "option", "radio", "switch", "tab",
];
const arrowRoles = [
  "combobox", "grid", "gridcell", "listbox", "menu", "option",
  "radio", "slider", "tab", "tablist", "tree", "treeitem",
];

/**
 * Moves focus with Tab and Shift+Tab and offers keys for the focused control.
 * Waiting is always possible, even when both directions have weight zero.
 */
export function keyboardNavigation({
  tabWeight = 4,
  shiftTabWeight = 1,
}: KeyboardNavigationOptions = {}): ActionGenerator<ActionTemplate> {
  return actions(() => {
    const { tag, type, role, overlay } = keyboardContext.current;
    const choices: [number, ActionTemplate][] = [[1, "Wait"]];
    if (tabWeight !== 0) choices.push([tabWeight, { PressKey: { code: 9 } }]);
    if (shiftTabWeight !== 0) {
      choices.push([shiftTabWeight, { PressKey: { code: 9, shift: true } }]);
    }

    // Roles such as "option" support both activation and arrow navigation.
    // Keep both contributions to the weights of Enter and Space.
    if (
      ["A", "BUTTON", "SUMMARY"].includes(tag) ||
      (tag === "INPUT" &&
        ["button", "checkbox", "radio", "reset", "submit"].includes(type)) ||
      activationRoles.includes(role)
    ) {
      choices.push(
        [1, { PressKey: { code: 13 } }],
        [1, { PressKey: { code: 32 } }],
      );
    }
    if (arrowRoles.includes(role)) {
      // Arrow keys, Enter, Space and Escape.
      for (const code of [37, 38, 39, 40, 13, 32, 27]) {
        choices.push([1, { PressKey: { code } }]);
      }
    }
    if (overlay) choices.push([1, { PressKey: { code: 27 } }]);
    return weighted(choices).generate();
  });
}
