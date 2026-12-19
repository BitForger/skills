# Session, token and OAuth rules (SESS-*, TOKEN-*, OAUTH-*)

Same rule fields as `crypto.md`.

## Sessions and cookies (SESS-*)

### SESS-001 Session identifiers are random, opaque and server-validated
- **Requirement:** Session ids come from a CSPRNG with ≥ 128 bits of entropy (CRYPTO-007/008), carry no meaning, and are looked up server-side (or are signed and encrypted tokens whose validity the server can revoke). Store a hash of the id when practical, so a database read doesn't yield live sessions.
- **Why:** Predictable or self-describing ids can be forged or guessed.
- **Severity:** critical
- **Detect:** session ids built from user id, time, or `uuid.v1`; ids stored in plaintext and compared with `==`.
- **Source:** OWASP Session Management Cheat Sheet ("Session ID Properties"); OWASP ASVS 5.0 V7. The 128-bit figure is this rule base's own baseline; the cheat sheet's minimum is 64 bits (kept at 128 by the user, 2026-12-16).
- **Verified against:** OWASP ASVS 5.0.0 V7.2.3 (reference tokens); V7.2.1 (server-side verification)
- **Status:** verified 2026-12-16

### SESS-002 Cookie attributes
- **Requirement:** Session and auth cookies set `Secure`, `HttpOnly`, `SameSite=Lax` or `Strict` (`None` only with a documented cross-site need, plus CSRF defenses), a narrow `Path`, and no `Domain` attribute unless subdomains must share them. Prefer the `__Host-` prefix (requires `Secure`, `Path=/` and no `Domain`).
- **Why:** These attributes block script access, cross-site sending and subdomain injection of session cookies.
- **Severity:** high
- **Detect:** `HttpOnly: false`, `httpOnly: false`, missing `Secure` outside local development, `SameSite=None`, `Domain=.example.com`, `document.cookie` writes of tokens.
- **Source:** OWASP Session Management Cheat Sheet ("Cookies"); RFC 6265bis §4.1.3 (cookie prefixes); OWASP ASVS 5.0 V3/V7
- **Verified against:** OWASP Session Management Cheat Sheet, 'Cookies' (Secure Attribute, HttpOnly Attribute, Cookie Name Prefixes); RFC 6265bis §4.1.3.2
- **Status:** verified 2026-12-16

### SESS-003 Rotate the session on privilege change
- **Requirement:** Issue a new session id at login, at logout, on privilege or role change, on MFA step-up and on organization switch. Never accept a session id supplied before authentication as the authenticated session.
- **Why:** Session fixation.
- **Severity:** high
- **Detect:** login handlers that reuse an existing cookie value, sessions upgraded in place.
- **Source:** OWASP Session Management Cheat Sheet ("Renew the Session ID After Any Privilege Level Change"); OWASP ASVS 5.0 V7
- **Verified against:** OWASP ASVS 5.0.0 V7.2.4 (new token on authentication and reauthentication); OWASP Session Management Cheat Sheet, 'Renew the Session ID After Any Privilege Level Change'
- **Status:** verified 2026-12-16

### SESS-004 Idle and absolute timeouts
- **Requirement:** Sessions have an inactivity timeout and an absolute lifetime enforced server-side. NIST guidance: AAL2 reauthentication at least every 24 hours with an inactivity timeout of no more than 1 hour; AAL3 at least every 12 hours with 15 minutes inactivity. Lower-risk consumer apps may use longer lifetimes if documented and paired with revocation.
- **Why:** Long-lived sessions widen the window for stolen-cookie reuse.
- **Severity:** medium
- **Detect:** sessions with no `expires_at`, cookie `Max-Age` with no server-side check, sliding expiry with no absolute cap.
- **Source:** NIST SP 800-63B-4 §2.2.3/§2.3.3 and §5 (session management); OWASP Session Management Cheat Sheet
- **Verified against:** OWASP ASVS 5.0.0 V7.3.1, V7.3.2; OWASP Session Management Cheat Sheet, 'Session Expiration' (Idle Timeout, Absolute Timeout), citing NIST SP 800-63B-4 AAL bounds
- **Status:** verified 2026-12-16

