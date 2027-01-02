# Sqlite Turso Embedded Db

[![Skills Registry](https://img.shields.io/badge/Skills_Registry-GleamEnvoyRotation35%2Fsqlite-turso-embedded-db-0A66C2?logo=github)](https://skills.sh/GleamEnvoyRotation35/sqlite-turso-embedded-db)
[![Agent Skills Spec](https://img.shields.io/badge/Agent_Skills-v1.12-blue)](https://skills.sh/GleamEnvoyRotation35/sqlite-turso-embedded-db)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Agents](https://img.shields.io/badge/Agents-Claude_Code_%7C_Cursor_%7C_Codex_%7C_Windsurf-6E56CF)](https://skills.sh/GleamEnvoyRotation35/sqlite-turso-embedded-db)

Production-ready AI coding agent skills for **Sqlite Turso Embedded Db** (`auth`, `drizzle-sql-pro`, `firebase`, `golang`, `mongodb`, `prisma`, `rust`, `security`, `sql`, `sqlite`, `turso`), featuring deterministic workspace baseline diagnostics, architecture boundary rules, and pre-release verification checklists.

## Quick Install & Baseline Verification

Install any skill with the [`skills`](https://www.npmjs.com/package/skills) CLI and run the bundled workspace baseline inspector:

```bash
npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@auth -y
node .agents/skills/auth/scripts/check-auth.mjs --json
```

Or install the complete repository pack:

```bash
npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db -y
node .agents/skills/auth/scripts/check-auth.mjs --json
```

## Included Skills (11)

| # | Skill | Domain | Diagnostic Script | Install Command | Summary |
| ---: | :--- | :--- | :--- | :--- | :--- |
| 1 | **[`auth`](./skills/auth/SKILL.md)** | Auth Identity And Security | [`check-auth.mjs`](./skills/auth/scripts/check-auth.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@auth -y` | Production authentication architecture covering memory-hard Argon2id credential hashing, SHA-256 hashed opaque sess... |
| 2 | **[`drizzle-sql-pro`](./skills/drizzle-sql-pro/SKILL.md)** | Type-Safe SQL & ORM | [`check-drizzle-sql-pro.mjs`](./skills/drizzle-sql-pro/scripts/check-drizzle-sql-pro.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@drizzle-sql-pro -y` | Production Drizzle ORM and PostgreSQL engineering covering strongly typed `pgTable` schemas, atomic `FOR UPDATE` ba... |
| 3 | **[`firebase`](./skills/firebase/SKILL.md)** | Backend As A Service | [`check-firebase.mjs`](./skills/firebase/scripts/check-firebase.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@firebase -y` | Production Firebase and Cloud Firestore engineering enforcing default-deny Security Rules v2, verified custom-claim... |
| 4 | **[`golang`](./skills/golang/SKILL.md)** | Systems & Concurrent Backend Languages | [`check-golang.mjs`](./skills/golang/scripts/check-golang.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@golang -y` | Production Go 1.23+ backend service engineering covering `http.Server` timeout hardening, `context.Context` deadlin... |
| 5 | **[`mongodb`](./skills/mongodb/SKILL.md)** | NoSQL And Caching Databases | [`check-mongodb.mjs`](./skills/mongodb/scripts/check-mongodb.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@mongodb -y` | Production MongoDB document modeling and driver engineering covering ESR compound index ordering, bounded embedded ... |
| 6 | **[`prisma`](./skills/prisma/SKILL.md)** | ORMs And Relational Databases | [`check-prisma.mjs`](./skills/prisma/scripts/check-prisma.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@prisma -y` | Production Prisma ORM schema modeling and PostgreSQL query engineering covering pooled versus direct migration URLs... |
| 7 | **[`rust`](./skills/rust/SKILL.md)** | Memory-Safe Systems Backend Languages | [`check-rust.mjs`](./skills/rust/scripts/check-rust.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@rust -y` | Production Rust backend engineering covering panic-free boundary parsing, validated newtype domain invariants, chec... |
| 8 | **[`security`](./skills/security/SKILL.md)** | Auth Identity And Security | [`check-security.mjs`](./skills/security/scripts/check-security.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@security -y` | Production application security engineering covering constant-time HMAC webhook verification with replay windows, n... |
| 9 | **[`sql`](./skills/sql/SKILL.md)** | ORMs And Relational Databases | [`check-sql.mjs`](./skills/sql/scripts/check-sql.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@sql -y` | Production relational SQL engineering covering keyset seek pagination, concurrent transactional outbox claiming wit... |
| 10 | **[`sqlite`](./skills/sqlite/SKILL.md)** | ORMs And Relational Databases | [`check-sqlite.mjs`](./skills/sqlite/scripts/check-sqlite.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@sqlite -y` | Production SQLite 3 embedded database engineering covering WAL concurrency pragmas, `STRICT` typed tables, `BEGIN I... |
| 11 | **[`turso`](./skills/turso/SKILL.md)** | Edge And Serverless Databases | [`check-turso.mjs`](./skills/turso/scripts/check-turso.mjs) | `npx -y skills add GleamEnvoyRotation35/sqlite-turso-embedded-db@turso -y` | Production Turso and libSQL engineering covering local embedded replicas with microsecond reads, explicit `client.s... |

## Workspace Diagnostics

Each skill includes a read-only Node.js ESM workspace inspector under `skills/<slug>/scripts/check-<slug>.mjs` supporting `--json`, `--strict`, `--schema`, and `--cwd <dir>`:

```bash
node skills/auth/scripts/check-auth.mjs --json
node skills/auth/scripts/check-auth.mjs --schema
```

## License

MIT License — see [LICENSE](./LICENSE) for details.
