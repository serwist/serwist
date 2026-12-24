---
"@serwist/next": patch
"@serwist/turbopack": patch
---

fix(deps): bump `semver` to `~7.8.6` to resolve CVE-2026-137201

- `semver` is now specified with a `~` range so consumers can pick up future patch releases without waiting for a Serwist release.
