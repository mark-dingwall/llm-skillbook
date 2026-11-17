# UA native adapter reference

Verified by source inspection: Understand Anything `5cc4aad9b8b43596dfedaee00755a7223825fe9b` (plugin/viewer2.9.8, dashboard0.1.0). Resolve the installed revision and its actual contracts; package versions can match across different implementations. These observations do not require pinning every future task to this revision and are not a browser-test receipt.

## Reuse upstream machinery

Read upstream `understand-anything-plugin/skills/understand/SKILL.md`, the relevant native agents, and `packages/core/src/{types,schema}.ts`. Native work includes scanner/import map, symbol/call harvesting, semantic enrichment, merge, layers, tour and validation; a companion should not recreate that extractor.

Native Phase1/2 artifacts can feed the internal model. There is no documented stop-after-Phase2 CLI flag here: explicitly orchestrate those native phases when a pause is needed. If an authorized full native run already produced a graph, keep it as a provisional candidate and reconcile it to the source-reviewed model before final enrichment/handoff. Avoid rerunning expensive analysis merely to obtain the same facts.

Pass the accepted model slice/source crosswalk, learner questions, intended reading route and visible caveats into native architecture/tour/lesson authoring. The upstream tour's 5–15-stop guidance is a pedagogical default, not a schema quota; choose useful detail for the scope. Preserve native extraction, identity resolution and deterministic tour normalization. Preserve required evidence before native intermediate cleanup.

Distinguish native extraction from authored enrichment in provenance records. A combined result does not establish the quality of the untouched native pipeline.

## Preflight and storage

- New projects use `.ua/`; an existing legacy `.understand-anything/` takes precedence. Native preflight can resolve a worktree back to its main checkout. Verify effective source/data roots before generated writes; preserve user-selected scope.
- Read requested update settings and existing authorization; do not silently activate hooks/global plugins or infer external publication from local onboarding. Local tool setup/viewer operation is allowed when covered by the task.
- Current source needs Node22+ and pnpm10+; use the declared packageManager and unchanged lockfile. A packaged standalone viewer needs Node18+ and no model calls to browse. Discover commands from the installed version.

Choose the source/path frame before extraction:

| Mode | Extraction and reader contract |
|---|---|
| Repository root with exclusions | Use native `--exclude` / `.understandignore`; paths remain relative to that root. Record excluded collaborators/config as boundary context. |
| Selected subdirectory as project root | Analyze that directory and open the native viewer with the same directory; graph paths and data storage are relative to it. For an intentional worktree-local snapshot, use `UNDERSTAND_NO_WORKTREE_REDIRECT=1` for the invocation. |

Recheck effective source root, selected package, commit/working-tree snapshot, data root and viewer root after redirection, before writes. A main-checkout redirect can change both scope and source. Do not silently substitute it for the selected worktree/package. `/file-content.json` source preview resolves paths against the viewer's project root.

Retain raw/normalized evidence in a separate evidence directory, outside native top-level auto-discovery. Native preflight merges other `$UA_DIR/*knowledge-graph*.json` files into the main graph; review copies at that location can become later inputs. Inventory existing/selected learner-facing sidecars, including `code-lessons.json` and an optional domain graph.

## Evidence, schema and identity

`KnowledgeGraphSchema` has root `version`, optional `kind`, `project`, `nodes`, `edges`, `layers`, `tour`. Codebase nodes use canonical native types/IDs; layers and tour cite node IDs, not model IDs. Source paths/spans are optional in schema, so inspect the actual references and snapshot containment separately.

The native full-review path requires an inventory file to have a matching file-level node. This includes native types such as file/config/document/service/pipeline/table/schema/resource/endpoint, not only functions/classes. Record unsupported surfaces and intentional exclusions; never increase an extraction count merely by authoring a node.

`validateGraph` normalizes aliases/defaults and can drop invalid nodes/edges/tour references. Keep input, normalized output and issues; account for changed IDs/counts and source meaning. A loadable graph can still have missing files, false protocol links or lost tour focus. Check unique IDs, endpoints, layer/tour membership, existing in-snapshot paths, valid spans and source-backed claim provenance independently.

Keep the evidence/model crosswalk separately; custom per-edge provenance need not survive normalization. Stored semantics and reader-visible explanations are different contracts:

| Surface in this revision | Authoring consequence |
|---|---|
| Structural edge descriptions | Stored, but not shown in structural graph edges or NodeInfo connections. Counts/type labels do not expose the caveat. Keep semantic data; put essential qualifications elsewhere. |
| Node summary / languageNotes | Selected-node summaries are visible; language notes are expandable. Canvas summaries can truncate, so verify the actual reading route. |
| Tour description / languageLesson | LearnPanel renders these; use visible prose identifying endpoints and the relationship's qualification. |
| Project/layer descriptions | Visibility depends on selected view/persona. Default Learn (`junior`) shows LearnPanel rather than the idle ProjectOverview. |
| Code lessons / domain view | Optional native teaching surfaces. Domain `cross_domain` descriptions do render; this does not make structural edge descriptions visible. |

Consider a source-reviewed domain/flow view when it answers behavior-oriented learner questions more gently. A structural/library scope need not have one. Use actual supported fields and verify each critical explanation in the delivered mode.

## Tour anchors and navigation

Native tour generation uses file-level anchors. `nodeIds[0]` selects its layer; the structural detail canvas shows that layer's nodes and portals to others. LearnPanel's referenced-node pills select a node without automatically changing layers. Overview edges aggregate connectivity in both directions; their counts do not establish runtime direction, ordering or delivery.

