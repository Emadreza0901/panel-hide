# IRAN HIDE security verification checklist

These checks must be verified against the deployed Worker/API before production use.

- [ ] Every private API route authenticates the caller server-side.
- [ ] Every record lookup, update, and delete enforces ownership on the server.
- [ ] Login and registration have server-side rate limits and generic error responses.
- [ ] Passwords are hashed with a modern password-hashing algorithm; plaintext passwords are never stored or logged.
- [ ] Session cookies use Secure, HttpOnly, and an appropriate SameSite policy.
- [ ] State-changing cookie-authenticated requests have CSRF protection.
- [ ] CORS allows only the exact production origins that need access.
- [ ] All SQL uses prepared statements / bound parameters.
- [ ] Request bodies have size limits and strict schema validation.
- [ ] Subscription tokens are high-entropy, stored safely, and revocable.
- [ ] Production responses include appropriate security headers, including CSP, HSTS, nosniff, and frame protections.
- [ ] Logs never contain passwords, cookies, access tokens, or full subscription URLs.
- [ ] GitHub Actions and third-party actions are reviewed and pinned to immutable SHAs for hardened release workflows.
- [ ] A security test suite covers unauthenticated access, cross-account access, malformed input, and rate limiting.

A checked box means a test was actually run and passed; do not mark items complete based only on source-code appearance.
