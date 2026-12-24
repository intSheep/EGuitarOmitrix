# First-slice validation

Date: 2026-10-18. Scope: FR-017 source navigator and revised adult-oriented list-detail UI. This is not acceptance of the full planned tracker.

## Automated checks

- `npm test`: six passing Node tests covering inventory, unique identity, exact outbound page/CID links for every entry, legacy/type/search filters, shared related-media associations, and navigation-only persistence with unavailable storage.
- `npm run build`: successful static output in `dist/`.
- Real local Chromium `156.0.8078.4` with Playwright: desktop 1440 px and phone 390 px.

Browser scenarios passed:

1. W1 shows nine real current teaching exercises; no mascot/slogan, fabricated backing, or earned personal metrics.
2. Switching to P007 shows its six shared backing-track variants and exact source action.
3. Clicking the source opens a new tab with the expected BV, page, and CID. Local state stores only the source-entry cursor.
4. Stage switching shows W7's ten current lessons. The catalog has 124 entries with old revisions hidden and 140 when included.
5. Search `P070` finds the intended lesson. Details open, and Escape dismisses them.
6. The 390 px workspace has no horizontal overflow. Phone detail links work, and Escape restores focus to the selected row.
7. P017 remains accessible despite missing independent subtitles. A literal nonmatching markup-like query yields an empty result rather than injected content.
8. Reduced-motion mode is recognized. Disabling localStorage does not break browsing or outbound links and produces a clear cursor-persistence notice.
9. No page errors or console errors were observed in these scenarios.

The browser checks used an isolated browser context and synthetic navigation history; no actual learner records or original Downloads files were changed. Screenshots were visually reviewed for the desktop workspace and phone view.

## Environment caveat

The restricted command sandbox did not expose the same live filesystem/socket behavior as the local host: an initial Node test command reported only a file-level result, and browser/socket startup failed there. The commands above were rerun outside that sandbox and produced six actual test results, a serving local page, and the completed browser scenarios. Do not cite the earlier sandbox-only output as runtime evidence.

## Limits

- Browser outbound requests to Bilibili were intercepted in the isolated QA context to verify the exact navigation target without depending on external login or playback. This does not establish successful playback on Bilibili.
- The source snapshot was observed on 2026-10-18; page ordering can change. Revalidate an updated manifest rather than assuming a stored page remains current forever.
- No task extraction/review, practice timer/history, offline app cache, full backup, score conversion, score playback, GP8 launch, or public deployment is implemented.
- Visual comfort and workflow suitability still need owner feedback. Automated checks do not prove that the design is the owner's preferred final direction.


## Brilliant visual revision — 2026-10-18

- Owner-provided Brilliant screenshot inspected directly; latest Stitch desktop `28e363c036c0459088b87a3e4336f2fe` generated and inspected.
- Local Chromium 156.0.8078.4: 1440 px desktop, 820 px tablet and 390 px phone checked; no horizontal overflow; tablet retains both panes.
- Selection, exact Bilibili page/CID popup targets, six related P007 media entries, catalog search and legacy filters, missing subtitles, phone dialog and Escape focus restoration passed.
- Reduced-motion and unavailable-storage fallback passed; no browser console or page errors. Six existing Node tests and static build passed.
- Outbound requests were intercepted for destination assertions; actual Bilibili playback was not tested. No fabricated practice completion or teacher prescription was added.


## Assignment / manual-record / resume slice — 2026-10-18

- Inventory: 72 distinct teaching CIDs, 66 current and 6 legacy; 64 AI-subtitle candidates plus 8 visually inspected closing video cards. Source file SHA-256 and evidence ranges retained. Unknown numbers stay unknown. No full subtitles, video frames, audio or scores committed.
- 12 Node tests passed, including inventory/provenance, invalid records, unknown BPM, resume ordering, deletion exclusion, backup schemas and conflicting-version rejection.
- Isolated Chromium 156.0.8078.4 passed: empty state, draft reload, actual save and reload, double-click duplicate prevention, edit, soft-delete/restore, export, identical-import deduplication, future-version rejection, fresh-profile restore, two-tab stale-edit rejection, cross-stage resume, phone save and 820 px overflow check.
- Simulated unavailable IndexedDB and write/quota failure: no false saved state, failed form inputs retained. Markup-like notes render literally. No page errors. Reduced-motion behavior and video-card source links verified.
- Browser QA uses fresh contexts and synthetic records only; the owner's active browser database was never touched. The committed `scripts/verify-practice.mjs` can reproduce this against the local server with Playwright available. Optional environment variables: `PLAYWRIGHT_MODULE`, `PLAYWRIGHT_CHROMIUM_EXECUTABLE`, `EGUITAR_QA_URL`. It writes synthetic backups/screenshots under `/tmp`.
- Static build and whitespace checks passed. Source video playback itself was not tested. No automatic timer, multi-exercise session grouping, offline shell, tempo scoring, notation conversion or GP8 launch is delivered.

## 2026-10-18 — Focus sessions and effort review (#12)

