ALTER TABLE equipment_datasheets
ADD COLUMN doc_kind TEXT NOT NULL DEFAULT 'datasheet';

CREATE INDEX IF NOT EXISTS idx_equipment_datasheets_kind
ON equipment_datasheets(equipment_type, equipment_id, doc_kind);
