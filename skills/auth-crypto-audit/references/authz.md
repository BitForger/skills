# Authorization rules (AUTHZ-*)

Same rule fields as `crypto.md`. Most authorization flaws are logic flaws that grep won't find: read the handler, find the object it touches, and ask who is allowed to touch it and where that is checked.

## Enforcement model

### AUTHZ-001 Deny by default
- **Requirement:** Every route, handler, RPC, queue consumer and GraphQL resolver requires authentication and an explicit permission unless it is deliberately public. Public routes are listed in one place. New routes inherit protection from the router structure rather than opting in.
- **Why:** Missing checks on new endpoints are the most common access-control bug.
- **Severity:** critical
- **Detect:** routes registered before or outside the authenticated group, handlers with no permission middleware, `permitAll`, `AllowAnonymous`, `@Public`, `skipAuth`, new files under `routes/` with no guard.
- **Source:** OWASP Authorization Cheat Sheet ("Deny by Default"); OWASP Top 10 2025 A01; OWASP ASVS 5.0 V8
- **Verified against:** OWASP ASVS 5.0.0 V8.2.1; OWASP Top 10 2025 A01 ('deny by default'); OWASP Authorization Cheat Sheet ('Deny by Default'), GitHub master branch, undated
- **Status:** verified 2026-12-16

### AUTHZ-002 Enforce on the server, every time
- **Requirement:** Authorization is enforced server-side on every request. UI route guards, hidden buttons and client-side role checks are convenience only, never a control.
- **Why:** Attackers call the API directly.
- **Severity:** critical
- **Detect:** API handlers whose only protection is a matching UI guard (`AdminRoute`, `v-if="isAdmin"`), permissions checked only in front-end code.
- **Source:** OWASP Authorization Cheat Sheet ("Enforce Authorization Checks on Every Request"); OWASP ASVS 5.0 V8
- **Verified against:** OWASP ASVS 5.0.0 V8.3.1; OWASP Authorization Cheat Sheet ('Verify that Authorization Checks are Performed in the Right Location'), GitHub master branch, undated
- **Status:** verified 2026-12-16

### AUTHZ-003 Check access to the specific object (BOLA/IDOR)
- **Requirement:** When a request names an object (path id, body id, query filter), the server checks that the caller may act on that particular object: ownership, membership, a link or an explicit grant. Scope queries by the caller (`WHERE id = $1 AND owner_id = $2`) rather than loading by id and checking afterwards when possible. Unguessable ids are not authorization.
- **Why:** Broken object-level authorization is the top API risk.
- **Severity:** critical
- **Detect:** `GetByID(c.Params("id"))` followed by a write with no ownership check, queries filtered only by id, batch endpoints that check the first id only, nested resources (`/orgs/:org/users/:user`) that check only the parent.
- **Source:** OWASP API Security Top 10 2023 API1; OWASP IDOR Prevention Cheat Sheet; OWASP ASVS 5.0 V8
- **Verified against:** OWASP ASVS 5.0.0 V8.2.2 (BOLA/IDOR); OWASP API Security Top 10 2023 API1 (Broken Object Level Authorization); OWASP IDOR Prevention Cheat Sheet ('Mitigation')
- **Status:** verified 2026-12-16

### AUTHZ-004 Check access to the function (BFLA)
- **Requirement:** Administrative and privileged functions check the caller's role or permission, separately from object checks. HTTP method matters: `GET /users/:id` being allowed doesn't imply `DELETE /users/:id`.
- **Why:** Broken function-level authorization lets ordinary users call admin endpoints.
- **Severity:** critical
- **Detect:** admin handlers under a shared group with only authentication, method-agnostic route registration (`app.all`, `Any(`), permission middleware applied to some methods of a path but not others.
- **Source:** OWASP API Security Top 10 2023 API5; OWASP ASVS 5.0 V8
- **Verified against:** OWASP ASVS 5.0.0 V8.2.1 (function-level access); OWASP API Security Top 10 2023 API5 (Broken Function Level Authorization)
- **Status:** verified 2026-12-16

### AUTHZ-005 One permission model, mapped in one place
- **Requirement:** Roles map to permissions in a single server-side table or policy, and handlers check permissions (`update:profile`), not role names scattered through code. Changes to the map are reviewed like code that grants access, because they are.
- **Why:** Scattered role checks drift and are hard to audit.
- **Severity:** medium
- **Detect:** `if user.role == "admin"` in many handlers, the same permission defined in two places, UI and API maps that disagree.
- **Source:** OWASP Authorization Cheat Sheet ('Prefer Attribute and Relationship Based Access Control over RBAC', 'Enforce Least Privileges'); NIST SP 800-162
- **Status:** verified 2026-12-16

