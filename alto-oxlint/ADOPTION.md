# Quality standard adoption

`fitchmultz/pi-calculator` adopts the [Strict Oxlint and Oxfmt Engineering Standard v5.8](https://fitchhub.com/standards/oxlint-oxfmt/v5.8.md).

## Tools and runtimes

- Node.js 24.22.3 or later on 24.x, or 26.13.1 or later. Pi 1.7.0 is the development and runtime floor.
- npm owns `package.json` dependency resolution and `package-lock.json` (lockfile version 3).
- Oxlint 1.96.0, tsrs 7.1.0-beta.tsrs8 (type-aware lint), Oxfmt 0.81.0, and TypeScript 7.0.2. The directive rule uses the matching `@oxlint/plugins` 1.96.0 declarations.

## Source ownership and acceptance

| Path or command              | Role                                                                                                                              |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `.oxlintrc.json`             | Appendix A and local source profiles. Oxlint discovers `tsrs-lint` automatically.                                                 |
| `.oxfmtrc.json`              | Oxfmt owns supported maintained files. npm owns `package-lock.json`. Import order is unchanged.                                   |
| `tsconfig.json`              | Strict ES2025/Node project for the calculator, test entrypoints, and TypeScript tooling.                                          |
| `tsconfig.declarations.json` | Checks `expr-eval-fork.d.ts` and its real consumer with `skipLibCheck: false`.                                                    |
| `npm run lint:scope`         | Compares Git's maintained source inventory to Oxlint's actual selection and both compiler projects.                               |
| `npm run check:quality`      | Runs lint, format checking, both compiler checks, and the scope check.                                                            |
| `npm run verify`             | Runs the quality gates, repo-owned check tests, calculator checks, and real Pi extension-load checks. Gates report independently. |
| `npm run check:compat`       | Runs the same acceptance suite in the hosted Pi compatibility lanes.                                                              |

Runtime code and tooling use the production profile. `check.ts`, `check-extension.ts`, and the Node test suites use the test profile. Node test registration uses top-level `await` without an allowance for floating promises. Handwritten declarations and negative type tests use their Appendix A profiles. The calculator ships source and has no generated code artifacts.

## Local safeguards and exceptions

The repository retains its ban on lint disable and enable directives through `repo-policy/no-disable-directives`. The rule uses Oxlint's comment API, so strings can contain examples without being mistaken for directives. The scope gate catches files dropped from lint, typechecking, or declaration checking. The declaration project checks the parser augmentation against the real `expr-eval-fork` module, including a consumer that rejects non-callable operators.

There are no quality exceptions. The described `@ts-expect-error` in `test/expr-eval-fork.test-d.ts` is the standard's negative type-test profile. The retired `tsrs` backend exception is now part of the standard toolchain.

## Verification

The [v5.8 adoption pull request](https://github.com/fitchmultz/pi-calculator/pulls?q=is%3Apr+head%3Achore%2Foxlint-oxfmt-v5-8) records the integrated revision and exact local results. Its checks tab records hosted compatibility for that revision.
