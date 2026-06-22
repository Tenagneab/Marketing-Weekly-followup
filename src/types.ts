export type Division = 'video' | 'branding' | 'motion' | 'marketing';

export interface Direction {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  division: Division | 'all';
  isImportant: boolean;
  supervisorName: string;
}

export type TaskStatus = 'pending' | 'in_progress' | 'review' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  division: Division;
  status: TaskStatus;
  assignee?: string;
  deliverableUrl?: string; // Links or text describing the completed draft
  deliverableNote?: string; // Note from the team member when submitting
  feedback?: string; // Feedback from the supervisor
  updatedAt: string;
  dueDate?: string;
  isReminded?: boolean; // If supervisor triggered an active alarm reminder
  reminderSentAt?: string; // Timestamp of when the reminder was sent
}

export interface WeeklyPlan {
  id: string;
  weekNumber: number; // e.g., 26
  year: number; // e.g., 2026
  title: string;
  startDate: string; // e.g. "2026-06-22"
  endDate: string; // e.g. "2026-06-28"
  isCurrent: boolean;
  tasks: Task[];
}

export type UserRole = 'supervisor' | 'team';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  division: Division | 'all';
  password?: string;
  createdAt: string;
}

export interface UserFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  uploadDate: string;
  ownerId: string;
}

