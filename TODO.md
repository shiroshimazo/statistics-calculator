# Statistics Calculator Roadmap

Implementation is checkpointed. Complete one TODO, run its acceptance checks, and
stop. The user reviews, commits, and pushes the checkpoint before sending
`continue`.

## TODO 1 — Project foundation

- [x] Add this tracked implementation roadmap.
- [x] Install Geist Pixel and the unit/component testing dependencies.
- [x] Configure Vitest, React Testing Library, and npm test scripts.
- [x] Pin Turbopack's root to this project so the parent lockfile is not selected.
- [x] Pass `npm test`, `npm run lint`, and `npm run build` without the workspace-root warning.

## TODO 2 — Design system, shell, and routing

- [x] Replace the starter UI and empty placeholder files with valid App Router pages.
- [x] Add `/`, `/ungrouped-data`, and `/grouped-data` routes.
- [x] Implement the DESIGN.md typography, tokens, sidebar, mobile navigation, footer, metadata, and app icon.
- [x] Verify keyboard navigation and responsive layouts at 375px and desktop widths.

## TODO 3 — Ungrouped statistics engine

- [x] Parse and validate comma, whitespace, and newline-separated finite numbers.
- [x] Calculate mean, median, mode, range, quartiles, population/sample variance, and standard deviation.
- [x] Return structured beginner-friendly calculation steps.
- [x] Cover valid, edge, and invalid inputs with unit tests.

## TODO 4 — Ungrouped calculator UI

- [ ] Build input, variance selector, example, calculate, reset, copy, and CSV actions.
- [ ] Show result summaries and selectable step-by-step explanations.
- [ ] Add accessible error handling, focus management, and live result announcements.
- [ ] Cover the workflow with component tests.

## TODO 5 — Grouped statistics engine

- [ ] Validate ordered, contiguous, non-overlapping, equal-width continuous classes.
- [ ] Calculate the derived frequency table and all agreed grouped estimates.
- [ ] Handle modal ties, invalid totals, and sample-size failures explicitly.
- [ ] Cover formulas and validation with unit tests.

## TODO 6 — Grouped calculator UI

- [ ] Build the editable class-row table and all calculator actions.
- [ ] Show derived columns, estimate labels, summaries, and formula substitutions.
- [ ] Make the table intentionally usable on small screens.
- [ ] Cover the workflow with component tests.

## TODO 7 — Histograms and data visualization

- [ ] Add dependency-free responsive SVG histograms for both calculator types.
- [ ] Provide direct values, text summaries, and accessible table alternatives.
- [ ] Handle empty, constant, decimal, large, and responsive datasets.

## TODO 8 — Accessibility and reliability audit

- [ ] Audit contrast, focus, semantics, touch targets, keyboard use, and reduced motion.
- [ ] Add accessible not-found and global error recovery pages.
- [ ] Add Playwright end-to-end coverage for navigation and both calculators.
- [ ] Verify 375px, 768px, 1024px, and 1440px layouts without page overflow.

## TODO 9 — Documentation and production completion

- [ ] Replace the starter README with project, formula, convention, and usage documentation.
- [ ] Add route metadata and remove unused starter assets.
- [ ] Run the full lint, unit, component, end-to-end, TypeScript, and production-build audit.
- [ ] Confirm every agreed requirement is implemented and mark the roadmap complete.
