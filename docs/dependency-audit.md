# Dependency Audit

**Last run:** 2026-11-28 · **Tool:** `pnpm audit` (pnpm 11.22.0, registry advisory DB)
**Result: `No known vulnerabilities found` (0 advisories).**

## Current state

| Scope | Advisories |
|---|---|
| All dependencies | **0** |
| Production dependencies | **0** |
| Toolchain | **0** |

## What was fixed

The previous capture (2026-11-03) recorded 8 advisories — 2 high, 5 moderate, 1 low — entirely inside
the build/lint toolchain. They were remediated by upgrading, not by accepting:

| Package | Was | Now | Advisory closed |
|---|---|---|---|
| `vite` | 8.2.2 | 8.4.0 | `launch-editor` argument/`fs.existsSync` issues (GHSA-9jrq-w75r-8gcw area), dev-server file serving outside `server.fs.allow`, custom-middleware cross-origin script execution |
| `eslint` | 10.14.0 | 10.16.0 | `minimatch <11.0.1` ReDoS via `@eslint/config-array` (GHSA-g3hv-75wg-m249) |
| `typescript-eslint` | 8.72.1 | 8.74.0 | keeps the ESLint 10 peer graph consistent |
| `vitest` | 5.0.5 | 5.1.2 | no advisory of its own; aligned with the Vite 8.4 peer |
| `source-map-js` | transitively `<1.2.2` | forced to `^1.2.2` via `pnpm-workspace.yaml` → `overrides` | event-loop DoS on crafted inline source maps |

`source-map-js` is pulled in through `@tailwindcss/node` and `@vue/compiler-core`, so the fix is a
workspace-level override rather than a direct dependency bump. pnpm 11 reads overrides from
`pnpm-workspace.yaml` (the `package.json` `pnpm` field is no longer honoured), which is where the entry
now lives.

## Verification after remediation

| Gate | Command | Result |
|---|---|---|
| Audit | `pnpm audit` | 0 vulnerabilities |
| Build | `pnpm build` | exit 0, ~250 ms, unchanged bundle sizes |
| Lint | `pnpm lint` | exit 0 |
| Tests | `pnpm test` | 20/20 |

## Policy for future maintenance

- Re-run `pnpm audit` on every dependency change and accept only advisories with a written
  reachability argument — upgrades are preferred.
- Keep the advisory-facing overrides in `pnpm-workspace.yaml` (not `package.json`) since pnpm 11
  ignores the `pnpm` field.
- Any override that exists purely to satisfy the advisory database must be removable once the
  upstream package bumps its floor; check quarterly.
