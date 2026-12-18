# CircuitBench

**CircuitBench** is an electrical-engineering fieldbook and interactive study workbench. The current `main` branch contains a TypeScript/React web application built with the Next.js-compatible Vinext toolchain.

This README documents the implementation present in the repository. It does not describe planned features or older Android/Windows packages that are not currently tracked in `main`.

## Current application

The application includes the following routes and tools:

| Area | Route | What is implemented |
|---|---|---|
| Home and first-order RC bench | `/` | Adjustable resistance and capacitance, presets, time-constant and cutoff calculations, step response, frequency response and pulse animation. |
| Circuit lab | `/circuit-lab` | Interactive first- and second-order circuit models, component controls, schematics, response plots and analysis. |
| RLC simulator | `/rlc-lab` | RLC response simulation with component and damping controls. |
| Bode analyzer | Home page, Bode section | Direct transfer-function entry and derivation from signal transforms or a differential equation; magnitude/phase plots, factor contributions, frequency cursor, analysis details and saved examples. |
| Transform analyzer | `/transforms` | Fourier series and transform tools, Laplace and inverse-Laplace analysis, Z-transform and discrete Fourier tools, with worked results and plots. |
| Convolution | `/convolution` | Interactive convolution analysis and visualization. |
| Practice | `/practice` | Engineering practice questions. |
| Multisim guide | `/multisim` | Guidance for working with NI Multisim. |
| Study notes | `/study-notes` | Topic notes covering Bode plots, frequency response, Laplace, phasors, resonance, transients, two-port networks, filters and related topics. |
| Course materials | `/course-materials` | A bookshelf for the supplied Network Theory documents and ELE2122 Tutorial 3 questions and solutions. |

The Bode and circuit tools use analytical/numerical models implemented in the application. **They are not a SPICE engine and do not execute NI Multisim simulations.** Multisim is a separate desktop application; the in-app Multisim section is a guide.

## Engineering implementation

Important implementation modules include:

- `lib/bode.ts` and `lib/bode-asymptotes.ts` — transfer-function parsing, Bode calculations and factor/asymptote contributions.
- `lib/analysis.ts` — analytical transform support used by the Bode workflow.
- `lib/transforms.ts` — transform calculations and worked results.
- `lib/convolution.ts` — convolution calculations.
- `lib/circuits.ts` and `lib/rlc-simulator.ts` — circuit response and RLC simulation models.
- `app/engineering-plot.tsx`, `app/engineering-schematic.tsx` and `app/engineering-export.tsx` — shared engineering visualization, schematic and export components.
- `app/course-materials/materials.json` — course-document catalogue.
- `public/course/` — PDFs and selected lecture-page images currently tracked in the repository.

## Course documents

The current catalogue contains eight documents:

1. Network Theory lecture notes.
2. Damping and transient response.
3. Laplace transforms.
4. Frequency response.
5. Fourier series and transforms.
6. Magnetic coupling and networks.
7. ELE2122 Tutorial 3 questions.
8. ELE2122 Tutorial 3 solutions.

The catalogue records document titles, page counts and file sizes. These files are currently included under `public/course/`; they are not Drive-linked in this branch.

## Appearance and responsive behavior

The current tracked stylesheet is `app/globals.css`. It defines the application's visual system and responsive layouts, including a mobile layout. The root layout registers the PWA service worker and supplies the web-app manifest.

Do not assume that settings for multiple accent colours, selectable interface densities, light/dark/system themes, a recent-activity dashboard, a collapsible desktop sidebar or mobile bottom navigation are implemented: those features are not established by the current tracked application files.

## Web app and offline behavior

The repository includes:

- `public/manifest.webmanifest` — install metadata for supported browsers.
- `components/pwa-register.tsx` — service-worker registration.
- `public/sw.js` — a service worker that precaches the app shell and caches same-origin GET responses as they are requested.

This is a web/PWA implementation. The service worker's cache strategy does **not** establish that every route, document or feature is available offline on a fresh installation. Test offline behavior on the target browser and device before making offline-availability claims.

## Development setup

### Requirements

- Node.js **22.13.0 or later** (declared in `package.json`).
- npm.
- A supported desktop browser for local development and manual UI checks.

### Install and run

From the repository root:

```bash
npm run install:ci
npm run dev
```

Open the local URL printed by the development server.

### Build and lint

```bash
npm run build
npm run lint
```

The build command runs the repository's Vinext framework wrapper. The lint command runs ESLint. The repository's installer wrapper is intentional; use `npm run install:ci` rather than substituting a bare `npm ci`.

### Engineering regression checks

Run the existing numerical regression checks with:

```bash
node tests/engineering-checks.cjs
```

The test script exercises Fourier and inverse-transform examples, parser safety, RLC response cases, passive-energy decay, convolution and KaTeX rendering. It uses esbuild and the installed project dependencies.

There is currently **no** `npm run verify` script in the current branch's `package.json`. Some historical Android 1.1.x reports refer to `npm run verify` in their separate archived source tree; that command is not available in this repository checkout.

## Repository structure

```text
app/          Application routes and page-level components
components/   Shared UI components
lib/          Engineering calculations and simulation models
public/       Static assets, PWA files and course documents
tests/        Engineering regression checks
scripts/      Build, environment and development helpers
docs/         Engineering implementation standards
```

## Previous Android 1.1.x releases — development history

The project also has earlier Android release records in the owner's ChatGPT Library. These are historical release reports for a separate Android-capable source archive, not evidence that the corresponding native project is present in the current GitHub `main` branch.

### 1.1.0 — 14 November 2026

