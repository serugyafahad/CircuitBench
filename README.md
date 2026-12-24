# CircuitBench

**CircuitBench** is an electrical-engineering fieldbook and interactive study workbench. The current `main` branch contains a TypeScript/React web application built with the Next.js-compatible Vinext toolchain.

This README documents the implementation present in the repository. It does not describe planned features or older Android/Windows packages that are not currently tracked in `main`.

![CircuitBench application icon](public/app-icon.svg)

The icon is the current application identity. Screenshots of the live interface will be added after capturing and verifying the current `main` build.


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


## Version lineage and recovered 1.2.2 source

The owner’s Library contains the matching **`CircuitBench-Upgrade-Source.zip`** archive, dated 20 November 2026. Its ZIP integrity check passed and it contains 776 entries, including the Android Studio project, Windows desktop source, web application source, release notes and test records.

The archive's Android Gradle configuration declares:

- Application ID: `ug.circuitbench.app`
- `versionName '1.2.2'`
- `versionCode 15`
- Minimum SDK 26; target SDK 36; compile SDK 36.

The archive includes `RELEASE-1.2.2.md`, which records the 1.2.2 web/engineering changes and verification. It reports successful TypeScript and production web builds, numerical regression checks, desktop-browser interaction checks and an offline service-worker test. It also explicitly records that Android packaging was blocked by Gradle distribution/dependency access and the missing SDK/device environment, while Windows packaging was blocked by the missing Go compiler and module cache. **That report says no new APK or EXE was produced during that verification run.** Physical Android and Windows acceptance were not completed.

Two separate Library artifacts are named `CircuitBench-1.2.2-Android-test.apk` and `CircuitBench-1.2.2-Android-sidebySide.apk`. Both APK ZIP containers pass an integrity check and contain the expected packaged web assets. Their filenames and ZIP integrity do not independently prove APK signature validity, successful installation, runtime behavior or physical-device acceptance; those checks remain to be reconciled with the build records.

### Platform source and artifact status

| Platform | Recovered source / artifact | Verification boundary |
|---|---|---|
| Web | Current GitHub `main` contains the hosted web application. The recovered 1.2.2 archive also contains the corresponding portable web source. | The current GitHub web branch and the recovered Android/desktop source archive are distinct source snapshots. |
| Android | The recovered archive contains `android/` and declares version 1.2.2 / code 15. Two separately stored APKs are named 1.2.2. | The archive's release report says its own native packaging was blocked. The separately stored APKs need signature, manifest/version, asset and installation checks before claiming a reproducible 1.2.2 release. |
| Windows | The recovered archive contains `desktop/`, Go/WebView2 source, build instructions and tests. Its README describes the Windows desktop app. | The 1.2.2 report says the EXE build was blocked by the missing Go toolchain/module cache. A matching 1.2.2 EXE was not located. |
| Older Android source archive | `CircuitBench-Android-Source.zip` is an earlier snapshot whose Gradle configuration declares version 1.0.1 / code 2. | Superseded for 1.2.2 source recovery; do not use it as the 1.2.2 source. |

**Versioning conclusion:** 1.2.2 is represented by a matching source archive and two separately stored APK artifacts. The source archive's own report does not claim those APKs were built in that run, and it does not report a successful Windows EXE build. Keep those distinctions explicit until the APKs are cryptographically inspected and installed, and the Windows executable is rebuilt and tested.

The 776-entry source archive and APK binaries are retained in the owner's Library. They are not yet mirrored into this GitHub repository. Large binary artifacts should be published as GitHub Release assets or Git LFS rather than added to ordinary source history. The current `main` branch therefore remains the web source snapshot described above; it does not yet contain the recovered `android/` and `desktop/` directories.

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

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md) for development and engineering review standards, and [SECURITY.md](SECURITY.md) for private vulnerability reporting guidance.

## Licensing and course-material rights

There is currently no `LICENSE` file at the repository root. Do not assume that the application source is licensed for redistribution, modification or commercial reuse. The course PDFs and images may have separate rights and must be reviewed independently before redistribution. A project licence must be selected deliberately before publishing reusable source releases.

## Continuous verification

GitHub Actions runs the reproducible dependency install, production build and engineering regression checks in [`.github/workflows/quality.yml`](.github/workflows/quality.yml). The regression suite checks selected Fourier/Laplace/Z-transform cases, inverse transforms, RLC response, convolution and expression-parser safety.

Repository-wide ESLint currently reports pre-existing findings; it is intentionally not represented as a passing CI gate. Track cleanup in [issue #3](https://github.com/serugyafahad/CircuitBench/issues/3). The numerical regression suite is not a substitute for browser, mobile-layout or real-device acceptance testing.
