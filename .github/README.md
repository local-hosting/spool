# CI

| Workflow | Role |
| --- | --- |
| [`ci.yml`](workflows/ci.yml) | Sibling stack install + `yarn ci` |
| [`guard-main.yml`](workflows/guard-main.yml) | reject direct pushes to `main` (PR merges only) |

Do not push to `main`; open a PR instead. Toolchain: [`toolchain.json`](../toolchain.json) — `yarn verify:toolchain` (first step of `yarn ci`).