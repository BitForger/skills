# Authentication rules (AUTHN-*)

Same rule fields as `crypto.md`. Sessions, cookies, JWTs, OAuth/OIDC and CSRF are in `session.md`. Password storage is CRYPTO-010/011.

When the app delegates sign-in to an identity provider (WorkOS, Auth0, Okta, Entra, Cognito, Clerk, Keycloak), many of these rules are met by the provider. Check how the app is configured and how it consumes the result (AUTHN-018 to 022), and record which rules the provider covers rather than reporting them as missing.

## Passwords

### AUTHN-001 Password length, not composition
- **Requirement:** Minimum 15 characters when a password is the only factor; minimum 8 when it is used with another factor. Allow at least 64 characters. No composition rules (required digits, symbols, mixed case). Accept all printable ASCII including space, and Unicode (normalize consistently before hashing: NFC per NIST SP 800-63B-4, NFKC or NFKD also accepted).
- **Why:** Length drives strength; composition rules produce predictable patterns and push users to reuse.
- **Severity:** medium
- **Detect:** `minLength`, `min_length`, `len(password) <`, regexes such as `(?=.*[A-Z])(?=.*\d)`, `maxLength: 20`, password inputs that strip spaces.
- **Source:** NIST SP 800-63B-4 §3.1.1.2; OWASP ASVS 5.0 V6.2; OWASP Authentication Cheat Sheet
- **Verified against:** OWASP ASVS 5.0.0 V6.2.1, V6.2.5, V6.2.9
- **Status:** verified 2026-12-16

### AUTHN-002 No forced periodic rotation
- **Requirement:** Don't expire passwords on a schedule. Force a change only on evidence of compromise.
- **Why:** Scheduled rotation leads to weaker, incremented passwords.
- **Severity:** low
- **Detect:** `password_expires_at`, `passwordMaxAge`, `daysSinceChange > 90`.
- **Source:** NIST SP 800-63B-4 §3.1.1.2
- **Verified against:** NIST SP 800-63B-4 (August 2025), §3.1.1.2 Password Verifiers
- **Status:** verified 2026-12-16

