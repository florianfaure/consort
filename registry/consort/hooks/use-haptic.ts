"use client";

import * as React from "react";

/**
 * Returns a function that plays a light haptic tick, where the device allows it.
 *
 * - Android and other browsers with the Vibration API: a short `navigator.vibrate`.
 * - iOS, which has no Vibration API: toggling a hidden native switch
 *   (`<input type="checkbox" switch>`) through its label can play the system haptic. It is a
 *   workaround, not an API: it depends on the iOS version and the user's haptics settings,
 *   and is often silent. Treat haptics as a bonus, never as the only feedback.
 * - Desktop, or anything else: nothing happens.
 *
 * Call it from a user interaction (a pointer or touch handler): browsers ignore vibration
 * requests that no gesture started.
 */
export function useHaptic() {
  const trigger = React.useRef<HTMLLabelElement | null>(null);

  React.useEffect(() => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) return;

    const label = document.createElement("label");
    label.setAttribute("aria-hidden", "true");
    label.style.cssText =
      "position:fixed;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;clip-path:inset(50%)";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    input.tabIndex = -1;
    label.appendChild(input);
    document.body.appendChild(label);
    trigger.current = label;

    return () => {
      label.remove();
      trigger.current = null;
    };
  }, []);

  return React.useCallback(() => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(8);
      return;
    }
    trigger.current?.click();
  }, []);
}
