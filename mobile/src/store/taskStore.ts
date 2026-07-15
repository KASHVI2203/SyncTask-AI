import { create } from 'zustand';
import type { Task } from '../types/task';

interface TaskStore {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  upsertTask: (task: Task) => void;
}

export const useTaskStore = create<TaskStore>((set) => ({
  tasks: [],
  setTasks: (tasks) => set({ tasks }),
  upsertTask: (task) =>
    set((state) => {
      const exists = state.tasks.some((t) => t._id === task._id);
      return {
        tasks: exists
          ? state.tasks.map((t) => (t._id === task._id ? task : t))
          : [task, ...state.tasks],
      };
    }),
}));
