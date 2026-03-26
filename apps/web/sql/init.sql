CREATE TABLE IF NOT EXISTS projects (
  project_id TEXT PRIMARY KEY,
  contractor TEXT NOT NULL,
  province TEXT NOT NULL,
  budget NUMERIC(20, 2) NOT NULL,
  data_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  anchored BOOLEAN NOT NULL DEFAULT FALSE,
  tx_hash TEXT
);
