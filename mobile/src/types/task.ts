export type Role = 'dev' | 'qa';

export type TaskStatus =
  | 'New'
  | 'In Progress'
  | 'On Hold'
  | 'In Test'
  | 'QA In Progress'
  | 'Ready for Prod'
  | 'Blocker'
  | 'Reopen';

export interface Subtask {
  _id: string;
  title: string;
  done: boolean;
}

export interface HistoryEntry {
  status: TaskStatus;
  changedBy: string;
  at: string;
}

export interface Task {
  _id: string;
  workspaceId: string;
  title: string;
  description: string;
  team: Role;
  status: TaskStatus;
  assigneeId: string | null;
  createdBy: string;
  history: HistoryEntry[];
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  workspaceId: string;
}