### AUTHN-003 Check new passwords against a blocklist
- **Requirement:** Reject passwords found in breach corpuses, dictionary words, context-specific words (service name, username) and repetitive or sequential strings. A k-anonymity breach API (e.g. the range query of Have I Been Pwned's Pwned Passwords) is acceptable.
- **Why:** Credential stuffing and spraying succeed with common and breached passwords.
- **Severity:** medium
- **Detect:** password set/change handlers with only a length check.
- **Source:** NIST SP 800-63B-4 §3.1.1.2; OWASP ASVS 5.0 V6.2
- **Verified against:** OWASP ASVS 5.0.0 V6.2.4, V6.2.12; NIST SP 800-63B-4 (August 2025), §3.1.1.2 Password Verifiers
- **Status:** verified 2026-12-16

### AUTHN-004 Allow password managers and paste
- **Requirement:** Password fields allow paste and autofill (`autocomplete="current-password"` / `"new-password"`); offer an option to show the password.
- **Why:** Blocking managers pushes users toward short, reused passwords.
- **Severity:** low
- **Detect:** `onPaste={e => e.preventDefault()}`, `autocomplete="off"` on password fields.
- **Source:** NIST SP 800-63B-4 §3.1.1.2; OWASP ASVS 5.0 V6.2
- **Verified against:** OWASP ASVS 5.0.0 V6.2.7; NIST SP 800-63B-4 (August 2025), §3.1.1.2 Password Verifiers
- **Status:** verified 2026-12-16

### AUTHN-005 No password hints or knowledge-based questions
- **Requirement:** Don't store password hints or use security questions ("mother's maiden name") for authentication or recovery.
- **Why:** The answers are guessable or publicly discoverable.
- **Severity:** medium
- **Detect:** `security_question`, `secret_answer`, `password_hint`.
- **Source:** NIST SP 800-63B-4; OWASP Forgot Password Cheat Sheet
- **Verified against:** OWASP ASVS 5.0.0 V6.4.2; NIST SP 800-63B-4 (August 2025), §3.1.1.2 Password Verifiers
- **Status:** verified 2026-12-16

## Multi-factor and authenticators

### AUTHN-006 Offer MFA, and phishing-resistant MFA for privileged users
- **Requirement:** MFA is available to all users and required for administrators and other privileged roles. Privileged access should use phishing-resistant authenticators (WebAuthn/passkeys, FIDO2 security keys). When an identity provider handles login, enforce this in the provider's policy and check it where possible (e.g. an `amr`/`acr` claim).
- **Why:** Credential theft and phishing are the dominant ways accounts are taken over; OTP codes can be relayed by phishing proxies.
- **Severity:** high (for admin access without MFA)
- **Detect:** admin routes that only check a role, no `amr`/`acr` check, MFA marked optional for staff.
- **Source:** NIST SP 800-63B-4 §2.2 (AAL2), §2.3 (AAL3); OWASP Multifactor Authentication Cheat Sheet; OWASP ASVS 5.0 V6.3
- **Verified against:** OWASP ASVS 5.0.0 V6.3.3 (L3 hardware-based factor also in V6.3.3); NIST SP 800-63B-4 (August 2025), §2.2 (AAL2) and §2.3 (AAL3)
- **Status:** verified 2026-12-16

### AUTHN-007 SMS and email OTP are restricted
- **Requirement:** Don't rely on SMS or voice OTP as the only second factor for high-value accounts. If it's offered, offer a stronger alternative and notify users of the risk. Email is not an out-of-band authenticator in NIST terms (it is acceptable for recovery when combined with other controls).
- **Why:** SIM swap and SS7 interception defeat SMS.
- **Severity:** medium
- **Detect:** `sms`, `twilio`, `sendOtp` as the sole second factor for admins.
- **Source:** NIST SP 800-63B-4 §3.1.3.3 (PSTN, the restricted authenticator); OWASP ASVS 5.0.0 V6.6.1 (SMS/PSTN), V6.3.6 (email not a factor); OWASP Multifactor Authentication Cheat Sheet
- **Verified against:** OWASP ASVS 5.0.0 V6.6.1 (SMS/PSTN); V6.3.6 (email not a factor)
- **Status:** verified 2026-12-16

### AUTHN-008 OTP and TOTP verification rules
- **Requirement:** OTPs are single-use (a used TOTP step is rejected again), compared in constant time, and rate-limited per account. TOTP codes have a maximum lifetime of 30 seconds, and out-of-band codes and requests a maximum of 10 minutes. TOTP seeds and out-of-band codes come from a CSPRNG. Seeds are stored encrypted (CRYPTO-018) and have at least 160 bits.
- **Why:** Replay and brute force of 6-digit codes are cheap otherwise.
- **Severity:** high
- **Detect:** `totp.Validate` without storing the last used step, no attempt counter on OTP endpoints, OTP lifetimes longer than 30 seconds for TOTP, seeds in plaintext columns.
- **Source:** OWASP ASVS 5.0.0 V6.5.1, V6.5.3, V6.5.5; OWASP Multifactor Authentication Cheat Sheet; NIST SP 800-63B-4 §3.1.4–3.1.5
- **Verified against:** OWASP Multifactor Authentication Cheat Sheet, 'One-Time Password (OTP) Handling and Storage'; NIST SP 800-63B-4 §3.1.5 (multi-factor OTP)
- **Status:** verified 2026-12-16

## Brute force, enumeration and errors

### AUTHN-009 Throttle authentication attempts
- **Requirement:** Rate-limit failed attempts per account and per source, with a hard cap (NIST: no more than 100 consecutive failures per account) and increasing delays or CAPTCHA before lockout. Apply the same to OTP, recovery, invite-redemption and token endpoints. Limits are shared across replicas.
- **Why:** Online guessing, credential stuffing and password spraying.
- **Severity:** high
- **Detect:** login, OTP, reset or token endpoints with no limiter; limiters held in process memory behind several replicas; limits keyed only on IP behind a proxy that isn't trusted correctly (AUTHZ-018).
- **Source:** NIST SP 800-63B-4 §3.2.2; OWASP Credential Stuffing Prevention Cheat Sheet; OWASP ASVS 5.0 V6.3
- **Verified against:** OWASP ASVS 5.0.0 V6.3.1; NIST SP 800-63B-4 (August 2025), §3.2.2 Rate Limiting (Throttling)
- **Status:** verified 2026-12-16

### AUTHN-010 Don't reveal whether an account exists
- **Requirement:** Login, registration, reset and invite flows return the same message, status and roughly the same timing whether or not the account exists. Where the product needs to reveal existence (for example, an admin-only lookup), restrict it to authorized users.
- **Why:** Enumeration feeds targeted phishing and credential stuffing.
- **Severity:** medium
- **Detect:** "user not found" vs "wrong password", `404` vs `401` from login, early return before the password hash is computed, different response sizes.
- **Source:** OWASP Authentication Cheat Sheet ("Authentication and Error Messages"); OWASP ASVS 5.0 V6
- **Verified against:** OWASP ASVS 5.0.0 V6.3.8 (level 3); OWASP Authentication Cheat Sheet, 'Authentication and Error Messages'; OWASP Forgot Password Cheat Sheet (consistent response time)
- **Status:** verified 2026-12-16

### AUTHN-011 Generic errors, detailed logs
- **Requirement:** Authentication failures return generic messages to the client and record specific reasons (expired, bad signature, wrong org, revoked) in server logs with a request id, without secret values.
- **Why:** Detailed client errors help attackers; missing logs hide attacks from defenders.
- **Severity:** low
- **Detect:** `err.Error()` returned to the client from auth middleware; failures with no log line.
- **Source:** OWASP ASVS 5.0 V16; OWASP Authentication Cheat Sheet
- **Verified against:** OWASP Authentication Cheat Sheet, 'Authentication and Error Messages'
- **Status:** verified 2026-12-16

### AUTHN-012 Log and alert on authentication events
- **Requirement:** Log successful and failed logins, logouts, MFA changes, password and email changes, recovery use, session revocations and role changes, with actor, subject, time, source and outcome. Watch for spikes.
- **Why:** Account takeover is usually visible in these events if anyone records them.
- **Severity:** medium
- **Detect:** login and callback handlers with no audit or log call.
- **Source:** OWASP ASVS 5.0 V16; OWASP Top 10 2025 A09
- **Status:** unverified

## Recovery and account lifecycle

### AUTHN-013 Secure password reset and recovery tokens
- **Requirement:** Reset and magic-link tokens are CSPRNG-generated (≥ 128 bits), stored hashed, single-use, expire within minutes to an hour, are invalidated when used or when a newer one is issued, and are bound to the account. Reset links are built from a configured base URL, never from the request's `Host` header.
- **Why:** Weak or reusable tokens and Host-header poisoning lead to direct account takeover.
- **Severity:** critical
- **Detect:** `req.Host`, `req.headers.host`, `X-Forwarded-Host` in link building; reset tokens in plaintext columns; no `used_at`/`expires_at`.
- **Source:** OWASP Forgot Password Cheat Sheet; OWASP ASVS 5.0 V6.4
- **Verified against:** OWASP ASVS 5.0.0 V6.4.3 (reset process); V6.5.5 (lifetime, only if the reset code is treated as an out-of-band code); OWASP Forgot Password Cheat Sheet, 'Ensure that generated tokens or codes are'
- **Status:** verified 2026-12-16

### AUTHN-014 Recovery doesn't bypass MFA or log users in silently
- **Requirement:** Completing a reset doesn't sign the user in automatically, whether or not MFA is enrolled. It revokes existing sessions (offer the choice at minimum) and notifies the user through a channel they already have.
- **Why:** Recovery is the softest path to takeover.
- **Severity:** high
- **Detect:** reset handlers that create a session; reset that leaves other sessions alive.
- **Source:** OWASP Forgot Password Cheat Sheet; NIST SP 800-63B-4 §4 (account recovery)
- **Verified against:** OWASP ASVS 5.0.0 V6.4.3; V7.4.3 (offer to end other sessions)
- **Status:** verified 2026-12-16

### AUTHN-015 Re-authenticate before sensitive changes
- **Requirement:** Changing the password (current password required), email, phone number, MFA configuration, recovery options or linked identities requires full re-authentication, meaning the user enters a factor again rather than relying on an existing session. Other high-risk actions (deleting an account, exporting data, granting admin) require recent authentication or step-up.
- **Why:** A stolen session or an unattended device shouldn't be able to lock out the owner.
- **Severity:** medium
- **Detect:** email-change, phone-change and MFA-disable endpoints that only check the session; no `auth_time` check; password-change handlers that do not require the current password.
- **Source:** OWASP ASVS 5.0.0 V7.5.1, V6.2.3; OWASP Authentication Cheat Sheet
- **Verified against:** OWASP Authentication Cheat Sheet, 'Require Re-authentication for Sensitive Features'
- **Status:** verified 2026-12-16

### AUTHN-016 Verified email before trusting it
- **Requirement:** An email address is used as an identity, for account linking, or as a recovery channel only after verification (an `email_verified` claim or the app's own verification). Unverified email from a provider is not proof of ownership.
- **Why:** Unverified-email linking lets an attacker pre-register a victim's address at a provider and take over the account.
- **Severity:** high
- **Detect:** `email` claim used for lookup or linking without `email_verified`, user-submitted email trusted at onboarding.
- **Source:** OpenID Connect Core 1.0 §5.1; OWASP ASVS 5.0 V6
- **Status:** unverified

### AUTHN-017 Deprovision promptly
- **Requirement:** Removing or demoting a user revokes their sessions and refresh tokens and removes them from the identity provider or organization, so access ends within the access-token lifetime at most. The order of operations is safe on partial failure (fail closed, or retryable).
- **Why:** Departed users and lingering sessions are a common breach source.
- **Severity:** high
- **Detect:** delete or demote handlers that update the database but not the IdP or session store; IdP calls outside the transaction with no compensation.
- **Source:** OWASP ASVS 5.0 V7/V8; OWASP Session Management Cheat Sheet
- **Verified against:** OWASP ASVS 5.0.0 V7.4.2
- **Status:** verified 2026-12-16

## Identity provider integration

### AUTHN-018 Validate everything the provider sends
- **Requirement:** Treat the IdP's response as input. Verify tokens (TOKEN-*) and ID tokens (OAUTH-006), check that the tenant or organization claim matches the expected one, and map the identity using the provider's stable subject id, not email or display name.
- **Why:** Multi-tenant providers issue valid tokens for every tenant; email is mutable and reusable.
- **Severity:** critical
- **Detect:** lookups by `email` claim, missing `org_id`/`tid`/`hd` checks, trusting a `role` claim without checking which organization issued it.
- **Source:** OpenID Connect Core 1.0 §2, §3.1.3.7; OWASP ASVS 5.0 V10
- **Verified against:** OWASP ASVS 5.0.0 V10.5.2, V10.5.4 and V6.8.1, V6.8.2 (the rule cited 'V10' only)
- **Status:** verified 2026-12-16

### AUTHN-019 Keep provider secrets on the server
- **Requirement:** Client secrets, API keys and signing keys for the IdP exist only server-side. Front ends use public clients with PKCE (OAUTH-001), or a backend-for-frontend that holds the tokens.
- **Why:** Anything in a browser bundle is public.
- **Severity:** critical
- **Detect:** `client_secret`, `WORKOS_API_KEY`, `AUTH0_CLIENT_SECRET` referenced in UI code or `VITE_`/`NEXT_PUBLIC_` variables.
- **Source:** RFC 9700 §2.5; OWASP OAuth 2.0 Cheat Sheet
- **Status:** unverified

### AUTHN-020 Fail closed when the provider is unavailable
- **Requirement:** An IdP outage, JWKS fetch failure or membership-API error denies access (or keeps an existing valid session as designed). It never grants access, skips a check, or falls back to a cached decision past its lifetime.
- **Why:** Availability failures are easy to trigger and often follow a different code path.
- **Severity:** high
- **Detect:** `if err != nil { return next() }`, timeouts treated as success, `catch` blocks that allow.
- **Source:** OWASP ASVS 5.0 V8 (fail securely); OWASP Authorization Cheat Sheet ("Deny by default")
- **Status:** unverified

### AUTHN-021 Callback and post-login redirects are validated
- **Requirement:** Any `returnTo`, `next`, `redirect` or `state`-carried destination after login or logout is checked against an allowlist of same-origin paths or exact URLs.
- **Why:** Open redirects after authentication are used for phishing and token theft.
- **Severity:** medium
- **Detect:** `redirect(req.query.next)`, `window.location = params.get('returnTo')`, logout URLs taken from input.
- **Source:** OWASP Unvalidated Redirects and Forwards Cheat Sheet (unverified); RFC 9700 §4.11
- **Status:** unverified

### AUTHN-022 Invitations and sign-up gates
- **Requirement:** Invite and registration tokens follow AUTHN-013 (random, hashed, expiring, revocable, single- or limited-use as designed). The role or type an invite grants is set by the inviter on the server and can't be changed by the invitee's request. Redemption is rate-limited and audited.
- **Why:** Invite flows are privilege-assignment flows.
- **Severity:** high
- **Detect:** role or type read from the redemption request body, plaintext invite tokens, no expiry or revocation check at redemption.
- **Source:** OWASP ASVS 5.0 V6 / V8 (unverified sections)
- **Verified against:** OWASP ASVS 5.0.0 V8.2.1 (function-level) and V8.2.3 (field-level writes)
- **Status:** verified 2026-12-16

### AUTHN-023 No default accounts with known credentials
- **Requirement:** Default user accounts (such as root, admin or sa) with known or shipped passwords are not created by the application, its seeds or migrations, or are disabled before deployment.
- **Why:** Default administrator accounts with public credentials are a common, easy takeover path.
- **Severity:** high
- **Detect:** seed files, migrations or init scripts that insert users named admin, root or sa with a literal password or password hash, default credentials in Dockerfiles or compose files, admin accounts with no forced password change.
- **Source:** OWASP ASVS 5.0.0 V6.3.2; OWASP Top 10 2025 A07
- **Verified against:** OWASP ASVS 5.0.0 V6.3.2; OWASP Top 10 2025 A07
- **Status:** verified 2026-12-16

### AUTHN-024 Admin-initiated reset does not set the user's password
- **Requirement:** An administrator can start a password reset for a user, but the admin path never sets, shows or chooses the user's password. The user sets it through the normal reset process.
- **Why:** An administrator who knows a user's password can act as that user.
- **Severity:** medium
- **Detect:** admin reset handlers that accept a password field, generate and return a password to the admin, or write a password hash directly for another user.
- **Source:** OWASP ASVS 5.0.0 V6.4.6
- **Verified against:** OWASP ASVS 5.0.0 V6.4.6 (Level 3)
- **Status:** verified 2026-12-16

### AUTHN-025 Notify users after authentication detail changes
- **Requirement:** Credential resets, password changes, MFA changes and changes to the username or email address send a notification to the user through a channel other than the one changed.
- **Why:** A notice lets a victim notice an account takeover that started with a silent change.
- **Severity:** medium
- **Detect:** password, email, MFA or username update handlers with no notification call, notifications sent only to the new address.
- **Source:** OWASP ASVS 5.0.0 V6.3.7 (Level 3)
- **Verified against:** OWASP ASVS 5.0.0 V6.3.7 (Level 3)
- **Status:** verified 2026-12-16

### AUTHN-026 Recovery and lookup codes are hashed unless they are long
- **Requirement:** Backup or recovery codes are generated from a CSPRNG. Codes with less than 112 bits of entropy are hashed at rest with an approved password hashing function that includes a salt. Codes with 112 bits or more may use a standard hash.
- **Why:** Stored lookup codes give an attacker a second factor if the database leaks.
- **Severity:** medium
- **Detect:** recovery or backup-code tables with plaintext code columns, codes generated with non-CSPRNG random functions, codes shorter than about 19 alphanumeric characters stored with a fast hash.
- **Source:** OWASP ASVS 5.0.0 V6.5.2, V6.5.3
- **Verified against:** OWASP ASVS 5.0.0 V6.5.2, V6.5.3 (Level 2)
- **Status:** verified 2026-12-16

### AUTHN-027 Verify the full submitted password
- **Requirement:** Password verification receives the whole password as submitted and compares or hashes all of it. Passwords are never truncated, cut to a prefix or subset, or checked against a substring.
- **Why:** Truncation silently shortens the effective password, so an attacker can guess a shorter secret than the user chose.
- **Severity:** medium
- **Detect:** `password[:N]`, `substr` or `slice` applied to the password before hashing or comparison, input length caps on the verifier side that are shorter than the set-time limit.
- **Source:** NIST SP 800-63B-4 §3.1.1.2 (Password Verifiers)
- **Verified against:** NIST SP 800-63B-4 (August 2025), §3.1.1.2 Password Verifiers
- **Status:** verified 2026-12-16
