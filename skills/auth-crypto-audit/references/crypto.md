# Cryptography rules (CRYPTO-*)

Rule fields: **Requirement** (what the code must do), **Why**, **Severity** if violated, **Detect** (grep seeds and what to look for; a starting point, not the whole check), **Source** (document, version, section), **Verified against** (added by a refresh: the exact section a fetcher checked, with its caveats), **Status** (`unverified`, `verified <date>`, `superseded <date> by <ID>`, `withdrawn <date>: <reason>`). IDs are permanent and never reused.

General principle: use a well-reviewed library's high-level API (libsodium/NaCl, Tink, Go's `crypto/*` and `x/crypto`, Node's `crypto` with AEAD, the platform's KMS) rather than assembling primitives yourself. Most crypto failures are composition and parameter mistakes, not broken algorithms.

## Algorithms and modes

### CRYPTO-001 Use authenticated encryption
- **Requirement:** Symmetric encryption uses an AEAD mode (AES-GCM, ChaCha20-Poly1305, AES-GCM-SIV, XChaCha20-Poly1305) or encrypt-then-MAC with separate keys. Never ECB. Never CBC/CTR without a MAC verified before decryption.
- **Why:** Unauthenticated ciphertext can be modified undetected; CBC without a MAC enables padding-oracle plaintext recovery.
- **Severity:** high
- **Detect:** `ECB`, `NewCBCEncrypter`, `NewCBCDecrypter`, `NewCTR`, `aes-256-cbc`, `aes-128-ecb`, `createCipheriv('aes-…-cbc'`, `AES/CBC/PKCS5Padding`, `Cipher.getInstance("AES")` (defaults to ECB in Java), `crypto.createCipher(` (removed in Node 22; MD5-based key derivation, no IV).
- **Source:** OWASP Cryptographic Storage Cheat Sheet ("Cipher Modes"); OWASP ASVS 5.0 V11 (Cryptography)
- **Verified against:** OWASP ASVS 5.0.0 V11.3.1; Appendix C 'AES Cipher Modes' (CBC needs an associated MAC); OWASP Cryptographic Storage Cheat Sheet, 'Cipher Modes' (master branch, fetched 2026-12-16)
- **Status:** verified 2026-12-16

### CRYPTO-002 Never reuse a nonce with the same key
- **Requirement:** AEAD nonces are unique per key: a 96-bit random nonce from a CSPRNG, or a counter that can never repeat (including across restarts and replicas). With random 96-bit GCM nonces, rotate the key well before 2^32 messages. Prefer XChaCha20-Poly1305 or AES-GCM-SIV when nonce management is hard.
- **Why:** A repeated GCM nonce leaks the XOR of plaintexts and lets an attacker forge messages.
- **Severity:** critical
- **Detect:** constant or zero nonces/IVs (`make([]byte, 12)` passed without filling, `iv = b'\x00'*16`, `Buffer.alloc(12)`), nonces derived from timestamps or row ids, counters held only in memory, `math/rand` for nonces.
- **Source:** NIST SP 800-38D §8; OWASP Cryptographic Storage Cheat Sheet
- **Verified against:** OWASP ASVS 5.0.0 V11.3.4; NIST SP 800-38D (Final, Nov 2007), Sections 8.2 and 8.3. The rule cites only Section 8; the invocation limit is in Section 8.3.
- **Status:** verified 2026-12-16

### CRYPTO-003 No broken or deprecated primitives
- **Requirement:** Don't use DES, 3DES/TDEA, RC4, Blowfish, MD4, MD5 or SHA-1 for any security purpose (signatures, MACs on new designs, integrity, password storage, key derivation, token generation). Non-security uses (cache keys, ETags) are acceptable but should be named so a reader can tell.
- **Why:** These have practical collision or key-recovery attacks, or too small a block or key size.
- **Severity:** high
- **Detect:** `md5`, `MD5`, `sha1`, `SHA1`, `SHA-1`, `des`, `3des`, `DESede`, `rc4`, `RC4`, `Blowfish`, `crypto/md5`, `crypto/sha1`, `hashlib.md5`, `createHash('md5'|'sha1')`.
- **Source:** NIST SP 800-131A Rev. 2; OWASP ASVS 5.0 V11
- **Verified against:** OWASP ASVS 5.0.0 V11.4.1; Appendix C 'Hash Functions for General Use Cases' (MD4/MD5 D; SHA-1 L); NIST SP 800-131A Rev. 2 (Final, March 2019), Table 1 (Approval Status of Symmetric Algorithms)
- **Status:** verified 2026-12-16

