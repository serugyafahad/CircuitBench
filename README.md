# CircuitBench 1.2.1

Open Settings → Appearance & Layout for five accent colours and three interface densities. Sky Blue is the default. Automatic density adapts to the device, and Restore Defaults resets only appearance and layout preferences.

# CircuitBench 1.2.0

The workspace now has a dashboard with recent activity, a collapsible desktop sidebar, mobile bottom navigation, and a searchable document library. The PDF reader adds fitted views and fullscreen controls. Windows, Android, and the website share the responsive light, dark, and system themes.

# CircuitBench 1.1.9

The Windows executable opens the workbench in its own window. It uses Microsoft's WebView2 Runtime to render the bundled workbench directly and can work offline once that runtime is available. External links open in the default browser. See [desktop/README.md](desktop/README.md) for details and rebuild instructions.

# CircuitBench 1.1.8

The magnitude and phase charts fit their available width at 100% zoom. They recalculate their geometry on resize and in fullscreen. Zoom in to pan and use Reset view to fit again. The Windows launcher serves bundled files on the same loopback address as 1.1.7. Close the previous launcher before opening the updated executable.

# CircuitBench 1.1.7

The Bode analyser identifies every magnitude and phase trace with a matching line pattern, factor name and value at the frequency cursor. Factor buttons toggle visibility in both plots. The legend stays visible in fullscreen, and PDF, SVG and image exports use the same patterns.

- Browser build: run `npm ci` then `npm run build:web`. Host `dist` at the root of an HTTPS site. The manifest and service worker support installation and offline use after an initial visit. Open bundled PDFs online once to cache them.
- Android build: run `npm run build`, then assemble debug with the Android SDK. Set `CB_ANDROID_PREVIEW=1` to use the separate CircuitBench Preview package. The Android test APK installs alongside older versions and has its own local data.
- Windows build: see [desktop/README.md](desktop/README.md). The self-contained x64 executable opens the embedded workbench in the default browser on a loopback address.

# CircuitBench 1.1.6

Open **Transform analyser → Solve from formula tables** to select any of the 37 Laplace or 15 Fourier entries from the supplied one-page tables. Choose forward or inverse, select a row, then enter its parameters. The solution shows the matching formula, working, convergence or distribution conditions, and a substituted result. Concrete signals get time-domain and spectrum plots. Impulse stems show weight. The principal-value and finite-part curves show the ordinary values away from the singular point.

General rules involving an unspecified signal or initial values retain those quantities symbolically. For those rules, the table gives the derivation and symbolic result, with no graph until a concrete function is available. The existing free-form expression interface retains its prior recognition and numerical fallback behavior.

## Test build

Set `CB_SIDE_BY_SIDE=1` for the Android debug build to install under the **CircuitBench Formulas** app name without replacing the older app. This separate app has its own saved data. Leave that environment variable unset for the original application ID, and use the original signing key for an in-place update.

Run `npm ci`, `npm run build`, and `npm run verify` before assembling. Run `node --import tsx scripts/transform-table.test.ts` to check catalog coverage, TeX rendering, domain checks and sample plot values.

# CircuitBench 1.1.5

Laplace analysis now derives exact results for constants, real exponentials and exponentially scaled sinusoids. It shows Euler expansion, integration, complex fraction simplification, the region of convergence and an example complex evaluation. The spectra use the exact result where the transform converges. Other Laplace inputs use labeled finite-window estimates with actual midpoint working.

# CircuitBench 1.1.4

Fixed missing square-root symbols in worked equations. A chart sizing rule was overriding the height of KaTeX radicals. The inverse Laplace example `1/(s^2+10)` now displays `sqrt(10)` in the frequency and final answer.

# CircuitBench 1.1.3 — smaller APK

13 documents now use Drive links; eight supplied PDFs remain offline pending verified links. See [RELEASE-1.1.3.md](RELEASE-1.1.3.md) for details and tests. Earlier release notes below describe older builds.

# CircuitBench 1.1.2 — offline Android edition

See [RELEASE-1.1.2.md](RELEASE-1.1.2.md) for current changes, tests, installation and limitations. This version bundles **21 PDFs and 42 figures**. The notes below describe earlier releases.

# CircuitBench 1.1.0 — Android upgrade

See [UPGRADE-REPORT.md](UPGRADE-REPORT.md) for installation, feature changes, PDF inventory, test results and remaining limits. The original source and prior APK were preserved.

# CircuitBench Android — offline edition

