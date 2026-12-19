# Sources

last_refreshed: 2026-12-16
baseline_written: 2026-12-15 (from model knowledge; citations unverified until a refresh confirms them)

## Allowlisted domains

Proposals are accepted only when their `source_url` is on one of these domains:

owasp.org, cheatsheetseries.owasp.org, github.com/OWASP, raw.githubusercontent.com/OWASP, csrc.nist.gov, pages.nist.gov, nvlpubs.nist.gov, www.nist.gov, github.com/usnistgov, raw.githubusercontent.com/usnistgov, www.rfc-editor.org, datatracker.ietf.org, cwe.mitre.org, ssl-config.mozilla.org, wiki.mozilla.org, openid.net

## Fetching tips

Plain-text mirrors are much cheaper to read than rendered HTML. Fetch from them, but cite the canonical URL listed for each source:

- OWASP Cheat Sheets: `https://raw.githubusercontent.com/OWASP/CheatSheetSeries/master/cheatsheets/<Name>_Cheat_Sheet.md` (the same file name as the page).
- OWASP ASVS 5.0: one markdown file per chapter under `https://raw.githubusercontent.com/OWASP/ASVS/master/5.0/en/` (`0x15-V6-Authentication.md`, `0x16-V7-Session-Management.md`, `0x17-V8-Authorization.md`, `0x18-V9-Self-contained-Tokens.md`, `0x19-V10-OAuth-and-OIDC.md`, `0x20-V11-Cryptography.md`, `0x21-V12-Secure-Communication.md`, `0x92-Appendix-C_Cryptography.md`). List the folder with `https://api.github.com/repos/OWASP/ASVS/contents/5.0/en` if names change, or check for a newer version folder.
- RFCs: `https://www.rfc-editor.org/rfc/rfcNNNN.txt`.
- NIST SP 800-63-4: `https://pages.nist.gov/800-63-4/sp800-63b.html`, source in `github.com/usnistgov/800-63-4`.

Adding a domain is a change to this file that the user must approve. A fetcher can't add one.

## Sources

Each entry: name | URL | domains | version last seen | last_checked

### OWASP
- OWASP ASVS | https://github.com/OWASP/ASVS (and https://owasp.org/www-project-application-security-verification-standard/) | crypto, authn, session, authz | 5.0.0 | 2026-12-16
- OWASP Top 10 | https://owasp.org/Top10/ | crypto, authn, authz | 2025 | 2026-12-16
- OWASP API Security Top 10 | https://owasp.org/API-Security/ | authn, authz | 2023 | 2026-12-16
- Password Storage Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html | crypto, authn | master @ 2026-12-16 | 2026-12-16
- Cryptographic Storage Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html | crypto | master @ 2026-12-16 | 2026-12-16
- Key Management Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html | crypto | master @ 2026-12-16 | 2026-12-16
- Secrets Management Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html | crypto | master @ 2026-12-16 | 2026-12-16
- Transport Layer Security Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html | crypto | master @ 2026-12-16 | 2026-12-16
- Authentication Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html | authn | master @ 2026-12-16 | 2026-12-16
- Multifactor Authentication Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html | authn | master @ 2026-12-16 | 2026-12-16
- Forgot Password Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html | authn | master @ 2026-12-16 | 2026-12-16
- Credential Stuffing Prevention Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html | authn | master @ 2026-12-16 | 2026-12-16
- Session Management Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html | session | master @ 2026-12-16 | 2026-12-16
- JSON Web Token Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html (renamed; the `_for_Java` file now 404s) | session | master @ 2026-12-16 | 2026-12-16
- OAuth 2.0 Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html | session | master @ 2026-12-16 | 2026-12-16
- CSRF Prevention Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html | session | master @ 2026-12-16 | 2026-12-16
- Authorization Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html | authz | master @ 2026-12-16 | 2026-12-16
- IDOR Prevention Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html | authz | master @ 2026-12-16 | 2026-12-16
- Mass Assignment Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html | authz | master @ 2026-12-16 | 2026-12-16
- Multi-Tenant Security Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html | authz | master @ 2026-12-16 | 2026-12-16

