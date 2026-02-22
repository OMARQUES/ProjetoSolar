export const DEFAULT_ORG_ID = 'org_default';

export const MAIN_STATUSES = [
  'Aguardando Complemento de Dados',
  'Em Triagem',
  'Em Preparação Técnica',
  'Aguardando Assinaturas',
  'Em Consolidação Técnica',
  'Pronto para Protocolo',
  'Protocolado',
  'Em Análise da Concessionária',
  'Com Pendência da Concessionária',
  'Aprovado pela Concessionária',
  'Aguardando Instalação',
  'Aguardando Vistoria',
  'Vistoria Aprovada',
  'Aguardando Ativação',
  'Finalizado',
  'Pausado',
  'Cancelado'
] as const;

export type MainStatus = (typeof MAIN_STATUSES)[number];

export const DEFAULT_MAIN_STATUS: MainStatus = 'Aguardando Complemento de Dados';

export const CHECKLIST_ITEMS = [
  { key: 'cadastro_base_completo', label: 'Cadastro Base Completo' },
  { key: 'documentos_tecnicos_gerados', label: 'Documentos Técnicos Gerados' },
  { key: 'documentos_assinados', label: 'Documentos Assinados' },
  { key: 'protocolado_concessionaria', label: 'Protocolado na Concessionária' },
  { key: 'parecer_concessionaria', label: 'Aprovado na Concessionária' },
  { key: 'instalacao_concluida', label: 'Instalação Concluída' },
  { key: 'vistoria_realizada', label: 'Vistoria Realizada' },
  { key: 'sistema_ativado', label: 'Sistema Ativado' }
] as const;

export type ChecklistItemKey = (typeof CHECKLIST_ITEMS)[number]['key'];

export const DOCUMENT_FAMILIES = [
  { key: 'procuracao', name: 'Procuração', requiresSignedVersion: 1 },
  { key: 'trt', name: 'TRT', requiresSignedVersion: 1 },
  { key: 'anexo_e', name: 'Anexo E', requiresSignedVersion: 1 },
  { key: 'anexo_f', name: 'Anexo F', requiresSignedVersion: 0 },
  { key: 'unifilar', name: 'Unifilar', requiresSignedVersion: 0 },
  { key: 'outros', name: 'Outros', requiresSignedVersion: 0 }
] as const;

export const REQUIRED_SIGNED_DOCUMENT_FAMILIES = ['procuracao', 'trt', 'anexo_e'] as const;

export const ALLOWED_UPLOAD_EXTENSIONS = [
  'jpg',
  'jpeg',
  'png',
  'webp',
  'heic',
  'pdf',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'dwg'
] as const;

export const ATTACHMENT_CATEGORIES = [
  { key: 'documento_titular', label: 'Documento do titular (RG/CPF/CNH)' },
  { key: 'conta_energia', label: 'Conta de energia' },
  { key: 'foto_poste', label: 'Foto da fachada/poste' },
  { key: 'foto_medidor', label: 'Foto do medidor' },
  { key: 'foto_disjuntor', label: 'Foto do disjuntor' },
  { key: 'orcamento_pdf_foto', label: 'Orçamento (PDF/Foto)' }
] as const;

export type AttachmentCategoryKey = (typeof ATTACHMENT_CATEGORIES)[number]['key'];

export const REQUIRED_REVIEW_ATTACHMENT_CATEGORIES = ATTACHMENT_CATEGORIES.map((item) => item.key);

export const WIZARD_STEPS = [
  { key: 'configuracao_inicial', title: 'Configuração Inicial', orderIndex: 1 },
  { key: 'titular_contato', title: 'Titular e Contato', orderIndex: 2 },
  { key: 'local_instalacao', title: 'Local da Instalação', orderIndex: 3 },
  { key: 'evidencias_tecnicas', title: 'Evidências Técnicas', orderIndex: 4 },
  { key: 'revisao_envio', title: 'Revisão e Envio', orderIndex: 5 }
] as const;

export type WizardStepKey = (typeof WIZARD_STEPS)[number]['key'];

export type FieldType =
  | 'text'
  | 'email'
  | 'phone'
  | 'date'
  | 'number'
  | 'currency'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'file'
  | 'latlng';

export type RuleDefinition = {
  hidden?: string;
  readonly?: string;
  required?: string;
  dependencies?: string[];
};

export type FieldDefinitionSeed = {
  stepKey: WizardStepKey;
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  helperText?: string;
  catalogType?: 'generation_types' | 'technical_responsibles' | 'trt_contractors';
  defaultValue?: string | number | boolean;
  isCritical?: 0 | 1;
  rules?: RuleDefinition;
};

