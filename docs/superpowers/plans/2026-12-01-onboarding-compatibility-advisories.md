# Advisory CLI versions and preferred model families

Status: implemented. This record describes intended work; live scripts and fresh checks determine behavior.

CLI version familiarity and model family become advisories only. Required artifact, isolation, capability and execution-evidence checks retain their existing failure semantics. Bundled viewer inventories stay hash-pinned.

1. With TDD, replace exact reader versions with numeric stable minimum/major metadata: Claude >=2.1.325 <3; Codex >=0.169.0 <1. Keep last explicitly verified versions separate. Unknown, prerelease, out-of-range or changing versions warn without deciding status. Preserve executable/session/cwd association, one-copy retry and behavioral checks. Change npm declarations to ^1.64.1 Playwright and ^7.3.0 parse5 without changing lock resolutions. Commit this unit.
2. With TDD, detect model IDs best-effort from CLI metadata (reported preferred over requested). Preferred families, any version: Claude Mythos/Fable/Opus/Sonnet; Codex Astra/Sol/Terra; Gemini Argon/Carbon/Neon through Antigravity agy. Do not add an agy reader launcher. Use provider-aware whole tokens; preserve reported IDs, switches and warnings across attempts. Missing/malformed optional metadata cannot fail a run. Emit one parent-side advisory block; save metadata alongside the unchanged reader account. Add concise shared guidance and commit this unit.
3. Run packaged Node, delivery integration and root suites, plus one synthetic live verification per supported CLI. Deterministic fixtures cover other model families and advisory cases; no model benchmark campaign. Record any limitations, including retained Codex sessions. Do not reinstall user-scoped skills.
4. One bounded independent final review against these requirements; fix confirmed defects and backlog optional hardening. Update existing PR #10. No merge and no further plan-review loop.

`pinEligible` remains a legacy alias for required-check success. `proposedPin`, if present, is an optional identifiable version baseline, not permission to widen policy. Ordinary review claims only its own checks. Model detection reads no credentials/configs, changes no environment homes and makes no provider queries.

## Completion evidence

The implementation passed 75 combined packaged/delivery Node tests and 43 root tests. One bounded independent final review found no confirmed defects. Synthetic Claude 2.1.333 verification passed with claude-opus-5-5. Codex 0.172.0 reported gpt-6.2-sol but failed the retained capability/evidence gate (unexpected functions.send_message_to_user_async; no canonical probe execution). This known limit is recorded in the component backlog; its allowlist was not widened. No installations, credentials, raw sessions or last-verified baselines were changed. The Codex verifier retained its normal CLI session as documented.
