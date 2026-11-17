# CodeBoarding native contracts

Verified against CodeBoarding0.15.5, revision `cc58b034710d84a0c053dbaf639cdf2501f01bb5`. Discover the installed version's actual contracts; do not assume these APIs remain unchanged.

## Operating paths

- **Native analysis:** full/incremental/partial include upstream configuration/bootstrap, static/LSP tooling, clustering, semantic LLM work and caches. Inspect required setup/data/provider use and task authorization first. Reuse its evidence rather than recreating its analyzer.
- **Source-reviewed authored import + native render:** Codex constructs a reviewed model into compatible native objects, writes analysis.json and renders with native writers. No provider or LSP call is required merely to render. Identify this provenance explicitly; do not call it a completed native static/LLM analysis. Local dependencies may be installed when task authorization covers setup.
- A reviewed native analysis can also be reused: parse it, verify corrections against the accepted model, and rebuild with applicable tree_spec, coverage and depth metadata preserved. Metadata alone does not establish cache/fingerprint eligibility.
- An import alone does not establish native incremental/partial eligibility: those modes need matching native baseline/cache/fingerprint/tree state and authorized analysis behavior. A parser's “run full” recovery text is not an instruction to expand a render-only task.

Choose the reader as well as the analysis mode: compatible analysis.json web/editor viewer, generated documentation, or both. Native CLI view_instructions.py and README describe file loading; verify actual controls, source access and navigation in the selected viewer. Hosted/editor implementation is separate from this engine checkout. File viewing does not imply publication, and documentation-render checks do not establish viewer behavior.

## Current import recipe

Legacy imports may be incompatible with the installed native format. Adding a `format_version` tag does not migrate their structure. Use the installed version’s typed builder/parser rather than constructing or patching the compact wire format manually.

1. Build native `AnalysisInsights`, `Component`, `Relation`, `SourceCodeReference`, `FileEntry`, `FileMethodGroup`, `MethodEntry` and where appropriate `RelationEdge`/`RelationCallSite`. Confirm fields from agents/agent_responses.py and agents/file_index_models.py.
2. Populate the root files index with actual repository-relative paths, qualified names, valid spans and source hashes. Use native agents/content_hash.py helpers: hash_method_body for inclusive method spans, hash_whole_file for file lines, hash_file_residual for module lines, and tree_hash_from_file_hashes over the non-ignored resolved analysis-root fingerprint map (not only component members). Keep full raw-byte SHA-256 manifests separately; they are not interchangeable with these normalized/truncated native fields. Each symbol belongs to one leaf. In-memory parents must hold exactly the union of child members; the writer serializes membership only on leaves. Use dotted structural IDs and a sub_analyses entry for each real expansion.
3. Put the complete global leaf-to-leaf relation set in root components_relations, including internal sibling interactions. For indexed edges, root src_id/dst_id identify owning leaves; nested scope relations join that scope's children and must carry exactly their filed edge subset. Reuse file_nested_relation_edges(root, {id: sub_analysis}, repo_dir) rather than reconstructing edge filing. Supply truthful semantic evidence for non-CFG wiring; do not invent indexed edges to satisfy this recipe. `is_static` means derived from static CFG analysis, not merely that Codex saw a call in source; semantic wiring uses explicit evidence. Keep source-reviewed provenance in a sidecar if the wire format does not preserve it.
4. Call `build_unified_analysis_json(root, expandable_components, repo_name, repo_dir, source_tree_hash=..., sub_analyses={id: (sub_analysis, expandable_children)}, depth_cap=...)`, then `parse_unified_analysis` from the same checkout. The builder takes tuple values; the parser returns plain sub-analysis values. Its second positional argument is expandable components, not relations or the sub-analysis mapping. Compare parsed teaching text and relationships with the accepted model, not only parse success. Writer handles compact symbol IDs, single edge table, nested member checks and relation citations. The native tests at tests/diagram_analysis/test_analysis_json_format.py provide a complete typed hierarchy example; use them instead of reconstructing wire rows.
5. Save the accepted-model/native crosswalk and exact version/mode beside the analysis. Canonical indexed/reference paths must identify real in-snapshot files. Maintain source truth when adapting presentation.

## Learner-guided hierarchy and visible explanation

Give native authoring helpers the accepted model slice/source crosswalk, learner questions, starting/detail/return route, visible caveats and selected outputs. Choose component names, descriptions and real expansions to answer those questions; topology is input, not the teaching brief. Structural or partial scopes need no invented runtime journey, state owner or client/server boundary.

