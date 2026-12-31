---
"@serwist/next": patch
"@serwist/turbopack": patch
"@serwist/window": patch
---

Preserve History API wrappers installed after `SerwistProvider` when the provider unmounts. Retained wrappers stop caching on cleanup, preventing duplicate cache requests after remounts.
