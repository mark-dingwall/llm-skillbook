# Native Proschi authoring and delivery

Verified against upstream Proschi `b5f68f17214407aef34c212c5eef66d2bca14962`, tooling0.19.0. Discover the actual installed version before relying on these contracts. Record the selected parser, renderer and reader/viewer; setup follows existing task authorization. Keep application source unchanged.

## Preflight and view choice

Establish the native command/version, applicable documentation and actual opening route early. A parser/static renderer and an interactive viewer are separate capabilities. If a required capability is unavailable, produce a labelled provisional artifact with unverified checks; do not invent a passing reader receipt.

Use upstream `plugin/skills/code-to-usecases/SKILL.md` and its cheat sheet for runtime encoding, and `infra-to-proschi` for applicable architecture/layout details. Adapt their assumptions: a library or type-only scope need not have network calls, capacities or several journeys. Source-model acceptance still precedes final translation; native guidance is not source evidence.

Choose a compact overview for small scopes, selected focused diagrams for larger ones, or native linked `system` views when their boundaries/entry-point contracts fit. Ordinary groups frame visible nodes; they do not themselves collapse or navigate. Linked systems support web Open/Expand with breadcrumbs and CLI render --focus; they require real imported diagrams and valid exposed-use-case mappings. Do not invent team/deployment/capacity facts to obtain drilldown. Record entry→detail→return routes; static/partial scopes may use named focused views rather than runtime playback.

## Model fact → actual display surface

| Fact | Native mapping | What to verify |
|---|---|---|
| Identity / concise responsibility | Node name, group label; optional metadata | Ordinary cards show name/technology/team, not their full description. Inspector/HLD access is different from always-visible canvas prose. |
| Reader-critical caveat / outcome | Text Note or visible group description; suitable HTTP step description | Check the chosen mode: unrelated notes can dim in playback. A stored description or source comment alone is not proof the reader sees it. |
| Structural/type/data relationship | Labelled architecture edge or appropriate data view | Imports/extends/contains are not calls, replies or events. Leave such edges out of runtime use cases. Runtime state/journey slots may be N/A. |
| Source-backed runtime interaction | Architecture connection plus appropriate `usecase` step | `->` is synchronous; `->>` is async publication, not proof of delivery. A method named publish may be synchronous. |
| Ordinary reply | `callee --> caller` inside the use case | Use the existing caller→callee architecture connection, not another edge merely for its return. Preserve genuine separately initiated reverse interactions. |
| Literal status / returned data | Reply label containing only actual status/value/body | `201` keeps the HTTP body empty. `2` can illustrate an actual scalar return; explain its source type and illustrative inputs separately, not as an added payload sentence. |
| No returned data / completion | Bare reply when source supports completion without data | Do not fabricate strings such as “save complete” or “credits now zero” in `responseBody`. Put explanations on visible explanatory surfaces. |

### Safe step annotation

- HTTP labels such as `POST /marks Two of three are affordable.` have a separate description in this revision. Non-HTTP free text becomes the step name, not an independent caption.
- Reply text after a status becomes `responseBody`. Thus `201 Third point skipped` creates displayed response content; it does not add narration to an empty reply. There is no general independent per-reply caption field here. Keep the actual response empty and show the partial-outcome fact elsewhere.
- A bodyless successful status may not get a separate status-only player panel. Put reader-critical status/outcome in a visible note or other verified surface as well; do not add a fake body to force that panel.
- `#` comments are source-only. Use-case descriptions and ordinary node descriptions are not universal playback captions.
- For typed technologies, begin operations with appropriate supported verbs where source evidence justifies that abstraction. Inspect diagnostics; do not invent literal SQL or protocol data merely to silence a warning.
- `json`/`xml`/`text` payload markers and bare `{`, `[` or `<` at start/after whitespace affect payload parsing. Keep arbitrary bracketed notes off step labels; preserve real endpoint placeholders and real payloads. Not every angle bracket inside a word triggers this rule.
- Autoplay is fixed at2seconds per frame in this version. Use concise captions and native pause/manual steps for reading. Custom timing is not a DSL duration field.

## Worked native example

