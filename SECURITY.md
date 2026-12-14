# Security Policy

## Reporting a vulnerability

Please do not publish exploitable details, credentials, session cookies, subscription tokens, or personal data in a public issue.

Report suspected vulnerabilities privately to the repository owner through GitHub's private vulnerability reporting feature when it is enabled. Include the affected component, impact, and safe reproduction notes.

## Security expectations

- Never commit API keys, passwords, private certificates, session tokens, or production secrets.
- Treat all browser input and API responses as untrusted.
- Enforce authentication, authorization, validation, rate limits, and safe database access on the server. Client-side checks are not a security boundary.
- Keep dependencies and GitHub Actions up to date.
- Do not use real accounts or production credentials in preview deployments.