### CRYPTO-004 Minimum key sizes and strength
- **Requirement:** At least 128 bits of security for every primitive: AES-256 or AES-192 (AES-128 is Legacy under ASVS Appendix C and needs a documented reason in the cryptography inventory), RSA at least 3072 bits, ECC P-256/P-384/P-521 or X25519/Ed25519, HMAC keys ≥ the hash output size, and at least 256 bits. Key exchange uses FFDH with L >= 3072 or ECDH with f >= 256.
- **Why:** Smaller keys are within reach of well-funded attackers. RSA-2048 gives about 112 bits, which is below the 128 bits ASVS 11.2.3 requires.
- **Severity:** high
- **Detect:** `GenerateKey(rand.Reader, 1024)`, RSA keys of 2048 bits in new signing or key-transport code, `modulusLength: 1024`, `modulusLength: 2048`, `RSA_1024`, `secp192`, `P-192`, `AES-128` in new code, short HMAC secrets in config (`JWT_SECRET=changeme`).
- **Source:** OWASP ASVS 5.0.0 V11.2.3 and Appendix C (Equivalent Strengths; Key Exchange); NIST SP 800-57 Part 1 Rev. 5 Table 2; NIST SP 800-131A Rev. 2
- **Verified against:** OWASP ASVS 5.0.0 V11.2.3 ("a minimum of 128-bits of security … RSA requires a 3072-bit key"); NIST SP 800-131A Rev. 2 and RFC 9325 §4.5 set the lower 2048-bit / 112-bit floor that this rule now exceeds
- **Status:** verified 2026-12-16

### CRYPTO-005 Signatures and key exchange use current schemes
- **Requirement:** Signatures use Ed25519/Ed448, ECDSA (P-256/P-384/P-521) with a verified library, or RSASSA-PSS. RSA PKCS#1 v1.5 signatures are Disallowed by ASVS 5.0 Appendix C; RS256 JWTs needed for interop require a documented, time-limited exception in the cryptography inventory. Classical TLS endpoint certificates (server and mutual-TLS client) use ECDSA P-384 or RSA (key size per CRYPTO-004; never below 2048 bits); replace P-256 endpoint keys. RSA encryption uses OAEP, never PKCS#1 v1.5 padding. Key exchange uses ECDH (X25519/P-256) or ML-KEM hybrids, not static RSA key transport.
- **Why:** PKCS#1 v1.5 encryption is vulnerable to Bleichenbacher padding oracles; static RSA key exchange has no forward secrecy.
- **Severity:** high
- **Detect:** `EncryptPKCS1v15`, `DecryptPKCS1v15`, `RSA/ECB/PKCS1Padding`, `RSA_PKCS1_PADDING`, `padding.PKCS1v15()` used with `encrypt`; `RS256` or `SHA256withRSA` in new signing code without a documented exception; TLS certificate requests with P-256 endpoint keys.
- **Source:** OWASP ASVS 5.0.0 V11.3.1, V11.6.2, Appendix C (Digital Signatures; Key Exchange Mechanisms); OWASP Transport Layer Security Cheat Sheet ("Use Strong Keys and Protect Them"); NIST SP 800-131A Rev. 2; RFC 9325 §4.5
- **Status:** verified 2026-12-16