- `npm test`: 16 tests passed, including interruption/pause accounting, local midnight allocation, timer-log validation and existing catalog/content invariants.
- `npm run build` and `git diff --check`: passed.
- `scripts/verify-practice.mjs`: passed in isolated Chromium 156 contexts, with no access to the user's browser profile. Verified one start control, no manual duration input/disclosures, pause and refresh recovery, exclusive ownership for both resume and finish across tabs, WebAudio control state, one material video-launch action, atomic finish without duplicate records, optional outcome updates, backup export/import, reversible deletion, blocked-storage behavior, synthetic transaction failure and retry, v1 database migration preserving notes, hidden-page pause, and reduced motion.
- Browser layouts checked at 1440, 820 and 390 pixels; no horizontal overflow. Desktop focus, completion and phone focus screenshots inspected. No sample logs were written to the live profile or repository.
- Sound scheduling and controls were exercised in headless Chromium; subjective audio quality and timing on the user's physical output device are not verified. Sleep is simulated in pure-clock tests, not a physical suspend/resume test. No CI workflow was triggered. Full offline loading, cloud sync and notation conversion remain outside this slice.

## 2026-10-18 — Storage recovery and flat catalog (#14)

`verify-storage-recovery.mjs` passed with isolated browser storage: a real v1 database connection blocks v2 opening; repeated retry clicks preserve the pending request; closing the old tab restores the app without reloading (a window identity marker survives); a synthetic temporary open failure recovers with retry. Catalog rows and 390 px layout were verified and desktop/mobile screenshots inspected. All 16 unit tests, build and existing practice browser regression passed. User records were not accessed or modified.

## 2026-10-18 — Grouped course library (#18)

Stitch output and implemented desktop/mobile screenshots inspected. `verify-catalog.mjs` passed for chapter grouping, stage/type/search/legacy filters, zero-result reset, overview stage zero, exact exercise and material actions, and 820/390 px overflow checks. `verify-storage-recovery.mjs` passed against the new catalog. All 16 unit tests and static build passed. Browser contexts were isolated and contained no user records.

## 2026-10-18 — Video score preparation and embedded playback (#20)

- Installed and ran pinned video-frames skill `f0d30f9dc8274aa664ba68b528cd3b6d13dd3509`; inspected the script first. FFmpeg/Pillow candidate extraction produced one candidate group for the static P026 region and four for scrolling P073 (candidate groups are heuristic, not page counts).
- P026: 4 measures; P073: 10 measures. Rebuilt XML validates against W3C MusicXML 4.0 XSD using a local-only resolver. Compared original/rebuilt note/rhythm signatures; GP export/reimport preserves checked bar, duration, pitch, string/fret and tie fields.
- `npm test`: 18 tests passed. `npm run build` and whitespace checks passed.
- `verify-scores.mjs`: both actual local pilots render, playback state toggles, BPM and loop controls work, source-frame views open, downloaded GP reimports with expected measure counts, and 390 px overlay avoids overflow. Screenshots inspected. Tests use isolated browser storage.
- Existing `verify-practice.mjs` passed after integrating score controls; learner data was not accessed. Live preview restarted to load ES-module/font/audio resource types.
- Not verified: native Windows Guitar Pro 8 import, subjective physical audio output, full-score technique equivalence across all importers. Remaining 70 teaching entries are not transcribed. Standard tuning is assumed in the two pilots and documented in local manifests. No course score/media files were committed.

## 2026-10-18 — Embedded-audio GP chain (#22)

20 unit/integration tests pass, including a synthetic audio packaging test with lead-in offsets, exact embedded-byte recovery and sync recovery within one millisecond, invalid/unsupported anchors and refusing overwrite. Existing source videos and user storage were not modified. `verify-audio-score.mjs` passed in isolated Chromium: embedded WAV decoded and time advanced, half-speed changed the media rate, pause/close stopped playback, and download/reimport retained audio and anchors. Build and diff checks passed. This does not establish subjective audio quality or musical alignment.

The actual P073 export is a demonstration-audio **candidate**, not a verified P072 backing. P072 first-bar alignment remains pending. GP8 was not accessed: Windows computer-use initialization failed on the WSL workspace URI before any app observation. See [pipeline and acceptance gates](../research/audio-score-pipeline.md). #22 remains open for independent backing synchronization and GP8 acceptance.

## 2026-10-18 — Further pure-backing candidates (#24)

P018, P020 and P021 passed MusicXML 4.0 schema validation, GP note/rhythm/audio/sync round trips, and isolated Chromium audio playback/rate/pause/close/download checks. Actual rendered staff notation was inspected. 22 tests passed, including staff-only rest/dotted-duration round trips and rejection of invented technical fields. Owner listening is pending for these three files; the P072 6.54-second version is separately owner-accepted. See [batch evidence and remaining queue](../research/score-batch-two.md). Source audio and transcriptions remain local/ignored.

## 2026-10-18 — Remaining backing-score pass (#26)

All 19 canonical embedded-backing GP files pass browser decoding/playback/rate/pause/close/download checks, including corrected P104/P139 dead-note exports. 25 tests pass, including synthetic chord ties, tuplets, repeats, technique endpoints, grace notes, bends, dead notes and staccato. Production build passes. Local MusicXML source/published copies pass schema validation. P018/P020/P021 are now owner-accepted; the earlier pending statement is superseded. Fifteen new backing alignments remain candidates. GP8 native inspection was not available. See [delivery and coverage limits](../research/remaining-score-delivery.md). All media and prepared notation remain ignored.

## 2026-10-18 — C-major position quick reference (#28)

- 26 local unit tests passed, including pitch/degree/root consistency for all five standard-tuning reference patterns.
- `npm run build` passed.
- `scripts/verify-position-reference.mjs` passed in isolated 1440, 768 and 390 px Chromium contexts: all five selections, note-name toggle, no horizontal overflow, Escape dismissal, focus restoration from the focus page and nested score dialog, and continued practice timing.
- Inspected the 390 px screenshot. The white panel and blue active position follow the retained Stitch direction. Course scores and private learner records were not committed or used as test records.
- This validates the reference feature only; remaining course-score transcription and GP8 checks remain tracked under #26.