The release report records:
- KaTeX-based mathematical rendering and an offline MathLive mathematical editor.
- The navy welcome experience and persistent Light, Dark and System Default appearance settings.
- A three-dot navigation menu, programme/year/semester/course navigation, 63 supplied Electrical Engineering curriculum entries, and editable course/notes structures for the other two programmes.
- PDF import, an offline PDF.js reader, page navigation, zoom, search, and Android file-picker support.
- 15 bundled PDFs, 42 lecture figures, and 38 verified Drive course-folder links.
- RC, RL, RLC, Bode, transform, convolution, study-note and export tools.

The 1.1.0 report records successful TypeScript/web and Android debug builds, APK signing and asset checks, numerical checks, and Chromium browser checks. It explicitly says physical Android startup, airplane-mode relaunch, native file-picker/clipboard/print and system-bar behavior were not device-tested. It was a test APK, not a Play Store release.

### 1.1.2 — 15 November 2026

The release report records:
- A single navy welcome screen and programme-to-course navigation with back-state preservation.
- A local PDF reader with continuous pages, zoom, text search, retry and remembered reading position; 21 bundled PDFs and 42 figures.
- MathLive keyboard cleanup and improved exact mathematical formatting.
- Larger Bode plots with collapsible legends, pinch zoom, pan and fullscreen.
- Improved transform derivations and supported exact inverse-Laplace examples.

The report records successful TypeScript and production builds, mathematical regression checks, Chromium browser tests, PDF first-page checks and Android debug compilation/signing checks. It also explicitly notes that no physical Android device or emulator was available for native interaction testing.

### 1.1.3 — 15 November 2026

The release report records a document-packaging change:
- 13 documents with verified Drive URLs were moved to external Google Drive open/download links.
- Eight original PDFs remained bundled.
- Calculators, study notes, 42 figures, the eight retained PDFs and user-imported PDFs remained available offline.
- The reported APK size fell from 205.2 MiB to 30.8 MiB (85.0%).

The report records successful TypeScript and production builds, asset checks and browser checks. Native Android compilation, signing and package checks were performed, but physical installation and external-app launching were not tested.

These 1.1.x reports are useful historical implementation and QA records. Their test results apply to the archived Android source/builds described in those reports; they must not be attributed to the current GitHub web branch without re-running the relevant checks.

## Platform and release status

The current `main` branch is the web application described above. It contains a PWA manifest and service worker, but the repository tree does not currently contain the Android Studio project used for the historical 1.1.x APKs, or a `desktop/` Windows WebView2 project.

The Android 1.1.0–1.1.3 reports document real earlier APK builds, but their source archives and Android project are not included in this current branch. The current branch therefore cannot be assumed to reproduce those APKs. No Windows EXE/installer build is documented in those Android reports, and no native Windows desktop project is present here. This README makes no claim that a native Android APK or Windows executable can be built from the current branch.


## Version lineage and available release artifacts

The project has progressed beyond the historical 1.1.x Android reports. The latest Android package artifacts located in the owner's project files are named:

- `CircuitBench-1.2.2-Android-test.apk` — approximately 30.18 MiB.
- `CircuitBench-1.2.2-Android-sidebySide.apk` — approximately 30.18 MiB.

Both APK files are present in the project archive, but their existence and filenames alone do not establish physical-device installation, runtime acceptance or Play Store readiness. No matching 1.2.2 Android source archive or complete 1.2.2 QA report was located during this audit.

A separate `CircuitBench-Android-Source.zip` is available (approximately 46.76 MiB). Inspection of its internal `android/app/build.gradle` identifies **versionName 1.0.1 / versionCode 2**, and its package metadata also says 1.0.0. It is an older source snapshot, not the matching source for the 1.2.2 APKs. Its own testing notes say physical-device acceptance was still pending. It must not be represented as the 1.2.2 source.

The latest Windows executable previously recorded in the project history is **1.2.1**; an updated 1.2.2 Windows executable was not located. Therefore the platform artifact record is:

| Platform / artifact | Latest evidence located | Status |
|---|---|---|
| Hosted web source | Current `main` source updated 18 December 2026 | Tracked in this repository; package metadata remains `0.1.0`, so do not infer a 1.2.2 release number from it. |
| Android APK | Two files named 1.2.2 located | Artifact files exist; physical-device acceptance and matching source not established by this audit. |
| Android source | Archive inspected; internal Gradle version 1.0.1 | Available, but stale relative to the 1.2.2 APKs. |
| Windows executable | 1.2.1 previously recorded | No 1.2.2 Windows build located. |

**Versioning rule:** 1.2.2 is a real Android artifact milestone, but the web source, Android source archive, Android APKs and Windows executable are not currently demonstrated to be one synchronized, reproducible 1.2.2 release. Keep their version labels separate until the corresponding source and build outputs are reconciled and verified.

The Android APKs and older source archive are retained as project artifacts rather than committed into the web source tree. Large binary release files should be distributed as GitHub Release assets (or another controlled artifact store), not mixed into the source-code history. The current repository's `main` branch remains the latest web source snapshot.

## Verification boundaries

A source-code review can confirm that files and implementation paths exist; it cannot by itself prove that every interface works on every device. Before a release, run the build and regression checks above, then manually test:

- Each route on desktop and a narrow mobile viewport.
- Circuit inputs, presets, plots and numerical outputs.
- Bode transfer-function parsing, factor toggles, cursor readouts and exports.
- Transform modes, domain/convergence handling and plotted results.
- RLC damping cases and convolution examples.
- PDF opening and downloading.
- PWA installation and offline behavior after a fresh install and after previously visited pages have been cached.

Record the tested browser/device, commands, results and any known limitations in the release notes. Do not describe an unperformed device test as passed.
