<template>
  <div class="overflow-x-auto">
    <ol class="flex min-w-max items-center gap-0.5 pb-1">
      <li v-for="(step, index) in steps" :key="step.key" class="flex items-center">
        <button
          type="button"
          class="group flex items-center gap-2 rounded-md px-2 py-1 transition"
          :class="index === activeIndex ? 'bg-primary/10' : 'hover:bg-muted/70'"
          data-testid="step-context-item"
          :data-current="index === activeIndex ? 'true' : 'false'"
          @click="emit('navigate', index)"
        >
          <span
            class="flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-semibold"
            :class="stepCircleClass(index)"
          >
            {{ step.orderIndex }}
          </span>
          <span class="max-w-32 truncate text-xs font-medium" :class="stepTextClass(index)">
            {{ step.title }}
          </span>
        </button>
        <span
          v-if="index < steps.length - 1"
          class="mx-1 h-0 w-5 border-t border-dashed sm:w-8"
          :class="index < activeIndex ? 'border-primary/45' : 'border-border'"
          aria-hidden="true"
        />
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  steps: Array<{
    key: string;
    title: string;
    orderIndex: number;
  }>;
  activeIndex: number;
}>();

const emit = defineEmits<{
  navigate: [index: number];
}>();

function stepCircleClass(index: number): string {
  if (index < props.activeIndex) {
    return 'border-primary bg-primary text-primary-foreground';
  }

  if (index === props.activeIndex) {
    return 'border-primary text-primary';
  }

  return 'border-border text-muted-foreground group-hover:text-foreground';
}

function stepTextClass(index: number): string {
  if (index === props.activeIndex) {
    return 'text-primary';
  }

  if (index < props.activeIndex) {
    return 'text-foreground';
  }

  return 'text-muted-foreground group-hover:text-foreground';
}
</script>