## Remaining examples and multi-score viewer (2026-10-18)

Requirements FR-018/019, issue #26. Local delivery contains 96 GP scores, two XML-only scores, 16 reference-image sets and six standalone backing files. The local bundle is 208,618,571 bytes before any later source correction; it is not committed.

- 29 Node tests pass, including explicit short-measure validation, refusal to write a GP that loses the final short measure, triplet rests, edition-aware multi-example indexing, trial exclusion and natural image ordering.
- All 96 canonical GP files parse and survive GP export/reimport with the musical-field signature unchanged. All 97 canonical MusicXML files pass the MusicXML 4.0 schema. This does not establish source transcription perfection or native GP8 rendering fidelity.
- Existing accepted P018/P020/P021/P072 GP hashes match their recorded manifests. Index references resolve; ZIP integrity check passes.
- Isolated Chromium at 1440 and 390 px passes multi-piece selection (P070), XML-only short-bar playback/download restrictions (P049), image-only references (P101), and embedded backing selection (P072). GP download is byte-identical to the prepared P072 file. A delayed index fetch does not overwrite a manually loaded score. No personal history was used or changed.
- `npm run build` passes. Mobile screenshots were inspected; redundant rendered score titles are hidden because the lesson and selected piece are already named in controls.

Native GP8 opening, subjective listening and complete frame-by-frame video review remain unperformed. Synchronization candidates retain their prior status. Image-only diagrams do not assert duration or practice dosage. Unspecified source tempo is recorded as a playback default in local provenance.

## Quiet practice guidance (2026-10-18, issue #31)

- Stitch screen `81c7c0c7db7949b7b393aaed69cfaded` was generated and inspected before completing the interface; retained/rejected decisions are recorded in the design rationale.
- 32 unit tests pass. New coverage checks metronome time accounting across BPM changes/pause/sleep, unknown stable BPM, same-version resume, fixed/no-metronome constraints, nullable goals, old/new backup validation and conflicting goal rejection.
- `scripts/verify-guidance.mjs` passes in isolated Chromium contexts at 1440, 768 and 390 px: goal setup, no practice-time dialogs, observed metronome usage, no preselected proficiency/BPM, persisted confirmation recovery, save and same-lesson resume. P003 retains its teacher-fixed 40 BPM even after a synthetic self-report of 35 BPM and personal target of 80 BPM. A synthetic quota failure retains inputs/draft and retries without a duplicate result. Conflicting goal import rolls back log additions; stale goal updates are rejected.
- `scripts/verify-practice.mjs` passes after adapting its finish action to the confirmation screen: timing pause/reload, cross-tab lock, one video launch, atomic finish failure/retry, result revision, backup/import, deletion/restoration, responsive views, reduced motion, blocked storage, v1 database migration and hidden-page pause.
- `npm run build` passes. Finish/resume screenshots were visually inspected at phone width; no horizontal page overflow was observed. Tests use fresh synthetic browser profiles, never personal history.

The reload check waits for the draft write to commit before reloading, as a business-state synchronization boundary. This does not promise survival of a browser/process kill during an unfinished IndexedDB write. No microphone grading, score-player tempo telemetry, external GP telemetry, automatic promotion or scheduled notification is implemented or claimed.

## Instructor-linked daily progress (2026-10-18, issue #33)

- 35 unit tests pass. Added coverage for multiple same-day sessions, draft/save deduplication, deletions, other lessons/assignment versions, local-midnight splitting, excess time, missed-day non-carryover, absent evidence and explicitly unknown dose/BPM. Real metadata regressions cover P003 fixed 40 BPM, P017 percentage/per-piece instructions, P070 unknown final BPM, P117 unknown daily duration and P137 unknown absolute BPM.
- `scripts/verify-daily-progress.mjs` passes in isolated Chromium at 1440 and 390 px: synthetic two-minute practice against a five-minute requirement shows three remaining, yesterday's forty minutes do not change the target, live time increments and pause holds, saving does not double count, and unknown dose has no progress denominator. No page errors/overflow observed. Source and phone screenshots were inspected.
- Existing `scripts/verify-guidance.mjs` passes at 1440/768/390, including fixed-tempo restrictions, finish confirmation, recoverable drafts, failed-save retry, goal-import rollback and same-lesson resume. Production build passes.
- The initial browser assertion used a fixed 2.2-second wait and raced the one-second display tick. It now waits for the expected observed progress value, not an arbitrary sleep.

This change consumes existing evidence-linked assignment metadata; it is not a fresh audio audit of the whole course. Daily duration remains nullable where previously unresolved. Daily completion changes no saved proficiency state. No data migration or personal record changes were needed.

### 2026-10-18 — Per-lesson review, issue #35

- `npm test`: 40 tests passed, including version isolation, deletion exclusion, timer precision, stable-BPM provenance, latest-not-maximum semantics, nullable self-reports, categorical legacy labels, real date spacing, single points, escaping and record pagination.
- `npm run build`: passed.
- `scripts/verify-lesson-review.mjs`: isolated synthetic browser contexts at 1440/768/390; empty state, status filter, version selection, pagination, single-point chart, result editing and no document overflow passed. Desktop and phone screenshots inspected.
- `scripts/verify-guidance.mjs`: existing quiet finish/resume, save recovery and fixed-tempo checks passed at all three widths. No personal records were inspected or modified, and no course payload is added to Git.
- Limits: stable BPM and proficiency remain self-reported; no audio assessment or inferred comparable-speed trend. Exact records supplement the visual charts. No storage migration required.

