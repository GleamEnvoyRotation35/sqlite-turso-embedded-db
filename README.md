# Embedded & Edge SQLite Engineering with WAL Tuning and Turso Replicas

Embedded & Edge SQLite Engineering with WAL Tuning and Turso Replicas — production Agent Skills (sqlite, turso, sql, drizzle-sql-pro, rust) with zero-dependency Node.js workspace baseline diagnostics.

- **Repository**: `GleamEnvoyRotation35/sqlite-turso-embedded-db`
- **Skills**: 11 domain-native Agent Skills
- **Stacks**: Firestore Rules v2 / Custom Claims, Field-Diff Guards & Default-Deny Authorization (1), Go 1.23+ / net/http, context.Context, errgroup Bounded Concurrency & slog (1), PostgreSQL SQL / Keyset Seek Pagination, FOR UPDATE SKIP LOCKED & Window Analytics (1), Prisma 6 Schema / PostgreSQL Typed Client, Pooled Direct URLs & Optimistic Locking (1), Python / Argon2id Password Hashing, SHA-256 Opaque Sessions & Step-Up MFA (1), Rust 2021+ / Ownership Architecture, Validated Newtypes, Typed Errors & Checked Math (1), SQLite 3 / WAL Mode, STRICT Tables, BEGIN IMMEDIATE & External-Content FTS5 (1), TypeScript / @libsql/client Embedded Replicas, Read-Your-Writes Sync & Atomic Batches (1), TypeScript / Drizzle ORM, PostgreSQL pgTable, Row Locking & Keyset Pagination (1), TypeScript / MongoDB Node Driver 6, ESR Compound Indexes & Multi-Document Transactions (1), TypeScript / Node Crypto HMAC Webhook Verification, Strict CSP Nonces & SSRF Guards (1)
- **Diagnostic Runtime**: Node.js ESM built-ins only (`node:fs`, `node:path`) — zero external dependencies, zero network calls, zero subprocesses
- **License**: [MIT](./LICENSE)

## Quick Install

Install the full skill pack with the Agent Skills CLI:

```bash
npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db
```

List available skills or install specific skills selectively:

```bash
npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --list
npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill sqlite
npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill sqlite --skill turso
```

## Skills Catalog

| # | Skill | Title | Category | Stack Profile | Diagnostic Script | Install Command |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | [`sqlite`](./skills/sqlite/SKILL.md) | SQLite | ORMs And Relational Databases | SQLite 3 / WAL Mode, STRICT Tables, BEGIN IMMEDIATE & External-Content FTS5 | [`check-sqlite.mjs`](./skills/sqlite/scripts/check-sqlite.mjs) | `npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill sqlite` |
| 2 | [`turso`](./skills/turso/SKILL.md) | Turso | Edge And Serverless Databases | TypeScript / @libsql/client Embedded Replicas, Read-Your-Writes Sync & Atomic Batches | [`check-turso.mjs`](./skills/turso/scripts/check-turso.mjs) | `npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill turso` |
| 3 | [`sql`](./skills/sql/SKILL.md) | SQL | ORMs And Relational Databases | PostgreSQL SQL / Keyset Seek Pagination, FOR UPDATE SKIP LOCKED & Window Analytics | [`check-sql.mjs`](./skills/sql/scripts/check-sql.mjs) | `npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill sql` |
| 4 | [`drizzle-sql-pro`](./skills/drizzle-sql-pro/SKILL.md) | Drizzle SQL Pro | Type-Safe SQL & ORM | TypeScript / Drizzle ORM, PostgreSQL pgTable, Row Locking & Keyset Pagination | [`check-drizzle-sql-pro.mjs`](./skills/drizzle-sql-pro/scripts/check-drizzle-sql-pro.mjs) | `npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill drizzle-sql-pro` |
| 5 | [`rust`](./skills/rust/SKILL.md) | Rust | Memory-Safe Systems Backend Languages | Rust 2021+ / Ownership Architecture, Validated Newtypes, Typed Errors & Checked Math | [`check-rust.mjs`](./skills/rust/scripts/check-rust.mjs) | `npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill rust` |
| 6 | [`golang`](./skills/golang/SKILL.md) | Go (Golang) | Systems & Concurrent Backend Languages | Go 1.23+ / net/http, context.Context, errgroup Bounded Concurrency & slog | [`check-golang.mjs`](./skills/golang/scripts/check-golang.mjs) | `npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill golang` |
| 7 | [`prisma`](./skills/prisma/SKILL.md) | Prisma | ORMs And Relational Databases | Prisma 6 Schema / PostgreSQL Typed Client, Pooled Direct URLs & Optimistic Locking | [`check-prisma.mjs`](./skills/prisma/scripts/check-prisma.mjs) | `npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill prisma` |
| 8 | [`mongodb`](./skills/mongodb/SKILL.md) | MongoDB | NoSQL And Caching Databases | TypeScript / MongoDB Node Driver 6, ESR Compound Indexes & Multi-Document Transactions | [`check-mongodb.mjs`](./skills/mongodb/scripts/check-mongodb.mjs) | `npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill mongodb` |
| 9 | [`firebase`](./skills/firebase/SKILL.md) | Firebase | Backend As A Service | Firestore Rules v2 / Custom Claims, Field-Diff Guards & Default-Deny Authorization | [`check-firebase.mjs`](./skills/firebase/scripts/check-firebase.mjs) | `npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill firebase` |
| 10 | [`security`](./skills/security/SKILL.md) | Security | Auth Identity And Security | TypeScript / Node Crypto HMAC Webhook Verification, Strict CSP Nonces & SSRF Guards | [`check-security.mjs`](./skills/security/scripts/check-security.mjs) | `npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill security` |
| 11 | [`auth`](./skills/auth/SKILL.md) | Auth | Auth Identity And Security | Python / Argon2id Password Hashing, SHA-256 Opaque Sessions & Step-Up MFA | [`check-auth.mjs`](./skills/auth/scripts/check-auth.mjs) | `npx skills add GleamEnvoyRotation35/sqlite-turso-embedded-db --skill auth` |

