import { Pool } from "pg";
import { ProjectRecord } from "./types";

const pool = new Pool({
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? "5432"),
  user: process.env.DB_USERNAME ?? "postgres",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "postgres"
});

let initialized = false;

async function ensureTable() {
  if (initialized) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS projects (
      project_id TEXT PRIMARY KEY,
      contractor TEXT NOT NULL,
      province TEXT NOT NULL,
      budget NUMERIC(20, 2) NOT NULL,
      data_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL,
      anchored BOOLEAN NOT NULL DEFAULT FALSE,
      tx_hash TEXT
    )
  `);
  initialized = true;
}

function mapRow(row: {
  project_id: string;
  contractor: string;
  province: string;
  budget: string | number;
  data_hash: string;
  created_at: Date | string;
  anchored: boolean;
  tx_hash: string | null;
}): ProjectRecord {
  return {
    projectId: row.project_id,
    contractor: row.contractor,
    province: row.province,
    budget: Number(row.budget),
    dataHash: row.data_hash,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : new Date(row.created_at).toISOString(),
    anchored: row.anchored,
    txHash: row.tx_hash ?? undefined
  };
}

export async function listProjects(): Promise<ProjectRecord[]> {
  await ensureTable();
  const result = await pool.query(
    `SELECT project_id, contractor, province, budget, data_hash, created_at, anchored, tx_hash
     FROM projects
     ORDER BY created_at DESC`
  );
  return result.rows.map(mapRow);
}

export async function createProject(record: ProjectRecord): Promise<void> {
  await ensureTable();
  await pool.query(
    `INSERT INTO projects
      (project_id, contractor, province, budget, data_hash, created_at, anchored, tx_hash)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      record.projectId,
      record.contractor,
      record.province,
      record.budget,
      record.dataHash,
      record.createdAt,
      record.anchored,
      record.txHash ?? null
    ]
  );
}

export async function getProjectById(projectId: string): Promise<ProjectRecord | null> {
  await ensureTable();
  const result = await pool.query(
    `SELECT project_id, contractor, province, budget, data_hash, created_at, anchored, tx_hash
     FROM projects
     WHERE project_id = $1
     LIMIT 1`,
    [projectId]
  );
  if (result.rowCount === 0) return null;
  return mapRow(result.rows[0]);
}

export async function markProjectAnchored(
  projectId: string,
  txHash: string
): Promise<ProjectRecord | null> {
  await ensureTable();
  const result = await pool.query(
    `UPDATE projects
     SET anchored = TRUE, tx_hash = $2
     WHERE project_id = $1
     RETURNING project_id, contractor, province, budget, data_hash, created_at, anchored, tx_hash`,
    [projectId, txHash]
  );
  if (result.rowCount === 0) return null;
  return mapRow(result.rows[0]);
}