### SESS-005 Logout and revocation actually end the session
- **Requirement:** Logout invalidates the session server-side (and revokes any refresh token at the IdP when the app holds one), clears the cookie, and ends the IdP session where single sign-out is expected. Admin and user-initiated "sign out everywhere" revoke all sessions for that user.
- **Why:** Clearing only the cookie leaves the session usable by anyone who copied it.
- **Severity:** high
- **Detect:** logout that only deletes the cookie or local state; no revocation table or call.
- **Source:** OWASP Session Management Cheat Sheet ("Session Expiration"); OWASP ASVS 5.0 V7
- **Verified against:** OWASP ASVS 5.0.0 V7.4.1, V7.4.4; OWASP Session Management Cheat Sheet, 'Session Expiration' (Manual Session Expiration)
- **Status:** verified 2026-12-16

### SESS-006 Don't put session or access tokens in URLs or web storage
- **Requirement:** Tokens never go in query strings, fragments that get logged, or `localStorage`/`sessionStorage`. Prefer httpOnly cookies, or short-lived access tokens held in memory and refreshed with an httpOnly cookie.
- **Why:** URLs leak through logs, Referer and history; web storage is readable by any XSS.
- **Severity:** high
- **Detect:** `localStorage.setItem('token'`, `?access_token=`, `?token=` on authenticated APIs, `sessionStorage` holding refresh tokens.
- **Source:** OWASP Session Management Cheat Sheet; OWASP HTML5 Security Cheat Sheet (unverified); RFC 9700 §4.2 (Referer), §4.3 (history)
- **Verified against:** OWASP Session Management Cheat Sheet, 'HTML5 Web Storage API' (localStorage warning); RFC 9700 §4.2 and §4.3
- **Status:** verified 2026-12-16

### SESS-007 Protect state-changing requests against CSRF
- **Requirement:** Cookie-authenticated, state-changing requests carry a synchronizer or signed double-submit CSRF token validated on the server (required on all state-changing requests unless the framework provides built-in protection). SameSite cookies, Fetch Metadata (Sec-Fetch-Site) and Origin/Referer verification are defense in depth on top of the token, not a replacement for it. A custom header that forces a CORS preflight may be used for AJAX/API calls. Login and logout are state-changing too.
- **Why:** Browsers attach cookies to cross-site requests.
- **Severity:** high
- **Detect:** POST/PUT/PATCH/DELETE routes authenticated by cookie with no token, header or origin check; GET handlers that change state; CORS configs that allow arbitrary origins with credentials (AUTHZ-017).
- **Source:** OWASP CSRF Prevention Cheat Sheet; OWASP Session Management Cheat Sheet ('Cookies', SameSite); OWASP ASVS 5.0 V3
- **Status:** verified 2026-12-16

### SESS-008 Concurrent session visibility and revocation
- **Requirement:** Users can view all of their active sessions and, after re-authenticating with at least one factor, terminate any or all of them. Sessions record creation time, last use and client details to support this and incident response.
- **Why:** Lets users and admins find and kill stolen sessions.
- **Severity:** medium
- **Detect:** session tables with no `last_used_at`/`user_agent`/`created_at`; no session list or revoke endpoint for users.
- **Source:** OWASP ASVS 5.0.0 V7.5.2 (Level 2)
- **Status:** verified 2026-12-16

### SESS-009 Don't cache authenticated responses
- **Requirement:** Responses containing personal or session data send `Cache-Control: no-store`, and shared caches or CDNs never cache them. Responses that vary by cookie or `Authorization` must not be cached on a shared key.
- **Why:** Cached authenticated pages leak to other users.
- **Severity:** medium
- **Detect:** missing `Cache-Control` on API responses, CDN rules caching `/api/*`.
- **Source:** OWASP Session Management Cheat Sheet; OWASP ASVS 5.0 V14
- **Verified against:** OWASP Session Management Cheat Sheet, 'Web Content Caching and Clear-Site-Data'
- **Status:** verified 2026-12-16

