import { describe, expect, it } from 'vitest';

import { getStepWindow } from '../step-window';

describe('getStepWindow', () => {
  const steps = [
    { key: 's1', title: 'Step 1', orderIndex: 1 },
    { key: 's2', title: 'Step 2', orderIndex: 2 },
    { key: 's3', title: 'Step 3', orderIndex: 3 },
    { key: 's4', title: 'Step 4', orderIndex: 4 }
  ];

  it('retorna anterior, atual e proxima quando no meio', () => {
    const context = getStepWindow(steps, 2);

    expect(context.map((item) => item.key)).toEqual(['s2', 's3', 's4']);
    expect(context.find((item) => item.key === 's3')?.position).toBe('current');
  });

  it('retorna atual e proxima no inicio', () => {
    const context = getStepWindow(steps, 0);

    expect(context.map((item) => item.key)).toEqual(['s1', 's2']);
  });

  it('retorna anterior e atual no fim', () => {
    const context = getStepWindow(steps, 3);

    expect(context.map((item) => item.key)).toEqual(['s3', 's4']);
  });
});