| Accepted fact / reader action | Native surface in this revision | Authoring and verification |
|---|---|---|
| Root introduction | Root `AnalysisInsights.description`, under Details | Check saved-and-reopened text, not only in-memory input. |
| Detail introduction | Owning parent `Component.description` is reused as the saved detail analysis description | Nested `AnalysisInsights.description` is not independently serialized. Required detail context must be in the surviving parent field or a disclosed delivered supplement. |
| Responsibility / important qualification | Component name on canvas; `Component.description` in page details and hover tooltip | Use readable page text for essential caveats; hover alone is insufficient for compact/touch readers. |
| Relationship meaning/direction | `Relation.relation` becomes a graph edge label with an arrow | Projection can merge leaf relations onto ancestors, omit out-of-page endpoints or remove collapsed self-edges. Stored relation evidence alone is not a visible explanation. |
| Selected detail | Real `sub_analyses` and native component IDs produce linked pages / Expand links | This is page navigation, not guaranteed inline expansion. Verify opening, return and source routes for each promised scope. |

The same parent description appears on its containing page/tooltip and its detail page. If concise parent text and a longer independent detail explanation are both needed, provide a separately owned, linked teaching supplement or disclosed presentation adaptation; do not keep editing the discarded nested field. Check the parsed descriptions before rendering.

Documentation rendering replaces every scope's relation list with projections of the root/global set. Merging by ordered endpoints retains the first relation phrase, not all meanings or the authored per-scope wording. Retain truthful leaf facts and explain additional/combined purposes in visible prose; do not rewrite source facts merely to improve a rolled-up label.

For Engine containing Loader and Formatter, their internal relationship disappears on a collapsed Engine overview. Explain Engine's responsibility there and use its real detail page for that relationship. A Formatter→Output relation projects to Engine→Output at overview scope, but can disappear from Engine detail when Output is outside that page. Explain the boundary in visible prose and provide the verified route back to its overview; do not invent containment or extra relations merely to force co-display.

### Complete nested example

[examples/nested_import.py](../examples/nested_import.py) uses CodeBoarding's actual relation-merging helpers, verifies their direct call and AST-established spans, builds a two-child hierarchy, files nested edges, and checks the saved description. Its deliberately different nested input description demonstrates the field coupling; critical teaching text lives in the parent. It is source-reviewed authored evidence, not native CFG extraction or runtime observation.

Run with the compatible CodeBoarding Python environment and checkout on PYTHONPATH, using a fresh owned output outside that source checkout:

```sh
python examples/nested_import.py /path/to/CodeBoarding /path/to/fresh-output --source-base https://github.com/CodeBoarding/CodeBoarding/blob/cc58b034710d84a0c053dbaf639cdf2501f01bb5
```

Match the source base to the actual checked snapshot. The example writes canonical analysis.json, a separate presentation.json and native HTML. Source-tree identity fingerprints the resolved non-ignored checkout beyond the selected functions. Its facts and chosen hierarchy are an example, not defaults for arbitrary applications. Rendering is not the reader/source-activation gate.

## Native renderer and source-link trap

`output_generators.rendering.render("html", analysis_path=..., repo_name=..., output_dir=..., repo_ref=...)` emits the native Cytoscape/Dagre UI, overview and expanded pages. Names become sanitized filenames; avoid collisions, including case-only differences and the selected root name (normally overview or on_boarding). The renderer projects leaf relations upward to displayed ancestors and removes collapsed self-edges. Inspect every displayed scope; an internal relation need not appear on the overview.

The native renderer stages output, refuses unowned overwrites and tracks its files in `.codeboarding-render.json`. Use a fresh task-owned render directory; keep source copies/evidence separate from managed generated files.

**Actual source-link gate:** current HTML emits an anchor only when reference_file, span and repo_ref exist and the reference path starts with `str(repo_path / project)`. Generic render/render_docs does not supply repo_path; default project-name prefix can therefore conflict with builder-normalized repo-relative paths. Standalone render CLI also lacks repo_ref. A valid v1 import can render source citations as plain text.

Keep canonical analysis/index/model paths truthful. For this verified revision, the example creates a renderer-facing copy changing only key_entities[].reference_file to the required project-prefix form, then calls native render with a matching source base (without a duplicate trailing slash). It preserves native projection, page naming, collision checks, staging, overwrite protection and ownership manifest. Retain both files and compare allowed differences; never use the presentation copy as a canonical analysis/update baseline.