## Local microphone tuner and electric-guitar redesign — issue #37

2026-10-18, FR-020:

- `npm test`: 44 tests passed, including all six synthetic open-string tones, ±12/40-cent detuning at 44.1/48/96 kHz, stronger harmonics, moderate noise, silence/DC/weak/aperiodic rejection, out-of-range high notes and explicit octave deviations.
- `scripts/verify-tuner.mjs`: passed at 1440/768/390 px using Chromium's synthetic WAV capture through the real microphone/WebAudio interfaces. Confirmed auto/manual selection, guitar string highlighting, numeric deviation, input replacement, safe device-label rendering, stable timer pause, metronome stop, stop/Escape/navigation/background cleanup, delayed permission grant cleanup, disconnected track, denied/missing/busy input and silence feedback. Device labels, switching and error cases use injected fixtures. No personal recording or live practice database was used.
- `scripts/verify-guidance.mjs`: existing goal/finish/resume and fixed-tempo scenarios passed at 1440/768/390 px with the tuner integrated. The subsequent guitar illustration changes only rendering and passed the tuner checks again.
- `npm run build` and `git diff --check` passed. Inspected actual desktop/mobile screenshots and all retained Stitch references. Final guitar layout supersedes the earlier form and arc designs; owner aesthetic review remains open.
- The restricted sandbox prevented Chromium startup and disrupted existing audio subprocess tests. Those checks were rerun successfully with approved local process access; the sandbox attempts were not counted as passing tests.

Limits: synthetic capture is not validation of a physical guitar, Windows microphone/USB drivers, room noise, physical unplugging or alternate browsers. Score playback uses the existing pause hook; actual score-audio/tuner overlap was not acoustically measured. The ±5-cent center indication is a UI tolerance, not measured hardware accuracy. No CI was triggered.

### Automatic horizontal tuner refinement

The owner's latest direction replaces both the toy-like vertical SVG and the interim photographic material style. The final generated illustration uses the app's white/grey, charcoal and royal-blue palette, conventional horizontal guitar proportions and 3+3 tuning machines. The selected RGBA asset is local to the app; its exact generation/edit prompts are documented. Manual string/mode controls are removed. The status row only indicates the nearest detected open-string target.

`npm test` passed all 44 checks after removing the manual target API. Browser acceptance additionally exercises each of six standard strings at −25 and +25 cents with synthetic oscillators through WebAudio, asserting the automatically selected target and the actual UI instruction: tighten when flat, loosen when sharp. The existing real Chromium synthetic-WAV capture, permissions, device switching and capture cleanup checks remain in the same script. Final illustration screenshots at 1440/768/390 px verify horizontal layout, image load, noninteractive status labels and no horizontal overflow. No physical hardware accuracy claim is added.

## Immersive tools and separate lesson viewing — 2026-10-20, issue #41

Requirements FR-005/010/013/015/017/020/021/022. The focused review copy is based
on `f927b96`; unrelated tuner feedback, ambience, count-in and saved-summary work
remain outside this PR. The working checkout retains those existing changes.

- All 48 unit/integration tests in the focused copy passed. New viewing tests cover
  background elapsed time, stop/confirmation bounds, invalid time, independent
  totals/deletion, backup versions, source identity and conflicting records.
- `verify-focus-stage.mjs` passed at 1440/768/390 px with synthetic MusicXML through
  the real alphaTab renderer/player: score and reference in the central region,
  visible floating clock, observed timer increases, same route, explicit pause,
  metronome/material switching, tuner pause, dragging versus click, keyboard
  movement, native touch dragging, viewport clamping, Escape and reduced motion. No modal is opened for
  an in-practice tool. Actual desktop and phone screenshots were inspected.
- `verify-study.mjs` passed with intercepted synthetic external pages: direct
  page/CID/timestamp links, background interval independent of paused practice,
  return confirmation and adjustment, atomic save failure/retry, cross-tab lock,
  export/import, conflicting-import rollback, deletion/restore, interrupted
  recovery/discard and blocked-popup handling. No personal storage was accessed.
- Existing practice, position-reference, catalog and storage-recovery browser
  suites passed against the focused copy. This includes legacy v1 migration,
  blocked upgrade recovery, old backup support and foreground/sleep safeguards.
- The existing tuner suite passed against the working checkout with synthetic
  capture, including microphone/audio cleanup on close, navigation/background and
  late permission grants. Tuning continues to create no practice evidence.
- Production build and whitespace checks passed locally. No CI was triggered.

Limits: external Bilibili playback/pause cannot be observed; viewing is a
learner-confirmed interval, with gaps explicitly reviewable. No real video watch,
physical guitar/input hardware or native GP8 acceptance is claimed. The new Stitch
generation timed out; no usable generated central-tool screen was returned.

### Automatic return continuation — 2026-10-20

Owner refinement to FR-010/022, within issue #41 and PR #43. Added a transient
session-ID continuation intent for automatic visibility/route suspension. Return
starts fresh wall/monotonic baselines, preserving the selected inline tool and
excluding the background gap. Explicit pause/tuning/finish, interrupted storage
and fresh loads do not inherit that intention. Watch save/discard resumes only
practice that was running before launch; pending viewing still blocks it.

