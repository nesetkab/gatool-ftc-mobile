import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import useIsPhone, { PHONE_QUERY } from "./useIsPhone";

afterEach(() => vi.unstubAllGlobals());

describe("useIsPhone", () => {
  it("follows the screen as it changes and cleans up", () => {
    const listeners = new Set();
    const query = {
      matches: true,
      addEventListener: (_type, listener) => listeners.add(listener),
      removeEventListener: (_type, listener) => listeners.delete(listener),
    };
    const matchMedia = vi.fn(() => query);
    vi.stubGlobal("matchMedia", matchMedia);
    const { result, unmount } = renderHook(() => useIsPhone());
    expect(matchMedia).toHaveBeenCalledWith(PHONE_QUERY);
    expect(result.current).toBe(true);
    act(() => {
      query.matches = false;
      listeners.forEach((listener) => listener());
    });
    expect(result.current).toBe(false);
    unmount();
    expect(listeners.size).toBe(0);
  });

  it("is false where matchMedia is missing", () => {
    vi.stubGlobal("matchMedia", undefined);
    expect(renderHook(() => useIsPhone()).result.current).toBe(false);
  });
});
