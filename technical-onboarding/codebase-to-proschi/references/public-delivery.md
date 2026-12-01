# Public delivery

Run `node scripts/onboarding.mjs --help` from the selected skill directory. UA and CodeBoarding wrappers require the sibling **codebase-to-proschi** skill, which owns the shared helper, dependencies and checked native runtimes.

- `init OUTPUT` creates `public/`, `internal/`, and `reviews/`. Proschi then needs its diagrams and native share link in the public README; UA needs `--project SOURCE`; CodeBoarding needs `--analysis FILE --render DIR --source SOURCE`.
- For existing output, assemble that layout without rewriting native diagrams. Keep `architecture-model.md` and `investigations/` in `internal/`, and receipts in `reviews/`. Repair public links after moving private files.
- `check OUTPUT` validates roles and dependencies; `serve OUTPUT` gives humans the frozen public entry.
- `review OUTPUT --cli claude` (or `--cli codex`) launches a fresh reader. Pass audience/scope/questions through `--brief FILE`. Repair reported files/links and retry the helper after rejection. Preserve its account and assess it separately against source/model; reader completion alone is not acceptance.

Install browser dependencies beside the shared script with `npm install` and `npx playwright install chromium`. Checked modes are the bundled Proschi browser, UA standalone viewer, and native CodeBoarding HTML. Other modes/versions remain provisional until their isolated adapter is verified. UA tokens are server-lifetime capabilities kept out of public files and structured logs; private browser traces can retain them until shutdown. Source previews use the bundled snapshot; attribute source-derived understanding separately.

The helper checks layout and known private-file copies, not the truth/provenance of newly authored public prose. Matching runtime inventories are required. CLI version and model familiarity are advisory; failed capability, isolation or evidence checks still stop the run.

CLI maintenance: run `node scripts/onboarding.mjs verify-reader NEW_OUTPUT --cli claude` (or `--cli codex`; optional `--model NAME`). Inspect authoritative `results.json`, its report and raw evidence. Passing results may propose an optional recorded verification baseline in shared `scripts/reader-versions.json`; recommended ranges and baselines are separate, and neither is edited automatically. Use `review FIXTURE --cli NAME` with the reported fixture path to inspect ordinary review behavior. Codex verification retains its session and copies minimal rollout evidence into `attempt-N/`; ordinary reviews remain ephemeral. One code-copy mismatch may retry in a fresh session; boundary failures cannot be erased. These smoke checks assume a cooperative reader, not comprehensive security or reliability proof.

Reader version/model observations and advisories are saved alongside the unchanged account. Runtime-reported model IDs take precedence over requested-only IDs; unknown or nonpreferred families warn without changing status. Ordinary review checks its runtime/context and browser inspection, not the full `verify-reader` probe.
