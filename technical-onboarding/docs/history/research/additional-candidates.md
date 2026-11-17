> Historical research snapshot, non-authoritative. Imported from the original session; repository facts, star counts and recommendations describe the recorded snapshots. Temporary/private workspace links are retained as provenance text rather than functioning local links.

# Additional codebase visualization candidates

## TLDR

**Evaluate existing explorers before building a custom one.** The independent search found tools substantially closer to the original goal than the first six candidates. My initial shortlist is **Understand Anything** for learning-oriented UX, **CodeBoarding** for architecture maps, **Graphify** for portable searchable graph artifacts, and **Codebase Memory MCP** for persistent code intelligence with an agent interface and visual companion.

This is a discovery screen of current primary documentation and GitHub metadata, **not the source-level or runtime validation performed for parts of the original report**. Feature descriptions below are project claims unless stated otherwise. Sorting, keyboard usability, extraction correctness, scale, and the quality of LLM explanations remain to be tested.

Star counts were fetched from GitHub's public repository API on **4 November 2026, Australia/Sydney**, and rounded below. Stars indicate adoption/attention, not correctness. All nine repositories were unarchived in that metadata snapshot.

## Open-source shortlist

| Candidate | GitHub stars | Repository license | What its documentation offers | Fit / question to investigate |
| --- | ---: | --- | --- | --- |
| [Understand Anything](https://github.com/Egonex-AI/Understand-Anything) | ~90.2k | MIT | Interactive code knowledge graph, plain-English summaries, domain/business-process views, guided tours, and fuzzy/semantic search. Explicit Codex and other agent support. | **Closest advertised match to intuitive learning.** Validate how relationships are extracted, how model-generated explanations are grounded, and how search works in practice. |
| [Graphify](https://github.com/Graphify-Labs/graphify) | ~141.6k | Apache-2.0 | Local AST-based code graph; assistant skills; interactive `graph.html`, `graph.json`, and Markdown report. Viewer search/filter and extracted-versus-inferred edge labels. | **Strong portable artifact workflow.** Check source links, inference quality, and graph usability on a real repository. Inspect the current `v8` branch, not its older `main` README. |
| [Codebase Memory MCP](https://github.com/DeusData/codebase-memory-mcp) | ~48.0k | MIT | Persistent local code graph exposed through MCP. CBM Lens includes source reading, graph search/navigation, architecture views, and optional on-device browser AI. | **Strong ongoing agent/context candidate.** Lens is explicitly beta; validate the human UX and analysis coverage for the chosen language. |
| [CodeBoarding](https://github.com/CodeBoarding/CodeBoarding) | ~2.7k | MIT | Static analysis plus LLM-assisted component descriptions; expandable architecture maps with source references; CLI, editor, web, documentation, and CI workflows. | **Strong architecture/onboarding candidate despite fewer stars.** The repository supplies the engine/CLI; map out the separate viewer/hosting components before choosing a deployment. |
| [GitDiagram](https://github.com/ahmedkhaleel2004/gitdiagram) | ~18.7k | MIT | AI-generated interactive architecture diagrams, linked files/directories, Mermaid/PNG exports, and a remote MCP endpoint for reading public-repository diagram information. | **Quick overview candidate.** A generated architecture summary should not be treated as a complete symbol/dependency index. Hosted MCP is a separate service boundary. |
| [OpenDeepWiki](https://github.com/AIDotNet/OpenDeepWiki) | ~3.7k | MIT | Searchable repository docs, chat, MCP, mind maps, optional Graphify artifacts, and scheduled incremental processing. | **More complete documentation portal.** Heavier .NET/Next.js/database stack; useful if multi-repository publishing and administration matter. |
| [DeepWiki-Open / Grok-Wiki](https://github.com/AsyncFuncAI/deepwiki-open) | ~18.4k | MIT | Repository-generated wiki, visual diagrams, and code-centric guided tours. Current README directs users to the Grok-Wiki download. | **Worth comparing for generated documentation.** Validate the current open-source checkout versus the downloadable 2.0 product rather than relying on older setup articles. |
| [CodeGraphContext](https://github.com/CodeGraphContext/CodeGraphContext) | ~4.4k | MIT | Local source indexing into a graph database, relationship queries, file watching, CLI and MCP interfaces. | **Backend/context candidate.** The README emphasizes queries and agent access; assess the visual frontend separately before calling it an end-user explorer. |

Repository metadata is preserved in the search snapshot (historical workspace: `/home/mark/kramtime/diags/codebase-candidate-search-metadata.json`). Each repository link above is also the primary source for its current project identity, star display, and advertised scope.

## What I would trial first

1. **Understand Anything — can it teach you the system?** Its [README](https://github.com/Egonex-AI/Understand-Anything#readme) describes guided tours, architectural layers, business-domain views, and cross-agent installation. Test a concrete task such as following one user-facing feature from entry point through persistence, checking every important relationship against source.
2. **CodeBoarding — does it produce the right level of architecture?** Its [current README](https://github.com/CodeBoarding/CodeBoarding#readme) separates static relationships from model-assisted descriptions and documents `analysis.json`, nested diagrams, source references, and incremental updates. Compare the resulting components with how you actually explain the repository.
3. **Graphify — can we retain useful artifacts?** Its [v8 README](https://github.com/Graphify-Labs/graphify/blob/v8/README.md) documents browser search/filter, persisted JSON, source/inference labels, and assistant integration. Evaluate the open-source local tool separately from its advertised Cloud capabilities.
4. **Codebase Memory MCP — can the same model serve you and the agent?** Its [Lens documentation in the README](https://github.com/DeusData/codebase-memory-mcp#readme) describes source navigation, graph neighborhoods, architecture and gap indicators. The beta status makes a hands-on check especially valuable.

These priorities are my fit assessment, not a benchmark ranking. The target repository and language stack are still unspecified.

## Relevant candidate outside the open-source shortlist

[GitNexus](https://github.com/abhigyanpatwari/GitNexus), **~48.2k stars**, advertises symbols, calls, dependencies, a web graph explorer, and CLI/MCP access. It is technically relevant, but the current [LICENSE](https://github.com/abhigyanpatwari/GitNexus/blob/main/LICENSE) is **PolyForm Noncommercial 1.0.0**, with commercial licensing offered separately. Treat it as source-available with a use restriction, rather than grouping it with MIT/Apache candidates.

## Questions this screen does not settle

- Whether source extraction resolves imports, overloads, dynamic calls, aliases, and framework conventions accurately for your code.
- Whether displayed flows are observed runtime behavior, static possibilities, or LLM-authored interpretations.
- Whether search has a usable keyboard workflow and whether lists/tables support explicit, stable user-selected sorting. A graph search box alone does not satisfy the original sortable-inventory requirement.
- Whether source previews, URLs, filters, and selections remain usable on a large repository.
- What generation costs, refresh behavior, privacy, and external service dependencies look like in a real run.

No installers, agents, model calls, or application runtimes were executed for these new candidates. No additional repositories were cloned in this discovery pass.

The original [six-project deep dive](toolkit-report.md) remains useful for those projects. This broader discovery changes the next action: **trial these existing explorers before commissioning a custom extractor/viewer.**