### AUTHZ-006 Least privilege
- **Requirement:** Each role gets the minimum permissions it needs. New permissions default to the most restrictive role set. Service accounts, database users and CI tokens are scoped to their task.
- **Why:** Over-broad roles turn small bugs into large breaches.
- **Severity:** medium
- **Detect:** new permissions added to every role, `*` permissions, database connection users with superuser or DDL rights at runtime, wildcard IAM policies.
- **Source:** OWASP Authorization Cheat Sheet ("Enforce Least Privileges"); NIST SP 800-207
- **Verified against:** OWASP Authorization Cheat Sheet ('Enforce Least Privileges'), GitHub master branch, undated
- **Status:** verified 2026-12-16

### AUTHZ-007 Fail closed
- **Requirement:** If an authorization decision can't be made (error, missing claim, unknown role, lookup failure, timeout), deny. Exceptions in authorization code never fall through to allow. Rollout or "log-only" modes are temporary, default to enforcing, and are visible in logs.
- **Why:** Error paths are reachable on purpose.
- **Severity:** critical
- **Detect:** `catch` that calls `next()`, `default: return true`, missing-claim cases that skip a check, enforcement flags defaulting to off.
- **Source:** OWASP Authorization Cheat Sheet ('Exit Safely when Authorization Checks Fail'); no ASVS 5.0.0 V8 requirement covers failure handling (V11.2.5 is limited to cryptographic modules)
- **Verified against:** OWASP Authorization Cheat Sheet ('Exit Safely when Authorization Checks Fail'), GitHub master branch, undated
- **Status:** verified 2026-12-16

## Data and properties

### AUTHZ-008 Property-level authorization and mass assignment
- **Requirement:** Writes bind only to an explicit allowlist of fields the caller may change. Privileged fields (role, type, owner, tenant, verified flags, balances, status) are rejected or ignored for callers without the right permission, never silently trusted from the body. Reads return only fields the caller may see.
- **Why:** Broken object property-level authorization: users promote themselves or read others' private fields.
- **Severity:** critical
- **Detect:** handlers that unmarshal the request into the database model, `Object.assign(user, req.body)`, `**request.json` into ORM updates, `bind:"…"` with role fields, responses that serialize whole models.
- **Source:** OWASP API Security Top 10 2023 API3; OWASP Mass Assignment Cheat Sheet; OWASP ASVS 5.0 V8
- **Verified against:** OWASP ASVS 5.0.0 V8.2.3 (field-level); OWASP Mass Assignment Cheat Sheet ('Solutions'), GitHub master branch, undated; OWASP API Security Top 10 2023 API3
- **Status:** verified 2026-12-16

### AUTHZ-009 Tenant isolation
- **Requirement:** In multi-tenant systems, every query and cache key is scoped by tenant from the verified identity (not from request input), and cross-tenant references are checked. Tokens from another tenant of the same IdP are rejected (TOKEN-008, AUTHN-018).
- **Why:** Cross-tenant access is usually the worst-case breach.
- **Severity:** critical
- **Detect:** `tenant_id`/`org_id` read from body or query, queries missing a tenant predicate, shared caches keyed without tenant, background jobs that drop the tenant context.
- **Source:** OWASP Multi-Tenant Security Cheat Sheet; OWASP ASVS 5.0 V8
- **Verified against:** OWASP ASVS 5.0.0 V8.4.1 (Level 2); OWASP Multi-Tenant Security Cheat Sheet ('1. Tenant Identification & Context Management', '4. Cache & Session Isolation'), GitHub master branch, undated
- **Status:** verified 2026-12-16

### AUTHZ-010 Relationship-based access is checked at the relationship
- **Requirement:** Access derived from a relationship (guardian of, member of, manager of, shared with) is checked against the current relationship record in the same transaction as the action, and removing the relationship removes access immediately.
- **Why:** Stale or client-asserted relationships grant access to people who no longer have it.
- **Severity:** high
- **Detect:** relationship checked once and cached in a token or session, relationship id taken from the request without confirming it belongs to the caller.
- **Source:** OWASP Authorization Cheat Sheet ('Prefer Attribute and Relationship Based Access Control over RBAC'); NIST SP 800-162
- **Verified against:** OWASP Authorization Cheat Sheet ('Prefer Attribute and Relationship Based Access Control over RBAC'), GitHub master branch, undated
- **Status:** verified 2026-12-16

### AUTHZ-011 Indirect references for sensitive objects when exposure matters
- **Requirement:** Don't expose sequential or meaningful identifiers where enumeration itself is harmful; prefer random UUIDs or per-user indirect references. This is defense in depth on top of AUTHZ-003, never a replacement.
- **Why:** Sequential ids make BOLA trivial to exploit at scale and leak counts.
- **Severity:** low
- **Detect:** auto-increment ids in URLs for user-owned data.
- **Source:** OWASP IDOR Prevention Cheat Sheet
- **Verified against:** OWASP Insecure Direct Object Reference Prevention Cheat Sheet ('Mitigation'), GitHub master branch, undated
- **Status:** verified 2026-12-16