### CRYPTO-006 Plan for post-quantum migration
- **Requirement:** Long-lived confidential data and long-lived signing keys have an inventory and a migration path to ML-KEM (FIPS 203) and ML-DSA/SLH-DSA (FIPS 204/205), typically through hybrid modes as libraries and TLS stacks support them. The design is crypto-agile: algorithm identifiers are stored with ciphertext and keys, and keys and stored ciphertext can be re-encrypted under a new algorithm without redesign. Quantum-vulnerable public-key schemes (RSA, DH, ECC, of any size) are treated as deprecated after 2030 and disallowed after 2035.
- **Why:** "Harvest now, decrypt later" threatens data recorded today. NIST IR 8547 (final, October 2026) deprecates quantum-vulnerable digital signature and key-establishment schemes after 2030 and disallows them after 2035.
- **Severity:** low (medium for data with a confidentiality life beyond 2035)
- **Detect:** ciphertext formats with no version or algorithm byte, algorithm names hard-coded in many places.
- **Source:** NIST IR 8547 (final, October 2026), §4 and Tables 2 and 4; FIPS 203/204/205 (August 13, 2024); OWASP ASVS 5.0.0 V11.1.2, V11.2.2
- **Status:** verified 2026-12-16

## Randomness

### CRYPTO-007 Use a CSPRNG for every security value
- **Requirement:** Tokens, session ids, nonces, IVs, salts, keys, reset codes, invite codes, CSRF tokens and OTPs come from a cryptographically secure RNG.
- **Why:** Non-cryptographic PRNGs are predictable from a few outputs.
- **Severity:** critical
- **Detect:** Go `math/rand` (including `math/rand/v2` outside `ChaCha8` with a secure seed), JS `Math.random`, Python `random.`, Java `java.util.Random`, PHP `rand(`/`mt_rand(`, `uuid.v1`/time-based UUIDs used as secrets, `Date.now()` in token generation.
- **Source:** OWASP ASVS 5.0 V11 (Random values); NIST SP 800-90A Rev. 1
- **Verified against:** OWASP ASVS 5.0.0 V11.5.1; Appendix C 'Random Values'; OWASP Cryptographic Storage Cheat Sheet, 'Secure Random Number Generation'. NIST SP 800-90A Rev. 1 (Final, June 2015) also applies; ASVS V11 was not in this batch.
- **Status:** verified 2026-12-16

### CRYPTO-008 Enough entropy in secrets
- **Requirement:** Bearer secrets (session ids, API keys, reset/invite/magic-link tokens, refresh tokens) come from a CSPRNG and have at least 128 bits of entropy. UUIDs, including UUIDv4 from a CSPRNG-backed library, are not acceptable as secrets because they do not meet the 128-bit condition (UUIDv4 has 122 random bits). Short numeric codes (OTPs) need strict rate limits and short lifetimes to compensate.
- **Why:** Low-entropy tokens can be brute-forced online or offline.
- **Severity:** high
- **Detect:** `rand.Read(make([]byte, 8))`, `randomBytes(8)`, 4-6 digit codes without a rate limit or expiry, tokens built from user data, `uuid.New()`, `uuid.NewString()`, `crypto.randomUUID()` used as a session, API or reset token.
- **Source:** OWASP ASVS 5.0.0 V11.5.1; OWASP Session Management Cheat Sheet (session ID entropy)
- **Status:** verified 2026-12-16

### CRYPTO-009 Handle RNG errors
- **Requirement:** Errors from the CSPRNG are checked and stop the operation (fail closed). Never fall back to a weaker source.
- **Why:** An ignored error can leave a buffer of zeros used as a key or token.
- **Severity:** high
- **Detect:** `_ , _ = rand.Read(`, `rand.Read(b)` with the error ignored, try/except around `secrets`/`os.urandom` that falls back to `random`.
- **Source:** OWASP ASVS 5.0 V11 (unverified section)
- **Verified against:** partial only, 2026-12-16: no ASVS 5.0.0 requirement covers handling CSPRNG errors (V11.5.2 is the closest); citation still unchecked
- **Status:** unverified

## Hashing, MACs and key derivation