export const WIZARD_FIELDS: FieldDefinitionSeed[] = [
  {
    stepKey: 'configuracao_inicial',
    key: 'generation_type_id',
    label: 'Tipo de geração',
    type: 'select',
    catalogType: 'generation_types',
    isCritical: 1
  },
  {
    stepKey: 'configuracao_inicial',
    key: 'technical_responsible_id',
    label: 'Responsável técnico',
    type: 'select',
    catalogType: 'technical_responsibles',
    isCritical: 1
  },
  {
    stepKey: 'configuracao_inicial',
    key: 'trt_contratante_id',
    label: 'Contratante TRT',
    type: 'select',
    catalogType: 'trt_contractors',
    isCritical: 1
  },
  {
    stepKey: 'configuracao_inicial',
    key: 'trt_contratante_eh_titular',
    label: 'Contratante é o titular',
    type: 'checkbox',
    defaultValue: false
  },
  {
    stepKey: 'configuracao_inicial',
    key: 'trt_valor_contrato',
    label: 'Valor do contrato (BRL)',
    type: 'currency'
  },
  {
    stepKey: 'configuracao_inicial',
    key: 'data_inicio_projeto',
    label: 'Data de início do projeto',
    type: 'date',
    isCritical: 1
  },
  {
    stepKey: 'configuracao_inicial',
    key: 'data_previsao_conclusao',
    label: 'Data previsão de conclusão',
    type: 'date',
    isCritical: 1
  },
  {
    stepKey: 'titular_contato',
    key: 'titular_nome',
    label: 'Nome completo',
    type: 'text',
    placeholder: 'Nome do titular',
    isCritical: 1
  },
  {
    stepKey: 'titular_contato',
    key: 'titular_telefone',
    label: 'Telefone/Celular',
    type: 'phone',
    placeholder: '(00) 00000-0000'
  },
  {
    stepKey: 'titular_contato',
    key: 'titular_email',
    label: 'E-mail',
    type: 'email',
    placeholder: 'email@dominio.com',
    isCritical: 1
  },
  {
    stepKey: 'titular_contato',
    key: 'titular_cpf',
    label: 'CPF',
    type: 'text',
    placeholder: '000.000.000-00',
    isCritical: 1
  },
  {
    stepKey: 'local_instalacao',
    key: 'localizacao_link',
    label: 'Link compartilhado de localização',
    type: 'text'
  },
  {
    stepKey: 'local_instalacao',
    key: 'latitude',
    label: 'Latitude decimal',
    type: 'number',
    placeholder: '-22.9068',
    isCritical: 1
  },
  {
    stepKey: 'local_instalacao',
    key: 'longitude',
    label: 'Longitude decimal',
    type: 'number',
    placeholder: '-43.1729',
    isCritical: 1
  },
  {
    stepKey: 'evidencias_tecnicas',
    key: 'uc_codigo',
    label: 'Código da UC',
    type: 'text'
  },
  {
    stepKey: 'evidencias_tecnicas',
    key: 'endereco_instalacao_completo',
    label: 'Endereço completo da instalação',
    type: 'text'
  },
  {
    stepKey: 'evidencias_tecnicas',
    key: 'padrao_entrada_uc_dados',
    label: 'Dados do padrão de entrada da UC',
    type: 'textarea'
  },
  {
    stepKey: 'evidencias_tecnicas',
    key: 'numero_trt',
    label: 'Número do TRT',
    type: 'text'
  },
  {
    stepKey: 'evidencias_tecnicas',
    key: 'pv_module_catalog_json',
    label: 'Catálogo de módulos',
    type: 'textarea'
  },
  {
    stepKey: 'evidencias_tecnicas',
    key: 'pv_inverter_catalog_json',
    label: 'Catálogo de inversores',
    type: 'textarea'
  },
  {
    stepKey: 'evidencias_tecnicas',
    key: 'pv_arrays_json',
    label: 'Arranjos fotovoltaicos',
    type: 'textarea'
  }
];

export const BASE_CRITICAL_FIELDS = [
  'generation_type_id',
  'technical_responsible_id',
  'data_inicio_projeto',
  'data_previsao_conclusao',
  'titular_nome',
  'titular_email',
  'titular_cpf',
  'latitude',
  'longitude',
  'trt_contratante_id'
] as const;

export const CATALOG_TYPES = ['generation_types', 'technical_responsibles', 'trt_contractors'] as const;

export type CatalogType = (typeof CATALOG_TYPES)[number];

export const ATTACHMENT_FILE_TYPES = ['rascunho', 'assinado', 'final', 'apoio'] as const;

export type AttachmentFileType = (typeof ATTACHMENT_FILE_TYPES)[number];

export const INFERENCE_OUTPUT_KEYS = [
  'cpf_outorgado',
  'data_procuracao',
  'data_entrada_operacao_pretendida',
  'data_assinatura_anexo_e',
  'local_assinatura_anexo_e',
  'potencia_instalada_geracao_kw',
  'potencia_nominal_conexao_kw',
  'finalidade_instalacao',
  'tipo_geracao_explicitado'
] as const;
