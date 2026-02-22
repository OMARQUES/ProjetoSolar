PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL,
  name TEXT NOT NULL,
  main_status TEXT NOT NULL,
  main_pending_alert TEXT NOT NULL,
  is_base_complete INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (organization_id) REFERENCES organizations(id)
);

CREATE TABLE IF NOT EXISTS project_status_history (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  previous_status TEXT,
  next_status TEXT NOT NULL,
  note TEXT,
  actor TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE IF NOT EXISTS step_definitions (
  key TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  order_index INTEGER NOT NULL,
  description TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS field_definitions (
  id TEXT PRIMARY KEY,
  step_key TEXT NOT NULL,
  field_key TEXT NOT NULL,
  label TEXT NOT NULL,
  field_type TEXT NOT NULL,
  placeholder TEXT,
  helper_text TEXT,
  catalog_type TEXT,
  default_value_json TEXT,
  is_critical INTEGER NOT NULL DEFAULT 0,
  rules_json TEXT NOT NULL DEFAULT '{}',
  order_index INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  UNIQUE(step_key, field_key),
  FOREIGN KEY (step_key) REFERENCES step_definitions(key)
);

CREATE TABLE IF NOT EXISTS project_fields (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  field_key TEXT NOT NULL,
  field_value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL,
  UNIQUE(project_id, field_key),
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE IF NOT EXISTS project_step_progress (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  step_key TEXT NOT NULL,
  missing_count INTEGER NOT NULL DEFAULT 0,
  is_complete INTEGER NOT NULL DEFAULT 0,
  last_saved_at TEXT NOT NULL,
  UNIQUE(project_id, step_key),
  FOREIGN KEY (project_id) REFERENCES projects(id),
  FOREIGN KEY (step_key) REFERENCES step_definitions(key)
);

CREATE TABLE IF NOT EXISTS project_checklist_items (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  item_key TEXT NOT NULL,
  label TEXT NOT NULL,
  status TEXT NOT NULL,
  note TEXT,
  updated_at TEXT NOT NULL,
  UNIQUE(project_id, item_key),
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE IF NOT EXISTS project_attachments (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  step_key TEXT,
  family_key TEXT,
  file_type TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  original_name TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  observation TEXT,
  created_at TEXT NOT NULL,
  created_by TEXT NOT NULL,
  deleted_at TEXT,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE IF NOT EXISTS document_families (
  key TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  requires_signed_version INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS project_document_versions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  family_key TEXT NOT NULL,
  file_type TEXT NOT NULL,
  version INTEGER NOT NULL,
  attachment_id TEXT NOT NULL,
  is_revision_required INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  UNIQUE(project_id, family_key, version, file_type),
  FOREIGN KEY (project_id) REFERENCES projects(id),
  FOREIGN KEY (family_key) REFERENCES document_families(key),
  FOREIGN KEY (attachment_id) REFERENCES project_attachments(id)
);

CREATE TABLE IF NOT EXISTS project_inference_status (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  inference_json TEXT NOT NULL,
  docs_revision_required INTEGER NOT NULL DEFAULT 0,
  reason TEXT,
  updated_at TEXT NOT NULL,
  UNIQUE(project_id),
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE IF NOT EXISTS project_notes_timeline (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  note TEXT NOT NULL,
  note_type TEXT NOT NULL,
  created_at TEXT NOT NULL,
  created_by TEXT NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE IF NOT EXISTS generation_types (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS technical_responsibles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  cpf TEXT,
  city TEXT,
  phone TEXT,
  email TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS trt_contractors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  document_number TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL,
  project_id TEXT,
  event_type TEXT NOT NULL,
  actor TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_projects_org ON projects(organization_id);
CREATE INDEX IF NOT EXISTS idx_status_history_project ON project_status_history(project_id);
CREATE INDEX IF NOT EXISTS idx_project_fields_project ON project_fields(project_id);
CREATE INDEX IF NOT EXISTS idx_attachments_project ON project_attachments(project_id);
CREATE INDEX IF NOT EXISTS idx_notes_project ON project_notes_timeline(project_id);
CREATE INDEX IF NOT EXISTS idx_audit_org_project ON audit_events(organization_id, project_id);
