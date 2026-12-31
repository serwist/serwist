"use client";
import { Serwist } from "@serwist/window";
import { isCurrentPageOutOfScope, setupNavigationCaching } from "@serwist/window/internal";
import { type JSX, type ReactNode, useEffect, useState } from "react";
import { SerwistContext, useSerwist } from "./lib/context.js";

export interface SerwistProviderProps {
  swUrl: string;
  disable?: boolean;
  register?: boolean;
  cacheOnNavigation?: boolean;
  reloadOnOnline?: boolean;
  options?: RegistrationOptions;
  children?: ReactNode;
}

declare global {
  interface Window {
    serwist: Serwist;
  }
}

/**
 * `@serwist/window` provider for Next.js apps.
 * @param options
 * @returns
 */
export function SerwistProvider({
  swUrl,
  disable = false,
  register = true,
  cacheOnNavigation = true,
  reloadOnOnline = true,
  options,
  children,
}: SerwistProviderProps): JSX.Element {
  const [serwist] = useState(() => {
    if (typeof window === "undefined") return null;
    if (disable) return null;
    const scope = options?.scope || "/";
    if (!(window.serwist && window.serwist instanceof Serwist) && "serviceWorker" in navigator) {
      window.serwist = new Serwist(swUrl, { ...options, scope, type: options?.type || "module" });
      if (register && !isCurrentPageOutOfScope(scope)) {
        void window.serwist.register();
      }
    }
    return window.serwist ?? null;
  });
  useEffect(() => setupNavigationCaching(serwist, cacheOnNavigation), [serwist, cacheOnNavigation]);
  useEffect(() => {
    const reload = () => location.reload();
    if (reloadOnOnline) {
      window.addEventListener("online", reload);
    }
    return () => {
      window.removeEventListener("online", reload);
    };
  }, [reloadOnOnline]);
  return <SerwistContext.Provider value={{ serwist }}>{children}</SerwistContext.Provider>;
}

export { useSerwist };
