# Sqlite Turso Embedded Db

[![Skills Registry](https://img.shields.io/badge/Skills_Registry-GleamEnvoyRotation35%2Fsqlite-turso-embedded-db-0A66C2?logo=github)](https://skills.sh/GleamEnvoyRotation35/sqlite-turso-embedded-db)
[![Agent Skills Spec](https://img.shields.io/badge/Agent_Skills-v1.12-blue)](https://skills.sh/GleamEnvoyRotation35/sqlite-turso-embedded-db)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Agents](https://img.shields.io/badge/Agents-Claude_Code_%7C_Cursor_%7C_Codex_%7C_Windsurf-6E56CF)](https://skills.sh/GleamEnvoyRotation35/sqlite-turso-embedded-db)

Production-ready AI coding agent skills for **Sqlite Turso Embedded Db** (`sqlite`, `turso`, `sql`, `drizzle-sql-pro`, `rust`, `golang`, `prisma`, `mongodb`, `firebase`, `security`, `auth`), featuring deterministic workspace baseline diagnostics, architecture boundary rules, and pre-release verification checklists.

## Quick Install & Baseline Verification

Install and verify workspace baseline in one command with the [`skills`](https://www.npmjs.com/package/skills) CLI:

```bash
npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@sqlite -y && node .agents/skills/sqlite/scripts/check-sqlite.mjs --json
```

Or install the complete repository pack and run diagnostics:

```bash
npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db -y && node .agents/skills/sqlite/scripts/check-sqlite.mjs --json
npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill sqlite --skill turso -y && node .agents/skills/sqlite/scripts/check-sqlite.mjs --json
```

## Included Skills (11)

| # | Skill | Domain | Diagnostic Script | Install Command | Summary |
| ---: | :--- | :--- | :--- | :--- | :--- |
| 1 | **[`sqlite`](./skills/sqlite/SKILL.md)** | ORMs And Relational Databases | [`check-sqlite.mjs`](./skills/sqlite/scripts/check-sqlite.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@sqlite -y && node .agents/skills/sqlite/scripts/check-sqlite.mjs --json` | Production SQLite 3 embedded database engineering covering WAL concurrency pragmas, `STRICT` typed tables, `BEGIN I... |
| 2 | **[`turso`](./skills/turso/SKILL.md)** | Edge And Serverless Databases | [`check-turso.mjs`](./skills/turso/scripts/check-turso.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@turso -y && node .agents/skills/turso/scripts/check-turso.mjs --json` | Production Turso and libSQL engineering covering local embedded replicas with microsecond reads, explicit `client.s... |
| 3 | **[`sql`](./skills/sql/SKILL.md)** | ORMs And Relational Databases | [`check-sql.mjs`](./skills/sql/scripts/check-sql.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@sql -y && node .agents/skills/sql/scripts/check-sql.mjs --json` | Production relational SQL engineering covering keyset seek pagination, concurrent transactional outbox claiming wit... |
| 4 | **[`drizzle-sql-pro`](./skills/drizzle-sql-pro/SKILL.md)** | Type-Safe SQL & ORM | [`check-drizzle-sql-pro.mjs`](./skills/drizzle-sql-pro/scripts/check-drizzle-sql-pro.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@drizzle-sql-pro -y && node .agents/skills/drizzle-sql-pro/scripts/check-drizzle-sql-pro.mjs --json` | Production Drizzle ORM and PostgreSQL engineering covering strongly typed `pgTable` schemas, atomic `FOR UPDATE` ba... |
| 5 | **[`rust`](./skills/rust/SKILL.md)** | Memory-Safe Systems Backend Languages | [`check-rust.mjs`](./skills/rust/scripts/check-rust.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@rust -y && node .agents/skills/rust/scripts/check-rust.mjs --json` | Production Rust backend engineering covering panic-free boundary parsing, validated newtype domain invariants, chec... |
| 6 | **[`golang`](./skills/golang/SKILL.md)** | Systems & Concurrent Backend Languages | [`check-golang.mjs`](./skills/golang/scripts/check-golang.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@golang -y && node .agents/skills/golang/scripts/check-golang.mjs --json` | Production Go 1.23+ backend service engineering covering `http.Server` timeout hardening, `context.Context` deadlin... |
| 7 | **[`prisma`](./skills/prisma/SKILL.md)** | ORMs And Relational Databases | [`check-prisma.mjs`](./skills/prisma/scripts/check-prisma.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@prisma -y && node .agents/skills/prisma/scripts/check-prisma.mjs --json` | Production Prisma ORM schema modeling and PostgreSQL query engineering covering pooled versus direct migration URLs... |
| 8 | **[`mongodb`](./skills/mongodb/SKILL.md)** | NoSQL And Caching Databases | [`check-mongodb.mjs`](./skills/mongodb/scripts/check-mongodb.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@mongodb -y && node .agents/skills/mongodb/scripts/check-mongodb.mjs --json` | Production MongoDB document modeling and driver engineering covering ESR compound index ordering, bounded embedded ... |
| 9 | **[`firebase`](./skills/firebase/SKILL.md)** | Backend As A Service | [`check-firebase.mjs`](./skills/firebase/scripts/check-firebase.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@firebase -y && node .agents/skills/firebase/scripts/check-firebase.mjs --json` | Production Firebase and Cloud Firestore engineering enforcing default-deny Security Rules v2, verified custom-claim... |
| 10 | **[`security`](./skills/security/SKILL.md)** | Auth Identity And Security | [`check-security.mjs`](./skills/security/scripts/check-security.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@security -y && node .agents/skills/security/scripts/check-security.mjs --json` | Production application security engineering covering constant-time HMAC webhook verification with replay windows, n... |
| 11 | **[`auth`](./skills/auth/SKILL.md)** | Auth Identity And Security | [`check-auth.mjs`](./skills/auth/scripts/check-auth.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@auth -y && node .agents/skills/auth/scripts/check-auth.mjs --json` | Production authentication architecture covering memory-hard Argon2id credential hashing, SHA-256 hashed opaque sess... |

## Workspace Diagnostics

Each skill includes a read-only Node.js ESM workspace inspector under `skills/<slug>/scripts/check-<slug>.mjs` supporting `--json`, `--strict`, `--schema`, and `--cwd <dir>`:

```bash
node skills/sqlite/scripts/check-sqlite.mjs --json
node skills/sqlite/scripts/check-sqlite.mjs --schema
```

## License

MIT License — see [LICENSE](./LICENSE) for details.
