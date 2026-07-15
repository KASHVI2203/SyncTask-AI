import { io, Socket } from 'socket.io-client';
import { API_URL } from '../api/client';
import { fetchTasks } from '../api/tasks';
import { useTaskStore } from '../store/taskStore';
import { getItem } from '../storage/secureStorage';
import type { Task } from '../types/task';

let socket: Socket | null = null;

export async function connectSocket() {
  const accessToken = await getItem('accessToken');
  if (!accessToken) throw new Error('No access token — login first');

  socket = io(API_URL, {
    auth: { token: accessToken },
    transports: ['websocket'],
  });

  socket.on('connect', async () => {
    // Reconcile any events missed while disconnected.
    const tasks = await fetchTasks();
    useTaskStore.getState().setTasks(tasks);
  });

  socket.on('task:created', (task: Task) => useTaskStore.getState().upsertTask(task));
  socket.on('task:updated', (task: Task) => useTaskStore.getState().upsertTask(task));

  return socket;
}

export function getSocket(): Socket {
  if (!socket) throw new Error('Socket not connected — call connectSocket() first');
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}

// --- emit helpers, one per event in the contract ---

export function emitCreateTask(payload: { title: string; description?: string; subtasks?: string[] }) {
  return new Promise((resolve, reject) => {
    getSocket().emit('task:create', payload, (ack: { ok: boolean; error?: string }) =>
      ack.ok ? resolve(ack) : reject(new Error(ack.error))
    );
  });
}

export function emitUpdateStatus(taskId: string, newStatus: string) {
  return new Promise((resolve, reject) => {
    getSocket().emit('task:update_status', { taskId, newStatus }, (ack: { ok: boolean; error?: string }) =>
      ack.ok ? resolve(ack) : reject(new Error(ack.error))
    );
  });
}

export function emitAssignTask(taskId: string, assigneeId: string) {
  return new Promise((resolve, reject) => {
    getSocket().emit('task:assign', { taskId, assigneeId }, (ack: { ok: boolean; error?: string }) =>
      ack.ok ? resolve(ack) : reject(new Error(ack.error))
    );
  });
}

export function emitToggleSubtask(taskId: string, subtaskId: string, done: boolean) {
  return new Promise((resolve, reject) => {
    getSocket().emit(
      'task:subtask_toggle',
      { taskId, subtaskId, done },
      (ack: { ok: boolean; error?: string }) => (ack.ok ? resolve(ack) : reject(new Error(ack.error)))
    );
  });
}
