import { describe, expect, it } from 'vitest';

import {
  isValidCnpj,
  isValidCpf,
  isValidCpfCnpj,
  isValidPhoneBr,
  maskCurrencyBr,
  maskCnpj,
  maskCpf,
  maskCpfCnpj,
  maskPhoneBr,
  parseCurrencyBr
} from '../doc-utils';

describe('doc-utils', () => {
  it('valida CPF e CNPJ', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('529.982.247-24')).toBe(false);
    expect(isValidCnpj('27.865.757/0001-02')).toBe(true);
    expect(isValidCnpj('27.865.757/0001-03')).toBe(false);
    expect(isValidCpfCnpj('52998224725')).toBe(true);
    expect(isValidCpfCnpj('27865757000102')).toBe(true);
  });

  it('aplica máscaras de documento', () => {
    expect(maskCpf('52998224725')).toBe('529.982.247-25');
    expect(maskCnpj('27865757000102')).toBe('27.865.757/0001-02');
    expect(maskCpfCnpj('52998224725')).toBe('529.982.247-25');
    expect(maskCpfCnpj('27865757000102')).toBe('27.865.757/0001-02');
  });

  it('aplica máscara e valida telefone BR', () => {
    expect(maskPhoneBr('11987654321')).toBe('(11) 98765-4321');
    expect(maskPhoneBr('1132654321')).toBe('(11) 3265-4321');
    expect(isValidPhoneBr('11 98765-4321')).toBe(true);
    expect(isValidPhoneBr('11111111111')).toBe(false);
  });

  it('aplica e converte máscara monetária BRL', () => {
    expect(maskCurrencyBr('')).toBe('R$\u00a00,00');
    expect(maskCurrencyBr('1')).toBe('R$\u00a00,01');
    expect(maskCurrencyBr('123456')).toBe('R$\u00a01.234,56');
    expect(parseCurrencyBr('R$ 1.234,56')).toBe(1234.56);
  });
});
