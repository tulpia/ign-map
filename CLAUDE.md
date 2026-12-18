# CLAUDE.md

Code conventions, architecture and workflow are described in [GEMINI.MD](./GEMINI.MD): read it before any change.

Trail running pivot (decisions, open PRs, API contract, pitfalls, what's left): read [docs/CONTEXTE-trail-running.md](./docs/CONTEXTE-trail-running.md) before working on trails, filters, races, fastpack or gels.

Trail detail page (`/trails/$postId`): follow [docs/PLAN-fiche-trail.md](./docs/PLAN-fiche-trail.md), the plan validated by Alec (structure, components, API changes, PR breakdown).

## Git Flow

This repository follows the git flow model:
- `master`: production. Every push deploys GitHub Pages. Only receives merges from `release/*` and `hotfix/*`.
- `develop`: integration branch. All new work starts from the latest `develop`.
- `feature/<name>`: branch off `develop`, PR back into `develop`.
- `release/<version>`: branch off `develop`, merged into `master` and back into `develop`.
- `hotfix/<name>`: branch off `master`, merged into `master` and back into `develop`.

Never push or open a PR directly to `master` outside of a release or hotfix.
