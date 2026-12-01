---
name: codebase-to-ua
description: Use when an existing codebase needs source-reviewed visual onboarding in Understand Anything, especially when extraction is incomplete or a saved knowledge graph may be stale.
---

# Codebase to Understand Anything

**Use native extraction to discover structure; review the meaning and the actual learning experience.**

Read the model contract and review protocol from **codebase-to-proschi**. Reuse those source/model/reader gates and bounded receipts; use the UA checks below for the final artifact. Read [native contracts](references/native-contracts.md) before invoking UA or editing its graph. Augment upstream UA; reuse its extractor.

## Six stages

1. **Pre-pass.** Record source snapshot, scope, UA revision/capabilities, resolved source/data/viewer roots, existing graph/lesson state and output location. Choose the native scoping mode; recheck roots/snapshot after worktree redirection and inspect update hooks before writes. Inspect upstream instructions and existing authorization before setup.
2. **Choose angles.** Size investigation to the scope's architectural uncertainties; clients, state and event transport are possible angles when present. Assign native extraction/coverage reconciliation; UA file batches are not architecture boundaries.
3. **Investigate and collate.** Reuse native scanner/import/symbol evidence. A native graph may be provisional input; distinguish extracted structure, authored interpretation, inference and unknowns. Collate the source-backed Markdown model with the required records below. Preliminary native quality review is not model acceptance.
4. **Review the model.** Fresh source review checks meaning, coverage and model/native mappings. An accepted model for the same source/scope can satisfy this gate; reopen it when changed evidence alters its meaning or coverage. Reconcile final enrichment/navigation only after acceptance.
5. **Translate/enrich UA.** Give native authors the accepted model/crosswalk, learner questions, route and visible caveats. Preserve native IDs; map facts into nodes, relationships, layers and a layer-aware tour using [native recipes](references/native-contracts.md). Reuse native assembly/validation. Retain raw/normalized evidence outside auto-merge discovery and explain every repair/drop. Put essential qualifications in verified visible summaries/tour prose; structural edge descriptions alone are insufficient. Reconcile lessons when present or selected for delivery.
6. **Review the experience.** Use `node scripts/onboarding.mjs review OUTPUT --cli claude --brief BRIEF` ([public delivery](../codebase-to-proschi/references/public-delivery.md)). Inspect the exact served content: overview/layers, learner-term search/focus, file tree, source previews/ranges, every tour step/highlight/camera and delivered lessons. Verify the chosen persona/detail state, cross-layer route, compact/desktop views and actual source access. Reload/reopen after changes. UA tour highlights are not runtime execution. Record the reader's answers, navigation evidence, limitations and tested reopening route.

## Required evidence records

- **Coverage:** every inventoried path → native file-level node IDs or explicit scoped exclusion/reason; classify parsed, unparsed/unsupported and source-reviewed supplementation. Existing-node path validity does not detect missing files. Function/class nodes alone do not establish the native file map.
- **Mapping:** accepted model IDs → native IDs and source locations; identify extraction versus authored/inferred claims and missing transport.
- **Validation:** exact artifact/version, raw→normalized differences, reference/ID/path/span and inventory reconciliation results; when lessons are present, affected source claims/ranges/tour anchors and their disposition. Semantic acceptance remains separate.
- **Handoff:** both resolved review receipts, scope/unknowns, graph + matching source snapshot, selected matching lessons/other teaching outputs, native viewer/version or supported reopen command, first view and detail/return route. State omitted capabilities. Graph JSON alone does not provide source preview.

Each gate retains one initial review plus at most one fresh focused rerun after significant corrections; report unresolved findings after that budget.

| Common mistake | Required result |
|---|---|
| Schema loads, therefore complete | Inventory reconciliation plus source/model and UI evidence |
| Native update says cosmetic | Check behavior/claims/tour against the diff |
| Copy Proschi playback checks | Exercise UA tours, search and source navigation |