### NIST
- SP 800-63B (Digital Identity Guidelines: Authentication) | https://pages.nist.gov/800-63-4/sp800-63b.html | authn, session | SP 800-63B-4, August 2025 | 2026-12-16
- SP 800-57 Part 1 (Key Management) | https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final | crypto | Rev. 5 (May 2020) | 2026-12-16
- SP 800-131A (Transitioning Cryptographic Algorithms and Key Lengths) | https://csrc.nist.gov/pubs/sp/800/131/a/r2/final | crypto | Rev. 2 (March 2019); Rev. 3 still an initial public draft (Oct 2024) | 2026-12-16
- NIST IR 8547 (Transition to Post-Quantum Cryptography Standards) | https://csrc.nist.gov/pubs/ir/8547/final | crypto | final (October 2026); the Nov 2024 ipd is obsolete | 2026-12-16
- FIPS 203 / 204 / 205 (ML-KEM, ML-DSA, SLH-DSA) | https://csrc.nist.gov/projects/post-quantum-cryptography | crypto | published Aug 13, 2024 | 2026-12-16
- SP 800-38D (GCM) | https://csrc.nist.gov/pubs/sp/800/38/d/final | crypto | Nov 2007 (revision planned) | 2026-12-16
- SP 800-132 (Password-Based Key Derivation) | https://csrc.nist.gov/pubs/sp/800/132/final | crypto | Dec 2010 (revision planned) | 2026-12-16
- SP 800-52 (TLS Implementations) | https://csrc.nist.gov/pubs/sp/800/52/r2/final | crypto | Rev. 2 (Aug 2019); revision announced 2026-11-19, not yet drafted | 2026-12-16
- SP 800-90A (Random Bit Generators) | https://csrc.nist.gov/pubs/sp/800/90/a/r1/final | crypto | Rev. 1 (June 2015) | 2026-12-16
- SP 800-162 (ABAC) and SP 800-207 (Zero Trust) | https://csrc.nist.gov/pubs/sp/800/207/final | authz | 800-162 Jan 2014; 800-207 Aug 2020 (landing pages only) | 2026-12-16

### IETF
- RFC 9700 (OAuth 2.0 Security Best Current Practice) | https://www.rfc-editor.org/rfc/rfc9700 | session | RFC 9700, Jan 2025 | 2026-12-16
- RFC 8725 (JWT Best Current Practices) | https://www.rfc-editor.org/rfc/rfc8725 | session | RFC 8725, Feb 2020; draft-ietf-oauth-rfc8725bis-10 in RFC Editor queue (will obsolete 8725) | 2026-12-16
- RFC 9068 (JWT Profile for OAuth 2.0 Access Tokens) | https://www.rfc-editor.org/rfc/rfc9068 | session | RFC 9068, Oct 2021 | 2026-12-16
- RFC 7636 (PKCE) | https://www.rfc-editor.org/rfc/rfc7636 | session | RFC 7636, 2015 | 2026-12-16
- OAuth 2.1 draft | https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/ | session | draft-ietf-oauth-v2-1-18 (2026-12-11) | 2026-12-16
- RFC 6265bis (Cookies) | https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/ | session | draft-ietf-httpbis-rfc6265bis-22, in RFC Editor queue, no RFC number yet | 2026-12-16
- RFC 9449 (DPoP) | https://www.rfc-editor.org/rfc/rfc9449 | session | RFC 9449, Sep 2023 | 2026-12-16
- RFC 8446 (TLS 1.3) and RFC 9325 (Recommendations for Secure Use of TLS) | https://www.rfc-editor.org/rfc/rfc9325 | crypto | RFC 9325, Nov 2022 (BCP 195) | 2026-12-16

### Other
- OpenID Connect Core 1.0 | https://openid.net/specs/openid-connect-core-1_0.html | session | 1.0 incorporating errata set 2 | 2026-12-16
- Mozilla Server Side TLS | https://wiki.mozilla.org/Security/Server_Side_TLS | crypto | - | never (2026-12-16: unreachable as guidance; the page is now only a notice that the guidelines moved to docs.tlsref.org, which is not allowlisted. Adding that domain needs your approval.)
- CWE Top 25 | https://cwe.mitre.org/top25/ | crypto, authn, authz | 2026 | 2026-12-16

## pending_review

Proposals that remove or loosen a rule wait here until the user decides. Each item keeps the fetcher's full proposal (action, rule ID, current text, proposed text, quote, URL, date found).

(none)