Choose the first anchor deliberately. Prefer coherent per-layer stops with explicit transitions and a tested portal/detail/return route; preserve architectural boundaries. Symbol IDs are not schema-forbidden, but default Files detail and Overview persona hide sub-file nodes. A promised symbol view needs Classes/detail/FN settings as appropriate and verified navigation/highlights. Referenced IDs existing in JSON do not prove simultaneous visibility. Do not promise a fixed camera delay from the implementation's frame-count fallback.

## Code lessons when present or delivered

`code-lessons.json` is independent of the graph: per-file `overview`, `sections` with `title`, `lineRange`, `explanation`, and optional `tourOrder`. CodeViewer serves explanations beside source and lets a lesson range override the node highlight. Shape validation does not check semantic agreement, actual file length or current tour anchors.

After source/model or tour changes, review affected lesson claims against the accepted model, ranges against matching source, and anchors against the final normalized tour. Reconcile/regenerate affected content or explicitly withhold stale lessons from the delivered set. Use native lesson-writer/normalization/publication machinery: normalize the final tour before authoring lessons; stage current-run lessons and publish only after their matching graph saves. On graph-save failure preserve the previous graph/lesson pair; abandoned scratch output is not current-run evidence. Native partial updates retain surviving lesson content; orphan pruning alone does not refresh meaning/ranges.

Lessons are optional: choose them for learner questions, not for a completeness quota. Preserve matching lessons when delivered and record their absence when omitted. Successful lesson fetches are page-cached, so reload/reopen the final viewer before the reader check.

## Refresh behavior

Use native incremental helpers when that mode is requested and its baseline exists; preserve identity and deletion/rename effects. Native fingerprints compare signatures/imports/exports and can call a same-signature body change cosmetic. Source-semantic changes can therefore stale summaries, relationships, tours or lessons even when native update succeeds. Review affected claims/navigation and reopen the model gate if meaning changes; do not always force a full rebuild or assume every update is safe. Configured native updates can replace authored enrichment: retain its accepted evidence and recheck affected teaching content. Do not silently change hook settings.

## A useful mapping example

For a placement route, map model components to actual controller/service/bank/history/event nodes and source files. If `publish()` only appends to an in-memory pending list, explain that operation; an HTML listener alone does not prove server delivery. Put the caveat in a visible node summary/tour passage. For separate layers, use successive file-anchored stops and explain the transition to the reader; do not imply both endpoints appear together or turn the reading route into a timed call/return trace. Reconcile any existing source lesson that describes delivery differently.

## Rendered verification and packaging

The native viewer reads graph-listed source from its project root. First access uses its printed token-bearing URL; App.tsx stores the token in sessionStorage and removes it from the address bar. Same-tab reload retains it; a fresh independent context needs authentication. Verify the public opening route in a clean context and use welcome labels observed in the delivered revision.

Persona selection changes presentation, not necessarily navigation state. Verify source-view close, selected-node clear and layer return to the promised starting view; derive controls from current state rather than a fixed Escape count.

For an archive without Git metadata, native freshness may be unknown. A source-integrity manifest verifies bundled bytes, not graph correctness or freshness against a later checkout. Explain that distinction beside launch and retain the warning. For changed live source, reconcile/review affected graph and teaching claims before claiming currency.

Verify effective data roots and served graph/version, learner-term search→selection→source preview, useful zoom/focus, selected persona/detail state, and every tour step's visible anchors and meaning. Exercise the actual cross-layer/detail/return route and selected lesson ranges/explanations/badges after reload. Show unexpected validation repair/loss rather than hiding it behind a clean screenshot.

Preserve matching source, graph, selected matching lessons/domain or other teaching outputs, evidence/receipts and viewer artifact or supported open command outside disposable-only storage. State the opening/first-view/detail/return route and delivered capability actually tested; a static export can lack source preview and interactive navigation. Unavailable reader checks remain provisional.

Primary source: [native analysis skill](https://github.com/Egonex-AI/Understand-Anything/blob/5cc4aad9b8b43596dfedaee00755a7223825fe9b/understand-anything-plugin/skills/understand/SKILL.md), [schema](https://github.com/Egonex-AI/Understand-Anything/blob/5cc4aad9b8b43596dfedaee00755a7223825fe9b/understand-anything-plugin/packages/core/src/schema.ts), [fingerprints](https://github.com/Egonex-AI/Understand-Anything/blob/5cc4aad9b8b43596dfedaee00755a7223825fe9b/understand-anything-plugin/packages/core/src/fingerprint.ts), [viewer](https://github.com/Egonex-AI/Understand-Anything/blob/5cc4aad9b8b43596dfedaee00755a7223825fe9b/understand-anything-plugin/packages/viewer/bin/viewer.mjs).

Display/navigation sources at the same revision: `packages/dashboard/src/App.tsx`, `packages/dashboard/src/components/{GraphView,NodeInfo,LearnPanel,CodeViewer,DomainGraphView}.tsx`, `packages/dashboard/src/store.ts`, `packages/dashboard/src/utils/{edgeAggregation,codeLessons}.ts`; lesson lifecycle and auto-merge rules are in the native analysis skill.

## Public delivery command

From this skill directory, `node scripts/onboarding.mjs init OUTPUT --project SOURCE` packages the existing accepted native graph, selected sidecars and graph-listed source with the checked standalone viewer. Use the shared [public delivery](../../codebase-to-proschi/references/public-delivery.md) commands for checking, serving and fresh-reader review. Packaging does not rerun extraction or establish semantic freshness.
