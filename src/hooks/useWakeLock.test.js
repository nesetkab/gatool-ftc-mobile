import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import useWakeLock from "./useWakeLock";

function stub(request) {
  Object.defineProperty(navigator, "wakeLock", { value: { request }, configurable: true });
}
afterEach(() => delete navigator.wakeLock);

describe("useWakeLock", () => {
  it("holds the screen on, asks again when the tab returns, then lets go", async () => {
    const release = vi.fn();
    const request = vi.fn(async () => ({ release }));
    stub(request);
    const { unmount } = renderHook(() => useWakeLock(true));
    await waitFor(() => expect(request).toHaveBeenCalledWith("screen"));
    document.dispatchEvent(new Event("visibilitychange"));
    await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
    unmount();
    expect(release).toHaveBeenCalled();
  });

  it("does nothing when off, refused, or missing", async () => {
    const request = vi.fn(async () => { throw new Error("low battery"); });
    stub(request);
    renderHook(() => useWakeLock(false));
    expect(request).not.toHaveBeenCalled();
    renderHook(() => useWakeLock(true));
    await waitFor(() => expect(request).toHaveBeenCalledOnce());
    delete navigator.wakeLock;
    expect(() => renderHook(() => useWakeLock(true))).not.toThrow();
  });
});
