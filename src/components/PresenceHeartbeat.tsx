"use client";

import { useEffect } from "react";

export function PresenceHeartbeat() {
  useEffect(() => {
    const beat = () => fetch("/api/presence", { method: "POST", cache: "no-store", keepalive: true }).catch(() => {});
    beat();
    const timer = window.setInterval(beat, 45000);
    return () => window.clearInterval(timer);
  }, []);
  return null;
}
