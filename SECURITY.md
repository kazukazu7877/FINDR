# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in FINDR, **please do not report it through public GitHub issues, discussions, or pull requests.**

Instead, please report it privately using one of the following methods:

1. **GitHub Security Advisories** — Submit a private vulnerability report via the [Security tab](https://github.com/kazukazu7877/FINDR/security/advisories/new) on GitHub.
2. **Direct Contact** — Contact the repository maintainer privately via GitHub profile messaging if Security Advisories are unavailable.

Please include as much of the following information as possible to help us investigate and resolve the issue quickly:

- A clear description of the vulnerability and its potential impact.
- Exact steps to reproduce the issue (or a minimal proof-of-concept).
- Affected endpoints, components, or configuration files.
- Any suggested remediation, if known.

## Security Architecture Notes

FINDR enforces the following security and privacy boundaries:

- **Server-side secrets**: `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `RESEND_API_KEY`, and `TWILIO_AUTH_TOKEN` are strictly server-side and never exposed to client bundles.
- **Privacy by default**: Unresolved public reports strip `distinctive_secret` values and hide reporter contact details (`contact_info`, `email`, `phone`) until staff verify ownership or confirm a match.
- **Private image storage**: Uploaded item photos reside in a private Supabase Storage bucket (`findr-images`) and are streamed through `/api/storage/[...path]`.
- **Database access control**: Supabase PostgreSQL tables use Row Level Security (RLS) alongside server-side role checks for staff and supervisor operations.

## Response Timeline

We aim to acknowledge vulnerability reports within **72 hours** and provide status updates as fixes are developed and verified.
