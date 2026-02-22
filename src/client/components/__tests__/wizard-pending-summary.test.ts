import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import WizardPendingSummary from '../WizardPendingSummary.vue';

describe('WizardPendingSummary', () => {
  it('exibe contagem de pendências por etapa', () => {
    const wrapper = mount(WizardPendingSummary, {
      props: {
        activeStepKey: 'titular_identificacao',
        steps: [
          {
            key: 'tipo_geracao',
            title: 'Tipo de Geração',
            orderIndex: 1,
            missingCount: 0,
            isComplete: true,
            fields: []
          },
          {
            key: 'titular_identificacao',
            title: 'Titular e Identificação Civil',
            orderIndex: 2,
            missingCount: 2,
            isComplete: false,
            fields: []
          }
        ]
      }
    });

    expect(wrapper.text()).toContain('Tipo de Geração');
    expect(wrapper.text()).toContain('OK');
    expect(wrapper.text()).toContain('2 faltando');
  });
});
