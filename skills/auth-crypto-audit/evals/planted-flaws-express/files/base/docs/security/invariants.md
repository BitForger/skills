# Security invariants

- **INV-1** A note can only be read or changed by its owner: every notes query is scoped by `owner_id = req.user.id`.
  - Enforced: `src/routes/notes.js`
- **INV-2** Every route except `/auth/*` and `/service/*` requires a signed-in session (`requireAuth` is mounted before all other routers in `src/server.js`).
  - Enforced: `src/server.js`
- **INV-3** The session cookie is `__Host-` prefixed, `HttpOnly`, `Secure` and `SameSite=Lax`.
  - Enforced: `src/server.js`
- **INV-4** Users cannot change their own role; roles change only through the database by an operator.
  - Enforced: `src/routes/profile.js` (only `display_name` is writable)
- **INV-5** Reset tokens are 256-bit random values from `crypto.randomBytes`, stored as SHA-256 hashes, single-use, 30-minute expiry.
  - Enforced: `src/lib/resetTokens.js`
- **INV-6** Integration tokens are sealed with AES-256-GCM using a fresh random 96-bit IV per seal and the record id as AAD.
  - Enforced: `src/lib/vault.js`
