---
name: codebase-to-codeboarding
description: Use when an existing codebase needs source-reviewed visual onboarding in CodeBoarding, especially an expandable architecture overview, imported analysis, or verification of rendered source links.
---

# Codebase to CodeBoarding

**Use the native builder for structure; review source meaning and the rendered hierarchy.**

Read the model contract and review protocol from **codebase-to-proschi**. Reuse those source/model/reader gates and bounded receipts; replace Proschi playback checks with the native checks below. Read [native contracts](references/native-contracts.md) before constructing imports or invoking CodeBoarding.

## Six stages

1. **Pre-pass.** Record source snapshot, scope, CodeBoarding revision, schema, dependencies and owned output. Define learner questions, first takeaway and overview/detail/return route using the shared learner brief. Choose native analysis or source-reviewed authored import plus native rendering. Native analysis has provider/LSP/setup requirements; follow upstream instructions and existing authorization. Rendering an import does not require that pipeline.
2. **Choose angles.** Investigate uncertainties present in scope; client/server boundaries, state, persistence, events, replies and failures are possible angles. Include hierarchy, symbol ownership and source-link questions. Native clustering is evidence, not automatically the intended learning structure.
3. **Investigate and collate.** Write the source-backed dot-point model and records below. Reuse authorized native analysis evidence when available. Distinguish native extraction, Codex-authored interpretation, semantic wiring and unknowns. Preserve reader-critical journey order in prose where static edges cannot express it.
4. **Review the model.** Fresh review challenges meaning, completeness, boundaries, source citations and mapping. An accepted model for the same snapshot/scope can satisfy this gate. Reopen it when findings alter meaning or coverage; parser success cannot accept a model.
5. **Translate/build.** Give native authors the accepted model/crosswalk, learner questions, route and visible caveats. Follow the [native recipe/example](references/native-contracts.md) for builder/parser shapes, surviving detail descriptions and global/nested relations. Compare intended teaching text and relations with parsed results. Keep canonical data separate from presentation copies; source-link fixes must preserve native projection, scopes and owned output. Reconcile each delivered scope/format to the accepted model.
6. **Review the experience.** Use `node scripts/onboarding.mjs review OUTPUT --cli claude --brief BRIEF` ([public delivery](../codebase-to-proschi/references/public-delivery.md)). Check initial scope/next action, real detail/return behavior, projected/omitted labels, readable literal text, desktop/compact layouts and graph-library loading. Activate representative source links at matching snapshot/file/line range for the selected viewer/format. Review all delivered formats after corrections; refreshing HTML does not refresh Markdown. Static relationships are not playback or observed runtime traces.

## Required evidence records

- **Coverage/provenance:** inventory, inclusions/exclusions, source snapshot, native version, operating mode and extracted/authored/inferred status. An import does not establish native analyzer or incremental-cache coverage.
- **Mapping:** model IDs → component IDs, parents/leaves, symbol ownership, source paths/spans and relation evidence; distinguish call direction, returned values and publication versus delivery.
- **Validation:** builder/parser results and preserved teaching text, scope/projection/label checks, canonical-to-adapted graph/page equivalence, output manifest and actual source hrefs. Keep canonical source paths separate from documented renderer-facing adaptations.
- **Handoff:** accepted model and reader receipts, inventory of consistent delivered pages/formats, omitted stale outputs, first view and detail/return route, limitations, source access, native runtime/assets and durable reopen instructions.

Each gate permits one initial review plus at most one fresh focused rerun after significant corrections; report unresolved findings after that budget.

| Common mistake | Required result |
|---|---|
| Patch legacy JSON's version field | Current native typed builder/parser |
| JSON spans prove links | Open rendered anchors at matching source |
| Full analysis to fix renderer input | Choose the authorized operating mode |
| Parser success preserves detail prose | Compare saved parent/detail descriptions and rendered text |
| Working href proves an adapter safe | Preserve native graph/scopes and output ownership too |
