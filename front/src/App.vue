<script setup>
import { ref, computed, onMounted } from 'vue';
import TaskItem from './components/TaskItem.vue';
import { api } from './api.js';

const tasks = ref([]);
const newTitle = ref('');
const error = ref('');
const version = ref('?');

const remaining = computed(() => tasks.value.filter((t) => !t.done).length);

async function load() {
  try {
    tasks.value = await api.list();
    version.value = (await api.health()).version;
    error.value = '';
  } catch (e) {
    error.value = `Impossible de joindre l'API (${e.message})`;
  }
}

async function addTask() {
  if (!newTitle.value.trim()) return;
  try {
    tasks.value.push(await api.create(newTitle.value));
    newTitle.value = '';
    error.value = '';
  } catch (e) {
    error.value = e.message;
  }
}

async function toggleTask(task) {
  const updated = await api.toggle(task);
  Object.assign(task, updated);
}

async function removeTask(task) {
  await api.remove(task);
  tasks.value = tasks.value.filter((t) => t.id !== task.id);
}

onMounted(load);
</script>

<template>
  <main>
    <h1>DevBoard</h1>

    <form data-cy="task-form" @submit.prevent="addTask">
      <label for="new-task" class="visually-hidden">Nouvelle tâche</label>
      <input id="new-task" v-model="newTitle" placeholder="Nouvelle tâche…" maxlength="120" data-cy="task-input">
      <button type="submit">Ajouter</button>
    </form>

    <p v-if="error" class="error" role="alert" data-cy="error">{{ error }}</p>

    <ul class="tasks">
      <TaskItem v-for="task in tasks" :key="task.id" :task="task" @toggle="toggleTask" @remove="removeTask" />
    </ul>

    <p class="counter" data-cy="counter">
      {{ remaining }} tâche{{ remaining > 1 ? 's' : '' }} restante{{ remaining > 1 ? 's' : '' }}
    </p>

    <footer>API version <strong data-cy="version">{{ version }}</strong></footer>
  </main>
</template>
