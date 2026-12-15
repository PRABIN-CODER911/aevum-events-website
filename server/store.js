// Persistence for AEVUM Events & Productions.
// - If DATABASE_URL is configured, PostgreSQL is the source of truth.
// - Otherwise a local JSON data file is used (single admin, serialized writes).
// The local file is private to the server and is never served statically.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createSeedState } from "./seed.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const DEFAULT_DATA_FILE = path.join(rootDir, "data", "aevum-db.json");
const PG_TABLE = "aevum_data_state";

function dataFilePath() {
  return process.env.AEVUM_DATA_FILE || DEFAULT_DATA_FILE;
}

function pgConnectionConfig() {
  const raw = process.env.DATABASE_URL;
  if (!raw) return null;
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("DATABASE_URL is not a valid connection string");
  }
  // Supply TLS explicitly so sslmode in the URL cannot silently weaken it.
  url.searchParams.delete("sslmode");
  const host = url.hostname.toLowerCase();
  const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1";
  const ssl = isLocal || process.env.DATABASE_SSL === "disable"
    ? false
    : {
        rejectUnauthorized: true,
        ...(process.env.SUPABASE_DB_CA_CERT
          ? { ca: process.env.SUPABASE_DB_CA_CERT.replace(/\\n/g, "\n") }
          : {}),
      };
  return { connectionString: url.toString(), ssl };
}

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function sanitizeLoadedState(state) {
  const seed = createSeedState();
  if (!state || typeof state !== "object") return seed;
  return {
    meta: { version: 1, createdAt: state.meta?.createdAt ?? seed.meta.createdAt, updatedAt: new Date().toISOString() },
    content: { ...seed.content, ...(state.content && typeof state.content === "object" ? state.content : {}) },
    categories: Array.isArray(state.categories) ? state.categories : seed.categories,
    vendors: Array.isArray(state.vendors) ? state.vendors : [],
    services: Array.isArray(state.services) ? state.services : seed.services,
    packages: Array.isArray(state.packages) ? state.packages : [],
    portfolio: Array.isArray(state.portfolio) ? state.portfolio : seed.portfolio,
    enquiries: Array.isArray(state.enquiries) ? state.enquiries : [],
  };
}

