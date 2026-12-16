"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const CHECK_EVERY_MS = 60_000;

export function AutoRefresh({ version }: { version: string }) {
  const router = useRouter();
  const shown = useRef(version);

  useEffect(() => {
    shown.current = version;
  }, [version]);

  useEffect(() => {
    let lastCheck = Date.now();
    let checking = false;

    async function check() {
      if (document.hidden || checking) return;
      checking = true;
      lastCheck = Date.now();
      try {
        // Ask first. When router.refresh() cannot reach the server it falls back
        // to a full page load, which would replace this page with the browser's
        // offline error for someone on a train in a tunnel.
        const res = await fetch("/api/feed-status", {
          cache: "no-store",
          signal: AbortSignal.timeout(15_000),
        });
        if (!res.ok) return;
        const latest = ((await res.json()) as { version: string }).version;
        if (latest !== shown.current) router.refresh();
      } catch {
        // Offline or slow. Keep what is on screen and try again next time.
      } finally {
        checking = false;
      }
    }

    function checkIfDue() {
      if (Date.now() - lastCheck >= CHECK_EVERY_MS) void check();
    }

    const timer = setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", checkIfDue);
    window.addEventListener("online", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", checkIfDue);
      window.removeEventListener("online", check);
    };
  }, [router]);

  return null;
}
