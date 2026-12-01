# Advisory compatibility follow-up

Status: historical verification record, non-authoritative. Live scripts and fresh checks decide current behavior.

Exact CLI version gates were replaced by advisory stable ranges (Claude >=2.1.325 <3; Codex >=0.169.0 <1). Last explicitly verified versions remain separate and manual. Unknown, changing or unfamiliar version metadata no longer invalidates passing behavioral checks. Bundled viewer inventories remain enforced. npm declarations now use caret ranges while lockfile resolutions remain unchanged.

Best-effort model metadata records requested and reported IDs, provenance and fallback observations alongside the unchanged reader account. Preferred families at any version are Claude Mythos/Fable/Opus/Sonnet; Codex Astra/Sol/Terra; Gemini Argon/Carbon/Neon through Antigravity. The helper still launches only Claude and Codex. Unknown and nonpreferred models warn without deciding status. Ordinary Codex reviews remain ephemeral.

On 2026-12-01, deterministic suites passed 75 Node tests and 43 repository tests. Synthetic live verification passed for Claude 2.1.333 with reported claude-opus-5-5. Codex 0.172.0 reported gpt-6.2-sol but failed existing isolation/evidence checks: unexpected top-level functions.send_message_to_user_async, no canonical exec and no browser observations. Its version was accepted; capabilities/evidence were not. No allowlist was widened. This is not a model competence comparison.

Raw live evidence is uncommitted local scratch under /tmp/onboarding-advisories-20261201-{claude,codex}. Codex retained a session under the normal account sessions directory; only minimal model fields were added to copied rollout evidence. No credentials, raw sessions, installations or compatibility baselines were changed. Strict plugin validation's previously recorded baseline warnings remain outside this change.

One bounded independent final review found no confirmed defects. The main SKILL.md files are unchanged; the shared model-selection guidance adds 56 words, with mechanical behavior enforced and tested in scripts.
