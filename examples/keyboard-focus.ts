// Run from the repository root. Add tabindex="-1" to the hidden button
// in the fixture to keep it out of the tab order, then try again.
//
//   bombadil browser test --headless --time-limit 5s --exit-on-violation \
//     examples/keyboard-focus.html examples/keyboard-focus.ts

import { always } from "@antithesishq/bombadil";
import { extract, weighted } from "@antithesishq/bombadil/browser";

export const moveFocus = weighted([
  [4, { PressKey: { code: 9 } }],
  [1, { PressKey: { code: 9, shift: true } }],
]);

const hiddenFocus = extract(({ document, lastAction }) => {
  // Both actions move focus. Ignore the initial page and document focus.
  const target = document.activeElement;
  if (!lastAction || target === document.body || target === document.documentElement) {
    return null;
  }
  if (!target?.closest('[aria-hidden="true"]')) return null;
  return { tag: target.localName, id: target.id };
});

export const tabAvoidsAriaHidden = always(() => hiddenFocus.current === null);