`verify-auto-return.mjs` passed in isolated Chromium at 1440/390 px with synthetic
visibility and external-page fixtures: background exclusion, automatic timer and
selected-tool continuation, duplicate events, route return, manual pause, tuner
exclusion, formerly paused viewing, watch confirmation, aborted resume persistence,
reload and finish safeguards. `verify-study.mjs` and the existing practice browser
suite passed. All 48 tests in the focused PR copy and the local build passed.
No personal records or real microphone input were used; no CI was requested.

This checks lifecycle handling through deterministic browser events, not every
operating system's window-visibility behavior. Browser reload remains an explicit
recovery boundary and sound/capture are not automatically restarted.

### Saved practice summary — 2026-10-20, issue #44

FR-010, FR-012, FR-013; ADR 0004. See the
[design reference and decisions](../design/saved-practice.md).

- Isolated Chromium contexts at 1440, 768, 390 and 320px passed actual
  start/finish/save, initially unknown proficiency/BPM, reversible proficiency
  selection, teacher-material opening, stable-BPM/result editing, reload without
  duplicate records and return to the same lesson.
- Geometry assertions confirmed equal action widths/heights, aligned desktop
  action tops, separated full-width phone actions, and three equal proficiency
  choices on one row. Long synthetic notes remained escaped and wrapped without
  horizontal document overflow. No page errors occurred.
- Actual desktop and phone completion screenshots were visually inspected. The
  straight checkmark uses an inline SVG, independent of font-glyph rendering.
- All 44 local unit tests passed on Node 24.19.0. Existing
  `scripts/verify-guidance.mjs` passed at 1440/768/390px, including
  confirmation recovery, failed-save retry, fixed-tempo rules, goal conflict
  rejection and continued practice. `npm run build`, JavaScript syntax checking
  and `git diff --check` passed. No CI was triggered.

The focused layout assertions ran from a temporary local QA script. All browser
data was synthetic in disposable profiles. No personal records, storage schema,
timing rules or proficiency criteria were changed. Chromium layout/interaction
checks do not establish acceptance in every browser or owner aesthetic approval.

### Main integration before merge — 2026-10-20

