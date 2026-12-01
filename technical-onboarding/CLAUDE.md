# Technical onboarding maintainer contract

## Authority

Each live skill owns its workflow. Proschi owns the shared source-model/review contract and delivery helper; UA and CodeBoarding retain their own native contracts and resolve the sibling Proschi helper. Keep the three skill roots as siblings when installing or moving them.

Historical documents explain earlier decisions and limitations. They do not override live skill guidance, runtime inventories or executable checks. Keep target-repository examples illustrative; installed operation must not depend on a previous trial or private workspace.

## Maintenance

Preserve native viewer identity, source attribution and public/private separation. Runtime inventory and CLI compatibility policy updates remain manual. Keep third-party notices with bundled runtime assets and update checked inventories deliberately. Do not include node_modules, browser downloads, provider credentials or raw sessions in the repository. Main workflow prose should stay small; enforce mechanical constraints in code.

## Verification

Install Node dependencies with `npm ci --prefix technical-onboarding/codebase-to-proschi/scripts` and provision its Playwright Chromium browser before browser tests. Run packaged checks with `npm test --prefix technical-onboarding/codebase-to-proschi/scripts` and delivery integration checks with `node --test technical-onboarding/tests/*.test.cjs` from the repository root. These checks must use repository fixtures and bundled runtimes, never private trial directories.

Run the root packaging/documentation gates after changing discovery or installation. Any live CLI verification uses synthetic fixtures and existing authentication; report retained Codex sessions and never silently change compatibility policy. Do not infer tool compatibility or learner comprehension from parser success alone.
