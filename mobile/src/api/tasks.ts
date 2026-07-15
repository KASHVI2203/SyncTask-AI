import { apiClient } from './client';
import type { Task } from '../types/task';

export async function fetchTasks(): Promise<Task[]> {
  const { data } = await apiClient.get<Task[]>('/tasks');
  return data;
}

export async function fetchWorkspaceMembers() {
  const { data } = await apiClient.get('/workspace/members');
  return data;
}
