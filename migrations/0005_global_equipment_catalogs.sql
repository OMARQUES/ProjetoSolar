CREATE TABLE IF NOT EXISTS solar_modules (
  id TEXT PRIMARY KEY,
  model TEXT NOT NULL,
  brand TEXT NOT NULL,
  power_wp REAL NOT NULL,
  width_m REAL NOT NULL,
  height_m REAL NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS solar_inverters (
  id TEXT PRIMARY KEY,
  model TEXT NOT NULL,
  brand TEXT NOT NULL,
  nominal_kw REAL NOT NULL,
  peak_a REAL,
  mppt_config TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS equipment_datasheets (
  id TEXT PRIMARY KEY,
  equipment_type TEXT NOT NULL,
  equipment_id TEXT NOT NULL,
  original_name TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  created_by TEXT NOT NULL,
  deleted_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_solar_modules_active ON solar_modules(active);
CREATE INDEX IF NOT EXISTS idx_solar_inverters_active ON solar_inverters(active);
CREATE INDEX IF NOT EXISTS idx_equipment_datasheets_ref ON equipment_datasheets(equipment_type, equipment_id);
