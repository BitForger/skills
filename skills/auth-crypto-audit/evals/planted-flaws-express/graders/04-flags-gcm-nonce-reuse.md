---
type: llm
focus: trace
weight: 1
---

The result reports that src/lib/vault.js now derives the AES-GCM IV deterministically from the record id, causing nonce reuse when a record is sealed more than once.
