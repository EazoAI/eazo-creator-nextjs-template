"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";

function PreviewShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Only a home page that explicitly rendered a synthetic state can opt in.
    const root = document.querySelector<HTMLElement>("[data-eazo-cover-root]");
    if (!root) return;
    root.inert = true;
    const images = Array.from(root.querySelectorAll("img"), image => image.decode());
    const markers = document.documentElement.dataset;
    let cancelled = false;
    const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    async function ready() {
      await Promise.all([document.fonts.ready, ...images]);
      await frame();
      await frame();
      if (cancelled || !root?.isConnected) return;
      markers.eazoCoverMode = "product-preview";
      markers.eazoCoverContract = "1";
      markers.eazoCoverReady = "true";
    }
    void ready().catch(() => { /* A broken image must not produce a cover. */ });
    return () => {
      cancelled = true;
      delete markers.eazoCoverReady;
      delete markers.eazoCoverContract;
      delete markers.eazoCoverMode;
    };
  }, []);
  return children;
}

// Keep EazoProvider in the server layout so it can resolve the App ID.
export function AppShell({ children, preview }: { children: ReactNode; preview: ReactNode }) {
  const pathname = usePathname();
  if (pathname !== "/eazo-cover-preview") return children;
  return (
    <PreviewShell>
      <div className="eazo-app-root">{preview}</div>
    </PreviewShell>
  );
}
