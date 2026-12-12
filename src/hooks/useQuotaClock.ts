import { useEffect, useRef, useState } from "react";

export function resetCountdown(resetsAt: string | null | undefined, now: number): string | null {
  if (!resetsAt) return null;
  const minutes = Math.max(0, Math.ceil((Date.parse(resetsAt) - now) / 60000));
  return `Resets in ${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

// Both quota screens refresh the same AuthContext RPC result without changing auth.
export function useQuotaClock(refreshQuota: () => Promise<void>, resetsAt?: string | null) {
  const refresh = useRef(refreshQuota);
  refresh.current = refreshQuota;
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const update = () => { setNow(Date.now()); void refresh.current(); };
    update();
    const interval = window.setInterval(update, 60000);
    window.addEventListener("focus", update);
    const visible = () => { if (document.visibilityState === "visible") update(); };
    document.addEventListener("visibilitychange", visible);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", visible);
    };
  }, []);
  useEffect(() => {
    if (!resetsAt) return;
    const delay = Date.parse(resetsAt) - Date.now();
    if (delay <= 0) return;
    const timer = window.setTimeout(() => { setNow(Date.now()); void refresh.current(); }, delay + 50);
    return () => window.clearTimeout(timer);
  }, [resetsAt]);
  return resetCountdown(resetsAt, now);
}