### CRYPTO-010 Store passwords with a slow, salted password hash
- **Requirement:** Argon2id (minimum m=19 MiB, t=2, p=1, or an equivalent trade-off from OWASP's table), scrypt (N=2^17, r=8, p=1), bcrypt (cost ≥ 10, mind the 72-byte input limit) or PBKDF2-HMAC-SHA-256 with ≥ 600,000 iterations (SHA-512: ≥ 220,000) where FIPS compliance is required. Unique random salt per password, stored with the hash and its parameters so they can be raised later.
- **Why:** Fast hashes (even salted SHA-256) let attackers try billions of guesses per second after a database leak.
- **Severity:** critical
- **Detect:** `sha256(password`, `sha512(password`, `md5(password`, `HashPassword` implementations, `pbkdf2` with low iteration counts, `bcrypt.GenerateFromPassword(…, 4|bcrypt.MinCost)`, `bcrypt` with pre-hashing that could contain NUL bytes.
- **Source:** OWASP Password Storage Cheat Sheet ("PBKDF2": 600,000 for SHA-256, 220,000 for SHA-512); OWASP ASVS 5.0.0 V11.4.2 and Appendix C ("Hash Functions for Password Storage"); NIST SP 800-63B-4 §3.1.1.2; NIST SP 800-132 §5.2 (1,000 iterations is only the floor; "as large as possible")
- **Verified against:** OWASP ASVS 5.0.0 V11.4.2; Appendix C 'Hash Functions for Password Storage' (argon2id t=2 m>=19 MiB; scrypt N>=2^17; PBKDF2 SHA-512 >=210,000; PBKDF2 SHA-256 >=600,000; bcrypt cost >=10)
- **Status:** verified 2026-12-16

### CRYPTO-011 Upgrade password hashes on login
- **Requirement:** When the stored hash uses an outdated algorithm or parameters, re-hash with current parameters after a successful login. A legacy hash can also be wrapped (e.g. Argon2id(md5_hash)) to protect it immediately.
- **Why:** Otherwise weak hashes from old users persist indefinitely.
- **Severity:** low
- **Detect:** hash verification code with no rehash branch (`NeedsRehash`, `needs_update`, `password_needs_rehash`).
- **Source:** OWASP Password Storage Cheat Sheet ("Upgrading Legacy Hashes")
- **Verified against:** OWASP Password Storage Cheat Sheet, 'Upgrading the Work Factor' and 'Upgrading Legacy Hashes'
- **Status:** verified 2026-12-16

### CRYPTO-012 Use HMAC or a KDF, not raw hashes, for keyed purposes
- **Requirement:** Keyed integrity uses HMAC (or KMAC/Poly1305), never `hash(secret + data)` (length extension). Derive multiple keys from one secret with HKDF (with distinct `info` labels), not by hashing or slicing. Hash tokens at rest with SHA-256 only when they already carry ≥ 128 bits of entropy; low-entropy secrets need a password hash.
- **Why:** Naive constructions allow forgery or key reuse across purposes.
- **Severity:** high
- **Detect:** `sha256(secret +`, `sha256(key || msg)`, the same key used for encryption and MAC, one key used for several purposes (cookies, JWTs, CSRF) without derivation.
- **Source:** OWASP Cryptographic Storage Cheat Sheet; NIST SP 800-108/HKDF RFC 5869 (unverified)
- **Status:** unverified

### CRYPTO-013 Compare secrets in constant time
- **Requirement:** Comparisons of MACs, tokens, password-hash outputs, API keys, CSRF tokens and signatures use a constant-time function. Better still, look up by a hash of the token rather than comparing secrets in application code.
- **Why:** Early-exit comparisons leak, through timing, how many leading bytes matched.
- **Severity:** medium
- **Detect:** `==` / `===` / `bytes.Equal` / `strings.EqualFold` / `.equals(` on tokens or MACs; constant-time helpers: `subtle.ConstantTimeCompare`, `hmac.Equal`, `crypto.timingSafeEqual`, `hmac.compare_digest`, `MessageDigest.isEqual`.
- **Source:** OWASP ASVS 5.0 V11 (unverified section)
- **Verified against:** OWASP ASVS 5.0.0 V11.2.4
- **Status:** verified 2026-12-16

## Keys and secrets

### CRYPTO-014 No secrets in source, images or client bundles
- **Requirement:** Keys, passwords, API keys and signing secrets come from a secret manager or injected environment/files at runtime. They are never committed, never baked into container images, and never shipped in front-end bundles (anything prefixed for client exposure, such as `VITE_`, `NEXT_PUBLIC_` or `REACT_APP_`, is public).
- **Why:** Committed secrets leak through history, forks, CI logs and image layers.
- **Severity:** critical
- **Detect:** high-entropy literals, `-----BEGIN`, `sk_live_`, `AKIA`, `api_key =`, `.env` files tracked by git, `ENV SECRET=` in Dockerfiles/Containerfiles, `VITE_*SECRET*`, `NEXT_PUBLIC_*KEY*` holding a private key.
- **Source:** OWASP Secrets Management Cheat Sheet; OWASP ASVS 5.0 V13 (Configuration)
- **Verified against:** OWASP Secrets Management Cheat Sheet, Section 5.1 'Injection of Secrets (file, in-memory)'
- **Status:** verified 2026-12-16

### CRYPTO-015 Validate key material at startup and fail closed
- **Requirement:** Keys are decoded and length-checked at startup. A missing, malformed or too-short key stops the service rather than falling back to a default, an empty key, or a randomly generated per-process key that silently breaks multi-replica setups.
- **Why:** Fallback keys either are guessable or cause outages that tempt someone to disable the check.
- **Severity:** high
- **Detect:** `if key == "" { key = "dev-secret" }`, `os.Getenv("KEY")` with no length check, `|| 'secret'`, `default="changeme"`.
- **Source:** OWASP Key Management Cheat Sheet; OWASP ASVS 5.0 V13
- **Status:** unverified

### CRYPTO-016 Separate keys by purpose and support rotation
- **Requirement:** Each key has one purpose (encryption, signing, MAC, per-tenant). Stored ciphertext and tokens carry a key id or version so keys can rotate without a flag day. There is a documented rotation and revocation path for each key.
- **Why:** Key reuse across purposes enables cross-protocol attacks, and keys that can't rotate don't get rotated after a leak.
- **Severity:** medium
- **Detect:** one env var used by several subsystems, ciphertext with no version prefix, `kid` ignored when verifying.
- **Source:** NIST SP 800-57 Part 1 Rev. 5 §5.2 and §5.3 (cryptoperiods); OWASP Key Management Cheat Sheet
- **Verified against:** NIST SP 800-57 Part 1 Rev. 5 (Final, May 2020), Section 5.3 'Cryptoperiods' (as quoted by the OWASP Key Management Cheat Sheet). The rule's Section 5.2 reference was not checked.
- **Status:** verified 2026-12-16

### CRYPTO-017 Keep keys out of logs, errors and responses
- **Requirement:** Keys, tokens, passwords and their derivatives are never logged, put in error messages, returned to clients, or sent to analytics. Redact them in structured logging.
- **Why:** Logs have wide access and long retention.
- **Severity:** high
- **Detect:** `log.*(token`, `log.*(password`, `fmt.Printf("%+v", req)` on request structs holding secrets, logging full headers (`Authorization`, `Cookie`), error wrapping that includes secret values.
- **Source:** OWASP ASVS 5.0 V16 (Security Logging); OWASP Logging Cheat Sheet (unverified)
- **Status:** unverified

### CRYPTO-018 Encrypt sensitive data at rest at the application layer where it matters
- **Requirement:** Long-lived bearer credentials held by the server (OAuth refresh tokens, third-party API tokens, TOTP seeds) are encrypted with an AEAD under a key kept outside the database, with the record id bound as associated data where practical. Short-lived or one-time tokens are stored hashed.
- **Why:** A database dump or backup leak then doesn't hand out working credentials; associated data stops ciphertexts being swapped between rows.
- **Severity:** high
- **Detect:** columns named `*_token`, `secret`, `totp_seed`, `refresh_token` written as plaintext; `Seal(nil, nonce, pt, nil)` with no associated data on per-row secrets.
- **Source:** OWASP Cryptographic Storage Cheat Sheet; OWASP ASVS 5.0 V14 (Data Protection)
- **Status:** unverified

## Transport

### CRYPTO-019 TLS 1.2 minimum, TLS 1.3 preferred
- **Requirement:** Servers and clients accept only TLS 1.2 and 1.3. TLS 1.2 suites are ECDHE with AEAD only. No SSLv3, TLS 1.0 or 1.1, and no CBC, RC4 or static-RSA suites for new configs.
- **Why:** Older versions and suites have practical downgrade and decryption attacks.
- **Severity:** high
- **Detect:** `MinVersion: tls.VersionTLS10|11`, `ssl_protocols TLSv1 TLSv1.1`, `secureProtocol: 'TLSv1_method'`, `ssl.PROTOCOL_TLSv1`, custom `CipherSuites` lists.
- **Source:** NIST SP 800-52 Rev. 2; RFC 9325; Mozilla Server Side TLS; OWASP TLS Cheat Sheet
- **Verified against:** OWASP ASVS 5.0.0 V12.1.1, V12.1.2; RFC 9325 (BCP 195, Nov 2022), Section 3.1.1 (TLS 1.0 and 1.1 MUST NOT be negotiated) and Section 4.2 (CBC suites SHOULD NOT be used without encrypt_then_mac); NIST SP 800-52 Rev. 2 (Aug 2019); OWASP TLS Cheat Sheet, 'Only Support Strong Protocols'
- **Status:** verified 2026-12-16

### CRYPTO-020 Never disable certificate verification
- **Requirement:** TLS clients verify the certificate chain and hostname. Test-only exceptions must be impossible to enable in production builds.
- **Why:** Disabled verification makes every connection interceptable.
- **Severity:** critical
- **Detect:** `InsecureSkipVerify: true`, `rejectUnauthorized: false`, `NODE_TLS_REJECT_UNAUTHORIZED=0`, `verify=False`, `CERT_NONE`, `TrustAllCerts`, `sslmode=disable` or `sslmode=require` (no verification) for remote databases, `curl -k`.
- **Source:** OWASP TLS Cheat Sheet; OWASP ASVS 5.0 V12 (Secure Communication)
- **Verified against:** OWASP ASVS 5.0.0 V12.3.2 (also V12.3.4 for internal CAs)
- **Status:** verified 2026-12-16

### CRYPTO-021 HTTPS everywhere with HSTS
- **Requirement:** All browser-facing endpoints redirect HTTP to HTTPS and send `Strict-Transport-Security` with `max-age` ≥ 1 year (31536000), `includeSubDomains` where all subdomains are HTTPS. Internal service-to-service traffic carrying credentials is also encrypted, or the exception is documented and network-isolated.
- **Why:** Without HSTS, the first request can be downgraded and cookies stolen.
- **Severity:** medium
- **Detect:** missing `Strict-Transport-Security`, short `max-age`, `http://` URLs for APIs or auth callbacks in production config.
- **Source:** OWASP HTTP Strict Transport Security Cheat Sheet; OWASP ASVS 5.0 V12
- **Verified against:** partial only, 2026-12-16: ASVS 5.0.0 V12.2.1 supports the HTTPS-only part; ASVS V12 has no HSTS requirement, and the HSTS Cheat Sheet was not fetched
- **Status:** unverified

## Implementation hygiene

### CRYPTO-022 Don't roll your own crypto
- **Requirement:** No custom ciphers, custom MAC constructions, custom padding, hand-rolled JWT/JWS parsing, or home-made "encryption" (XOR, base64, ROT). Use maintained libraries at current versions.
- **Why:** Custom crypto is almost always broken in ways tests don't reveal.
- **Severity:** high
- **Detect:** functions named `encrypt`/`obfuscate` that use XOR or base64, manual `split('.')` on JWTs followed by `JSON.parse` without verification, custom PKCS#7 unpadding.
- **Source:** OWASP Cryptographic Storage Cheat Sheet; OWASP Top 10 2025 A04 Cryptographic Failures
- **Verified against:** OWASP ASVS 5.0.0 V11.2.1; OWASP Top 10 2025 A04 Cryptographic Failures
- **Status:** verified 2026-12-16

### CRYPTO-023 Fail safely on decryption and verification errors
- **Requirement:** Decryption, MAC and signature failures return a single generic error, are treated as authentication failures, and never fall back to accepting the unverified value. Don't reveal which step failed (padding vs MAC) to the client.
- **Why:** Distinguishable errors create oracles; fallbacks turn verification into a suggestion.
- **Severity:** high
- **Detect:** `catch { return payload }`, error messages like "bad padding" sent to clients, `if err != nil { log; continue }` after verification.
- **Source:** OWASP ASVS 5.0 V11 (unverified section)
- **Verified against:** OWASP ASVS 5.0.0 V11.2.5
- **Status:** verified 2026-12-16

### CRYPTO-024 Base64/encoding is not encryption
- **Requirement:** Data described as encrypted, signed or protected actually is. Base64, hex, URL-encoding and compression provide no confidentiality or integrity.
- **Why:** Reviewers and users trust the label.
- **Severity:** high
- **Detect:** `encrypt` functions that only call `base64`, "encoded" tokens decoded and trusted without a signature check, `btoa`/`atob` on security values.
- **Source:** OWASP Top 10 2025 A04 Cryptographic Failures
- **Status:** unverified

### CRYPTO-025 Key wrapping uses AES-256 and a KEK at least as strong as the wrapped key
- **Requirement:** Keys are wrapped only with AES-256 in KW or KWP mode (NIST SP 800-38F). The key-encryption key (KEK) provides at least the same security strength as the key it protects, including wrapped private keys. AES-192 or AES-128 KEKs are used only when documented in the cryptography inventory.
- **Why:** A weaker wrapping key caps the strength of everything it protects, and custom wrap constructions usually lack authentication.
- **Severity:** high
- **Detect:** key-wrap helpers that use AES-128 or AES-192 KEKs, wrapping implemented with AES-CBC or AES-CTR without a MAC, private keys wrapped with a symmetric key smaller than the key being protected.
- **Source:** OWASP ASVS 5.0.0 Appendix C 'Key Wrapping'
- **Verified against:** OWASP ASVS 5.0.0 Appendix C 'Key Wrapping'
- **Status:** verified 2026-12-16

### CRYPTO-026 TLS 1.2 AES-GCM nonce_explicit from the record sequence number
- **Requirement:** Where the project implements its own TLS 1.2 record layer with AES-GCM, nonce_explicit is populated from the 64-bit record sequence number, not from a random or fixed value.
- **Why:** Some deployed TLS stacks reused the AES-GCM nonce in TLS 1.2, which exposes plaintext and keys. TLS 1.3 avoids this by construction.
- **Severity:** medium
- **Detect:** custom TLS or DTLS record-layer code; nonce_explicit generated from random bytes, a constant, or a counter held only in memory.
- **Source:** RFC 9325 Section 7.2.1 (Nonce Reuse in TLS 1.2)
- **Verified against:** RFC 9325 (BCP 195, Nov 2022), Section 7.2.1 'Nonce Reuse in TLS 1.2'
- **Status:** verified 2026-12-16

### CRYPTO-027 Public TLS certificate validity and automated renewal
- **Requirement:** Publicly trusted TLS certificates have a validity period within the CA/Browser Forum maximum for their issuance date (200 days when issued on or after 2026-03-15, 100 days from 2027-03-15, 47 days from 2029-03-15). Renewal is automated, and each service reloads the renewed certificate without a manual step.
- **Why:** Manual renewal fails at shorter lifetimes, causing outages or expired certificates.
- **Severity:** medium
- **Detect:** certificate request configs and ACME or cert-manager settings with durations over the limit; manual certificate upload steps in deployment docs; certificates whose notAfter minus notBefore exceeds the limit.
- **Source:** OWASP Transport Layer Security Cheat Sheet, 'Plan for Shorter Certificate Lifetimes and Automate Renewal' (citing CA/Browser Forum TLS Baseline Requirements §6.3.2)
- **Verified against:** OWASP Transport Layer Security Cheat Sheet, 'Plan for Shorter Certificate Lifetimes and Automate Renewal' (citing CA/Browser Forum TLS Baseline Requirements §6.3.2)
- **Status:** verified 2026-12-16