## Skill Summaries & References

| Skill | Summary | References |
| :--- | :--- | :--- |
| [`sqlite`](./skills/sqlite/SKILL.md) | Production SQLite 3 embedded database engineering covering WAL concurrency pragmas, `STRICT` typed tables, `BEGIN IMMEDIATE` write-lock hygiene, external-content FTS5 search triggers, and safe online backups. | [Architecture](./skills/sqlite/references/architecture-rules.md) · [Checklist](./skills/sqlite/references/verification-checklist.md) |
| [`turso`](./skills/turso/SKILL.md) | Production Turso and libSQL engineering covering local embedded replicas with microsecond reads, explicit `client.sync()` watermarks, parameterized queries, and atomic multi-statement write batches. | [Architecture](./skills/turso/references/architecture-rules.md) · [Checklist](./skills/turso/references/verification-checklist.md) |
| [`sql`](./skills/sql/SKILL.md) | Production relational SQL engineering covering keyset seek pagination, concurrent transactional outbox claiming with `FOR UPDATE SKIP LOCKED`, sargable predicates, `CREATE INDEX CONCURRENTLY`, and window functions. | [Architecture](./skills/sql/references/architecture-rules.md) · [Checklist](./skills/sql/references/verification-checklist.md) |
| [`drizzle-sql-pro`](./skills/drizzle-sql-pro/SKILL.md) | Production Drizzle ORM and PostgreSQL engineering covering strongly typed `pgTable` schemas, atomic `FOR UPDATE` balance transactions, covering indexes, and cursor-based keyset pagination. | [Architecture](./skills/drizzle-sql-pro/references/architecture-rules.md) · [Checklist](./skills/drizzle-sql-pro/references/verification-checklist.md) |
| [`rust`](./skills/rust/SKILL.md) | Production Rust backend engineering covering panic-free boundary parsing, validated newtype domain invariants, checked integer arithmetic, structured `Error` enums, and clippy lint hygiene. | [Architecture](./skills/rust/references/architecture-rules.md) · [Checklist](./skills/rust/references/verification-checklist.md) |
| [`golang`](./skills/golang/SKILL.md) | Production Go 1.23+ backend service engineering covering `http.Server` timeout hardening, `context.Context` deadline propagation, bounded `errgroup` fanout, wrapped errors, and graceful drain. | [Architecture](./skills/golang/references/architecture-rules.md) · [Checklist](./skills/golang/references/verification-checklist.md) |
| [`prisma`](./skills/prisma/SKILL.md) | Production Prisma ORM schema modeling and PostgreSQL query engineering covering pooled versus direct migration URLs, exact decimal precision, composite tenant indexes, and expand-contract migrations. | [Architecture](./skills/prisma/references/architecture-rules.md) · [Checklist](./skills/prisma/references/verification-checklist.md) |
| [`mongodb`](./skills/mongodb/SKILL.md) | Production MongoDB document modeling and driver engineering covering ESR compound index ordering, bounded embedded arrays, `Decimal128` accounting, and retryable multi-document replica-set transactions. | [Architecture](./skills/mongodb/references/architecture-rules.md) · [Checklist](./skills/mongodb/references/verification-checklist.md) |
| [`firebase`](./skills/firebase/SKILL.md) | Production Firebase and Cloud Firestore engineering enforcing default-deny Security Rules v2, verified custom-claim tenant isolation, immutable field diff validation, and Emulator Suite unit testing. | [Architecture](./skills/firebase/references/architecture-rules.md) · [Checklist](./skills/firebase/references/verification-checklist.md) |
| [`security`](./skills/security/SKILL.md) | Production application security engineering covering constant-time HMAC webhook verification with replay windows, nonce-based Content Security Policy headers, SSRF outbound egress allowlisting, and fail-closed validation. | [Architecture](./skills/security/references/architecture-rules.md) · [Checklist](./skills/security/references/verification-checklist.md) |
| [`auth`](./skills/auth/SKILL.md) | Production authentication architecture covering memory-hard Argon2id credential hashing, SHA-256 hashed opaque session cookies, mandatory post-login session rotation, dual idle/absolute TTLs, and step-up MFA. | [Architecture](./skills/auth/references/architecture-rules.md) · [Checklist](./skills/auth/references/verification-checklist.md) |

## Repository Layout

Every skill lives under `skills/<slug>/` with five self-contained files:

```text
sqlite-turso-embedded-db/
├── README.md
├── LICENSE
├── .gitignore
└── skills/
    └── sqlite/
        ├── SKILL.md
        ├── package.json
        ├── scripts/check-sqlite.mjs
        └── references/
            ├── architecture-rules.md
            └── verification-checklist.md
```

## Local Verification

Every diagnostic script runs directly with Node.js (zero `npm install` required) and supports `--json`, `--strict`, `--schema`, and `--cwd <dir>`:

```bash
node --check skills/sqlite/scripts/check-sqlite.mjs
node skills/sqlite/scripts/check-sqlite.mjs --json --cwd .
node skills/sqlite/scripts/check-sqlite.mjs --schema --cwd .
```

## License

MIT — Copyright (c) Gleam Envoy Rotation. See [LICENSE](./LICENSE).
