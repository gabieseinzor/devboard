import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import TaskItem from '../../src/components/TaskItem.vue';

const task = { id: 'a1', title: 'Écrire le pipeline', done: false };

describe('TaskItem', () => {
  it('affiche le titre de la tâche', () => {
    const wrapper = mount(TaskItem, { props: { task } });
    expect(wrapper.get('[data-cy="task-title"]').text()).toBe('Écrire le pipeline');
  });

  it('barre la tâche quand elle est faite', () => {
    const wrapper = mount(TaskItem, { props: { task: { ...task, done: true } } });
    expect(wrapper.get('[data-cy="task"]').classes()).toContain('done');
  });

  it('émet "toggle" quand on coche la case', async () => {
    const wrapper = mount(TaskItem, { props: { task } });
    await wrapper.get('[data-cy="task-toggle"]').trigger('change');
    expect(wrapper.emitted('toggle')[0]).toEqual([task]);
  });

  it('émet "remove" quand on clique sur supprimer', async () => {
    const wrapper = mount(TaskItem, { props: { task } });
    await wrapper.get('[data-cy="task-remove"]').trigger('click');
    expect(wrapper.emitted('remove')[0]).toEqual([task]);
  });
});
