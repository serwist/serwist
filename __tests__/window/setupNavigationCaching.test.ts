import { setupNavigationCaching } from "@serwist/window/internal";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe("@serwist/window - navigation caching", () => {
  beforeEach(() => {
    vi.stubGlobal("history", { pushState: vi.fn(), replaceState: vi.fn() });
    vi.stubGlobal("window", Object.assign(new EventTarget(), { navigator: { onLine: true }, location: { pathname: "/current" } }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test.each(["pushState", "replaceState"] as const)("preserves a later %s wrapper across remounts without caching twice", (method) => {
    const other = method === "pushState" ? "replaceState" : "pushState";
    const original = history[method];
    const untouched = history[other];
    const serwist = { messageSW: vi.fn() };
    const cleanup = setupNavigationCaching(serwist, true);
    const previous = history[method];
    const router: History[typeof method] = (state, title, url) => previous.call(history, { ...state, router: true }, title, url);
    history[method] = router;

    cleanup?.();
    expect(history[method]).toBe(router);
    expect(history[other]).toBe(untouched);
    history[method](null, "", "/unmounted");
    expect(original).toHaveBeenCalledWith({ router: true }, "", "/unmounted");
    expect(serwist.messageSW).not.toHaveBeenCalled();

    const cleanupRemount = setupNavigationCaching(serwist, true);
    history[method](null, "", "/next");
    cleanupRemount?.();

    expect(original).toHaveBeenLastCalledWith({ router: true }, "", "/next");
    expect(serwist.messageSW).toHaveBeenCalledExactlyOnceWith({ type: "CACHE_URLS", payload: { urlsToCache: ["/next"] } });
    expect(history[method]).toBe(router);
  });

  test("leaves history alone when navigation caching is disabled", () => {
    const original = history.pushState;
    const cleanup = setupNavigationCaching({ messageSW: vi.fn() }, false);
    expect(history.pushState).toBe(original);

    const router = vi.fn();
    history.pushState = router;
    cleanup?.();

    expect(history.pushState).toBe(router);
  });

  test("only caches the current pathname on online events while mounted", () => {
    const serwist = { messageSW: vi.fn() };
    const cleanup = setupNavigationCaching(serwist, true);

    window.dispatchEvent(new Event("online"));
    cleanup?.();
    window.dispatchEvent(new Event("online"));

    expect(serwist.messageSW).toHaveBeenCalledExactlyOnceWith({ type: "CACHE_URLS", payload: { urlsToCache: ["/current"] } });
  });
});
