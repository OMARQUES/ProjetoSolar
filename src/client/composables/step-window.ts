export type StepWindowInput = {
  key: string;
  title: string;
  orderIndex: number;
};

export type StepWindowItem = StepWindowInput & {
  index: number;
  position: 'previous' | 'current' | 'next';
};

export function getStepWindow(steps: StepWindowInput[], currentIndex: number): StepWindowItem[] {
  if (steps.length === 0) {
    return [];
  }

  const normalizedIndex = Math.min(Math.max(0, currentIndex), steps.length - 1);
  const indexes = new Set<number>([normalizedIndex]);

  if (normalizedIndex > 0) {
    indexes.add(normalizedIndex - 1);
  }

  if (normalizedIndex < steps.length - 1) {
    indexes.add(normalizedIndex + 1);
  }

  return Array.from(indexes)
    .sort((a, b) => a - b)
    .map((index) => {
      const step = steps[index];
      let position: 'previous' | 'current' | 'next' = 'current';

      if (index < normalizedIndex) {
        position = 'previous';
      } else if (index > normalizedIndex) {
        position = 'next';
      }

      return {
        ...step,
        index,
        position
      };
    });
}
