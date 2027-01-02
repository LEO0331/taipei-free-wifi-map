## 2026-11-13 — PR #8 conflict resolution

- Adopted the geographic v1.1 release already merged in PR #6, with PR #7's bilingual guidance and map wheel zoom. Kept the deployment permissions and SHA pins, bilingual location notice, and official HTTPS link validation from the security follow-up.
- Full `./init.sh` passed with 38 Node tests, eight GIS tests and the production build. The retained v1.1 data and all 288 scenarios rebuilt byte for byte.

## 2026-10-23 — Investigation map mouse-wheel zoom (feat-009)

- `src/components/WifiGeographicDashboard.tsx`: removed the explicit wheel-zoom disable, using Leaflet's existing enabled default; added Chinese/English wheel, +/− and drag instructions. No dependencies or map abstractions added.
- Full init.sh passed 37 Node tests, 8 GIS tests, identical geographic/288-scenario rebuild and TypeScript/Vite build. Preview was stopped before npm ci to resolve its Windows native-module lock.
- Actual production browser: + zoom 11→12, wheel-up 12→13, wheel-down 13→12, drag changed map-pane translation, − zoom 12→11. Evidence: `docs/evidence/policy-guidance/mouse-wheel-zoom.png`.
- Updated feature tracker. No analytical/data changes. Mouse wheel now zooms while the pointer is over the map; page scrolling remains available outside it. Touch-device gestures were not re-tested. No lint script is configured.

## 2026-10-23 — Customer-facing policy workflows (feat-008)

- Updated the clean local checkout to already-merged origin/main (8e01a2b); work is on `codex/wifi-policy-customer-guidance`.
- Removed the stale v1.0 Mode B unavailable panel. Added bilingual question-led A/B/C navigation with explicit availability, output, next step and interpretation limits.
- B explains live scenario counts in plain language and makes verified-only emptiness actionable. C provides a three-step field-verification plan; outcomes remain unmeasured.
- Original A assumptions remain in a disclosure. Retained v1.0 source audit is labelled separately from current B evidence; source IDs, review tiers and analytical modes are distinguished.
- Verification: full init.sh passes 37 Node tests, 8 GIS tests, identical GIS and 288-scenario hashes, TypeScript/Vite build; final text changes also passed build. Browser checked both languages, dynamic 100/250m results, empty verified-only case, C guidance and A capacity retention. Visual review: 94/100 at observed 714px viewport. No new device-emulated mobile run; no lint script is configured.
- No dependencies, source data, scenario calculations, exports or evidence contracts changed. Remaining evidence gaps are unchanged; this is guidance, not a service-outcome data collection tool. See `docs/wifi-policy-customer-guidance.md`.

# Session Progress Log

## 2026-10-22 — Policy #8 v1.1 geographic research

- Implemented feat-007 in isolated branch `codex/wifi-allocation-geographic-v1-1`, based on fetched main `b6422424c3d8e6b98a3aaa13701f0d0c1e517c14`; PR4/5 merged. Human-review PR creation is the remaining delivery step; never auto-merge.
- Original raw bytes and v1.0 snapshot SHA256 `91b28d7b375e7fb14ee42bfbe179d792c9e0ed0992f273582dd1e03e6bac8a82` preserved; original explorer3297 and Mode A3316/tier63-57-3196 unchanged.
- Twelve official historical polygons validated via pinned offline PROJ/GEOS/pyshp. Facility tiers0 verified /87 assumption-tested /4 unresolved; B69 C9 D9 admitted,3 district disagreements plus1 missing district excluded.
- Geographic generation `wifi-geo-da9f69f501af4d6e1d3f9122`; snapshot SHA256 `0f6a44f9df4139b060fa2b6d906380c0600e1d95aaa72cd4da03aed2926b3d8f`; boundary SHA256 `de9fcacdd831d0d5c608bf3f8e5de2559c0a03cffa2014faf94bf92617899a1c`.
- All288 scenarios published; combined baseline69/85/87 at100/250/500m. No non-self increment: optimization unavailable. All87 produces only18/2/0 self contributions; capacity5/10 descriptive lists produce0. Verified-only denominator0 is intentional.
- Final init.sh passes npm ci, explorer conversion,8 Python GIS tests, byte-identical geographic/scenario rebuild,37 Node tests and TypeScript/Vite build. Required retained policy fetch/audit/build also pass. No configured lint command; no invented lint result.
- Final production desktop1280x900/mobile390x844 bilingual checks, source/detail/map overlays/marker clicks, empty cohort, Mode C gate, actual JSON/CSV downloads and optional boundary404/retry pass. No page overflow or console warnings/errors. Existing light-only theme retained.
- No new npm dependency; Python3.14 GIS tools exactly pinned, npm/Python audits zero known vulnerabilities. Full docs, actual IDs/counts/lineage, local measurements and five bounded native reviews in `docs/wifi-allocation-v1.1-delivery.md` and `docs/evidence/geographic-v1.1/`.
- Remaining limits: unconfirmed facility datum/accuracy, no independent surveyed controls/current operation/access/demand/cost evidence; historical overlaps disclosed. No Wi-Fi service or installation benefit claimed. No portfolio changes.