### SESS-010 Bind server-side sessions to their context where cheap
- **Requirement:** Server-held refresh or session records store what they were issued for (user, organization, client), and the server checks it on use. For example, an org switch issues a new record rather than mutating one used by other tabs.
- **Why:** Prevents a session for one context being replayed in another.
- **Severity:** medium
- **Detect:** session refresh that accepts an organization or tenant from the request without checking membership.
- **Source:** OWASP Session Management Cheat Sheet (unverified)
- **Status:** unverified

### SESS-011 Session storage is integrity-protected
- **Requirement:** If session state lives client-side (signed cookies), it's signed with a strong key (CRYPTO-004/015), its expiry is part of the signed data, and it doesn't contain secrets unless also encrypted.
- **Why:** Unsigned or weakly signed client state can be edited.
- **Severity:** high
- **Detect:** `cookie-session` or `express-session` with a weak secret, unsigned JSON in cookies, `Flask SECRET_KEY = 'dev'`.
- **Source:** OWASP Session Management Cheat Sheet
- **Status:** unverified

### SESS-012 Session errors fail closed
- **Requirement:** A session that can't be decrypted, looked up or refreshed is treated as signed out. A transient dependency failure (database, IdP) returns a retryable error rather than signing the user out, and never results in access.
- **Why:** Distinguishing "invalid" from "temporarily unavailable" avoids both lockouts and bypasses.
- **Severity:** high
- **Detect:** session middleware that calls `next()` on lookup errors; refresh code that maps every error to logout or every error to success.
- **Source:** OWASP ASVS 5.0 V7/V8 (unverified sections)
- **Status:** unverified

### SESS-013 Offer to end other sessions after a credential change
- **Requirement:** After a successful password change, password reset, or MFA settings change, the user is offered the option to terminate all other active sessions, and a choice to terminate them is enforced on the server.
- **Why:** A session that predates a credential change may belong to someone who already has the old credential.
- **Severity:** medium
- **Detect:** password-change and MFA-settings handlers that return success with no session revocation or prompt.
- **Source:** OWASP ASVS 5.0.0 V7.4.3 (Level 2)
- **Verified against:** OWASP ASVS 5.0.0 V7.4.3 (Level 2)
- **Status:** verified 2026-12-16

### SESS-014 Revoke every session ID of a logical session on logout
- **Requirement:** Logout (and sign-out-everywhere) revokes every session ID that belongs to the same logical authenticated session: IDs issued by rotation, IDs issued concurrently, and IDs still accepted in a rotation grace window.
- **Why:** A rotated or grace-window ID still accepted after logout keeps the session alive.
- **Severity:** high
- **Detect:** logout that revokes only the current cookie's id; rotation code that keeps old ids valid with no link to the new id.
- **Source:** OWASP Session Management Cheat Sheet ('Logout Button'); OWASP ASVS 5.0 V7.4
- **Verified against:** OWASP Session Management Cheat Sheet, 'Manual Session Expiration' > 'Logout Button'
- **Status:** verified 2026-12-16

### SESS-015 Logout clears browser data
- **Requirement:** Logout responses return `Clear-Site-Data` (cache, cookies, storage) for the origin, in addition to invalidating the session server-side.
- **Why:** Cached pages and client storage can keep sensitive data after the session ends.
- **Severity:** low
- **Detect:** logout handler that sets no Clear-Site-Data header and clears only the cookie.
- **Source:** OWASP Session Management Cheat Sheet ('Web Content Caching and Clear-Site-Data')
- **Verified against:** OWASP Session Management Cheat Sheet, 'Web Content Caching and Clear-Site-Data'
- **Status:** verified 2026-12-16

### SESS-016 Session cookie name is generic
- **Requirement:** The session cookie name does not reveal the framework or language (for example `PHPSESSID`, `JSESSIONID`, `ASP.NET_SessionId`); use a generic name.
- **Why:** Descriptive names let attackers fingerprint the stack and target known weaknesses.
- **Severity:** low
- **Detect:** framework default session cookie names left in configuration.
- **Source:** OWASP Session Management Cheat Sheet ('Session ID Name Fingerprinting')
- **Verified against:** OWASP Session Management Cheat Sheet, 'Session ID Properties' > 'Session ID Name Fingerprinting'
- **Status:** verified 2026-12-16

