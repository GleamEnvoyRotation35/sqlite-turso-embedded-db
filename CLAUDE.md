# Sqlite Turso Embedded Db — Agent & Contributor Guide

## Overview

This repository provides 11 domain-specific Agent Skills (`sqlite`, `turso`, `sql`, `drizzle-sql-pro`, `rust`, `golang`, `prisma`, `mongodb`, `firebase`, `security`, `auth`) compatible with Claude Code, Cursor, OpenAI Codex, Windsurf, Cline, and Roo Code.

## Repository Structure

- `skills/<slug>/SKILL.md` — Frontmatter metadata, activation triggers, Step 1 workspace baseline check, and architecture rules.
- `skills/<slug>/scripts/check-<slug>.mjs` — Read-only workspace configuration and source-tree diagnostic runner.
- `skills/<slug>/references/architecture-rules.md` — Deep-dive architectural invariants.
- `skills/<slug>/references/verification-checklist.md` — Pre-release verification gates.

## Running Workspace Diagnostics (Step 1)

Before editing or reviewing code in a workspace where these skills are installed, run the bundled diagnostic inspector to capture the current workspace baseline:

```console
node .agents/skills/sqlite/scripts/check-sqlite.mjs --json
```

When working directly inside this repository clone, run:

```console
node skills/sqlite/scripts/check-sqlite.mjs --json
```
