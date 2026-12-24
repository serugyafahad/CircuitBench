# Contributing to CircuitBench

CircuitBench is an electrical-engineering study and analysis workbench. Contributions should improve engineering correctness, clarity of instruction, accessibility or reliability without overstating what the application simulates.

## Before changing code

1. Read the current [README](README.md) and the relevant implementation notes under `docs/`.
2. Confirm the target route, calculation module or visualization component in the current web application. Do not assume older Android or Windows source archives are part of the current `main` branch.
3. Keep numerical models separate from presentation components where practical.
4. Preserve units, sign conventions, domain assumptions and limitations in user-facing explanations.

## Development checks

Use the repository's documented setup:

```bash
npm run install:ci
npm run lint
npm run build
node tests/engineering-checks.cjs
```

The project intentionally uses its `install:ci` wrapper. Do not replace it with a bare `npm ci` unless the repository's package scripts are changed and verified.

## Engineering expectations

- Add known-answer regression cases for calculation changes.
- Test edge cases: zero or limiting values, invalid expressions, unsupported domains and numerical stability.
- Keep plots, schematics and displayed equations consistent with the underlying model.
- Never describe an analytical model as SPICE or Multisim execution.
- Treat offline/PWA behavior as a tested property, not an assumption.
- Do not bundle course documents or third-party assets without checking their redistribution rights.

## Pull request checklist

- [ ] The change has a clear user or engineering purpose.
- [ ] Relevant lint, build and numerical checks pass.
- [ ] New calculations include reference cases and units.
- [ ] UI changes are checked at desktop and narrow mobile widths.
- [ ] Limitations and test evidence are documented.
- [ ] No secrets, private course material or unlicensed assets are included.

Keep changes focused and reviewable. A passing build does not by itself prove engineering correctness or device acceptance.
