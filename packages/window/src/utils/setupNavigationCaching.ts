import type { Serwist } from "../Serwist.js";

export const setupNavigationCaching = (serwist: Pick<Serwist, "messageSW"> | null, enabled: boolean) => {
  if (!enabled || !serwist) return;

  let active = true;
  const cacheUrl = (url?: string | URL | null) => {
    if (!active || !window.navigator.onLine || !url) return;
    void serwist.messageSW({
      type: "CACHE_URLS",
      payload: { urlsToCache: [url] },
    });
  };
  const cacheCurrentPathname = () => cacheUrl(window.location.pathname);
  const pushState = history.pushState;
  const replaceState = history.replaceState;
  const pushWithCache: History["pushState"] = (...args) => {
    pushState.apply(history, args);
    cacheUrl(args[2]);
  };
  const replaceWithCache: History["replaceState"] = (...args) => {
    replaceState.apply(history, args);
    cacheUrl(args[2]);
  };

  history.pushState = pushWithCache;
  history.replaceState = replaceWithCache;
  window.addEventListener("online", cacheCurrentPathname);

  return () => {
    // A router can wrap these methods and outlive the provider. Keep its wrappers
    // intact and stop caching through any references they retained.
    active = false;
    if (history.pushState === pushWithCache) history.pushState = pushState;
    if (history.replaceState === replaceWithCache) history.replaceState = replaceState;
    window.removeEventListener("online", cacheCurrentPathname);
  };
};
