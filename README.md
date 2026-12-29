# Prism Peg Puzzle Lab

![Original prism engraving](site/art/prism.svg)

An independent silent optical-workshop puzzle, with a real 25-socket board and three authored solvable specimens. Inspired conceptually by the 2025 Global Game Jam theme **Bubble**; no participation, official association, third-party game source, imported artwork or music is claimed. See [provenance](docs/PROVENANCE.md).

## How to play

Choose a specimen, select an occupied socket and then a vacant marked legal landing exactly two sockets away in the same row or column. The intervening peg must be present and is removed. Continue until precisely one peg remains on the engraved target. Undo restores the exact previous plate and its selection. Reset restores the authored opening layout. Illegal movements do not change history.

| Specimen | Initial pegs | Target | Winning sequences |
| --- | ---: | --- | ---: |
| Aurora Lens | 6 | R3 C3 | 4 |
| Cobalt Gate | 8 | R1 C5 | 5 |
| Ember Prism | 10 | R5 C1 | 622 |

Each legal jump reduces the peg count by one, so any winning sequence requires respectively 5, 7 or 9 jumps. Counts enumerate the ordered winning sequences, not solutions modulo symmetry.

## Architecture

```text
Native button / keyboard / touch
            |
        select peg
            |
     legal(board, from, to) --- rejected --> unchanged receipt
            |
      jump / save history
            |
    board + target + state
       |             |
  live receipt    undo/reset
```

- `site/model.mjs`: pure legal/jump/phase functions and private state machine
- `site/app.mjs`: native controls, roving focus and status readouts
- `site/art/prism.svg`: original engraved geometric study
- `site/style.css`: brass and enamel socket material with reduced-motion support
- `tests/model.test.mjs`: independent finite legal-move oracle, authored playthroughs and recovery
- `tests/browser.cjs`: actual native pointer/touch/keyboard journeys at 1280, 768, 390 and 320 widths, both motion preferences
- `.github/workflows`: pinned verify-before-deploy and CodeQL workflows

## Local use

Serve the `site` directory through a static web server that sends JavaScript modules with a JavaScript MIME type. No runtime packages, external requests, sign-in, persistent storage, or API keys are needed. Node 24 is used for the test workflow. Run `npm test`; the browser fixture additionally needs the pinned test-only Playwright version and an existing Chrome executable as documented in [testing](docs/TESTING.md).

[Model contract](docs/MODEL.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Support](SUPPORT.md)

## Verification status

The candidate's pure model has been exercised in an isolated JavaScript runtime against 2,560,000 independent ordered-pair checks covering 4,096 bounded board masks. Three winning sequence counts and three authored witness paths matched. [GitHub Pages and the eight native browser journeys passed](https://github.com/brajesh31-dev/prism-peg-puzzle-lab/actions/runs/52448326563) on 29 December 2026, as did [CodeQL](https://github.com/brajesh31-dev/prism-peg-puzzle-lab/actions/runs/52448326514). The [live puzzle](https://brajesh31-dev.github.io/prism-peg-puzzle-lab/) was independently played through all five Aurora jumps: keyboard selection and Escape worked, the final single peg occupied the target, Undo and Reset restored state, and an illegal Cobalt jump did not mutate the board. See the [verification record](docs/TESTING.md). No license, package or release publication is included.

## Code scanning coverage clarification

The final earlier [CodeQL run](https://github.com/brajesh31-dev/prism-peg-puzzle-lab/actions/runs/52448684994) completed, but its JavaScript extraction log reported 1 of 1 files scanned while the source tree held four JavaScript files. The earlier result therefore does not establish whole-source coverage. The documented [CodeQL 2.24 extractor setting](https://codeql.github.com/docs/codeql-overview/codeql-changelog/codeql-cli-2.24.0/) and formatting-only source/test changes request analysis of all JavaScript files without altering model behavior or weakening tests. The expanded scan was subsequently verified on 29 December 2026: [CodeQL run 52466529116](https://github.com/brajesh31-dev/prism-peg-puzzle-lab/actions/runs/52466529116) passed at `14aeefe10a6ebc3c48c55e12d108e2a3532d2959`. Its actual log reported 4 of 4 JavaScript files, 2 of 2 Actions files and 1 of 1 HTML files scanned, with successful result upload. [Pages and browser run 52466529103](https://github.com/brajesh31-dev/prism-peg-puzzle-lab/actions/runs/52466529103) also passed at that commit. GitHub's code-scanning list showed zero open alerts after the expanded scan; this is point-in-time evidence, not a guarantee of perfect security.
