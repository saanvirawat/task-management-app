export type Role = 'admin' | 'user';
export type Status = 'Todo' | 'In Progress' | 'Review' | 'Completed';
export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type User = {
  _id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  title?: string;
  bio?: string;
};

export type Task = {
  _id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  dueDate?: string;
  category: string;
  tags: string[];
  assignee: User;
  createdBy: User;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export type Notification = {
  _id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
};

export type Activity = {
  _id: string;
  action: string;
  message: string;
  actor?: Pick<User, 'name' | 'avatar'>;
  task?: Pick<Task, 'title' | 'status'>;
  createdAt: string;
};
