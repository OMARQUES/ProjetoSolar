<template>
  <span :class="badgeClasses">
    <slot />
  </span>
</template>

<script setup lang="ts">
import { cva, type VariantProps } from 'class-variance-authority';
import { computed } from 'vue';

import { cn } from '@client/lib/utils';

const badgeVariants = cva('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold', {
  variants: {
    variant: {
      default: 'bg-primary/10 text-primary',
      secondary: 'bg-secondary text-secondary-foreground',
      warning: 'bg-warning/15 text-warning',
      success: 'bg-success/15 text-success',
      danger: 'bg-destructive/15 text-destructive',
      muted: 'bg-muted text-muted-foreground'
    }
  },
  defaultVariants: {
    variant: 'default'
  }
});

type BadgeVariant = VariantProps<typeof badgeVariants>;

const props = withDefaults(
  defineProps<{
    variant?: BadgeVariant['variant'];
    className?: string;
  }>(),
  {
    variant: 'default',
    className: ''
  }
);

const badgeClasses = computed(() => cn(badgeVariants({ variant: props.variant }), props.className));
</script>
