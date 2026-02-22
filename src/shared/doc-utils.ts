export function onlyDigits(value: string): string {
  return (value ?? '').replace(/\D/g, '');
}

export function isValidCpf(raw: string): boolean {
  const cpf = onlyDigits(raw);
  if (cpf.length !== 11) return false;
  if (/^(\d)\1+$/.test(cpf)) return false;

  const calcDigit = (base: string, factor: number) => {
    let sum = 0;
    for (let index = 0; index < base.length; index += 1) {
      sum += Number(base[index]) * (factor - index);
    }
    const mod = sum % 11;
    return mod < 2 ? 0 : 11 - mod;
  };

  const base = cpf.slice(0, 9);
  const d1 = calcDigit(base, 10);
  const d2 = calcDigit(base + String(d1), 11);

  return cpf === `${base}${d1}${d2}`;
}

export function isValidCnpj(raw: string): boolean {
  const cnpj = onlyDigits(raw);
  if (cnpj.length !== 14) return false;
  if (/^(\d)\1+$/.test(cnpj)) return false;

  const calcDigit = (base: string, weights: number[]) => {
    let sum = 0;
    for (let index = 0; index < base.length; index += 1) {
      sum += Number(base[index]) * (weights[index] ?? 0);
    }
    const mod = sum % 11;
    return mod < 2 ? 0 : 11 - mod;
  };

  const base = cnpj.slice(0, 12);
  const d1 = calcDigit(base, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = calcDigit(`${base}${d1}`, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);

  return cnpj === `${base}${d1}${d2}`;
}

export function isValidCpfCnpj(raw: string): boolean {
  const digits = onlyDigits(raw);
  if (digits.length === 11) return isValidCpf(digits);
  if (digits.length === 14) return isValidCnpj(digits);
  return false;
}

export function isValidPhoneBr(raw: string): boolean {
  const digits = onlyDigits(raw);
  if (digits.length !== 10 && digits.length !== 11) return false;
  if (/^(\d)\1+$/.test(digits)) return false;
  return true;
}

export function maskCpf(raw: string): string {
  const digits = onlyDigits(raw).slice(0, 11);
  const p1 = digits.slice(0, 3);
  const p2 = digits.slice(3, 6);
  const p3 = digits.slice(6, 9);
  const p4 = digits.slice(9, 11);

  let masked = p1;
  if (p2) masked += `.${p2}`;
  if (p3) masked += `.${p3}`;
  if (p4) masked += `-${p4}`;
  return masked;
}

export function maskCnpj(raw: string): string {
  const digits = onlyDigits(raw).slice(0, 14);
  const p1 = digits.slice(0, 2);
  const p2 = digits.slice(2, 5);
  const p3 = digits.slice(5, 8);
  const p4 = digits.slice(8, 12);
  const p5 = digits.slice(12, 14);

  let masked = p1;
  if (p2) masked += `.${p2}`;
  if (p3) masked += `.${p3}`;
  if (p4) masked += `/${p4}`;
  if (p5) masked += `-${p5}`;
  return masked;
}

export function maskCpfCnpj(raw: string): string {
  const digits = onlyDigits(raw).slice(0, 14);
  if (digits.length <= 11) {
    return maskCpf(digits);
  }
  return maskCnpj(digits);
}

export function maskPhoneBr(raw: string): string {
  const digits = onlyDigits(raw).slice(0, 11);
  const ddd = digits.slice(0, 2);
  const first = digits.length > 10 ? digits.slice(2, 7) : digits.slice(2, 6);
  const second = digits.length > 10 ? digits.slice(7, 11) : digits.slice(6, 10);

  let masked = '';
  if (ddd) masked += `(${ddd}`;
  if (ddd.length === 2) masked += ') ';
  if (first) masked += first;
  if (second) masked += `-${second}`;
  return masked;
}

export function maskCurrencyBr(raw: string): string {
  const digits = onlyDigits(raw);
  const cents = digits.length > 0 ? Number(digits) : 0;
  const value = cents / 100;

  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

export function parseCurrencyBr(raw: string): number {
  const digits = onlyDigits(raw);
  if (!digits) {
    return 0;
  }

  return Number(digits) / 100;
}
