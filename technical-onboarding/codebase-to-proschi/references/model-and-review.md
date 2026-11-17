# Model and review contract

Read when writing the model and at either review gate. Keep dot points short, with stable IDs and traceable source locations. These are required slots, not a requirement for prose volume.

## architecture-model.md

- **Scope and provenance:** repository snapshot/commit, reviewed docs/source/config, intended audience, diagram boundaries and omitted detail.
- **Components:** ID, plain-language responsibility, code location, process/deployment boundary. A service class is not automatically a separately deployed service.
- **State:** owner, persisted versus process/browser-local, lifetime/reset behavior, and source evidence.
- **Connections:** caller → callee, purpose, call/request or event classification; return path and returned value; state effects and evidence. A source invocation, an inferred framework path and an observed runtime trace are different claims.
- **Journeys:** preconditions and illustrative inputs; ordered calls, replies, writes and publications with IDs; actual response/payload and partial/failure outcomes. Separate publishing from delivery. State ordering guarantees and unknowns; do not infer asynchronous delivery merely from “publish.”
- **Discrepancies and uncertainty:** docs claim, code evidence, adopted interpretation; unresolved conflicts, missing adapters/transport, and coverage gaps. An absent implementation is not a license to draw its intended design as fact.
- **Presentation map:** model IDs covered by overview/detail views and playback; reader-critical facts that must appear in the diagram or step panel. Source references may stay in supporting evidence.
- **Review disposition:** finding, evidence checked, accepted correction or reasoned rejection, severity, unresolved items, significant-change decision, initial-review result and reruns used (0/1 or 1/1).

### Example: quota-limited placement

These facts illustrate the format; establish equivalent facts from each target repository.

- `J-place`: three coordinates requested, two points available at deduction; registered/verified/connected user. Source: `PixelService.placePixels`, `BankingService.deductPoints`.
- `P1`: canvas operations → bank: debit three; bank atomically deducts two and returns accepted count two on bank → canvas operations. Balance publication and later delivery are separate events.
- `P2`: canvas operations → repository: append the first two coordinates; repository → caller: persistence completes. No transaction spans the memory debit and DB write.
- `P3`: publish accepted pixel updates; return HTTP 201 with no accepted-count body. Narration explains that the third coordinate was skipped. Client delivery order relative to HTTP response is not guaranteed by this code.

## Review protocol — use at both stages

1. Adapt **superpowers:requesting-code-review**: give a fresh reviewer the user scope, artifact, source snapshot, primary source paths, known unknowns and specific checks. For Markdown, judge architectural completeness and source correctness. For Proschi, judge accepted-model fidelity plus what a newcomer actually sees. Use multiple independent angles only where scope warrants them. Git diff/merge readiness is not the review target.
2. Return **Critical / Important / Minor** findings with artifact locus, source/render evidence, reader impact and correction; include checked coverage, items set aside and a clear verdict. An evidence-backed empty finding list is valid.
3. Adapt **superpowers:receiving-code-review**: inspect each finding against current source/model/rendering before applying it. Correct verified errors; explain rejected suggestions with evidence; keep unknowns visible. If a diagram exposes a model error, correct and re-review the model before regenerating that portion.
4. Classify changes and keep the receipt's rerun counter. Each artifact gate permits one initial review plus at most one fresh focused re-review in this run. Significant corrections consume that rerun; a new correction does not reset it. If the rerun returns an Important/Critical mismatch, verify and record it, make any supported correction, and report the gate unresolved. Do not dispatch a third review or relabel the same task as a new run to restore the budget. A clearly labelled source limitation can be an accurate completed overview; unsupported factual claims cannot.

## Proschi verification

Check the installed version's syntax and capabilities. Use native groups/styles and separate request/reply arrows where a bidirectional primitive is unavailable. Keep push edges one-way; show explicit replies in the written order. Explain each moment's action, returned data and state change; distinguish explanatory prose from literal payloads. Leave reading time and manual pause/step controls.

Inspect settled overview and meaningful narrow/desktop viewport states. Walk every journey through every moment, including later replies, nested returns, asynchronous pushes and changed panel sizes. Match the highlighted edge and packet direction to the stated actors. Check readability, overlap, clipping, exports and source-to-served-diagram consistency. A rendering defect may need a minimal local patch; reproduce, verify and disclose it rather than changing the model's truth or silently substituting another diagram tool.
