# Security invariants

The security properties this repository promises to keep. The auth-crypto-audit skill checks each one on every audit and reports a broken one as a regression. Add an entry when a control is introduced. Change or remove one only on purpose, in a reviewed change that says why.

Each entry: an ID that never changes, the property in one sentence, where it is enforced, where it is documented, and the related rule IDs.

## Authentication

- **INV-1** <property, e.g. "Permissions are granted only when the access token's organization matches the configured organization; any mismatch or missing claim denies.">
  - Enforced: `<path>:<line>`
  - Documented: `<doc or ADR>`
  - Rules: AUTHN-018, TOKEN-008, AUTHZ-007

## Sessions and tokens

- **INV-2** <property>
  - Enforced: `<path>:<line>`
  - Documented: `<doc>`
  - Rules: <IDs>

## Authorization

- **INV-3** <property>
  - Enforced: `<path>:<line>`
  - Documented: `<doc>`
  - Rules: <IDs>

## Cryptography and secrets

- **INV-4** <property>
  - Enforced: `<path>:<line>`
  - Documented: `<doc>`
  - Rules: <IDs>
