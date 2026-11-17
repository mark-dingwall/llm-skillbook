"""Source-reviewed nested import of CodeBoarding's own relation-merging helpers.

Run in its compatible Python environment with the checkout on PYTHONPATH.
This calls builder/render APIs only; it does not run analysis, providers or LSP.
The source/model facts here are this example's facts, not other projects' defaults.
"""
import argparse
import ast
import json
from pathlib import Path

from agents.agent_responses import AnalysisInsights, Component, Relation, RelationEdge, SourceCodeReference
from agents.content_hash import (MethodSpan, hash_file_residual, hash_method_body,
    hash_repo_source_files, hash_whole_file, tree_hash_from_file_hashes)
from agents.file_index_models import FileEntry, FileMethodGroup, MethodEntry
from diagram_analysis.analysis_json import (build_unified_analysis_json,
    file_nested_relation_edges, parse_unified_analysis)
from output_generators.rendering import render


def build_example(repo: Path) -> str:
    path = "agents/relation_edges.py"
    source = (repo / path).read_text()
    functions = {n.name: n for n in ast.parse(source).body if isinstance(n, ast.FunctionDef)}
    names = ["merge_relations_by_pair", "append_or_merge_relation"]
    caller, callee = (functions[name] for name in names)
    assert any(isinstance(n, ast.Call) and isinstance(n.func, ast.Name)
               and n.func.id == callee.name for n in ast.walk(caller)), "Re-review changed source"
    lines = source.splitlines()
    methods, refs = [], []
    for name in names:
        fn = functions[name]
        qname = f"agents.relation_edges.{name}"
        methods.append(MethodEntry(qualified_name=qname, start_line=fn.lineno,
            end_line=fn.end_lineno, node_type="FUNCTION",
            content_hash=hash_method_body(lines, fn.lineno, fn.end_lineno)))
        refs.append(SourceCodeReference(qualified_name=qname, reference_file=path,
            reference_start_line=fn.lineno, reference_end_line=fn.end_lineno))
    leaves = [Component(name=label, component_id=f"1.{i+1}", description=description,
        key_entities=[refs[i]], file_methods=[FileMethodGroup(file_path=path, methods=[methods[i]])])
        for i, (label, description) in enumerate([
            ("Merge a list", "Iterates input relations and delegates each to the append-or-merge helper."),
            ("Append or merge", "Combines edges for an existing relation key, or appends a new relation.")])]
    detail_text = ("Two in-process helpers combine relation records by key. Start with Merge a list, "
                   "then inspect Append or merge and its source. Text Expand stays in this tab; "
                   "use Back to return. A graph-node expansion opens a new tab; close it to return.")
    parent = Component(name="Relation merging", component_id="1", description=detail_text,
        key_entities=[refs[0]], file_methods=[FileMethodGroup(file_path=path, methods=methods)])
    edge = RelationEdge(source=refs[0], target=refs[1], description="Direct invocation in reviewed source")
    def relation(edges):
        return Relation(relation="delegates each relation", src_id="1.1", dst_id="1.2",
            src_name=leaves[0].name, dst_name=leaves[1].name, is_static=False,
            evidence="Source-reviewed direct call; no native CFG analysis or runtime observation.",
            all_edges=edges)
    root = AnalysisInsights(description="Explore the relation-merging helpers, then follow their source.",
        components=[parent], components_relations=[relation([edge])],
        files={path: FileEntry(methods=methods, content_hash=hash_whole_file(lines),
            module_hash=hash_file_residual(lines, [MethodSpan(m.start_line, m.end_line) for m in methods]))})
    # Deliberately different: this input field is NOT independently persisted.
    detail = AnalysisInsights(description="This nested input description is not the saved introduction.",
        components=leaves, components_relations=[relation([])])
    parsed_shape = {"1": detail}
    file_nested_relation_edges(root, parsed_shape, repo)
    builder_shape = {cid: (scope, []) for cid, scope in parsed_shape.items()}
    text = build_unified_analysis_json(root, [parent], repo.name, repo,
        source_tree_hash=tree_hash_from_file_hashes(hash_repo_source_files(repo)),
        depth_cap=2, sub_analyses=builder_shape)
    saved, scopes = parse_unified_analysis(json.loads(text))
    assert scopes["1"].description == saved.components[0].description == detail_text
    assert scopes["1"].description != detail.description
    return text


def render_html_copy(canonical: Path, repo: Path, source_base: str,
                     output: Path, presentation: Path) -> None:
    """Change only display references, retaining native projection and ownership.

    source_base is a matching commit-pinned source URL or verified source viewer.
    This creates hrefs; activating them and checking line anchors is a reader gate.
    """
    if presentation.resolve() == canonical.resolve():
        raise ValueError("Presentation copy must not replace canonical analysis")
    data = json.loads(canonical.read_text())
    parse_unified_analysis(data)
    def adapt(components):
        for comp in components:
            for ref in comp["key_entities"]:
                path = ref.get("reference_file")
                if path:
                    relative = Path(path)
                    if relative.is_absolute() or ".." in relative.parts:
                        raise ValueError("Expected canonical in-snapshot relative reference")
                    target = (repo / relative).resolve()
                    if not target.is_relative_to(repo.resolve()) or not target.is_file():
                        raise ValueError(f"Source reference is outside the snapshot or missing: {path}")
                    ref["reference_file"] = f"{repo.name}/{relative.as_posix()}"
            adapt(comp.get("components", []))
    adapt(data["components"])
    presentation.write_text(json.dumps(data, indent=2) + "\n")
    render("html", analysis_path=presentation, repo_name=repo.name,
           output_dir=output, repo_ref=source_base.rstrip("/"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("repo", type=Path, help="Matching CodeBoarding source checkout")
    parser.add_argument("output", type=Path, help="Fresh owned directory, outside the source checkout")
    parser.add_argument("--source-base", required=True, help="Verified source snapshot URL base")
    args = parser.parse_args()
    repo, out = args.repo.resolve(), args.output.resolve()
    if out.is_relative_to(repo):
        parser.error("Keep this example's generated output outside its source snapshot")
    out.mkdir(parents=True, exist_ok=False)
    canonical = out / "analysis.json"
    canonical.write_text(build_example(repo))
    render_html_copy(canonical, repo, args.source_base, out / "html", out / "presentation.json")
    print(f"Rendered {out / 'html/overview.html'}; browser/source-link checks remain unverified.")


if __name__ == "__main__":
    main()
