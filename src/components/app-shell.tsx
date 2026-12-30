"use client";

import { usePathname } from "next/navigation";
import { AutogrowTextareas } from "@/components/autogrow-textareas";
import { UltraShell } from "@/components/ultra/ultra-shell";

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || "/";

  const selfHostedUltra =
    path === "/" ||
    path === "/tools" ||
    path.startsWith("/tools/") ||
    path.startsWith("/admin");

  const noShell = path === "/sign-in" || path.startsWith("/setup");

  if (selfHostedUltra || noShell) {
    return (
      <>
        <AutogrowTextareas />
        {children}
      </>
    );
  }

  return (
    <>
      <AutogrowTextareas />
      <UltraShell>{children}</UltraShell>
    </>
  );
}
