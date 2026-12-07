// Client HTTP minimal vers l'API.
// Les URL sont relatives : le front et l'API sont servis sous le même domaine
// (nginx en production, le proxy Vite en développement).
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Erreur ${res.status}`);
  }
  return res.status === 204 ? null : res.json();
}

export const api = {
  health: () => request('/health'),
  list: () => request('/tasks'),
  create: (title) => request('/tasks', { method: 'POST', body: JSON.stringify({ title }) }),
  toggle: (task) =>
    request(`/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ done: !task.done }) }),
  remove: (task) => request(`/tasks/${task.id}`, { method: 'DELETE' }),
};
