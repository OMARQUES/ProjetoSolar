INSERT OR IGNORE INTO field_definitions
  (id, step_key, field_key, label, field_type, placeholder, helper_text, catalog_type, default_value_json, is_critical, rules_json, order_index, created_at)
VALUES
  ('fd_numero_trt', 'evidencias_tecnicas', 'numero_trt', 'Número do TRT', 'text', NULL, NULL, NULL, NULL, 0, '{}', 4, datetime('now'));

UPDATE field_definitions
SET order_index = 5
WHERE step_key = 'evidencias_tecnicas' AND field_key = 'pv_module_catalog_json' AND order_index < 5;

UPDATE field_definitions
SET order_index = 6
WHERE step_key = 'evidencias_tecnicas' AND field_key = 'pv_inverter_catalog_json' AND order_index < 6;

UPDATE field_definitions
SET order_index = 7
WHERE step_key = 'evidencias_tecnicas' AND field_key = 'pv_arrays_json' AND order_index < 7;
