import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import AttachmentsManager from '../AttachmentsManager.vue';

describe('AttachmentsManager', () => {
  it('usa layout em linha no desktop para upload, observação e salvar', () => {
    const wrapper = mount(AttachmentsManager, {
      props: {
        projectId: 'proj_1',
        attachments: []
      }
    });

    const row = wrapper.find('[data-testid="technical-family-row-procuracao"]');
    expect(row.exists()).toBe(true);
    expect(row.classes().join(' ')).toContain('lg:grid-cols-[145px_220px_minmax(220px,1fr)_auto]');
    expect(row.text()).toContain('Salvar');
    expect(wrapper.find('input[placeholder="Observação (opcional)"]').exists()).toBe(true);
  });
});
