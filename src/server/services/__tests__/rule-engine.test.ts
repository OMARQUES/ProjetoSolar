import { describe, expect, it } from 'vitest';

import { evaluateProjectState, inferMappedFields } from '../rule-engine';

describe('rule-engine', () => {
  it('deve identificar pendências sem bloquear criação', () => {
    const state = evaluateProjectState({
      fields: {
        titular_nome: 'João',
        titular_email: 'joao@email.com'
      },
      signedDocumentFamilies: [],
      changedCriticalFields: []
    });

    expect(state.isBaseComplete).toBe(false);
    expect(state.mainPendingAlert.length).toBeGreaterThan(0);
  });

  it('deve exigir revisão e retornar para preparo técnico quando dado base muda após assinatura', () => {
    const state = evaluateProjectState({
      fields: {
        titular_nome: 'João',
        titular_email: 'joao@email.com',
        titular_cpf: '00000000000',
        latitude: -22.9,
        longitude: -43.1,
        inversores_potencia_total_kw: 8,
        technical_responsible_id: 'tr_default',
        data_inicio_projeto: '2026-02-21',
        data_previsao_conclusao: '2026-07-21',
        generation_type_name: 'Residencial',
        tipo_instalacao: 'Residencial',
        technical_responsible_cpf: '11111111111',
        technical_responsible_city: 'São Paulo'
      },
      signedDocumentFamilies: ['procuracao'],
      changedCriticalFields: ['titular_nome'],
      currentStatus: 'Aguardando Assinaturas'
    });

    expect(state.requiresDocumentRevision).toBe(true);
    expect(state.forcedStatus).toBe('Em Preparação Técnica');
  });

  it('deve aplicar regras de mapeamento do MVP', () => {
    const inferred = inferMappedFields({
      technical_responsible_cpf: '11111111111',
      data_inicio_projeto: '2026-02-21',
      data_previsao_conclusao: '2026-07-21',
      technical_responsible_city: 'Campinas',
      inversores_potencia_total_kw: 10,
      tipo_instalacao: 'Residencial',
      generation_type_name: 'On-grid'
    });

    expect(inferred.cpf_outorgado).toBe('11111111111');
    expect(inferred.data_procuracao).toBe('2026-02-21');
    expect(inferred.data_entrada_operacao_pretendida).toBe('2026-07-21');
    expect(inferred.local_assinatura_anexo_e).toBe('Campinas');
    expect(inferred.potencia_instalada_geracao_kw).toBe(10);
    expect(inferred.tipo_geracao_explicitado).toBe('On-grid');
  });

  it('nao deve exigir contratante TRT quando marcado como mesmo titular', () => {
    const state = evaluateProjectState({
      fields: {
        generation_type_id: 'gt_1',
        technical_responsible_id: 'tr_1',
        trt_contratante_eh_titular: true,
        data_inicio_projeto: '2026-02-21',
        data_previsao_conclusao: '2026-07-21',
        titular_nome: 'Maria',
        titular_email: 'maria@email.com',
        titular_cpf: '00000000000',
        latitude: -22.9,
        longitude: -43.1
      },
      signedDocumentFamilies: [],
      changedCriticalFields: []
    });

    expect(state.missingCriticalFields).not.toContain('trt_contratante_id');
  });
});
