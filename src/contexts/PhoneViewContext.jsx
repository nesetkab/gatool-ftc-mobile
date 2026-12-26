import { createContext, useContext, useMemo, useState } from "react";
import { usePersistentState } from "../hooks/UsePersistentState";

const PhoneViewContext = createContext({
  announceView: "intro",
  setAnnounceView: () => {},
  focus: false,
  setFocus: () => {},
});

export const PhoneViewProvider = PhoneViewContext.Provider;
export const usePhoneView = () => useContext(PhoneViewContext);

// Focus hides the tab bar, so it may only work where the header can turn it off.
const focusPages = ["/announce"];

/** Laptop pages that the phone does without. Announce covers them. */
export const laptopOnly = ["/playbyplay", "/emcee", "/awards"];
export const canFocus = (pathname) => focusPages.includes(pathname);

/**
 * Announce view (intro or glance) is remembered. Focus is not, so a reload
 * always brings the tabs back.
 */
export function usePhoneViewState(isPhone, pathname) {
  const [announceView, setAnnounceView] = usePersistentState("setting:announceView", "intro");
  const [wantsFocus, setFocus] = useState(false);
  const focus = isPhone && wantsFocus && canFocus(pathname);
  return useMemo(
    () => ({ announceView, setAnnounceView, focus, setFocus }),
    [announceView, setAnnounceView, focus]
  );
}