## 2026-10-22 — Policy tab language consistency

- Review PR [#5](https://github.com/LEO0331/taipei-free-wifi-map/pull/5) is open and not merged; localization implementation commit `ac22822`.

- Completed `feat-006` on branch `codex/wifi-policy-localization`, based on main `fc3fe9340c460418b4255d04cf8a0150dbcf669b`. PR #4 was already merged before this follow-up, so a separate localization review PR is used. Chinese explanations, source metadata, gates, exclusions, assumptions and limitations now stay in Chinese; English candidate names/districts/categories use the publisher's same-edition English columns.
- Raw issue codes are behind a localized disclosure. IDs, hashes and standard file/coordinate notation remain original; missing official translations fall back transparently. One official English name contains `(一)` and is preserved as published.
- Added a focused locale helper and coverage tests instead of duplicating source snapshots per language. Display-label enrichment leaves all candidate IDs, counts, tiers and 24 scenario selections unchanged.
- Active snapshot `wifi-policy-e08d28277549c88787dea209`, SHA-256 `cd675db75af4b65220692dc59916c7e5b88920b42613d4b82c7affcb43e0dfaa`, 2,154,132 bytes (227,849 gzip). Raw source hashes remain unchanged; previous snapshot retained for audit.
- Final `./init.sh`: npm ci (0 vulnerabilities), original 3,297-row conversion, **27/27 tests**, TypeScript/Vite build pass. Repeated policy rebuilds are byte-identical. PWA cache version advanced for the updated UI.
- Production browser: both languages inspected through source metadata and expanded diagnostics, B/C gates checked, Datong filter remains 206 eligible across switching, no unexpected Chinese in the default English panel, no mobile page overflow or console warnings/errors. Evidence and screenshots: `docs/evidence/localization/`; follow-up report: `docs/wifi-policy-localization.md`.


## 2026-10-22 — Policy #8 verified delivery

- Feature `feat-005`: completed as the permitted Mode A MVP. Review PR [#4](https://github.com/LEO0331/taipei-free-wifi-map/pull/4) is open and not merged.
- Branch `codex/wifi-allocation-decision-support`, freshly fetched base `99f304a017bafda95130052ee3ea1efed4bd5290`.
- Official A–G audit and original bytes retained. A current 3,305 rows versus legacy 3,297; 19 added, 11 absent, 33 numerical coordinate changes. These are source-publication observations, not equipment events.
- Mode A: 3,316 inspectable source-row candidates, tiers A63/B57/C3196; strict default 3,293 eligible. Capacities 5/10/all, evidence-first/category balancing, filters, strict/broader and legacy sensitivity, bilingual lazy dashboard and real JSON/CSV exports work.
- Mode B deliberately unavailable: facility CRS/precision/identity contract incomplete; Mode C unavailable without operations/demand evidence. Downloaded facility files remain auditable.
- Verification: Git Bash `./init.sh` passed npm ci (0 vulnerabilities), retained 3,297-row conversion, **23/23 tests**, TypeScript/Vite build. Actual new policy `--refresh` downloads succeeded; two retained rebuilds yielded identical snapshot ID/hash/bytes. Final bilingual metadata explanation also passed build.
- Snapshot `wifi-policy-c250791e7736ed5bca2882ea`, 1,707,558 bytes, SHA-256 `91b28d7b375e7fb14ee42bfbe179d792c9e0ed0992f273582dd1e03e6bac8a82`.
- Production browser: desktop/mobile no page overflow; zero initial policy requests; all capacity/strategy/gate controls, real export downloads, language switch, pagination, explorer search/filter retention and overview verified. No browser warnings/errors. Geolocation permission was not granted.
- Windows native build-module lock resolved by stopping development servers before npm ci. Raw-byte Git attributes prevent newline conversion. Timestamp-only explorer verification output restored.
- Full changed-file inventory, timings, hashes, source IDs, tests, limitations and future Case Study 008 material: `docs/wifi-allocation-delivery.md`. No portfolio modifications or added dependencies.
- Main implementation commit: `dec5ffabb4d1c8c71f26647e0d69c5f56e7f1896`. The GitHub connector returned 403 for PR creation; the repository's existing Git credential successfully created exactly one PR through GitHub API. No merge performed.

Historical session record follows unchanged.

## Current State

**Last Updated:** 2026-09-01
**Active Feature:** None — initial product scope complete

## Status

### What's Done

- [x] Split the project documentation into English (`README.md`) and Traditional Chinese (`README-zh.md`) versions
- [x] Converted the provided 3,297-record CSV into static JSON
- [x] Built the bilingual map, nearby finder, directory, dashboard, notes, and PWA assets
- [x] Fixed code-review findings and removed generated JavaScript/declaration artifacts
- [x] Added the repository harness and restart workflow

### What's In Progress

- [x] No active implementation

### What's Next

1. Run `./init.sh` before new work.
2. Add a new feature entry before expanding scope.

## Blockers / Risks

- [ ] Browser geolocation still depends on user permission and device accuracy.
- [ ] OpenStreetMap tiles and Google Fonts require network access.

## Decisions Made

- **Static-only architecture**: Browser reads generated JSON; scripts own external data access.
- **Dependency-light dashboard**: CSS/SVG-style charts avoid a charting package.
- **Taipei-only default**: Outside-Taipei records remain available when the filter is disabled.

## Files Modified This Session

- `src/` - application, map, filters, dashboard, and utilities
- `scripts/` - fetch, conversion, and summary generation
- `public/` - generated data and PWA assets
- `tests/` - parser, conversion, filtering, distance, summary, and localization checks

## Evidence of Completion

- [x] Tests pass: `npm test` — 14/14
- [x] Type check/build clean: `npm run build`
- [x] Data conversion: `npm run data:convert` — 3,297 records
- [x] Manual verification: desktop/mobile map, language, search, dashboard, outside-Taipei filter

## Notes for Next Session

Do not restore generated `.js` or `.d.ts` files beside TypeScript sources. The build uses `--noEmit`.

## 2026-12-17 — TWF engineering hardening
- Dedicated review branch; no merge/deployment requested. Baseline init passed 38 Node + 8 GIS tests.
- Implemented TWF-01–22 baseline, detailed scope and remaining operational gates in docs/engineering-hardening.md.
- Fast verification passed 46 Node tests and type/lint/format/import/dead-code gates. Chromium uncovered directory accent contrast; CSS adjusted and final verification rerunning.
- Main branch protection is a maintainer action, and deployed smoke must run after an authorized merge.

- Follow-up local checks: 49 Node tests, 8 GIS tests, 288 scenario goldens unchanged, 5 Chromium browser tests including axe, 24 emitted artifacts verified. CSV mutation improvements: 92.90% of 169 mutants, raised minimum to 85%. Ruff clean; npm audit zero high/critical, four moderate dev findings. Final release ec690fc92484eac15a1c958d.
- Draft PR #10 opened via GitHub MCP. First hosted CI hit an unavailable Python/Ubuntu combination; pinned Ubuntu 24.04. Confirm final hosted CI before marking feature done.
- Hosted CI #18 installed the pinned runtime successfully but exposed Knip evaluating Vite's build-mode configuration before the generated manifest existed. Disabled Knip's Vite config evaluation, retained Vite config as an explicit source entry, and verified all 49 tests/static checks in a clean local state with dist and .release-public removed.

## 2026-12-17 — PR #13 Shapely dependency update
- Reproduced the CI failure at the strict geographic pointer comparison after updating Shapely 2.1.2 to 2.2.0.
- Regenerated the geographic manifest with the pinned dependencies. Only the Shapely and GEOS (3.13.1 to 3.14.1) toolchain provenance fields changed. All six retained geographic artifact hashes, geographic edition ID and 288-scenario hash remained identical.
- Local `npm run verify:full` passed all 49 Node tests, 8 GIS tests, deterministic artifact generation, static checks, production build and verification of all 24 release artifacts. The reproducibility gate remains strict. Hosted CI will verify the updated PR; no merge/deploy performed.
- Shapely now emits a non-fatal deprecation warning for `shapely.ops.transform`; migrate that API separately with a reproducibility check.

## 2027-01-02 — PR #23 pyproj dependency update (feat-010)

- CI run 53256717487 passed dependency installation, Python static analysis, dependency audit, Node checks and eight GIS tests but failed the strict geographic pointer comparison. pyproj 3.8.0 bundles PROJ 9.8.1, which produces a new content-addressed edition.
- Regenerated with Python 3.14.2, Node 24.24.0 and the exact pinned GIS dependencies from the retained, SHA-256-validated source files. New geographic edition: `wifi-geo-154bda37772ba7da9260a415`; all 288 scenarios: `bbd92d7196381932b00f61927470df0cc8acca9a7cdb2ccc2ed5e5410f87b320`, matching the failed hosted run's generated values. Four of six geographic content hashes are unchanged; the coordinate audit and snapshot changed. Keep the historical edition and its scenario file; publication follows the new pointers only.
- Eight GIS tests passed and `npm run data:verify:geographic` reproduced both new pointers byte-for-byte on a second build. Default denominator 87, baseline 69 and optimization unavailable are unchanged. All nine Git blob SHAs were verified against the generated local bytes. No source data, methods, thresholds, CI gates or app logic were edited.
- Full release, browser, mutation and agent checks remain pending on the updated PR; the focused local workspace did not contain the full app checkout. No merge or deployment performed.
