UPDATE technical_responsibles
SET active = 0,
    updated_at = datetime('now')
WHERE id = 'tr_default'
   OR LOWER(name) = LOWER('Responsável Técnico Padrão');

UPDATE trt_contractors
SET active = 0,
    updated_at = datetime('now')
WHERE id = 'tc_default'
   OR LOWER(name) = LOWER('Contratante Padrão');