### AUTHZ-012 Sensitive data minimization by role
- **Requirement:** Personal data, contact details, verified emails and data about minors are returned only to roles that need them, and the API shape enforces it (separate endpoints or field filtering on the server), not the UI.
- **Why:** Over-fetching APIs leak data through browser dev tools.
- **Severity:** high
- **Detect:** list endpoints returning full profiles to all roles, fields hidden only in UI components.
- **Source:** OWASP API Security Top 10 2023 API3; OWASP ASVS 5.0 V8/V14
- **Verified against:** OWASP ASVS 5.0.0 V8.1.2, V8.2.3; OWASP API Security Top 10 2023 API3 (Broken Object Property Level Authorization)
- **Status:** verified 2026-12-16

## Integrity of decisions

### AUTHZ-013 Check and act atomically
- **Requirement:** Authorization checks and the actions they guard happen in the same transaction or under the same lock when the state the check depends on can change concurrently (last-admin rules, ownership transfers, quotas, one-time use).
- **Why:** Time-of-check to time-of-use races defeat correct-looking checks.
- **Severity:** high
- **Detect:** a check query, then a separate write outside a transaction; counts checked in application code without `FOR UPDATE` or an advisory lock; one-time tokens marked used after the action.
- **Source:** CWE-367; OWASP ASVS 5.0 V2 (business logic, unverified section)
- **Status:** unverified

### AUTHZ-014 Protect the privilege-management paths
- **Requirement:** Granting or changing roles, inviting privileged users, linking accounts, and editing the permission map require the highest privilege, are audited, and can't be performed on oneself in ways that escalate (e.g. a staff user granting themselves admin). Keep at least one administrator able to recover.
- **Why:** Privilege management is the escalation path.
- **Severity:** critical
- **Detect:** role-change endpoints guarded by a lower permission than the role granted, self-edit paths that accept role fields, no last-admin guard.
- **Source:** OWASP Authorization Cheat Sheet; OWASP ASVS 5.0 V8
- **Status:** unverified

### AUTHZ-015 Authorization changes take effect promptly
- **Requirement:** Demotion, removal or relationship deletion ends access within a bounded time (the access-token lifetime at most, AUTHN-017, TOKEN-004), and high-value actions re-check current state (TOKEN-012).
- **Why:** Lingering access after removal.
- **Severity:** medium
- **Detect:** permissions cached in long-lived sessions or tokens with no revalidation.
- **Source:** OWASP Authorization Cheat Sheet; NIST SP 800-207 (continuous evaluation)
- **Verified against:** OWASP ASVS 5.0.0 V8.3.2 (Level 3); OWASP Multi-Tenant Security Cheat Sheet ('1. Tenant Identification & Context Management', '7. Tenant Onboarding & Offboarding Security'), GitHub master branch, undated
- **Status:** verified 2026-12-16

### AUTHZ-016 Audit every privileged and data-changing action
- **Requirement:** Writes, privilege changes, access to sensitive data and denied authorization attempts are recorded with actor, impersonator (if any), target, action, time and request id, inside the same transaction as the change. Store identifiers, not sensitive values.
- **Why:** Detects abuse and supports incident response; recording inside the transaction prevents gaps.
- **Severity:** medium
- **Detect:** new write handlers with no audit call, audit writes outside the transaction, sensitive values in audit payloads.
- **Source:** OWASP ASVS 5.0 V16; OWASP Top 10 2025 A09
- **Verified against:** OWASP Multi-Tenant Security Cheat Sheet ('8. Logging, Monitoring & Audit'), GitHub master branch, undated
- **Status:** verified 2026-12-16

## Browser and network boundary

### AUTHZ-017 CORS doesn't grant cross-origin access by accident
- **Requirement:** CORS allowlists exact origins. Never reflect the request `Origin` blindly, never combine `Access-Control-Allow-Origin: *` with credentials, and never allow `null`. Allowed headers and methods are explicit.
- **Why:** Permissive CORS lets any site make authenticated requests and read responses.
- **Severity:** high
- **Detect:** `AllowOrigins: "*"` with `AllowCredentials: true`, origin reflection (`res.setHeader('Access-Control-Allow-Origin', req.headers.origin)`), regexes like `.*example.com` that match `evilexample.com`, `AllowOriginsFunc` returning true.
- **Source:** OWASP HTML5 Security Cheat Sheet (CORS, unverified); OWASP ASVS 5.0 V3/V4
- **Status:** unverified