[quota-placement.proschi](../examples/quota-placement.proschi) is one complete example combining a runtime slice and a separate type-only group. The API node deliberately abstracts controller plus placement function. In the source, place returns Bank's accepted integer2 to the controller, which discards it and returns201 with no body. The notes display the partial outcome, integer return and empty HTTP response; the source map describes the collapsed internal call. Bare internal replies add no fabricated return strings. The DB's technology/deployment is unspecified, and publication is only a synchronous in-memory append.

Example learner questions: which marks persist; where credit and pending state live; whether the type-only import proves API runtime integration. Start with the overview notes, then “Three marks, two credits.” The small scope uses a compact view; it does not demonstrate linked-system drilldown or every failure case. For a models-only request, retain the structural relationship and mark runtime journey/state N/A rather than reuse that API journey.

Establish equivalent facts from each target repository. Source references/model mappings and learner questions belong alongside a real artifact; the example's facts are not defaults for other applications.

## Native validation and handoff

With the selected compatible native executable, the example can be checked with:

```sh
proschi --version
proschi check --strict quota-placement.proschi
proschi parse quota-placement.proschi
proschi fmt --check quota-placement.proschi
proschi render --format html --out static quota-placement.proschi
proschi share-link quota-placement.proschi
```

Use native `--help` for the installed version; a local checkout's `node tooling/dist/cli.cjs` is an equivalent invocation after its documented build. Format a working copy when needed. Inspect actual parse diagnostics and fields, including absence of responseBody for an empty201, rather than treating a rendered file as validation. Native flow assertions can check authored DSL invariants but cannot prove source semantics.

`render` emits static SVG/sequence/HTML/HLD documents. Its HTML does not contain the interactive player. Choose HLD/entities/decisions only when useful and supported by source/docs; do not invent rationale, metrics or traffic to fill sections.

`share-link` creates an editor URL containing source/imports; `--base` selects the intended local or hosted editor. Verify the selected reader route and snapshot; no cloud account/publication is required merely to construct a link. An existing compatible local editor/viewer is also valid. Match source/imports, parser and tested viewer versions, or explicitly verify compatibility.

Deliver: source and required imports; snapshot/tool identity; tested opening command/link; first view/journey and detail/return route; delivered static/interactive capability and limits; supporting model/source evidence and both receipts. A static-first artifact can be useful when it answers the agreed learner questions, but cannot close promised playback checks. Open the exact handed-over artifact, not only the author's workspace.

## Reader check and troubleshooting

A fresh reader answers the learner questions from the artifact before reading internal Markdown. Inspect actual note/description visibility, labels, meaningful compact/desktop states, promised navigation and all authored playback moments. Check later replies and return order, empty-body semantics, highlights/direction and pause/step controls. Record what was actually observed.

Use native authoring/layout guidance first. For a reproduced native renderer defect, preserve source truth; a bounded authorized patch to owned tooling may be appropriate. Verify and disclose its version/portability implications instead of silently changing codebase facts or substituting a different diagram tool. Unavailable checks remain labelled limitations.

Primary source: [native authoring skill](https://github.com/gvart/proschi/blob/b5f68f17214407aef34c212c5eef66d2bca14962/plugin/skills/code-to-usecases/SKILL.md), [step/reply parser](https://github.com/gvart/proschi/blob/b5f68f17214407aef34c212c5eef66d2bca14962/frontend/src/dsl/parser.ts#L2742-L2800), [label parsing](https://github.com/gvart/proschi/blob/b5f68f17214407aef34c212c5eef66d2bca14962/frontend/src/dsl/parser.ts#L3418-L3469), [native player](https://github.com/gvart/proschi/blob/b5f68f17214407aef34c212c5eef66d2bca14962/frontend/src/components/UseCases/UseCasePlayback.tsx), [static writer](https://github.com/gvart/proschi/blob/b5f68f17214407aef34c212c5eef66d2bca14962/tooling/src/render/index.ts#L101-L148), [systems](https://github.com/gvart/proschi/blob/b5f68f17214407aef34c212c5eef66d2bca14962/docs/SYSTEMS.md).
