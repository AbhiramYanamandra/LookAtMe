# LookAtMe

Personal portfolio site built with Next.js. The app lives in `lookatme/`; content is MDX in `lookatme/src/content/`.

## How work happens here

1. **Issue.** Every piece of work is a GitHub issue written with the task template: outcome, why, scope, out of scope and acceptance criteria. One issue per pull request. Split large plans into slices.
2. **Pick.** Do the issue the owner names, otherwise the highest-priority (`P0` first), then oldest, `status:ready` issue. Skip claimed, blocked and `status:needs-owner` issues. Issues an agent files start as `status:needs-owner` unless the owner asked for them.
3. **Claim.** Set `status:in-progress` and comment with the branch name. One worker per issue.
4. **Branch.** `<type>/<issue>-<short-description>`, lowercase kebab-case. Types: `feat`, `fix`, `hotfix`, `refactor`, `docs`, `test`, `chore`, `ci`, `release`. Branch from `main`, or from `redesign` for redesign work.
5. **Commit.** [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): summary`, imperative, 72 characters or fewer. The body explains why and notes risk. The footer has `Refs #<issue>`. Each commit builds.
6. **Pull request.** Fill in the template and include `Closes #<issue>`. Keep it near 400 changed lines or explain why not. Open it as a draft until CI passes and you have reviewed your own diff, then set `status:in-review`. Label a review you did yourself as a self-review. A pull request that changes CI says so in its summary.
7. **Merge.** The owner reviews, tests and merges. Never push to `main` or `redesign`, and never merge or approve a pull request.
8. **After merge.** Run `git fetch --prune`, delete the local branch and file follow-up work as new issues.

## Rules

- **CI must pass:** `npm run check` in `lookatme/` (content validation, lint, tests and build), run by `.github/workflows/checks.yml`. Fix the cause of a failure. Never disable or skip a check.
- **Owner only unless asked:** tags, releases, deployments, repository settings, secrets and force pushes.
- **Content is the owner's voice.** Don't rewrite case studies, profile or experience text unless the issue asks for it. Never invent a number, date or result.
- **This repository is public.** No personal records, credentials or home-directory paths in code, issues or pull requests.
- **Done** means the acceptance criteria are met, CI passes, the pull request says what was not verified, and docs match the change.
