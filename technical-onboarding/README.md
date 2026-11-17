# Technical onboarding

Build source-reviewed visual guides that help a newcomer understand a codebase.
Choose [Proschi](codebase-to-proschi/README.md) for narrated architecture flows, [Understand Anything](codebase-to-ua/README.md) for a searchable graph and guided tour, or [CodeBoarding](codebase-to-codeboarding/README.md) for expandable architecture views.

The skills share a reviewed architecture model and reader/evaluator workflow. Native tool versions and supported delivery modes determine what can be promised. Start with the chosen skill and its native reference; keep source facts separate from authored interpretation.

[Development history](docs/history/README.md) records how these packages evolved. It is historical evidence, not the current operating contract. The [maintainer contract](CLAUDE.md) owns maintenance and verification.

## Use and setup

Repository-local discovery exposes the three named skills. Supply the target repository, audience and scope when invoking one. User-scoped installation is available through the root installer; UA/CodeBoarding automatically include their shared Proschi sibling. See the [root installation guide](../README.md).

For the shared delivery helper, use Node22 or newer and provision dependencies without committing them:

```bash
npm ci --prefix technical-onboarding/codebase-to-proschi/scripts
node technical-onboarding/codebase-to-proschi/scripts/node_modules/playwright/cli.js install chromium
npm test --prefix technical-onboarding/codebase-to-proschi/scripts
node --test technical-onboarding/tests/*.test.cjs
```

Run these commands from the repository root. After a user-scoped copy install, run npm/Playwright setup beside the installed shared helper instead. CLI reader verification additionally requires an authenticated Claude or Codex installation. Run the chosen skill’s `node scripts/onboarding.mjs --help` from its directory for delivery and verification commands. No prior target guides are required.
