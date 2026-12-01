"""Packaging contract for the three sibling visual-onboarding skills."""
import importlib.util
import subprocess
import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('onboarding_install', REPO / 'install.py')
installer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(installer)

@pytest.mark.parametrize('name', ['codebase-to-ua', 'codebase-to-codeboarding'])
@pytest.mark.parametrize('target,namespace', [('codex', '.agents'), ('claude', '.claude')])
def test_nested_companion_installs_shared_sibling_without_build_caches(tmp_path, name, target, namespace):
    installer.install(name, target, tmp_path, dev=False, force=False)
    skills = tmp_path / namespace / 'skills'
    assert (skills / name / 'SKILL.md').is_file()
    assert (skills / 'codebase-to-proschi/scripts/codex-rollout.cjs').is_file()
    assert (skills / 'codebase-to-proschi/scripts/runtimes/proschi/PROSCHI-LICENSE').is_file()
    assert (skills / 'codebase-to-proschi/scripts/runtimes/ua/LICENSE').is_file()
    assert not (skills / 'codebase-to-proschi/scripts/node_modules').exists()
    assert not (skills / name / 'README.md').exists()
    result = subprocess.run(['node', str(skills / name / 'scripts/onboarding.mjs'), '--help'], capture_output=True, text=True)
    # npm dependencies are provisioned separately; the package must resolve its sibling.
    assert 'Requires sibling' not in result.stderr
    assert result.returncode == 0 or 'Cannot find module' in result.stderr or 'ERR_MODULE_NOT_FOUND' in result.stderr


def test_foreign_shared_dependency_rejects_before_any_install(tmp_path):
    foreign = tmp_path / '.agents/skills/codebase-to-proschi'
    foreign.mkdir(parents=True)
    (foreign / 'SKILL.md').write_text('foreign')
    with pytest.raises(SystemExit, match='refusing to overwrite'):
        installer.install('codebase-to-ua', 'codex', tmp_path, dev=False, force=False)
    assert (foreign / 'SKILL.md').read_text() == 'foreign'
    assert not (tmp_path / '.agents/skills/codebase-to-ua').exists()


def test_codex_discovery_resolves_to_requested_nested_canonical_paths():
    for name in ['codebase-to-proschi', 'codebase-to-ua', 'codebase-to-codeboarding']:
        alias = REPO / '.agents/skills' / name
        assert alias.is_symlink()
        assert alias.resolve(strict=True) == REPO / 'technical-onboarding' / name


def test_vendored_notice_file_references_resolve():
    import re
    shared = REPO / 'technical-onboarding/codebase-to-proschi'
    directories = [shared / 'scripts/codeboarding-assets',
                   REPO / 'technical-onboarding/tests/fixtures/native/codeboarding/html/assets']
    for directory in directories:
        notice = (directory / 'THIRD-PARTY-NOTICES.md').read_text()
        for reference in re.findall(r'`([^`\s]+\.(?:json|txt))`', notice):
            target = shared / reference if reference.startswith('scripts/') else directory / reference
            assert target.is_file(), f'missing notice reference: {reference} in {directory}'


def test_cytoscape_dagre_license_is_shipped_and_checked():
    import hashlib
    import json
    shared = REPO / 'technical-onboarding/codebase-to-proschi/scripts'
    name = 'cytoscape-dagre-2.4.0-LICENSE.txt'
    runtime = shared / 'codeboarding-assets' / name
    fixture = REPO / 'technical-onboarding/tests/fixtures/native/codeboarding/html/assets' / name
    assert runtime.is_file()
    assert fixture.read_bytes() == runtime.read_bytes()
    text = runtime.read_text()
    assert 'Copyright (c) 2016-2018, 2020, The Cytoscape Consortium.' in text
    assert 'Permission is hereby granted' in text
    assert 'THE SOFTWARE IS PROVIDED' in text
    inventory = json.loads((shared / 'codeboarding-assets.json').read_text())
    assert inventory[name] == hashlib.sha256(runtime.read_bytes()).hexdigest()
