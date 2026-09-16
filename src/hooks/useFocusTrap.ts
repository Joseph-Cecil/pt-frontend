import { useEffect, useRef } from "react";

/**
 * Focus management for custom modal dialogs.
 *
 * Radix-backed dialogs (components/ui/dialog, components/ui/sheet) already do
 * this. This hook covers the hand-rolled overlays that do not sit on Radix:
 * while the dialog is open it holds focus inside the panel, sends Escape to the
 * close handler, and returns focus to whatever opened it.
 *
 * Attach the returned ref to the dialog panel (not the backdrop) and give that
 * element tabIndex={-1} so it can hold focus when it contains no controls.
 */

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

export function useFocusTrap<T extends HTMLElement>(
  active: boolean,
  onEscape?: () => void
) {
  const ref = useRef<T>(null);

  // Held in a ref so an inline arrow from the caller does not re-run the effect
  // on every render, which would yank focus back to the first control.
  const escapeRef = useRef(onEscape);
  useEffect(() => {
    escapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!active) return;
    const node = ref.current;
    if (!node) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;

    const focusable = () =>
      Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement
      );

    // Initial focus, without scrolling the page underneath the dialog.
    const first = focusable()[0] ?? node;
    first.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        escapeRef.current?.();
        return;
      }
      if (event.key !== "Tab") return;

      const items = focusable();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }

      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      const current = document.activeElement;
      const inside = node.contains(current);

      if (event.shiftKey && (current === firstItem || !inside)) {
        event.preventDefault();
        lastItem.focus({ preventScroll: true });
      } else if (!event.shiftKey && (current === lastItem || !inside)) {
        event.preventDefault();
        firstItem.focus({ preventScroll: true });
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [active]);

  return ref;
}
