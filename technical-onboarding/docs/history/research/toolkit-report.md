> Historical research snapshot, non-authoritative. Imported from the original session; repository facts, star counts and recommendations describe the recorded snapshots. Temporary/private workspace links are retained as provenance text rather than functioning local links.

# Decision report: a Codex-assisted codebase visual toolkit

## TL;DR — recommended choice

> **Follow-up discovery, 4 November 2026:** The conclusions below cover the original six projects. A broader search found existing explorers worth evaluating before building a custom one: Understand Anything, Graphify, Codebase Memory MCP, and CodeBoarding. See the [additional-candidate report](additional-candidates.md) for the updated shortlist, star counts, licenses, and screening limits.

**Do not select any of the six projects as the complete codebase explorer.** They each solve a useful adjacent problem, but none combines deterministic source extraction, source-anchored navigation, searchable/sortable entities, and an interactive code graph. That is an observed scope conclusion from the pinned snapshots, not a criticism of the projects.

**Lowest-setup, useful first trial (low effort, proposed):** create a local documentation workspace with **OpenWiki** *or* an **Obsidian/claude-obsidian** vault. Use it to publish a reviewed architecture map, subsystem notes, and lexical documentation search. OpenWiki is the better choice when versioned Claims/provenance and a static Markdown-site export matter; Obsidian is the better choice when a local personal/team vault, BM25 search, and manually curated Canvas/Base views matter. This is a documentation-navigation trial, not a source-accurate code explorer. Native Obsidian rendering was not run.

**When exact symbol/import/dependency answers are required (medium/high effort, proposed):** add a deterministic, language-specific fact index and a purpose-built local explorer. For a TypeScript/JavaScript-first pilot, model files, declarations, imports/exports, containment, and exact source ranges; make all relations clickable back to the snapshot. An optional documentation layer can then consume that output. The custom explorer is **not** required to get value from the docs-first trial, but it is required before claiming source-level relationship accuracy.

**Selective reuse:** use OpenWiki for documentation/provenance patterns; claude-obsidian for local-first retrieval and guarded multi-file writes; Project Documenter for its discovery/C4 publishing checklist; Proschi as an optional human-authored architecture overlay; and OpenUI only as an optional presentation shell. Do not use RepoAgent as the initial substrate: it is Python-only, model-backed documentation generation with potentially destructive refresh/staging behaviour.

All six repositories were cloned successfully at the recorded commits and each checkout was clean. Observations below are from source/docs and the stated narrow runtime checks. Anything labelled **[PROP]** is a recommendation, not an implemented or measured result.

## Scope, evidence, and snapshot

The target is a Codex-generated visual, interactive, searchable, sortable representation of a codebase. The target repository, programming languages, hosting, and data policy were **not** specified. Consequently, TypeScript/JavaScript-first, no-model, local-only choices below are pilot proposals—not requirements.

