<script setup>
defineProps({
  task: { type: Object, required: true },
});
defineEmits(['toggle', 'remove']);
</script>

<template>
  <li class="task" :class="{ done: task.done }" data-cy="task">
    <label>
      <input type="checkbox" :checked="task.done" data-cy="task-toggle" @change="$emit('toggle', task)">
      <span data-cy="task-title">{{ task.title }}</span>
    </label>
    <button type="button" :aria-label="`Supprimer « ${task.title} »`" data-cy="task-remove" @click="$emit('remove', task)">
      ✕
    </button>
  </li>
</template>
