# Contributing Guide

## Branch Naming

Use short, predictable branch names:

- `feature/<short-topic>` for new features
- `fix/<short-topic>` for bug fixes
- `refactor/<short-topic>` for non-functional code improvements
- `docs/<short-topic>` for documentation-only changes
- `chore/<short-topic>` for tooling/dependency/CI updates

Examples:

- `feature/learning-mode-feedback`
- `fix/deepseek-auth-error-message`
- `docs/setup-wsl`

## Commit Message Convention

Use Conventional Commit style:

`<type>: <short summary>`

Allowed types:

- `feat`: new functionality
- `fix`: bug fix
- `refactor`: structure/code cleanup without behavior change
- `docs`: documentation updates
- `test`: adding/updating tests
- `chore`: tooling/build/dependency/CI updates

Examples:

- `feat: add learning mode section parser`
- `fix: handle empty chat input in backend`
- `chore: add start and stop scripts for wsl`

## Pull Request Rules

- Keep each PR focused on one objective.
- Use the PR template and fill all relevant checkboxes.
- Link an issue when applicable.
- Never commit secrets (real API keys, tokens, private certificates).
- If changing configuration, also update `backend/.env.example` or `frontend/.env.example`.

## Suggested Daily Workflow

1. Sync main branch:
   - `git checkout main`
   - `git pull origin main`
2. Create a feature branch:
   - `git checkout -b feature/<topic>`
3. Commit in small logical chunks.
4. Push branch and open PR:
   - `git push -u origin feature/<topic>`
5. Require review before merge.

## Merge Strategy

- Prefer squash merge for small PRs.
- Keep the final commit title meaningful and aligned with the convention above.

## Local Quality Gate (Recommended)

Before opening a PR:

- Start app successfully via `./start.sh`
- Verify key user flows manually
- Confirm no `.env` or secrets were staged