Evidence grades are used consistently: **[SRC]** inspected source at the pinned commit; **[DOC]** a project’s documented claim/instruction; **[RUN]** a non-mutating local observation; **[PROP]** a proposed integration. Source provenance is valuable, but it does not prove an explanatory claim is semantically true or current; OpenWiki itself makes this limitation explicit for retrieved provenance ([retrieval limit](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/src/retrieval/wiki.ts#L765-L794)).

| Project | Pinned commit | What was established | Overall decision |
| --- | --- | --- | --- |
| Proschi | `5b9074a350f5e8ca1180091ea2c50e9ad4692716` | Authored architecture DSL, diagrams and scenario simulation—not code ingestion. | Optional overlay |
| OpenUI | `794dd5e3a350a21f85391411c02e9119889080bb` | Generative UI language/renderer—not repository analysis or an explorer grid. | Optional UI accelerator |
| Awesome Copilot / Project Documenter | `8178d1939a203f691067073dcab2a3f1e14072d3` | Prompt-led documentation/diagram export workflow. | Adapt the workflow |
| OpenWiki | `c5deb62e5bbf06c83a4530cefc82547fa3b3cc19` | Generated Markdown wiki, Claims lifecycle, lexical wiki retrieval, page-link graph. | Adopt selectively |
| RepoAgent | `825d988127d7bfd757237d9c4e8678d9104030f0` | Python AST/static-reference documentation generator. | Do not use initially |
| claude-obsidian | `2e545563172f97f02ecaaaab376ceea1246a0583` | Local Markdown-vault capture, BM25, transaction/recovery patterns. | Optional separate vault |

The clone and clean-checkout evidence is recorded in clone verification (historical workspace: `/tmp/codebase-toolkit-research-2026-11-04/.work-team/research/clone-verification.txt`), checkout verification (historical workspace: `/tmp/codebase-toolkit-research-2026-11-04/.work-team/research/checkout-verification.txt`), and the manifest (historical workspace: `/tmp/codebase-toolkit-research-2026-11-04/clone-manifest.json`). Detailed evidence remains in the six individual findings (historical workspace: `/tmp/codebase-toolkit-research-2026-11-04/findings`) and the independent integration memo (historical workspace: `/tmp/codebase-toolkit-research-2026-11-04/findings/integration.md`).

### Licensing and operational review

At the recorded commits, Proschi is [MIT](https://github.com/gvart/proschi/blob/5b9074a350f5e8ca1180091ea2c50e9ad4692716/LICENSE#L1-L21), OpenUI is [MIT](https://github.com/thesysdev/openui/blob/794dd5e3a350a21f85391411c02e9119889080bb/LICENSE#L1-L21), Project Documenter (in Awesome Copilot) is [MIT](https://github.com/github/awesome-copilot/blob/8178d1939a203f691067073dcab2a3f1e14072d3/LICENSE#L1-L21), OpenWiki is [MIT](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/LICENSE#L1-L21), RepoAgent declares [Apache-2.0](https://github.com/openbmb/repoagent/blob/825d988127d7bfd757237d9c4e8678d9104030f0/pyproject.toml#L1-L10) ([license text](https://github.com/openbmb/repoagent/blob/825d988127d7bfd757237d9c4e8678d9104030f0/LICENSE#L1-L130)), and claude-obsidian is [MIT](https://github.com/AgriciDaniel/claude-obsidian/blob/2e545563172f97f02ecaaaab376ceea1246a0583/LICENSE#L1-L21). These project-level facts do not replace dependency, notice, release-distribution, provider-term, or counsel review for the intended use.

## Comparison: fit against the requested experience

“Graph” needs careful handling. A wiki-page link graph, static symbol-reference graph, authored architecture diagram, and observed runtime trace answer different questions. They must have different relation types and confidence labels; none should silently substitute for another.

| Project | Actual primary model | Visual/interactivity reality | Search/sort reality | Reuse value | Effort / main boundary |
| --- | --- | --- | --- | --- | --- |
| **Proschi** | [SRC] Text DSL for components, connections, request flows and scenarios; it scans `.proschi` files, not source files ([CLI](https://github.com/gvart/proschi/blob/5b9074a350f5e8ca1180091ea2c50e9ad4692716/tooling/src/cli.ts#L37-L95)). | Strong editable React Flow-style diagrams, layout and flow playback. | Palette search is for authored component technologies; no code-entity sort/grid. | Human-curated architecture or request-flow overlay. | Low to trial as overlay; medium to integrate. Never treat it as extracted code truth. |
| **OpenUI** | [SRC] Constrained UI parser/runtime/component library, not a source parser ([core exports](https://github.com/thesysdev/openui/blob/794dd5e3a350a21f85391411c02e9119889080bb/packages/lang-core/src/index.ts#L1-L94)). | Can render custom components/streamed layouts over supplied data. | Its Tables paginate locally but expose no native sort/filter/search controls ([dashboard Table](https://github.com/thesysdev/openui/blob/794dd5e3a350a21f85391411c02e9119889080bb/packages/libraries/dashboard/src/components/Table/Table.tsx#L18-L105)). | Optional artifact card or generated briefing view. | Medium/high for controlled custom tree/graph/source components and tool security. |
| **Project Documenter** | [DOC] Copilot instruction set plus draw.io/DOCX helpers; outputs Markdown, draw.io, PNG and DOCX ([contract](https://github.com/github/awesome-copilot/blob/8178d1939a203f691067073dcab2a3f1e14072d3/agents/project-documenter.agent.md#L36-L45)). | Static/edited deliverables, not a web explorer. | No entity index, query contract or sortable view. | Discovery checklist, C4 framing, downstream exports. | Low to borrow concepts; repair and isolate scripts before using them. |
| **OpenWiki** | [SRC] Versioned Markdown pages, Claims/evidence and page lifecycle. | Page-link graph, reader, zoom/pan, selection and static export. | FTS/BM25 over wiki sections; shipped visualizer’s query/type filters are inactive ([search](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/src/retrieval/wiki.ts#L593-L672), [visualizer state](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/src/visualize/client.ts#L323-L337)). | Best docs/provenance companion. | Low/medium docs trial; not an AST/index engine. |
| **RepoAgent** | [SRC] Python `ast` objects plus Jedi static references, Markdown and hierarchy JSON ([extractor](https://github.com/openbmb/repoagent/blob/825d988127d7bfd757237d9c4e8678d9104030f0/repo_agent/file_handler.py#L176-L256)). | GitBook pages and Gradio Q&A, not graph exploration. | Document/RAG search only; no sortable entity view. | At most, reviewed Python prose enrichment later. | Medium/high, model/provider/worktree risk; insufficiently broad for initial use. |
| **claude-obsidian** | [SRC] Markdown vault, captures, ledgers, transactions and BM25 chunks. | Obsidian Graph/Canvas/Base can present generated notes if the app is used. | BM25 is lexical note-chunk retrieval, not symbol/import search ([BM25 index](https://github.com/AgriciDaniel/claude-obsidian/blob/2e545563172f97f02ecaaaab376ceea1246a0583/scripts/bm25-index.py#L499-L545)). | Local-first knowledge-vault and safe-import patterns. | Low/medium docs trial; code semantics remain custom. |

### What this means for a buyer

**Choose OpenWiki** when the immediate deliverable is a maintained, cited Markdown knowledge base for people and agents. Its evidence resolver confines repository evidence, resolves versioned source records, and fails closed on ambiguous line-range relocation ([resolver](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/src/claims/evidence/repository/resolver.ts#L183-L267), [relocation](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/src/claims/evidence/repository/resolver.ts#L471-L506)). Its displayed graph is nevertheless only one node per Markdown page with edges from relative `.md` links ([graph construction](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/src/visualize/graph.ts#L151-L205)).

**Choose claude-obsidian** when the immediate deliverable is a local vault where readers benefit from Obsidian’s note-oriented views and local BM25. Its transaction approach—inspection, approval hash, writer lock, journalled atomic writes and recovery—is a particularly strong pattern for importing generated notes safely ([inspection/apply](https://github.com/AgriciDaniel/claude-obsidian/blob/2e545563172f97f02ecaaaab376ceea1246a0583/claude_obsidian/transaction.py#L4679-L4918)). [PROP] Generate consistent frontmatter to power Bases, and a small curated Canvas rather than pretending these are automatically derived code graphs.

**Choose neither as a replacement for an explorer** when users must ask “where is this exported symbol defined?”, “which modules statically import it?”, or “why is this edge here?” Both have note/page graph semantics. They can provide immediate documentation value without a large custom build, but cannot establish source-level relationships just by adding prose or provenance.

## Practical deep dives and boundaries

### OpenWiki: strongest documentation companion

[SRC] OpenWiki persists more than Markdown: Claim sidecars, page manifests, update metadata and resumable run state. A code-owned finalizer performs bookkeeping after authors submit pages ([durable state](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/src/generation/repository-run.ts#L1-L74), [finalization](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/src/generation/repository-run.ts#L1665-L1705)). This makes it a credible place for reviewed explanations and freshness metadata. Its MCP retrieval operations are read-only and model-free *after* a wiki exists ([retrieval tools](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/src/integrations/core/retrieval-tools.ts#L161-L196)).

[DOC/SRC] Native wiki generation is model-driven; telemetry is enabled by default unless opted out, and the visualizer loads CDN/font resources even in its static export ([telemetry gate](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/src/telemetry/gates.ts#L25-L43), [external assets](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/src/visualize/page.ts#L8-L20)). [PROP] A privacy-sensitive trial should make generation opt-in, disable telemetry, and use a documented local/no-egress policy; a true offline viewer needs vendored browser assets. Do not call Claims “truth verification”: they demonstrate evidence/version workflow, not logical entailment.

### claude-obsidian: safe local knowledge operations

[SRC] The project stores a local BM25 index over note chunks, rejects stale inputs, and supports explicit rebuilding; it does not expose a code AST, import graph or watcher. Its capture code has bounded input limits, source identity hashing, path/symlink defenses and content-addressed raw storage ([capture safety](https://github.com/AgriciDaniel/claude-obsidian/blob/2e545563172f97f02ecaaaab376ceea1246a0583/claude_obsidian/capture.py#L586-L706)). Those are useful implementation patterns for a code-explorer export, even though capture itself is not source analysis.

[SRC/DOC] Canvas and Base files can be structurally validated, but the project explicitly marks native Canvas/Base rendering unverified and calls for disposable-vault/app evidence ([native-limit status](https://github.com/AgriciDaniel/claude-obsidian/blob/2e545563172f97f02ecaaaab376ceea1246a0583/claude_obsidian/transaction.py#L4748-L4759), [native procedure](https://github.com/AgriciDaniel/claude-obsidian/blob/2e545563172f97f02ecaaaab376ceea1246a0583/docs/native-conformance.md#L1-L12)). No native Obsidian session was run in this research. [PROP] Treat Canvas as an orientation map and Bases as views over intentional frontmatter—not as validation of code edges.

### Project Documenter and Proschi: publication and presentation, not ingestion

[DOC] Project Documenter’s scan checklist—stack, tree, entry points, configuration, contracts, dependencies, deployment and tests—is a sensible reusable coverage checklist ([discovery workflow](https://github.com/github/awesome-copilot/blob/8178d1939a203f691067073dcab2a3f1e14072d3/agents/project-documenter.agent.md#L85-L133)). However, it leaves discovery and architectural judgement prompt-directed. Its command examples omit the `scripts/` path actually used by the skills, so verbatim adoption is blocked ([agent command](https://github.com/github/awesome-copilot/blob/8178d1939a203f691067073dcab2a3f1e14072d3/agents/project-documenter.agent.md#L180-L193), [skill layout](https://github.com/github/awesome-copilot/blob/8178d1939a203f691067073dcab2a3f1e14072d3/skills/drawio/SKILL.md#L23-L45)). [RUN] Node 22.22.2 was available, but converter dependencies and renderers were absent; no export was run. [PROP] Use it only downstream of a fact index, with artifact status (`complete`/`degraded`/`failed`) and source links.

[SRC] Proschi gives a polished authored-diagram interaction model: parsed DSL becomes canvas objects, supports pan/zoom, layout and text-first editing ([canvas adapter](https://github.com/gvart/proschi/blob/5b9074a350f5e8ca1180091ea2c50e9ad4692716/frontend/src/dsl/toCanvas.ts#L19-L45), [read-only canvas](https://github.com/gvart/proschi/blob/5b9074a350f5e8ca1180091ea2c50e9ad4692716/frontend/src/components/Diagram/DiagramCanvas.tsx#L22-L77)). Its simulations are explicit analytical scenarios based on authored flows and assumptions, not runtime measurement; its own documentation says the model measures nothing ([simulation scope](https://github.com/gvart/proschi/blob/5b9074a350f5e8ca1180091ea2c50e9ad4692716/frontend/src/docs/model.html#L8-L20)). [PROP] Export only selected packages/services and declared flows to Proschi; label them authored or inferred, never observed execution.

### OpenUI and RepoAgent: keep their roles narrow

[SRC] OpenUI is compelling only if model-composed UI is a deliberate product requirement. Its tool bridge invokes names supplied by the generated UI through a provided tool/MCP mapping ([tool bridge](https://github.com/thesysdev/openui/blob/794dd5e3a350a21f85391411c02e9119889080bb/packages/react-lang/src/Renderer.tsx#L211-L278)). [PROP] If used, expose a deny-by-default, read-only contract (`search_symbols`, `get_source_excerpt`, `get_subgraph`) with argument/result caps. Core selection, search, sorting and source navigation should remain deterministic custom components. Do not rely on a dependency such as TanStack Table as evidence that OpenUI already provides a sortable explorer.

[SRC] RepoAgent enumerates only `.py`, parses with Python `ast`, and stores Jedi-derived static references; these are not runtime calls ([enumeration](https://github.com/openbmb/repoagent/blob/825d988127d7bfd757237d9c4e8678d9104030f0/repo_agent/utils/gitignore_checker.py#L99-L124), [references](https://github.com/openbmb/repoagent/blob/825d988127d7bfd757237d9c4e8678d9104030f0/repo_agent/doc_meta_info.py#L500-L609)). Its refresh deletes/recreates its documentation directory, and update logic can stage files with `git add` ([refresh](https://github.com/openbmb/repoagent/blob/825d988127d7bfd757237d9c4e8678d9104030f0/repo_agent/runner.py#L157-L231), [staging](https://github.com/openbmb/repoagent/blob/825d988127d7bfd757237d9c4e8678d9104030f0/repo_agent/change_detector.py#L154-L268)). [PROP] Keep it out of an initial pilot; if later needed, use a disposable Python 3.11+ worktree and ingest only reviewed documentation.

## Recommended integration options

### Option A — documentation-first trial (recommended for immediate value)

**Effort: low.** [PROP] Select **one** canonical writing system for a trial: OpenWiki for versioned sourced explainers/static publication, or Obsidian/claude-obsidian for a local curated vault. Start with a manually reviewed inventory: repository snapshot, source roots, manifests, entry points, dependencies, deployment/configuration, subsystem pages, and a glossary. Use ordinary Markdown links only where cross-tool compatibility is required.

The two tools should not co-own the same Markdown. OpenWiki derives edges from relative Markdown links, whereas an Obsidian vault uses wikilinks and ledgers with different semantics ([OpenWiki edges](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/src/visualize/graph.ts#L176-L205), [Obsidian Markdown convention](https://github.com/AgriciDaniel/claude-obsidian/blob/2e545563172f97f02ecaaaab376ceea1246a0583/skills/obsidian-markdown/SKILL.md#L43-L91)). [PROP] If both are later wanted, export a one-way, versioned summary and immutable graph data to each; do not automatically round-trip edits.

### Option B — source-fact explorer (recommended only when accuracy is needed)

**Effort: medium for a constrained pilot; high for multi-language semantics.** [PROP] Build a local deterministic extractor for a deliberately chosen language and repository size. Produce immutable `graph.json` and `evidence.json` per snapshot:

```mermaid
flowchart LR
  A[Repository snapshot] --> B[Deterministic extractor]
  B --> C[graph.json: nodes and typed edges]
  B --> D[evidence.json: source spans and diagnostics]
  C --> E[Local list/tree/detail/graph explorer]
  D --> E
  C --> F[Optional OpenWiki explanations]
  C --> G[Optional Obsidian or Proschi export]
```

This diagram is **[PROP]** architecture, not a claim about an existing product. Give every node/edge an ID, kind, repository path, source range, snapshot identifier, extractor/version and `exact` versus `heuristic` confidence. Store unresolved dynamic imports as `unknown`; do not fabricate an edge. Separate `static_import`, `static_reference`, `authored_architecture`, and later opt-in `runtime_call` relations. A static reference is not a call graph, and no absence of a static edge proves a runtime path cannot occur.

The Explorer UX should make the graph optional rather than a navigation trap: searchable result list and tree, explicit stable sort, filters, detail/evidence pane and source preview must work even when graph layout is disabled. Search should cover normalized paths/symbols/exports; sort by relevance only when querying, otherwise stable path/name with declared alternatives such as fan-in/out. No project evaluated here provides that complete behavior out of the box.

### Data and trust policy for either option

[PROP] A small explicit schema prevents the most damaging category mistake: presenting a plausible diagram as a measured, complete model of a repository. At minimum, distinguish `File`, `Directory`, `Package`, `Module`, `Symbol`, `Test`, `Endpoint`, and `ExternalDependency` nodes. Edge kinds should be closed and displayed—such as `contains`, `imports`, `exports`, `declares`, `static_reference`, `tested_by`, and `authored_overlay`. An edge needs the analyser’s evidence span(s), extraction method and a confidence/status, rather than only a styled line on a canvas.

[PROP] Keep the fact snapshot immutable. Human explanations, tags, ownership, review decisions and architecture hypotheses belong in separately versioned overlays, as do generated Markdown pages. This mirrors Proschi's useful separation between editable authored source and rendered canvas behaviour without conflating its diagram primitives with code entities ([text-first editing](https://github.com/gvart/proschi/blob/5b9074a350f5e8ca1180091ea2c50e9ad4692716/frontend/src/components/Playground/Playground.tsx#L1504-L1518)). It also makes deletion and regeneration safe: update a derived page or overlay without silently revising the underlying facts.

[PROP] Search should state its corpus and ranking. OpenWiki's implementation is a useful lexical reference—it creates a temporary SQLite FTS5/BM25 index, with no embeddings, vector store or semantic reranker ([implementation](https://github.com/langchain-ai/openwiki/blob/c5deb62e5bbf06c83a4530cefc82547fa3b3cc19/src/retrieval/wiki.ts#L593-L672)). claude-obsidian's BM25 index is likewise note-chunk retrieval. A future semantic feature can be useful, but it must be separately configured, evaluated and labelled; it is not implied by BM25. The initial source explorer should therefore begin with deterministic path/symbol fields and expose why a result was ranked.

[PROP] An analysis run should also emit diagnostics: include/exclude rules, ignored generated/vendor paths, unreadable files, parser version, parse errors, snapshot fingerprint and counts by node/edge type. Display warnings beside affected results, and use a visible `dirty` status for working-tree bytes that do not represent a commit. This gives users a way to see what the tool did *not* know, rather than treating blank areas of a graph as factual absence.

## Pilot recommendation and acceptance evidence

1. **Choose the trial goal.** [PROP] Start docs-first if the pain is orientation and shared vocabulary. Choose the fact explorer only if source-accurate navigation/filtering is an immediate requirement. Confirm language, privacy, working-tree policy and users before selecting an extractor.
2. **Run a no-model, no-network documentation trial.** [PROP] Produce a small, reviewed wiki/vault with snapshot ID and source links. Do not imply a model generated or verified any claim. The actual project-native model generation paths were not run.
3. **If needed, spike a single-language fact index.** [PROP] Test file inventory, declarations, relative imports/exports, exact source links, parse failures and dynamic imports on fixture repositories. Start read-only, in an ignored output directory; no hosted UI/model, telemetry or connector OAuth is required.
4. **Test the experience, not only JSON.** [PROP] Check keyboard search, URL-restored filters, stable sorting, selection synchronization, source-anchor validity, graph fallback, stale snapshot banners and offline export. Proschi simulation must remain out of acceptance metrics unless calibrated trace inputs are explicitly included.
5. **Add optional derived views last.** [PROP] Spike an OpenUI `code_graph` artifact renderer only against fixed local JSON; later emit OpenWiki prose, Obsidian notes, or a Proschi slice from the same immutable snapshot. These consumers must not become the fact authority.

## Checks, limits, and residual risk

[RUN] This research did not install dependencies, execute project agents/hooks, call models, contact external APIs, launch browsers, or run native Obsidian. The known checks were narrow: Node `v22.22.2` satisfied the documented OpenWiki floor but the checkout had no dependencies/build output; Project Documenter converters stopped at missing npm imports; RepoAgent’s host Python was `3.10.12`, below its declared Python 3.11 floor; and claude-obsidian’s individual transaction/BM25 checks passed while the full test suite hit the sandbox’s socket restriction. These observations establish neither production compatibility nor comparative performance.

[PROP] Before adoption, separately verify current licenses, provider terms, telemetry/egress, privacy/retention, accessibility, scale, target-language parsing, and native app behavior. Do not infer cost, performance, graph equivalence, or semantic truth from the source inspection. The practical decision is therefore simple: begin with OpenWiki or Obsidian for low-setup documentation value; add a custom code-fact explorer only when the product needs source-accurate, searchable/sortable code relationships.