### SESS-017 Login form carries a CSRF token and the pre-login session is replaced
- **Requirement:** Login forms include a CSRF token. After successful authentication the pre-login session is destroyed and a new one is created (see SESS-003).
- **Why:** Login CSRF signs a victim into the attacker's account.
- **Severity:** medium
- **Detect:** login POST handler with no token check; login that reuses the pre-session.
- **Source:** OWASP CSRF Prevention Cheat Sheet ('Possible CSRF Vulnerabilities in Login Forms')
- **Verified against:** OWASP CSRF Prevention Cheat Sheet, 'Possible CSRF Vulnerabilities in Login Forms'
- **Status:** verified 2026-12-16

## Tokens and JWT (TOKEN-*)

### TOKEN-001 Verify the signature with a pinned algorithm
- **Requirement:** Verify every JWT's signature. The accepted algorithm(s) are fixed by the verifier's configuration, never taken from the token's `alg` header. Reject `alg: none`. Never use a key meant for one algorithm with another (the RS256 public key used as an HS256 secret).
- **Why:** Algorithm confusion and `none` attacks forge arbitrary tokens.
- **Severity:** critical
- **Detect:** `jwt.decode(` without verify, `ParseUnverified`, `jwt.Parse` without `WithValidMethods`, `algorithms` option missing in `jsonwebtoken.verify`, `verify=False`, `options={"verify_signature": False}`, `alg` read from the header to pick the key type.
- **Source:** RFC 8725 §3.1–3.2; OWASP JWT Cheat Sheet; OWASP ASVS 5.0 V9
- **Verified against:** OWASP ASVS 5.0.0 V9.1.1, V9.1.2 (Level 1); RFC 8725 §3.1 and §3.2; RFC 9068 §4 (alg none); OWASP JWT Cheat Sheet ('Unsecured JWTs')
- **Status:** verified 2026-12-16

### TOKEN-002 Validate the claims
- **Requirement:** Check `exp` (required), `nbf` and `iat` with small clock skew, `iss` (exact match), `aud` (contains this service), and any tenant or organization claim. Use explicit typing (`typ: at+jwt` for access tokens) to stop ID tokens or other JWTs being accepted as access tokens.
- **Why:** A valid signature only proves who issued the token, not that it is meant for you or still current.
- **Severity:** critical
- **Detect:** verifier options missing `issuer`/`audience`, `WithExpirationRequired` absent, custom claim checks that skip when the claim is missing, ID tokens sent as bearer tokens.
- **Source:** RFC 8725 §3.8–3.11; RFC 9068 §4; OWASP ASVS 5.0 V9
- **Verified against:** OWASP ASVS 5.0.0 V9.2.1, V9.2.2, V9.2.3; RFC 9068 §4 (typ, iss, aud, exp); RFC 8725 §3.8-3.11
- **Status:** verified 2026-12-16