Integrated `d35460f` (saved-practice summary, PR #46) while preserving both design
and validation histories. Runtime files merged without code conflicts; only
appended documentation sections required reconciliation. The combined version
passed all 48 unit/integration tests, the build, and the automatic-return,
separate-viewing and practice browser suites in isolated profiles. No CI was
requested.

## Optional one-bar score count-in — 2026-10-20

FR-019. See [implementation](score-count-in.md) and
[Stitch design decisions](../design/score-count-in.md).

- The focused PR copy is based on `d35460f` and excludes unrelated working
  changes. All 51 local tests passed, including seven count-in tests for meter and
  denominator, current/repeated bar and tempo changes, backing-sync tempo,
  playback speed, audio-clock completion, cancellation, late activation,
  interrupted/stalled audio and activation failure.
- `scripts/verify-score-count-in.mjs` passed with isolated Chromium storage and
  synthetic MusicXML/audio-embedded GP fixtures. Verified default-off immediate
  playback, remembered opt-in after reload, play/resume preparation, 3/4 and 6/8,
  half-speed backing, unchanged loop continuity, first-beat accent, visible
  cancellation, no early score/media playback, and actual playback advancement.
  Checked expected bar durations of 1000 ms, 750 ms and 2000 ms using
  scheduled clicks and actual player calls. These are browser-clock checks,
  not acoustic latency measurements.
- Cancel, stop, preference/tempo changes, score replacement, pause, background,
  navigation, close and tuner activation prevented delayed playback. Storage
  denial preserved the current in-memory setting; audio activation failure
  restored a usable Play button without starting the score. No page errors in
  the completed acceptance run.
- Desktop/tablet/phone layouts at 1440, 768 and 390 px passed after score layout
  settled; actual phone screenshot inspected.
- Production build, JavaScript syntax and diff checks passed. No CI was run.
  No personal records or course media were added to Git. Physical audio output
  and Safari/Firefox were not verified.

### Count-in integration before merge — 2026-10-20

Integrated main `5c908eb` (PR #47). Retained the optional count-in controls and
cancellation lifecycle together with inline score mounting, return-to-clock
callbacks and the guarded file loader. Both validation histories remain intact.
All 55 unit/integration tests and the build passed. The central-tool browser suite
passed at 1440/768/390 px, and the count-in browser suite passed synthesized and
backing playback, meter/rate/resume, cancellation, tuner/background/navigation,
persistence and storage-denial scenarios with synthetic inputs.

## Installed-client workspace and online updates — 2026-11-02

Synthetic profiles only, independent checkout based on public main `ed5ae6c`.
Implemented FR-024 / ADR 0007. All 65 Node tests pass, including download failure,
consent, persistence and bounded taskbar progress. Sanitized build succeeds.
Playwright: the full regression had 14 passes and one course-pack-only skip in
the lightweight build; the final focused client rerun passed all eight checks,
including direct catalog-to-detail navigation.
New checks cover 1280×720, 800×600, 390×700 and 390×560 client workspaces, anchored
start/pause/finish, fixed navigation, internal scrolling, synthetic update bridge
and Android Back. Browser-only regression, backup/restore, update-save barrier and
unfinished result protection pass. Used installed Chromium 1247 through the
configured executable override; CI uses the project's pinned browser download.

Real Electron smoke passed using an isolated profile: bundled UI/score playback,
sandbox configuration, microphone start/stop, camera denial, background cleanup,
export, outbound allowlist and record persistence after restart. Production keeps
sandboxing enabled; this nested Linux test used the existing test-only
`EGUITAR_TEST_NO_SANDBOX=1` option. Actual client screenshots were visually inspected.

Android update policy compiles with the local JDK; all three actual JUnit 4.13.2
tests pass locally. These tests cover malformed
versions, tampered/truncated/oversized payloads and signing identity mismatches;
Android packaging now runs these tests before assembly. Full APK compilation and
Windows packaged-runtime gates remain pending CI at this entry. No release was
published and no owner profile was migrated, uninstalled or upgraded. Physical
Android upgrade/installer/settings flows, physical audio and real Windows NSIS
overwrite remain unverified. No claim of full native-widget rendering is made.

## Quiet practice and manual-timer correction — 2026-11-02

Owner screenshot review, FR-010/020/021/022/024 and ADR 0008. Local verification:
67 Node tests pass; sanitized build passes; 20 Playwright checks pass with one
course-pack-only skip. New synthetic-profile checks cover a single contextual
return, one session-control pair, compact/desktop geometry, More disclosure,
manual run/pause across all tools and menu routes, visibility/native background,
Android Back, finish/return and non-overlapping viewing. Screenshots at 1280/800/390
were visually inspected. The older automatic-return/floating-clock scripts now
invoke the maintained owner-corrected suite; they no longer assert removed behavior.

Real Electron smoke passed, including native background cleanup during live
microphone capture while the same practice timer continues, score playback, export
and restart persistence. Final native packaging CI will be reported in the PR.
No device was upgraded, no release published, and no owner records modified. Physical
sleep/process eviction, Windows installer overwrite and real Android/hardware audio
remain unverified. Timer duration now follows learner intent rather than verified
foreground playing; neither tuning nor playback implies proficiency.

## React/TypeScript migration and Mac pilot — 2026-11-12

Based on main `8dad555` (PR #53). ADR 0008 manual timer intent is preserved:
background/tools release media independently, while explicit close/quit persists
a paused draft. This entry describes local uncommitted work, not a published release.

Restored Node 24.22.3/npm using a checksum-verified official ARM64 runtime.
Strict TypeScript, ESLint, 69 Node tests and 3 React Testing Library/Vitest tests
pass. The sanitized Vite build contains 31 inventoried assets with no course pack.
The complete browser suite passes 24 tests with one course-pack-only skip.
Synthetic fixtures cover old records/goals/watch/drafts and backup versions,
transactional recovery/conflicts, cross-window locking, optional finish inputs,
failed saves/retry/reload, duplicate saving and background events during commit.
Browser tests also cover manual clock intent, Android export/back/update adapters,
reduced-motion responsive layouts and tool capture cleanup. The 390×560 finish
screenshot was inspected: results scroll separately and save/return stay visible.

Unsigned ARM64 and Intel DMG/ZIP packages were generated successfully; both
packaged resource inventories pass verification. The actual packaged ARM64
executable passes Electron smoke using an isolated temporary synthetic profile:
sandbox/context isolation, offline score rendering/playback, microphone capture
cleanup, camera denial, native outbound allowlist, export, close/Dock activation,
paused-draft persistence and record persistence after restart. No owner's records
or installed application were opened or modified. Intel was packaged, not run.

Acceptance still pending: actual microphone/guitar accuracy and audio latency,
physical sleep/wake, installer launch and data-preserving overwrite on an M-series
Mac; Windows packaged execution/installer; Android APK compilation/device/export
picker and upgrade. This host has no Java runtime or Android SDK. The existing
Windows/Android CI gates and new Mac workflow are configured, but have not been
claimed as completed Actions runs. The excluded pinned course pack needs its own
content gate. Signing, notarization, store publication and automatic Mac updates
are outside this pilot. No release/tag was published.

React now owns application pages, forms, navigation and session subscription.
Remaining imperative notation/tuner/position surfaces are bounded adapters;
alphaTab is unchanged. Pure tuner analysis, metronome/count-in, storage and domain
models are TypeScript. This is not a claim that third-party notation code or every
specialized adapter has been rewritten in React.

Additional final checks pass: synthetic tuner capture/error/device-switch cases,
repository-subpath lazy alphaTab loading, count-in playback/cancellation with 3/4,
6/8 and speed changes, and `npm run android:sync`. Successful Capacitor sync only
establishes asset/plugin integration, not APK compilation or native-device acceptance.

### Owner-authorized local installation and Guitar Pro handoff

The owner requested installation on this Mac and direct opening in Guitar Pro.
The ARM64 application was installed in `/Applications/帅帅练琴屋.app`.
Desktop score export now uses a narrow IPC action to write a bounded GP payload
under the application's `score-cache` directory and open Guitar Pro 8 on macOS.
No URI handler or file association is registered. Web/Android keep file download.
Cached scores remain local and are not included in builds. The application bundle
was rebuilt for this follow-up; the earlier DMG/ZIP do not include this addition.
Installed handoff routing passes an isolated test with intercepted process launch
and synthetic bytes: cache path and `/usr/bin/open -a 'Guitar Pro 8'` arguments.
Actual Guitar Pro parsing/playback is not asserted by this test. The post-install
full smoke encountered a synthetic second-microphone-capture timeout; earlier
packaged smoke passed, but the post-install full run is not recorded as passing.

### Scheme C1 macOS Brilliant tactile studio refinement — 2026-11-15

Following owner approval of Scheme C1 (`mac-redesign-simulations.html`), updated the
React + TypeScript desktop/web workspace and focus stage:
- Desktop clients (`html[data-client="desktop"]` at `>= 761px`) use a 224 px left
  sidebar with `hiddenInset` macOS title-bar spacing, 3D royal-blue active navigation,
  and bottom-pinned update check; `.is-focusing` continues to hide `.app-header`.
- Restored inline SVG icon sprites, tactile 2 px panel borders and 3D button bevels,
  blueprint-grid lesson hero card (`.detail-hero`), source-backed prescription spec
  cards (`.prescription-specs`), 60-tick radial timer dial (`.timer-dial`), and
  inlay/fret-pill C-major 5-position fretboard SVG with bounded height.
- Verification: `tsc --noEmit`, `eslint frontend`, `vitest run` (3 passed), 68/69 Node
  unit tests pass (`tests/audio-score.test.mjs` requires local `ffmpeg` binary not
  installed in this environment), `npm run test:web` passes 28/29 Playwright E2E
  tests (1 course-pack-only skip) across `1440×900`, `1280×720`, `800×600`, `390×700`,
  and `390×560` viewports, and `npm run package:mac` builds and verifies both
  `mac-arm64` and `mac-x64` DMG/ZIP distributions (`0.5.0`).


### Live pitch and singing practice — 2026-11-17

The focus screen plots detected monophonic guitar or voice pitch locally using
microphone input. Pitch readings stay transient and do not populate session
results or proficiency. The tool releases capture separately from the manual
practice clock.

Type checking, frontend lint, five React tests, seven tuner unit tests and the
sanitized distribution inventory passed. Ten targeted Chromium checks passed
with synthetic audio and isolated profiles. They cover note changes, silence,
permission denial, viewport fit, capture cleanup and manual timing across tool
and lifecycle changes. Physical microphone and installed-device behavior were
outside these local checks.

### Installed update discovery and replacement — 2026-11-17

On macOS, an interrupted in-place update left the installed bundle without its
executable or Info.plist. The recovered 0.6.0 bundle opened at the existing
application path and its manual update check reported the current version.

The updater suite passed ten cases, including quiet startup checks, surfaced
installation failures, actual ZIP extraction and replacement on macOS, and
restoring the prior bundle after a simulated replacement or relaunch failure.
Twenty-two Chromium tests passed, including installed-layout versions, Android
bridge invocation, update draft persistence, and protected unfinished results.
A local Apple silicon package passed resource inventory and an isolated packaged
smoke with version display, offline score loading, and practice retained across
restart. The replacement test simulates the relaunch call. A live upgrade from
a public release and physical Windows and Android installers remain unverified.

### Persistent metronome, prominent timer return, and two-tier workspace IA — 2026-11-23

Refactored practice navigation and tool hosting around a two-tier information
architecture separating primary Focus views (`主视图`: `计时`, `乐谱`, `实时识音`,
`谱+识音`) from non-destructive utilities (`小工具`: inline `节拍器` bar, companion
`把位图`, non-modal Focus / modal Workspace `调音器`, and `课程资料` modal):

- **Metronome persistence and boundaries**: WebAudio metronome scheduling continues
  across primary Focus views, live BPM adjustments (`setBpm`), in-app route switches
  (via `#global-metro-bar` outside Focus), and background/visibility transitions.
  Standalone metronome usage without a running session draft records no `tempoUsage`,
  practice session, or proficiency evidence. Automatic metronome stop triggers remain
  scoped to explicit pause/finish/discard, `调音器` entry, `#score-play` audio start,
  external material launch, and page close.
- **Prominent timer recovery**: Non-timer Focus views surface the `#focus-back`
  (`← 返回计时`) button, the `计时` primary view button with live elapsed badge, and a
  clickable bottom `.passive-clock-btn` bar; off-Focus routes keep `#session-access`
  (`返回计时`) visible when a session is running.
- **Non-destructive score and multi-tool flows**: `ScoreHost` stays mounted across
  `乐谱` and `谱+识音` and while toggling `节拍器`, `把位图`, `调音器`, or
  `课程资料`; `谱+识音` + `节拍器` + `把位图` work simultaneously without stopping
  the manual session clock or losing loaded local scores.

**Verified checks after final code edits**:
- `npm run typecheck` (`tsc --noEmit`): passed (0 errors).
- `npm run lint` (`eslint frontend`): passed (0 errors).
- `npm run test:ui` (`vitest run`): passed 6/6 UI component and controller tests.
- `npm run build` + `node scripts/verify-distribution.mjs dist`: passed sanitized
  lightweight distribution build and asset verification (31 bundled assets).
- `npm run test:web` (Playwright against system Google Chrome): 37 passed, 1 skipped
  (`Lightweight CI excludes private course resources`) across `1440×900`, `1280×720`,
  `800×600`, `390×700`, and `390×560` viewports, plus screenshot inspection of desktop
  and narrow mobile layouts.
- `npm test` (`node --test tests/*.test.mjs`): 76/77 passed; `tests/audio-score.test.mjs`
  failed with `spawnSync ffmpeg ENOENT` because `ffmpeg` is not installed locally.

**Limits**:
- Earlier desktop validation before the final narrow-viewport CSS fix observed
  `npm run test:desktop` (`scripts/verify-desktop.mjs:48`) blocked at `desktop/main.cjs`'s
  intentional `win.isFocused()` microphone security guard when launched from a
  non-foreground macOS background shell (not bypassed), while a read-only Electron
  shell smoke confirmed zero `pageerror`s, standalone metronome playback, cross-route
  `#global-metro-bar`, Focus `乐谱` + `把位图`, and `#focus-back`.
- Physical microphone/speaker audio quality, native OS focus transitions in interactive
  desktop sessions, and physical Windows/Android devices remain outside local automated
  checks.


### Guitar Pro 8 course score playback repair — 2026-11-24

Compared all 96 original and repaired GP files. The notation and timing
sections match, and reimport preserves pitches, rhythm, tablature and staff
views, MIDI program and sync points. All 19 embedded backing files and every
non-GP course asset are byte-identical. The candidate pack verified all 343
course assets, and the local build verified all 374 distributed assets.

Four bundled-resource Chromium scenarios passed. P033, P026 and the P072
backing track produced nonzero audio samples in Chromium, and the app
downloaded the exact repaired GP bytes for each. Guitar Pro 8 listening
acceptance remains open. The repository lock identifies the repaired public
course pack for Pages and future native builds.

### Guitar Pro 8 low output on P034 — 2026-11-25

The installed v0.7.1 handoff copied the correct bundled P034-ex1 bytes.
Guitar Pro 8 showed standard tuning and enabled RSE, but a WAV export peaked at
−39.5 dBFS. Restoring the clean electric preset's factory amp and EQ produced
−16.3 dBFS in a second native export of the same 38.4 seconds, with export
normalization disabled. The new course pack changes only the effect chain in
all 96 GP files for this comparison. The higher output still did not reproduce
the expected pitches, so this intermediate pack was not published.

### Guitar Pro 8 pitched electric playback — 2026-11-25

Native WAV exports showed that string playback on P034-ex1 produced unpitched
attacks for notes without fret data. Removing the string-playback marker alone
from the clean electric preset produced the expected C4, D4 and E4 in the
first measure. Guitar Pro 8 recognized the same correction on P033 and kept
string playback enabled on P026. The candidate disables the marker for the 28
pitch-only scores. Notation, tempo, backing audio and source assets are preserved.


### Self-evident UI polish and hands-on QA pass — 2026-12-23

Hands-on interactive testing across desktop browser (1280×800), simulated macOS
client (1280×760), and mobile (390×844) identified layout regressions, CSS
specificity overrides, missing personal-goal visibility, duplicate save notices,
and explanatory small-print clutter. After refining the Workspace, Focus studio
(timer, metronome, score empty dropzone, realtime pitch stage, tuner, fretboard
reference), Finish card, Catalog, History/Charts, and unified dialogs:

- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run test:ui`: 6/6 Vitest UI tests passed.
- `npm run build`: built 31 sanitized assets (lightweight build, course media
  excluded).
- `npm run test:web` (Playwright with local Chrome across 1440/1280/800/768/390
  viewports): 37 passed, 1 skipped (bundled private-course-pack test skipped in
  lightweight build).
- `npm run test:desktop` (real Electron desktop smoke on macOS ARM64): passed
  offline UI, score playback, sandbox, microphone lifecycle, background cleanup,
  backup export, outbound links, and restart persistence.
- `npm test`: 76/77 Node tests passed; 1 test (`tests/audio-score.test.mjs`)
  failed because `ffmpeg` is not installed on this machine's PATH.

Limits: physical guitar/microphone acoustics, bundled private course-pack
assets, Android APK packaging, and Windows installer verification were not run
in this pass.

### Studio craft aesthetic elevation pass — 2026-12-24

A follow-up aesthetic craft pass elevated tonal depth, instrument typography,
bespoke stage artwork, Focus studio serenity, fretboard/tuner/pitch visuals,
gallery-grade history charts, and progressive CSS Anchor Positioning motion
while preserving Brilliant Tactile Studio light styling, ADR 0007/0008
invariants, and zero explanatory clutter:

- Fixed a real ordering bug in `Workspace` where exercise-row proficiency badges
  read the oldest matching log instead of sorting via `activeLogs()`.
- Scoped header `backdrop-filter` to `>= 761px` so mobile fixed bottom
  navigation is never trapped inside a header containing block.
- Updated `docs/images/` showcase captures (`practice-workspace.png`,
  `desktop-client.png`, `focus-studio.png`, `tuner.png`, `pitch-stage.png`) from
  clean fresh profiles plus clearly labeled synthetic QA chart captures
  (`history-review-synthetic.png`, `history-charts-synthetic.png`), documented
  in `docs/images/README.md`.
- `npm run typecheck`, `npm run lint`, `npm run test:ui` (6/6), and
  `npm run build` (31 sanitized assets): passed.
- `npm run test:web` (Playwright with local Chrome across 1440/1280/800/768/390
  viewports): 37 passed, 1 skipped (bundled private-course-pack test skipped in
  lightweight build).
- `npm run test:desktop` (real Electron desktop smoke on macOS ARM64): passed.
- `npm test`: 76/77 Node tests passed; 1 test (`tests/audio-score.test.mjs`)
  failed because `ffmpeg` is not installed on this machine's PATH.

Limits: physical guitar/microphone acoustics, bundled private course-pack
assets, Android APK packaging, and Windows installer verification were not run
in this pass.
