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
npm ci
npm run dev
```

Open the local URL printed by the development server.

### Build and lint

```bash
npm run build
npm run lint
```

The build command runs the repository's Vinext framework wrapper. The lint command runs ESLint.

### Engineering regression checks

Run the existing numerical regression checks with:

```bash
node tests/engineering-checks.cjs
```

The test script exercises Fourier and inverse-transform examples, parser safety, RLC response cases, passive-energy decay, convolution and KaTeX rendering. It uses esbuild and the installed project dependencies.

There is currently **no** `npm run verify` script in `package.json`. Do not use that command unless a future commit adds it.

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

## Platform and release status

The current `main` branch is the web application described above. It contains a PWA manifest and service worker, but the repository tree does not currently contain an `android/` Android Studio project or a `desktop/` Windows WebView2 project.

Accordingly, this README makes no claim that a native Android APK, Windows executable, signed release package or Play Store submission can be built from this branch. Those deliverables require their platform projects, build configuration and release verification to be present in the repository.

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
