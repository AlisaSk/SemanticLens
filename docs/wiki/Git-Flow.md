# Git Flow

## Branches

There are two long-living branches: `main` and `dev`.

| Type | Pattern | Example |
|------|---------|---------|
| Feature | `fea/ENJ-<feature-name>` | `fea/ENJ-predict-toxicity` |
| Bug fix | `fix/ENJ-<bug-name>` | `fix/ENJ-csv-bom-parsing` |

Use lowercase words separated by dashes in the name part.

## Rules

- Direct merges into `main` and `dev` are forbidden. Changes go through merge requests.
- Force pushes are forbidden.
- Resolve conflicts without rebase: merge the target branch into your branch and fix the conflicts there.
