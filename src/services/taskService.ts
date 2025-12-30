import firestore from '@react-native-firebase/firestore';
import { Task } from '../types/task';

const TASKS_COLLECTION = 'tasks';

export const taskService = {
  getTasks: (userId: string) => {
    return firestore()
      .collection(TASKS_COLLECTION)
      .where('userId', '==', userId);
  },

  getTaskById: async (taskId: string): Promise<Task | null> => {
    const doc = await firestore().collection(TASKS_COLLECTION).doc(taskId).get();
    if (doc.exists()) {
      return { id: doc.id, ...doc.data() } as Task;
    }
    return null;
  },

  addTask: async (task: Omit<Task, 'id'>) => {
    const now = new Date().toISOString();
    return firestore().collection(TASKS_COLLECTION).add({
      ...task,
      createdAt: task.createdAt || now,
      updatedAt: now,
    });
  },

  updateTask: async (taskId: string, updates: Partial<Task>) => {
    const now = new Date().toISOString();
    return firestore()
      .collection(TASKS_COLLECTION)
      .doc(taskId)
      .update({
        ...updates,
        updatedAt: now,
      });
  },

  deleteTask: async (taskId: string) => {
    return firestore().collection(TASKS_COLLECTION).doc(taskId).delete();
  },
};
