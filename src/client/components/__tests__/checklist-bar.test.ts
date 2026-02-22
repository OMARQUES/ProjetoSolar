import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import ChecklistBar from '../ChecklistBar.vue';

describe('ChecklistBar', () => {
  it('renderiza somente colunas Pendente e Finalizado', () => {
    const wrapper = mount(ChecklistBar, {
      props: {
        items: [
          { itemKey: 'a', label: 'Item A', status: 'pending', note: null, updatedAt: '2026-02-22T00:00:00.000Z' },
          { itemKey: 'b', label: 'Item B', status: 'blocked', note: null, updatedAt: '2026-02-22T00:00:00.000Z' },
          { itemKey: 'c', label: 'Item C', status: 'done', note: null, updatedAt: '2026-02-22T00:00:00.000Z' }
        ]
      }
    });

    expect(wrapper.text()).toContain('Pendente');
    expect(wrapper.text()).toContain('Finalizado');
    expect(wrapper.text()).not.toContain('Em Processo');
  });
});
