// Stockage très simple dans un fichier JSON.
// Pas de base de données : le but du module est le déploiement, pas la persistance.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

export function createStore(filePath) {
  async function readAll() {
    try {
      const content = await readFile(filePath, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      if (error.code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  async function saveAll(tasks) {
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, JSON.stringify(tasks, null, 2));
  }

  return {
    async list() {
      return readAll();
    },

    async create(title) {
      const tasks = await readAll();
      const task = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        title,
        done: false,
        createdAt: new Date().toISOString(),
      };
      tasks.push(task);
      await saveAll(tasks);
      return task;
    },

    async update(id, changes) {
      const tasks = await readAll();
      const task = tasks.find((t) => t.id === id);
      if (!task) {
        return null;
      }
      if (typeof changes.title === 'string') task.title = changes.title;
      if (typeof changes.done === 'boolean') task.done = changes.done;
      await saveAll(tasks);
      return task;
    },

    async remove(id) {
      const tasks = await readAll();
      const remaining = tasks.filter((t) => t.id !== id);
      if (remaining.length === tasks.length) {
        return false;
      }
      await saveAll(remaining);
      return true;
    },
  };
}
export function libelle(task) {
  if (task.done) {
    return 'Terminée';
  } else {
    return 'Terminée';
  }
}
