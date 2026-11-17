# Public delivery

Run `node scripts/onboarding.mjs --help` from the selected skill directory. UA and CodeBoarding wrappers require the sibling **codebase-to-proschi** skill, which owns the shared helper, dependencies and checked native runtimes.

- `init OUTPUT` creates `public/`, `internal/`, and `reviews/`. Proschi then needs its diagrams and native share link in the public README; UA needs `--project SOURCE`; CodeBoarding needs `--analysis FILE --render DIR --source SOURCE`.
- For existing output, assemble that layout without rewriting native diagrams. Keep `architecture-model.md` and `investigations/` in `internal/`, and receipts in `reviews/`. Repair public links after moving private files.
- `check OUTPUT` validates roles and dependencies; `serve OUTPUT` gives humans the frozen public entry.
- `review OUTPUT --cli claude` (or `--cli codex`) launches a fresh reader. Pass audience/scope/questions through `--brief FILE`. Repair reported files/links and retry the helper after rejection. Preserve its account and assess it separately against source/model; reader completion alone is not acceptance.

Install browser dependencies beside the shared script with `npm install` and `npx playwright install chromium`. Checked modes are the bundled Proschi browser, UA standalone viewer, and native CodeBoarding HTML. Other modes/versions remain provisional until their isolated adapter is verified. UA tokens are server-lifetime capabilities kept out of public files and structured logs; private browser traces can retain them until shutdown. Source previews use the bundled snapshot; attribute source-derived understanding separately.

The helper checks layout and known private-file copies, not the truth/provenance of newly authored public prose. Matching runtime inventories and verified CLI versions are required; upgrades need compatibility/isolation checks.

CLI maintenance: run `node scripts/onboarding.mjs verify-reader NEW_OUTPUT --cli claude` (or `--cli codex`; optional `--model NAME`). Inspect `results.json`, `REPORT.md` and raw evidence. Only **passed** results propose a pin: recheck `CLI --version`, manually change that CLI’s entry in the shared `scripts/reader-versions.json`, then run `review OUTPUT/fixture --cli NAME`. The command never edits pins. Failures and incomplete runs provide no recommendation. Codex currently lacks independent Code Mode execution evidence, so its supporting probes remain **incomplete**, not pin-eligible. These are compatibility smoke tests, not comprehensive security or reliability proof.
