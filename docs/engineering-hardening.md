# Engineering hardening — TWF-01–22

This is an incremental assurance baseline for a static, bilingual research/map site, not a new backend or a claim of live Wi-Fi service quality. Existing retained research files and results remain the reference edition. Production publishes a separate reviewed projection.

| Backlog | Implementation and review boundary |
|---|---|
| TWF-01 | Pull-request CI and deployment dependency: required verification, lock install, static checks, deterministic artifact comparison, browser and mutation tests. Repository owner must make the status required through branch protection (not writable with the connector). |
| TWF-02 | Runtime hotspot discriminated schema, unique IDs, policy/geographic nested contracts and release-bound SHA-256/length verification. Invalid data fail closed; not a universal schema for every research field. |
| TWF-03 | Independent explorer, allocation and geographic error boundaries, abort/retry state, independent A/B/C navigation. |
| TWF-04 | Explorer conversion derives report and summary from the explicitly accepted SHA-256 source; fetching stages a candidate, never silently replaces accepted data. |
| TWF-05 | Release manifest, build-bound integrity, staging service worker, required shell/core files verified before activation, waiting for old clients, no cross-edition fallback. Lazy policy files are verified on demand and not guaranteed offline. A never-controlled old HTML document may fail closed rather than seamlessly update. |
| TWF-06 | Explicit distribution artifact list, selected public facility fields, recursive raw/contact check and independent manifest hashes. Retained public Git history is not erased; the reviewed projection is the site boundary. OSM can infer viewport from tiles, not exact browser coordinates. |
| TWF-07 | Branded latitude/longitude, discriminated coordinate state, validated unique hotspot identities and retained facility/source lineage; policy identities remain validated strings rather than full nominal types. |
| TWF-08 | Shared strict CSV reader and spreadsheet-safe cell serializer; source inventory column and UTF-8 checks. No text-based repo codemod. |
| TWF-09 | Split geographic research map, independent policy shell and reusable dataset hook/error boundary. Further pure presentation decomposition is opportunistic, not a rewrite. |
| TWF-10 | ESLint rules, Prettier check, Ruff syntax/name checks, CI. |
| TWF-11 | Dependency Cruiser no cycles, browser/Node/raw-data separation, domain-to-UI boundary and unresolved-import gates. |
| TWF-12 | Playwright desktop/mobile, language, directory filters, corruption/retry, policy-mode independence, downloads, location privacy and offline shell; axe WCAG A/AA checks on the mobile directory. Scope is not a full accessibility certification. |
| TWF-13 | Seeded fast-check CSV, coordinate and distance properties; scenario invariants/permutations plus retained scenario golden tests and GIS integration. |
| TWF-14 | Node version, npm lock, Python and GIS pins, SHA-pinned Actions, npm audit high-severity gate, offline retained-data rebuild. Not a completely hermetic OS/toolchain or signed supply chain. |
| TWF-15 | Build fails over 180 KB decimal initial gzip, 4 MB hotspot JSON, 350 KB combined policy snapshot gzip. Browser test guards no initial policy-data request; no production latency SLO. |
| TWF-16 | Public field projection, shared formula-safe CSV escaping, existing policy contract and provenance tests, retained version/hash metadata and download tests. |
| TWF-17 | Knip unused-file/export/type/dependency/binary check, removed redundant summary generator. |
| TWF-18 | Stryker mutation gate initially scoped to critical shared CSV; configurable 60% break threshold, not a whole-repo mutation score. |
| TWF-19 | Actual service worker lifecycle harness with corrupt network and failed staging; exhaustive finite state release model; existing scenario and artifact contracts. |
| TWF-20 | TLA+ safety spec/config in `docs/formal/`; executable equivalent finite-state enumeration in Node tests. No claim that TLC or a proof assistant has verified real browsers. |
| TWF-21 | Bounded, non-PII local diagnostic codes, build/remote smoke verifier checks every artifact against the expected release. No external telemetry, feature-flag service or canary infrastructure; live smoke only runs after authorized deployment. |
| TWF-22 | `npm run test:agent` deterministic executable regression suite for unsafe data, privacy, release mixing and invariants; strengthened AGENTS and required CI. This is a task regression suite, not a benchmark of independent AI models. |

## Developer loop

- `npm ci` and `npm run data:setup:geographic` initialize the pinned dependency sets.
- `npm run verify:fast` runs TypeScript, lint/format, dependency boundaries, dead-code and behavior tests.
- `npm run verify:full` additionally rebuilds from accepted sources, validates GIS and builds/verifies publication.
- `npx playwright install chromium` then `npm run test:e2e` checks the production preview.
- `npm run test:mutation` checks the CSV mutation baseline; `npm run test:agent` reruns high-risk contracts.
- `npm run verify:release -- https://OWNER.github.io/taipei-free-wifi-map/ EXPECTED_ID` independently checks a deployed edition. Do not run against production and call it verified unless it is the expected release.
- Optional: run TLC with `java -cp tla2tools.jar tlc2.TLC -config docs/formal/Release.cfg docs/formal/Release.tla` using a separately trusted TLC installation.

## Maintainer action before merge

1. Require PR review and **Required verification** status for main in GitHub branch protection/rulesets; block direct pushes and bypass as appropriate.
2. Confirm GitHub Actions actually pass on the proposed head; GitHub-hosted Chromium and the pinned Python runtime may differ from the local environment.
3. Review the allowlisted public fields and data attribution. Treat existing public repository history and third-party OSM/Google Fonts requests as distinct privacy boundaries.
4. On authorized merge, check the deployment smoke job and release ID. A failed smoke does not roll back GitHub Pages automatically; revert/redeploy a previously verified commit.
5. Keep audit exceptions under review. The high-severity gate does not imply that lower-severity vulnerabilities are absent.