This is an Android Studio project, not an APK and not a published Play Store listing.

The app bundles the current CircuitBench calculators, notes, 42 lecture images and eight original PDFs. All core pages use local assets whether the device is online or offline. No login, first-run download, browser cache or service worker is required. External web links open in the user's browser. Content updates require a new app version; the app does not silently download executable web code.

## Bench update

The home bench now has Capacitance (RC) and Inductance (RL) buttons. Resistance remains adjustable in both modes. RC measures output across C and uses tau = RC; RL measures output across R and uses tau = L/R. Switching keeps the entered component values. The schematic, presets, step/pulse curves, cutoff plot and teaching notes update together. Five numerical regression tests pass (`node --experimental-strip-types --test scripts/first-order.test.mjs`).

## Included

- Circuit lab, RC/RL/RLC explorer, Bode analyzer, Fourier/Laplace/Z transform tools, convolution, practice and Multisim guidance from the existing CircuitBench implementation.
- 27 routes, 10 topic guides and six course notebook sections.
- Eight PDFs with a native offline page reader, including source-page navigation.
- Android document-save dialog for PDF, PNG, SVG, CSV and model JSON exports; image clipboard and system printing integration.
- Local saved models. No ads, analytics, account system, backend or INTERNET permission.

The numerical tools keep their existing capabilities and limitations; this conversion does not add actual SPICE or Multisim execution.

## Build in Android Studio

1. Install Android Studio from https://developer.android.com/studio and review/accept its SDK licenses yourself.
2. Open the `android` directory. Install Android SDK 36 and Build Tools 35.0.0 when prompted. Use JDK 17 or 21 and Gradle 8.13. The project pins Android Gradle Plugin 8.13.2.
3. The bundled web assets are already built in `android/app/src/main/assets/www`. You do not need Node to build this exact snapshot.
4. Build > Build App Bundle(s) / APK(s) > Build APK(s) for a debug installation, or Generate Signed Bundle / APK for release. Choose AAB for Google Play.
5. Test a fresh installation in airplane mode before signing the release. See TESTING.md.

The official Gradle 8.13 wrapper is included. From the android directory, run `./gradlew assembleDebug` on Linux/macOS or `gradlew.bat assembleDebug` on Windows after installing and licensing the SDK.

## Edit/rebuild the web tools

From this directory run `npm ci`, `npm run build`, then `npm run verify`. `npm run dev` previews the web UI; native PDF and save/share behavior requires Android. The web router uses client rendering directly rather than the server rendering used by the hosted site.

## Signing and Google Play

The provisional package ID is `ug.circuitbench.app`. Confirm ownership/availability before the first Play upload; it cannot be changed for an existing listing. Increment versionCode for each upload. Never share signing passwords or keystores in chat or commit them.

Android Studio can create your upload key. Alternatively the release build reads CB_KEYSTORE, CB_STORE_PASSWORD, CB_KEY_ALIAS and CB_KEY_PASSWORD from the local environment. No signing key is included.

Before publication: finish device tests, create/verify your Play Console developer account, configure Play App Signing, complete the store listing, content rating, Data safety, privacy policy and required testing track. Google reviews the app; this package does not guarantee approval. Some personal accounts require a closed test with 12 testers continuously opted in for 14 days.

The embedded lecture PDFs and figures retain their authors' rights. Confirm permission to distribute those documents publicly before publishing this edition; personal study access alone does not establish redistribution rights. Keep the complete personal build private until this is resolved.

## Current verification limits

The web build, TypeScript checks and offline asset integrity pass. Browser checks confirmed the RC preset (0.1 ms / 1590 Hz), RLC damping changes (ζ = 1 at R = 200 Ω, L = 0.1 H, C = 10 µF), bookshelf navigation and the Laplace course notebook. The SDK licenses were accepted with user authorization. Java compilation and assembleDebug pass. The companion CircuitBench-1.0.0-test.apk is debug-signed, and apksigner verifies its v2 signature. All 59 bundled web files match their source bytes, including eight PDFs. Emulator/phone tests, release AAB generation and Play submission have NOT been completed. Do not describe this project as device-tested or Play-ready.

## Version 1.0.1 — offline formula rendering

Equations now use KaTeX HTML layout with accessible MathML and bundled local fonts. This fixes raw TeX display in Android WebViews without MathML support. Build, TypeScript, offline asset checks, fraction markup and 19 local WOFF2 font references pass. Version code 2 uses the same test signing certificate as 1.0.0. Device visual verification remains pending.
