# add repeatable CLI compatibility verification

Status: historical, non-authoritative; reconstructed milestone.

CLI upgrades deliberately fail closed until verified. A reusable verify-reader command replaced trial-specific probe scripts. It shares production launch controls, uses synthetic canaries, checks browser outcomes and runtime capabilities, and proposes manual pins through machine-readable results. Version discovery and process cleanup became bounded; startup diagnostics cannot silently authorize a pin. An early canary was useful supporting evidence but the stdout stream did not independently record its JavaScript. At this milestone Codex stayed Incomplete, exposing a maintenance limitation rather than proving an escape. A checksum challenge was considered and rejected because hashing claimed results does not prove their truth.