### TOKEN-003 Fetch keys safely
- **Requirement:** Asymmetric verification keys come from a configured JWKS URL (HTTPS, on the issuer's domain) or are pinned, never from the token itself (`jku`, `x5u`, `jwk` headers). Select keys by `kid` within the trusted set. Cache keys and refetch on unknown `kid` with rate limiting.
- **Why:** Token-supplied key URLs let attackers sign with their own keys.
- **Severity:** critical
- **Detect:** reading `jku`/`x5u`/`jwk` headers, JWKS URL built from the `iss` claim without an allowlist.
- **Source:** RFC 8725 §3.10; OWASP JWT Cheat Sheet
- **Verified against:** OWASP ASVS 5.0.0 V9.1.3; RFC 8725 §3.10 (jku/x5u); RFC 8725 §3.8 (JWKS via jwks_uri); OWASP JWT Cheat Sheet ('Trusting key material named in the token header')
- **Status:** verified 2026-12-16

### TOKEN-004 Short access-token lifetimes
- **Requirement:** Bearer access tokens live minutes (typically 5–15, at most about an hour) and are renewed with a refresh mechanism. Lifetime bounds how long a removed or demoted user keeps access, so it must fit the revocation story.
- **Why:** Stateless tokens can't be revoked before they expire.
- **Severity:** medium
- **Detect:** `expiresIn: '30d'`, `exp` far in the future, lifetimes configured from untrusted input.
- **Source:** OAuth 2.1 draft-ietf-oauth-v2-1-18 §7.1.3.5 ("Issue Short-Lived Bearer Tokens"); OWASP JWT Cheat Sheet. The 5–15 minute and one-hour figures are this rule base's own choice, not a sourced number. (Replaces RFC 9700 §4.10, which covers sender-constrained tokens.)
- **Verified against:** OAuth 2.1 draft-18 §7.1.3.5 ("Authorization servers SHOULD issue short-lived bearer tokens")
- **Status:** verified 2026-12-16

### TOKEN-005 Refresh tokens are rotated or sender-constrained
- **Requirement:** Refresh tokens for public clients are rotated on every use, with reuse detection that revokes the family, or are sender-constrained (DPoP, mTLS). Confidential clients keep refresh tokens server-side only. Refresh tokens are stored encrypted at rest (CRYPTO-018).
- **Why:** A stolen refresh token is long-lived access.
- **Severity:** high
- **Detect:** refresh tokens in browser storage, refresh handlers that don't store the new token or detect reuse, plaintext refresh-token columns.
- **Source:** RFC 9700 §4.14; OAuth 2.1 draft §4.3; OWASP OAuth 2.0 Cheat Sheet
- **Verified against:** RFC 9700 §2.2.2 and §4.14.2; OAuth 2.1 draft-18 §4.3.3; OWASP OAuth 2.0 Cheat Sheet item 12
- **Status:** verified 2026-12-16

### TOKEN-006 Concurrent refresh is handled without logging users out or leaking
- **Requirement:** When rotation is used, simultaneous refreshes from one client (several tabs, retries) are serialized or tolerated (a short grace window for the previous token, or a per-session lock), and the race can't mint two valid token families.
- **Why:** Naive rotation either logs users out under load or, if 'fixed' carelessly, disables reuse detection.
- **Severity:** medium
- **Detect:** refresh handlers with read-then-write on the session row and no lock (`SELECT … FOR UPDATE`, advisory lock, compare-and-swap).
- **Source:** OAuth 2.1 draft-18 §4.3.3
- **Status:** verified 2026-12-16

### TOKEN-007 Don't put sensitive data in token payloads
- **Requirement:** JWT payloads are readable by anyone who holds the token. Don't include secrets, personal data beyond what's needed, or internal identifiers that aid attacks. Use JWE only when the payload must be confidential.
- **Why:** Tokens get logged and pasted into debugging tools.
- **Severity:** medium
- **Detect:** claims such as `password`, `ssn`, `dob`, full profile objects in tokens.
- **Source:** OWASP JWT Cheat Sheet ('Token Confidentiality and JWE' > 'Signed JWTs are not confidential')
- **Status:** verified 2026-12-16

### TOKEN-008 Authorization claims are checked against their issuer context
- **Requirement:** Role, scope or permission claims are trusted only from the expected issuer and only for the expected tenant or organization. Map claims to permissions in one place on the server (AUTHZ-005).
- **Why:** Multi-tenant IdPs issue `role: admin` for every customer organization.
- **Severity:** critical
- **Detect:** `claims.role == "admin"` with no org or tenant check; permission maps applied before the org check.
- **Source:** OWASP ASVS 5.0 V9/V10; OpenID Connect Core 1.0
- **Verified against:** OWASP JWT Cheat Sheet, 'Claims' table (roles, groups, entitlements rows); OpenID Connect Core 1.0
- **Status:** verified 2026-12-16

### TOKEN-009 Bearer tokens are sent only in headers over TLS
- **Requirement:** APIs accept access tokens in the `Authorization: Bearer` header, not query parameters or form bodies (except where a spec mandates it). Tokens are never sent over plain HTTP.
- **Why:** Query strings leak to logs and Referer.
- **Severity:** medium
- **Detect:** `req.query.access_token`, `c.Query("token")` on authenticated routes, WebSocket auth via URL token with no short-lived ticket.
- **Source:** RFC 6750 §2.3 and §5.3 (unverified); RFC 9700 §4.3
- **Verified against:** RFC 9700 §4.2 and §4.3
- **Status:** verified 2026-12-16

### TOKEN-010 Opaque tokens are looked up by hash
- **Requirement:** Opaque API keys, personal access tokens and similar bearer secrets are stored as a hash (SHA-256 is enough at ≥ 128 bits entropy), shown once at creation, scoped, expirable and revocable.
- **Why:** A database read shouldn't yield working credentials.
- **Severity:** high
- **Detect:** `api_keys.key` plaintext columns, tokens re-displayed after creation.
- **Source:** OWASP ASVS 5.0 V9/V14 (unverified); OWASP Secrets Management Cheat Sheet
- **Verified against:** OWASP ASVS 5.0.0 V7.2.3 (reference tokens); V9 does not cover opaque API keys
- **Status:** verified 2026-12-16

### TOKEN-011 Verification is centralized
- **Requirement:** One middleware or library function verifies tokens, and every protected route goes through it. Handlers don't parse or verify tokens themselves.
- **Why:** Duplicated verification drifts; one copy forgets the audience check.
- **Severity:** medium
- **Detect:** `jwt.Parse` or `verify` called in several handlers, routes registered outside the authenticated group.
- **Source:** OWASP ASVS 5.0 V8/V9 (unverified sections)
- **Verified against:** OWASP ASVS 5.0.0 V7.2.1 (session token verification by a trusted backend service)
- **Status:** verified 2026-12-16

### TOKEN-012 Revocation lists or introspection for high-value actions
- **Requirement:** Where stateless access tokens are used, high-value operations (role changes, payment, deletion) check a revocation or session state, or require a fresh token, rather than trusting the token alone until expiry.
- **Why:** Closes the window between removal or demotion and token expiry for the actions that matter most.
- **Severity:** low
- **Detect:** admin actions authorized only by claims, with no database check of the actor's current role.
- **Source:** OWASP JWT Cheat Sheet ('JWT revocation', Token Status List); RFC 7662 (introspection, unverified)
- **Verified against:** OWASP ASVS 5.0.0 V8.3.2 (also RFC 7662 as cited)
- **Status:** verified 2026-12-16

### TOKEN-013 Refresh tokens have an absolute lifetime
- **Requirement:** Refresh tokens expire at an absolute time, even when sliding expiration extends them. The server enforces that limit when a refresh token is used.
- **Why:** Sliding expiration with no cap lets a stolen refresh token stay valid indefinitely while it is used.
- **Severity:** medium
- **Detect:** refresh-token records with `expires_at` updated on every use and no `issued_at` or absolute cap, sliding-window refresh with no maximum age.
- **Source:** OWASP ASVS 5.0.0 V10.4.8 (Level 2)
- **Verified against:** OWASP ASVS 5.0.0 V10.4.8 (Level 2)
- **Status:** verified 2026-12-16

### TOKEN-014 Refresh tokens expire after inactivity
- **Requirement:** Refresh tokens expire when unused for a set period, and the period is set by client policy or by the grant's sensitivity.
- **Why:** Unused long-lived refresh tokens stay usable if they leak.
- **Severity:** medium
- **Detect:** refresh tokens with no `last_used_at` or idle-expiry check; non-expiring refresh tokens.
- **Source:** RFC 9700 §4.14.2
- **Verified against:** RFC 9700 §4.14.2 'Recommendations'
- **Status:** verified 2026-12-16

## OAuth 2.0 and OpenID Connect (OAUTH-*)

### OAUTH-001 Authorization code flow with PKCE
- **Requirement:** Use the authorization code grant with PKCE (`S256`) for all clients, public and confidential. Don't use the implicit grant or the resource owner password credentials grant.
- **Why:** Implicit leaks tokens in URLs; ROPC trains users to type passwords into clients; PKCE stops code interception and injection.
- **Severity:** high
- **Detect:** `response_type=token`, `response_type=id_token token`, `grant_type=password`, `code_challenge_method=plain`, missing `code_verifier`.
- **Source:** RFC 9700 §2.1.1, §2.1.2, §2.4; RFC 7636; OAuth 2.1 draft
- **Verified against:** OWASP ASVS 5.0.0 V10.4.4 (no implicit or ROPC grants), V10.4.6 (PKCE); OWASP OAuth 2.0 Cheat Sheet item 10; OAuth 2.1 draft-18 §4.1.1 (MUST use code_challenge); RFC 7636 §4.2 (S256 MUST); RFC 9700 §2.4 (ROPC MUST NOT)
- **Status:** verified 2026-12-16

### OAUTH-002 CSRF protection on the callback
- **Requirement:** The callback is bound to the browser that started the flow, by a `state` value (CSPRNG, single-use, compared with one stored in a cookie or the server session) and/or PKCE, and for OIDC a `nonce`.
- **Why:** Login CSRF signs victims into the attacker's account; code injection swaps codes.
- **Severity:** high
- **Detect:** `state` generated but never compared, `state` compared to a value sent in the same request, missing `nonce` for OIDC.
- **Source:** RFC 9700 §2.1, §4.7; OpenID Connect Core 1.0 §3.1.2.1
- **Verified against:** OWASP ASVS 5.0.0 V10.2.1 (state or PKCE against CSRF), V10.1.2, V10.5.1 (nonce); RFC 9700 §2.1 and §4.7.1; OpenID Connect Core 1.0 §3.1.2.1 (nonce)
- **Status:** verified 2026-12-16

### OAUTH-003 Exact redirect URI matching
- **Requirement:** Redirect URIs are registered exactly (no wildcards, no prefix matching) and the client sends the registered one. The app's own callback doesn't forward to arbitrary locations (AUTHN-021).
- **Why:** Loose matching leaks codes and tokens to attacker-controlled URLs.
- **Severity:** high
- **Detect:** redirect URIs built from request headers, wildcard registrations, `redirect_uri` taken from the query.
- **Source:** RFC 9700 §2.1, §4.1
- **Verified against:** OWASP ASVS 5.0.0 V10.4.1; RFC 9700 §2.1 and §4.1
- **Status:** verified 2026-12-16

### OAUTH-004 Confidential client credentials stay server-side
- **Requirement:** Client secrets or private-key JWT credentials live only on the server (AUTHN-019) and come from secret storage (CRYPTO-014). Prefer `private_key_jwt` or mTLS over shared secrets where the provider supports it.
- **Why:** A leaked client secret lets anyone exchange codes as your app.
- **Severity:** critical
- **Detect:** client secrets in UI env, logged token requests.
- **Source:** RFC 9700 §2.5; OWASP OAuth 2.0 Cheat Sheet
- **Verified against:** OWASP ASVS 5.0.0 V10.4.10 (Level 2), V10.4.16 (Level 3); RFC 9700 §2.5; OWASP OAuth 2.0 Cheat Sheet item 22
- **Status:** verified 2026-12-16

### OAUTH-005 Authorization codes are single-use and short-lived
- **Requirement:** The app exchanges each code once, immediately, and treats exchange errors as login failure. It never logs codes or puts them anywhere beyond the callback URL. The authorization server must refuse a second valid exchange of the same code and revoke tokens already issued from it.
- **Why:** Replayed codes are an injection vector.
- **Severity:** medium
- **Detect:** retries of failed code exchanges, codes logged in request logs.
- **Source:** OAuth 2.1 draft-18 §4.1.3 and §7.5.3
- **Verified against:** OWASP ASVS 5.0.0 V10.4.2, V10.4.3
- **Status:** verified 2026-12-16

### OAUTH-006 Validate ID tokens fully
- **Requirement:** Validate ID token signature, `iss`, `aud` (contains your client id; check `azp` if there are several audiences), `exp`, `iat`, and `nonce`. Use the `sub` claim (with `iss`) as the identity key.
- **Why:** An unvalidated ID token is a self-asserted identity.
- **Severity:** critical
- **Detect:** ID tokens decoded with no verification, identity keyed by email.
- **Source:** OpenID Connect Core 1.0 §3.1.3.7
- **Verified against:** OWASP ASVS 5.0.0 V10.5.1 (nonce), V10.5.2 (sub with issuer), V10.5.4 (aud equals client_id); OpenID Connect Core 1.0 §3.1.3.7 (ID Token Validation); §2 (sub)
- **Status:** verified 2026-12-16

### OAUTH-007 Request minimal scopes
- **Requirement:** Request only the scopes the feature needs; use audience-restricted tokens (resource indicators) so a token for one API can't be replayed against another.
- **Why:** Limits the damage of a leaked token.
- **Severity:** low
- **Detect:** `scope=*`, broad admin scopes requested for read-only features.
- **Source:** RFC 9700 §2.3; RFC 8707 (unverified)
- **Verified against:** RFC 9700 §2.3
- **Status:** verified 2026-12-16

### OAUTH-008 Backend-for-frontend for browser apps where possible
- **Requirement:** Browser apps prefer a backend (BFF) that holds refresh tokens and talks to the IdP, giving the browser only an httpOnly session cookie and, if needed, short-lived in-memory access tokens. Pure in-browser token handling needs rotation and sender-constraining (TOKEN-005).
- **Why:** Keeps long-lived tokens out of reach of XSS.
- **Severity:** medium
- **Detect:** IdP SDKs in front-end code that persist refresh tokens.
- **Source:** IETF draft "OAuth 2.0 for Browser-Based Applications" (unverified); RFC 9700
- **Verified against:** OWASP ASVS 5.0.0 V10.1.1; OWASP Session Management Cheat Sheet, 'HTML5 Web Storage API' (localStorage warning); the IETF browser-based apps draft cited by the rule was not fetched
- **Status:** verified 2026-12-16

### OAUTH-009 Logout and token revocation at the provider
- **Requirement:** On logout or account removal, revoke refresh tokens at the provider (RFC 7009 revocation endpoint or the provider's session API) and, where single sign-out is expected, end the provider session via its logout endpoint with a validated `post_logout_redirect_uri`.
- **Why:** Otherwise "logged out" users can silently sign back in or keep tokens alive.
- **Severity:** medium
- **Detect:** logout that only clears local state.
- **Source:** RFC 7009 (unverified); OpenID Connect RP-Initiated Logout 1.0 (unverified)
- **Status:** unverified

### OAUTH-010 Treat provider errors on the callback safely
- **Requirement:** `error` and `error_description` from the provider are displayed only as fixed, known messages (never reflected raw), and errors never create a partial session.
- **Why:** Reflected error text is an XSS and phishing vector; partial sessions skip checks.
- **Severity:** low
- **Detect:** `error_description` rendered as HTML or passed through redirects unencoded.
- **Source:** RFC 6749 §4.1.2.1 (unverified); OWASP ASVS 5.0 V10
- **Status:** unverified

### OAUTH-011 Discovery metadata issuer matches the configured issuer
- **Requirement:** The client rejects authorization server or OpenID discovery metadata whose issuer does not exactly match the issuer configured for the client, and it does so before using any endpoint from that metadata.
- **Why:** A malicious or spoofed metadata document can redirect the client to other endpoints or keys.
- **Severity:** high
- **Detect:** discovery-document fetches that read `authorization_endpoint`, `jwks_uri` or `token_endpoint` with no `issuer` equality check, issuer compared with trailing-slash or prefix matching.
- **Source:** OWASP ASVS 5.0.0 V10.5.3 (Level 2)
- **Verified against:** OWASP ASVS 5.0.0 V10.5.3 (Level 2)
- **Status:** verified 2026-12-16

### OAUTH-012 Redirect URIs use https
- **Requirement:** Registered redirect URIs use the `https` scheme. `http` is allowed only for native clients using loopback redirection.
- **Why:** Authorization responses sent over plain HTTP can be read or changed in transit.
- **Severity:** high
- **Detect:** `http://` redirect URIs in client registration or config, outside localhost.
- **Source:** OWASP OAuth 2.0 Cheat Sheet item 24
- **Verified against:** OWASP OAuth 2.0 Cheat Sheet, 'Other Recommendations' item 24
- **Status:** verified 2026-12-16