Compare canonical and adapted native graph data, scope/page sets and expansion targets; activate resulting source anchors against the same snapshot/file/span. A lower-level HTML writer is appropriate only with those native semantics and output guarantees explicitly preserved; directly looping over parsed scopes is not equivalent. New versions need renewed contract checks, not blind prefixing. If source links cannot be verified, disclose the limitation rather than corrupt canonical paths or claim a pass.

HTML source anchors use selected key_entities, not the full file_methods index. Provide useful truthful source access for learner tasks; abstract or outside-scope components need no fabricated entity. HTML interpolates prose without Markdown conversion or automatic literal-text escaping: verify intended characters such as Result<T> in page text, tooltips and graph labels. Use context-appropriate presentation encoding; globally HTML-escaping canonical names/graph data can alter labels and IDs.

Markdown has separate predicates: key-entity source links depend on local path existence, while repo_ref also becomes the Mermaid detail-document base. A source-host URL can therefore misdirect detail navigation. Verify source and expansion/return links independently for every delivered format; the HTML-only adapter does not fix Markdown/MDX/RST.

HTML loads pinned Cytoscape/Dagre dependencies from CDN. For local/offline delivery, vendor those exact libraries into owned output when appropriate and record asset-URL changes; retain the actual native graph UI. A saved HTML file is not proof that its graph initialized. Markdown/Mermaid is a separate legitimate delivery mode only when its actual reader/navigation are verified; name the mode delivered.

## Final reader evidence

Inventory the teaching set after source/model corrections. The native renderer updates one selected format and tracks outputs by format; successful HTML regeneration does not establish that Markdown/MDX/RST or separately supplied explanations are current. Regenerate/review each delivered format against the same accepted model/snapshot, or explicitly exclude stale outputs. Keep evidence outside renderer-managed files and review the set the reader actually opens.

Stock HTML places Details after a 600px graph and uses project-level page headings. Make the current scope, first takeaway and next action discoverable at the delivered entry; use a separately owned entry guide or disclosed presentation adaptation when necessary, preserving the native graph. Canvas node expansion and source citations open new tabs (close the opened tab to resume its owning page); textual Expand is same-tab (Back can return). No native parent/breadcrumb control is provided here. Test the actual chosen route, including direct detail-page entry; do not silently hand-edit managed output.

Overview → each selected expandable page → source is the promised structural reading route; a leaf-only scope has no invented expansion. Check readable labels, intended cross-boundary arrows at each scope, back/reopen route, useful viewport states, graph-library initialization and browser errors. Include partial/failure behavior and publication/delivery caveats in visible descriptions or nearby journey prose. A static graph cannot encode guaranteed request/reply/event timing; retain that distinction instead of inventing edges.

Preserve analysis, copied source or stable source access, native renderer version/dependencies, generated output, asset adaptations, model/mapping/coverage and review receipts in durable storage. Do not leave the only output under disposable /tmp.

Primary sources: [native builder/parser](https://github.com/CodeBoarding/CodeBoarding/blob/cc58b034710d84a0c053dbaf639cdf2501f01bb5/diagram_analysis/analysis_json.py), [typed hierarchy example](https://github.com/CodeBoarding/CodeBoarding/blob/cc58b034710d84a0c053dbaf639cdf2501f01bb5/tests/diagram_analysis/test_analysis_json_format.py), [render projection/ownership](https://github.com/CodeBoarding/CodeBoarding/blob/cc58b034710d84a0c053dbaf639cdf2501f01bb5/output_generators/rendering.py), [HTML source-link predicate](https://github.com/CodeBoarding/CodeBoarding/blob/cc58b034710d84a0c053dbaf639cdf2501f01bb5/output_generators/html.py), [native bootstrap](https://github.com/CodeBoarding/CodeBoarding/blob/cc58b034710d84a0c053dbaf639cdf2501f01bb5/codeboarding_cli/bootstrap.py).

## Public HTML delivery command

From this skill directory, `node scripts/onboarding.mjs init OUTPUT --analysis FILE --render DIR --source SOURCE` packages existing native HTML with its ownership inventory and canonical indexed source. The helper keeps graph scripts intact, vendors the pinned graph libraries, and adapts source URLs to local line-anchored previews. Use the shared [public delivery](../../codebase-to-proschi/references/public-delivery.md) commands for checking, serving and fresh-reader review. This does not run native analysis or confer incremental eligibility.
