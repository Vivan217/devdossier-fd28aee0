import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetCountdown, useQuotaClock } from "@/hooks/useQuotaClock";

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("rolling quota refresh", () => {
  it("shows hours and minutes until the oldest generation expires", () => {
    expect(resetCountdown("2026-12-12T14:00:00Z", Date.parse("2026-12-12T12:26:00Z"))).toBe("Resets in 1h 34m");
  });
  it("refreshes at the exact reset without reloading", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-12T12:26:00Z"));
    const refresh = vi.fn(async () => {});
    renderHook(() => useQuotaClock(refresh, "2026-12-12T12:26:10Z"));
    expect(refresh).toHaveBeenCalledTimes(1);
    act(() => { vi.advanceTimersByTime(10050); });
    expect(refresh).toHaveBeenCalledTimes(2);
  });
  it("refreshes when returning to the tab", () => {
    const refresh = vi.fn(async () => {});
    renderHook(() => useQuotaClock(refresh));
    act(() => { window.dispatchEvent(new Event("focus")); });
    expect(refresh).toHaveBeenCalledTimes(2);
  });
});