# Contributing to FINDR

Thank you for your interest in contributing to FINDR. This document explains how to set up a development environment, submit changes, and follow the project's conventions.

## Development Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/kazukazu7877/FINDR.git
   cd FINDR
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment** — copy `.env.example` to `.env.local` and add your Supabase and Gemini API credentials. See the [README](README.md#environment-variables) for details.

4. **Start the development server**

   ```bash
   npm run dev
   ```

## Code Quality

Before submitting a pull request, verify that your changes pass these checks:

```bash
# Linting
npm run lint

# TypeScript type checking
npx tsc --noEmit

# Production build
npm run build
```

## Branching Strategy

- **`main`** — production branch, auto-deployed to Vercel.
- **Feature branches** — create a branch from `main` for each feature or fix (e.g., `feature/improved-search`, `fix/claim-modal-validation`).
- Keep branches focused on a single concern.

## Pull Request Process

1. Create a feature branch from `main`.
2. Make your changes with clear, descriptive commit messages.
3. Ensure all checks pass (`lint`, `tsc --noEmit`, `build`).
4. Open a pull request against `main` with a clear description of what changed and why.
5. Address any review feedback.

## Commit Message Convention

Use clear, descriptive commit messages:

```
feat(matching): add brand substring matching to attribute comparison
fix(auth): prevent session expiration on profile update
docs: update environment variable documentation
refactor(notifications): extract email template rendering
```

Prefix with the type of change: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.

## Conventions

- **TypeScript** — all application code is written in TypeScript with strict mode enabled.
- **Tailwind CSS** — use utility classes. Custom styles go in `globals.css` with the project's design tokens.
- **App Router** — follow Next.js App Router conventions for routing, layouts, and API routes.
- **Server-side secrets** — never use `NEXT_PUBLIC_` prefix for sensitive keys. API keys and service role credentials must stay server-side only.

## Reporting Issues

Open a [GitHub Issue](https://github.com/kazukazu7877/FINDR/issues) with:

- A clear title and description.
- Steps to reproduce (if reporting a bug).
- Expected vs actual behaviour.
- Screenshots or error messages where relevant.

## Security Vulnerabilities

If you discover a security vulnerability, **do not open a public issue**. See [SECURITY.md](SECURITY.md) for responsible disclosure instructions.
