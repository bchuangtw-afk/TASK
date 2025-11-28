export interface SubTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  subtasks: SubTask[];
  isBreakingDown?: boolean; // Loading state for AI breakdown
}

export type FilterType = 'all' | 'active' | 'completed';