export function createStore() {
  let pgPool = null;
  let pgReady = false;
  let fileReady = false;
  let queue = Promise.resolve();
  let lastError = null;

  function serialize(task) {
    const run = queue.then(task, task);
    queue = run.then(() => undefined, () => undefined);
    return run;
  }

  async function getPgPool() {
    if (!pgPool) {
      const config = pgConnectionConfig();
      if (!config) throw new Error("DATABASE_URL is not configured");
      const { default: pg } = await import("pg");
      pgPool = new pg.Pool({
        ...config,
        max: 5,
        idleTimeoutMillis: 10_000,
        connectionTimeoutMillis: 8_000,
      });
      pgPool.on("error", (error) => {
        lastError = error;
        console.error("[aevum-store] PostgreSQL pool error:", error.message);
      });
    }
    return pgPool;
  }

  async function ensurePg() {
    if (pgReady) return;
    const pool = await getPgPool();
    await pool.query(
      `CREATE TABLE IF NOT EXISTS ${PG_TABLE} (
         id text PRIMARY KEY,
         data jsonb NOT NULL,
         updated_at timestamptz NOT NULL DEFAULT now()
       )`
    );
    await pool.query(
      `INSERT INTO ${PG_TABLE} (id, data, updated_at)
       VALUES ('state', $1::jsonb, now())
       ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(createSeedState())]
    );
    pgReady = true;
    lastError = null;
  }

  function pgUnavailableError() {
    if (lastError) return lastError;
    return new Error("PostgreSQL is not reachable");
  }

  async function readPgState() {
    await ensurePg();
    const pool = await getPgPool();
    const result = await pool.query(`SELECT data FROM ${PG_TABLE} WHERE id = 'state'`);
    if (!result.rows.length) return createSeedState();
    return sanitizeLoadedState(result.rows[0].data);
  }

  async function readFileState() {
    const file = dataFilePath();
    try {
      const raw = await fs.readFile(file, "utf8");
      return sanitizeLoadedState(JSON.parse(raw));
    } catch (error) {
      if (error.code === "ENOENT") {
        const seed = createSeedState();
        await writeFileState(seed);
        return seed;
      }
      if (error instanceof SyntaxError) {
        const backup = `${file}.corrupt-${Date.now()}`;
        await fs.rename(file, backup).catch(() => {});
        lastError = new Error(`Local data file was unreadable and was backed up to ${path.basename(backup)}`);
        console.error("[aevum-store]", lastError.message);
        const seed = createSeedState();
        await writeFileState(seed);
        return seed;
      }
      throw error;
    }
  }

  async function writeFileState(state) {
    const file = dataFilePath();
    await fs.mkdir(path.dirname(file), { recursive: true });
    const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(temp, JSON.stringify(state, null, 2), { encoding: "utf8", mode: 0o600 });
    await fs.rename(temp, file);
    fileReady = true;
  }

  async function getState() {
    if (isDatabaseConfigured()) {
      try {
        const state = await readPgState();
        return { state, storage: { engine: "postgres", durable: true, ok: true } };
      } catch (error) {
        lastError = error;
        console.error("[aevum-store] PostgreSQL unavailable:", error.message);
        return {
          state: createSeedState(),
          storage: {
            engine: "postgres",
            durable: true,
            ok: false,
            message: "Configured PostgreSQL database is not reachable.",
          },
        };
      }
    }
    try {
      const state = await readFileState();
      return {
        state,
        storage: { engine: "file", durable: false, ok: true },
      };
    } catch (error) {
      lastError = error;
      console.error("[aevum-store] Local data file error:", error.message);
      return {
        state: createSeedState(),
        storage: { engine: "file", durable: false, ok: false, message: "Local data store is not writable." },
      };
    }
  }

  async function mutateState(mutator) {
    return serialize(async () => {
      if (isDatabaseConfigured()) {
        let client;
        try {
          await ensurePg();
          const pool = await getPgPool();
          client = await pool.connect();
          await client.query("BEGIN");
          const selected = await client.query(
            `SELECT data FROM ${PG_TABLE} WHERE id = 'state' FOR UPDATE`
          );
          if (!selected.rows.length) throw new Error("State row missing");
          const draft = sanitizeLoadedState(selected.rows[0].data);
          const next = await mutator(draft);
          if (!next || typeof next !== "object") throw new Error("Store mutation returned no state");
          next.meta = { ...next.meta, updatedAt: new Date().toISOString() };
          await client.query(
            `UPDATE ${PG_TABLE} SET data = $2::jsonb, updated_at = now() WHERE id = 'state'`,
            ["state", JSON.stringify(next)]
          );
          await client.query("COMMIT");
          lastError = null;
          return next;
        } catch (error) {
          if (client) await client.query("ROLLBACK").catch(() => {});
          lastError = error;
          console.error("[aevum-store] PostgreSQL write failed:", error.message);
          throw error;
        } finally {
          if (client) client.release();
        }
      }

      const draft = await readFileState();
      const next = await mutator(draft);
      if (!next || typeof next !== "object") throw new Error("Store mutation returned no state");
      next.meta = { ...next.meta, updatedAt: new Date().toISOString() };
      try {
        await writeFileState(next);
      } catch (error) {
        lastError = error;
        console.error("[aevum-store] Local data write failed:", error.message);
        throw error;
      }
      return next;
    });
  }

  async function health() {
    if (isDatabaseConfigured()) {
      try {
        await ensurePg();
        const pool = await getPgPool();
        await pool.query("SELECT 1");
        return { engine: "postgres", durable: true, ok: true, configuredDatabase: true };
      } catch (error) {
        lastError = error;
        return {
          engine: "postgres",
          durable: true,
          ok: false,
          configuredDatabase: true,
          message: "Configured PostgreSQL database is not reachable.",
        };
      }
    }
    try {
      if (!fileReady) await readFileState();
      return { engine: "file", durable: false, ok: true, configuredDatabase: false };
    } catch (error) {
      lastError = error;
      return {
        engine: "file",
        durable: false,
        ok: false,
        configuredDatabase: false,
        message: "Local data store is not writable.",
      };
    }
  }

  return { getState, mutateState, health };
}
