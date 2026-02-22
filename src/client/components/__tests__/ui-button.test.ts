import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import UIButton from '../ui/Button.vue';

describe('UIButton', () => {
  it('renderiza variante outline e tamanho pequeno', () => {
    const wrapper = mount(UIButton, {
      props: {
        variant: 'outline',
        size: 'sm'
      },
      slots: {
        default: 'Salvar'
      }
    });

    const classes = wrapper.classes();
    expect(classes.join(' ')).toContain('border');
    expect(classes.join(' ')).toContain('h-9');
    expect(wrapper.text()).toBe('Salvar');
  });
});
