---
name: codebase-to-proschi
description: Use when an existing codebase needs Proschi architecture diagrams or request-flow walkthroughs for visual onboarding, especially when documentation and implementation disagree or extracted graphs are too dense.
---

# Codebase to Proschi

**Review the meaning before drawing it; review the rendered behavior before handing it over.** Markdown is internal; readers should understand the Proschi without it.

## Six-stage workflow

1. **Pre-pass.** Inspect repository instructions, docs, entrypoints, important callers/callees, state owners, events, clients, tests and deployment/configuration. Record snapshot, scope and discrepancies; keep application source unchanged. Prefer an overview with focused journeys to an exhaustive symbol graph.
2. **Choose investigation angles.** Justify the agent count and investigation boundaries. One investigator may cover a small app; split unclear backend/state/client/event boundaries when independent passes help. Assign each investigator a question, primary source paths, owned scratch output and done condition.
3. **Investigate and collate.** Dispatch the chosen agents. Merge evidence into dot-point `architecture-model.md` following [the model contract](references/model-and-review.md). Resolve conflicts from source; retain explicit unknowns.
4. **Review the Markdown.** Adapt **superpowers:requesting-code-review → superpowers:receiving-code-review** using [the review protocol](references/model-and-review.md). Fresh reviewers check completeness and correctness against actual source, not just investigator summaries. Verify findings, revise the model, and record dispositions. Translation starts after this gate is resolved.
5. **Translate to Proschi.** Map accepted model IDs to diagram components, connections, journeys and visible explanations. Preserve boundaries, state ownership, call/return directions, event semantics, assumptions and outcomes. Keep labels concise; explain actions and results during playback. Validate with the target Proschi parser and renderer. Put reader-critical caveats in Proschi itself.
6. **Review the Proschi.** Repeat stage four against the accepted model, relevant source, actual rendered views, exports and every playback moment. Check highlighted arrows, actor direction, return order, explanations, pacing, clipping and viewport/panel changes. Parser success and a first-step screenshot do not establish playback correctness.

## Review receipts — required at both gates

Each gate produces a receipt with **artifact/version, fresh reviewer(s), findings/dispositions, verdict, significant-change decision, and reruns used (0/1 or 1/1)**.

- **Model gate:** reviewed Markdown plus primary source evidence; resolved receipt precedes translation.
- **Diagram gate:** translated Proschi plus accepted model and **already rendered/playback evidence**; resolved receipt precedes handoff.
- **Significant changes:** use the gate's **one fresh focused re-review**. Each gate permits one initial review plus at most one rerun per run; corrections do not reset the counter. Significant means changed meaning/coverage or material rendering/playback. Recheck cosmetics with rendering checks. After the rerun, disclose remaining material findings with an unresolved verdict.

Use additional semantic/evidence or coverage/reader angles when warranted. These are internal gates, not extra human approval requests. If agent tools are unavailable, record missing investigation/review independence.

## Quick checks / common mistakes

| Temptation | Required result |
|---|---|
| Reuse a polished diagram immediately | Reconcile its meaning with the reviewed Markdown first |
| Audience will not read Markdown | Review it internally; surface essentials in Proschi |
| A publish method implies async delivery | Classify actual calls, queued events and missing transport separately |
| Native playback disagrees with the model | Reproduce and isolate model versus renderer error; preserve reviewed facts |