### AUTHZ-018 Trust proxy headers only from trusted proxies
- **Requirement:** `X-Forwarded-For`, `X-Forwarded-Proto`, `X-Forwarded-Host` and `X-Real-IP` are honored only from configured proxy addresses. Rate limiting, IP allowlists, secure-cookie decisions and link building depend on getting this right.
- **Why:** Spoofed headers bypass IP-based limits and allowlists and can poison links.
- **Severity:** high
- **Detect:** `trust proxy: true` with no address list, `ProxyHeader: "X-Forwarded-For"` with no `TrustedProxies`, reading `X-Forwarded-For` directly in handlers.
- **Source:** OWASP ASVS 5.0 V13 (unverified section); OWASP Authentication Cheat Sheet
- **Status:** unverified

### AUTHZ-019 Limit resource consumption per identity
- **Requirement:** Authenticated endpoints have per-subject rate limits and size limits (pagination caps, upload sizes, batch sizes), and expensive or sensitive business flows (invites, exports, notifications) have stricter ones.
- **Why:** Unrestricted resource consumption and abuse of sensitive business flows.
- **Severity:** medium
- **Detect:** list endpoints with unbounded `limit`, bulk endpoints with no cap, no per-user limiter.
- **Source:** OWASP API Security Top 10 2023 API4, API6
- **Status:** unverified

### AUTHZ-020 Server-side requests can't reach internal resources
- **Requirement:** Any feature that fetches a URL supplied or influenced by a user validates it against an allowlist, blocks internal and metadata addresses after DNS resolution, and doesn't follow redirects to them. Auth flows that fetch JWKS or discovery documents use configured URLs only (TOKEN-003).
- **Why:** SSRF reaches metadata services and internal admin endpoints.
- **Severity:** high
- **Detect:** `http.Get(userURL)`, `fetch(req.body.url)`, webhook or avatar URL fetchers, JWKS URLs from token claims.
- **Source:** OWASP API Security Top 10 2023 API7; OWASP SSRF Prevention Cheat Sheet (unverified)
- **Status:** unverified

### AUTHZ-021 Service calls on behalf of a user use the user's permissions
- **Requirement:** When a service fetches or changes data for a user request, the permission check uses the originating user's identity and permissions. A service or machine account's own permissions are not used in place of the user's.
- **Why:** A service account with broad rights turns any user request it serves into a request with those rights.
- **Severity:** high
- **Detect:** internal service-to-service calls that use a service token with no user context to read or change user-owned objects, service handlers that check only that the caller is a service, background jobs that act on user data with no tenant or user scope.
- **Source:** OWASP ASVS 5.0.0 V8.3.3 (Level 3)
- **Verified against:** OWASP ASVS 5.0.0 V8.3.3 (Level 3)
- **Status:** verified 2026-12-16

### AUTHZ-022 Tenant context is set per transaction and fails closed
- **Requirement:** Tenant-scoped database work sets the tenant context from the verified identity inside each transaction (`SET LOCAL` or `set_config(..., true)`), never through a session-level setting that can survive connection reuse. A missing or invalid tenant context fails the request and never falls back to an unscoped query. The request-path database role is neither a superuser nor `BYPASSRLS`.
- **Why:** Pooled connections keep session state, so one tenant's context can carry into another tenant's request, and superuser or BYPASSRLS roles skip row-level policies entirely.
- **Severity:** high
- **Detect:** `SET app.current_tenant` without `LOCAL`; `set_config(..., false)`; tenant context set outside the transaction that runs the queries; fallback branches that run a query with no tenant predicate; runtime database roles that are superuser or have BYPASSRLS.
- **Source:** OWASP Multi-Tenant Security Cheat Sheet ('Scope Tenant Context to the Transaction', 'Do Not Use an RLS-Bypassing Role for Tenant-Scoped Request Paths')
- **Verified against:** OWASP Multi-Tenant Security Cheat Sheet ('Scope Tenant Context to the Transaction', 'Do Not Use an RLS-Bypassing Role for Tenant-Scoped Request Paths'), GitHub master branch, undated
- **Status:** verified 2026-12-16

### AUTHZ-023 Negative authorization tests for protected resources
- **Requirement:** Every route that takes an object id, a tenant id or a privileged function has automated tests that call it as a user from another account or tenant, and as a caller without the required role, and expect denial. These tests run in CI.
- **Why:** Access-control logic is subtle, and automated negative tests catch the common failures before deployment.
- **Severity:** medium
- **Detect:** protected routes with no test that uses a second account, a second tenant or a lower role; authorization test files skipped or excluded from CI.
- **Source:** OWASP API Security Top 10 2023 API1; OWASP Authorization Cheat Sheet ('Create Unit and Integration Test Cases for Authorization Logic'); OWASP Multi-Tenant Security Cheat Sheet ('Verify Tenant Isolation')
- **Verified against:** OWASP API Security Top 10 2023 API1; OWASP Authorization Cheat Sheet ('Create Unit and Integration Test Cases for Authorization Logic')
- **Status:** verified 2026-12-16
