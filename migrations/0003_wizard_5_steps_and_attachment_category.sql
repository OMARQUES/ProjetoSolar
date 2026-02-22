ALTER TABLE projects ADD COLUMN is_submitted INTEGER NOT NULL DEFAULT 0;
ALTER TABLE projects ADD COLUMN submitted_at TEXT;
ALTER TABLE project_attachments ADD COLUMN attachment_category TEXT;

DELETE FROM project_step_progress;
DELETE FROM field_definitions;
DELETE FROM step_definitions;

INSERT INTO step_definitions (key, title, order_index, description, is_active, created_at)
VALUES
  ('configuracao_inicial', 'Configuração Inicial', 1, NULL, 1, datetime('now')),
  ('titular_contato', 'Titular e Contato', 2, NULL, 1, datetime('now')),
  ('local_instalacao', 'Local da Instalação', 3, NULL, 1, datetime('now')),
  ('evidencias_tecnicas', 'Evidências Técnicas', 4, NULL, 1, datetime('now')),
  ('revisao_envio', 'Revisão e Envio', 5, NULL, 1, datetime('now'));

INSERT INTO field_definitions
  (id, step_key, field_key, label, field_type, placeholder, helper_text, catalog_type, default_value_json, is_critical, rules_json, order_index, created_at)
VALUES
  ('fd_generation_type_id', 'configuracao_inicial', 'generation_type_id', 'Tipo de geração', 'select', NULL, NULL, 'generation_types', NULL, 1, '{}', 1, datetime('now')),
  ('fd_technical_responsible_id', 'configuracao_inicial', 'technical_responsible_id', 'Responsável técnico', 'select', NULL, NULL, 'technical_responsibles', NULL, 1, '{}', 2, datetime('now')),
  ('fd_trt_contratante_id', 'configuracao_inicial', 'trt_contratante_id', 'Contratante TRT', 'select', NULL, NULL, 'trt_contractors', NULL, 1, '{}', 3, datetime('now')),
  ('fd_trt_contratante_titular', 'configuracao_inicial', 'trt_contratante_eh_titular', 'Contratante é o titular', 'checkbox', NULL, NULL, NULL, 'false', 0, '{}', 4, datetime('now')),
  ('fd_trt_valor', 'configuracao_inicial', 'trt_valor_contrato', 'Valor do contrato (BRL)', 'currency', NULL, NULL, NULL, NULL, 0, '{}', 5, datetime('now')),
  ('fd_data_inicio_projeto', 'configuracao_inicial', 'data_inicio_projeto', 'Data de início do projeto', 'date', NULL, NULL, NULL, NULL, 1, '{}', 6, datetime('now')),
  ('fd_data_previsao_conclusao', 'configuracao_inicial', 'data_previsao_conclusao', 'Data previsão de conclusão', 'date', NULL, NULL, NULL, NULL, 1, '{}', 7, datetime('now')),

  ('fd_titular_nome', 'titular_contato', 'titular_nome', 'Nome completo', 'text', 'Nome do titular', NULL, NULL, NULL, 1, '{}', 1, datetime('now')),
  ('fd_titular_telefone', 'titular_contato', 'titular_telefone', 'Telefone/Celular', 'phone', '(00) 00000-0000', NULL, NULL, NULL, 0, '{}', 2, datetime('now')),
  ('fd_titular_email', 'titular_contato', 'titular_email', 'E-mail', 'email', 'email@dominio.com', NULL, NULL, NULL, 1, '{}', 3, datetime('now')),
  ('fd_titular_cpf', 'titular_contato', 'titular_cpf', 'CPF', 'text', '000.000.000-00', NULL, NULL, NULL, 1, '{}', 4, datetime('now')),

  ('fd_localizacao_link', 'local_instalacao', 'localizacao_link', 'Link compartilhado de localização', 'text', NULL, NULL, NULL, NULL, 0, '{}', 1, datetime('now')),
  ('fd_latitude', 'local_instalacao', 'latitude', 'Latitude decimal', 'number', '-22.9068', NULL, NULL, NULL, 1, '{}', 2, datetime('now')),
  ('fd_longitude', 'local_instalacao', 'longitude', 'Longitude decimal', 'number', '-43.1729', NULL, NULL, NULL, 1, '{}', 3, datetime('now'));
