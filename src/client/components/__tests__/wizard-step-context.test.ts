import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import WizardStepContext from '../WizardStepContext.vue';

describe('WizardStepContext', () => {
  it('renderiza todas as etapas e destaca a etapa atual', () => {
    const wrapper = mount(WizardStepContext, {
      props: {
        steps: [
          { key: 's1', title: 'Etapa 1', orderIndex: 1 },
          { key: 's2', title: 'Etapa 2', orderIndex: 2 },
          { key: 's3', title: 'Etapa 3', orderIndex: 3 },
          { key: 's4', title: 'Etapa 4', orderIndex: 4 },
          { key: 's5', title: 'Etapa 5', orderIndex: 5 }
        ],
        activeIndex: 2
      }
    });

    const tags = wrapper.findAll('[data-testid="step-context-item"]');
    expect(tags).toHaveLength(5);
    expect(tags[2]?.attributes('data-current')).toBe('true');
    expect(tags[1]?.attributes('data-current')).toBe('false');
    expect(wrapper.text()).toContain('Etapa 2');
    expect(wrapper.text()).toContain('Etapa 3');
    expect(wrapper.text()).toContain('Etapa 4');
    expect(wrapper.text()).toContain('Etapa 1');
    expect(wrapper.text()).toContain('Etapa 5');
  });
});
