---
name: codebase-to-proschi
description: Use when an existing codebase needs Proschi architecture diagrams or request-flow walkthroughs for visual onboarding, especially when documentation and implementation disagree or extracted graphs are too dense.
---

# Codebase to Proschi

**Review meaning before drawing; test what a newcomer can learn from the delivered artifact.** Essentials must be visible in Proschi.

## Six-stage workflow

1. **Pre-pass.** Inspect instructions, docs, entrypoints, collaborators, state, tests and configuration. Record snapshot/scope/discrepancies; keep application source unchanged. Define the [learner brief](references/model-and-review.md): audience, questions, first takeaway/view and route into detail. Choose structural, runtime or mixed scope. Establish native version, validation and actual viewing capabilities using [native contracts](references/native-proschi.md).
2. **Choose investigation angles.** Justify agent count and boundaries. One investigator may cover a small scope; split independent architectural uncertainties when useful. Assign questions, primary source paths, owned scratch output and done conditions.
3. **Investigate and collate.** Dispatch chosen agents. Merge evidence into dot-point `architecture-model.md` using [the model contract](references/model-and-review.md). Resolve conflicts from source; preserve unknowns. Static/type/data relationships need not become runtime calls or journeys.
4. **Review the model.** Adapt **superpowers:requesting-code-review → superpowers:receiving-code-review** using [the review protocol](references/model-and-review.md). Fresh reviewers check completeness/correctness against primary source, not only summaries. Verify findings, revise and disposition them. Resolve this gate before translation.
5. **Translate to Proschi.** Follow the [native mapping/example](references/native-proschi.md). Map accepted IDs to chosen views, connections and applicable journeys. Preserve boundaries, state ownership, source-backed directions, assumptions and outcomes. Separate literal returns/payloads from explanation; use verified visible surfaces for caveats. Choose compact, focused or linked-system views deliberately; groups alone do not provide drilldown. Validate with the target parser/renderer.
6. **Review the experience.** Use `node scripts/onboarding.mjs review OUTPUT --cli claude --brief BRIEF` ([public delivery](references/public-delivery.md)). Preserve the reader report for separate source-aware evaluation. Verify overview→detail→return navigation and relevant narrow/desktop views. For promised playback, walk every moment: actors, arrows, return order, explanations, pacing, clipping and panel changes. Static exports cannot establish interactive correctness. Record limitations honestly.

## Gates and handoff

Both gates require **artifact/version, fresh reviewer(s), findings/dispositions, verdict, significant-change decision and reruns used (0/1 or 1/1)**.

- **Model gate:** reviewed Markdown plus primary evidence, resolved before translation.
- **Diagram gate:** accepted model plus actual delivered-mode evidence, resolved before completed handoff. Unavailable checks remain unverified; label a provisional artifact accordingly.
- **Significant corrections:** one fresh focused rerun per gate. Changed meaning/coverage or material rendering/navigation/playback consumes it; cosmetics use rendering checks. Corrections never reset the counter. After that rerun, disclose remaining material findings as unresolved.

Deliver source/imports, snapshot/tool version, tested opening route, first view/journey, limitations and receipts. These are internal gates, not extra human approvals. If agent tools are unavailable, record missing independence.

| Common mistake | Required result |
|---|---|
| Correct graph, unclear introduction | Learner questions, starting view and comprehension check |
| Caveat stored, therefore visible | Verify its actual native display surface |
| Every relationship needs playback | Structural facts stay structural; journeys are conditional |
| Static HTML proves playback | Verify the exact promised reader experience |
