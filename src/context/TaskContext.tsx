import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Task {
  id: string;
  title: string;
  time?: string;
  desc: string;
  completed: boolean;
  date: string; // ISO format string
}

interface TaskContextType {
  tasks: Task[];
  addTask: (title: string, desc: string, time?: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  getTasksForDate: (dateString: string) => Task[];
  clearAllTasks: () => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider = ({ children }: { children: ReactNode }) => {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    // Load real tasks from device storage
    AsyncStorage.getItem('@tasks').then(storedTasks => {
      if (storedTasks) setTasks(JSON.parse(storedTasks));
    });
  }, []);

  useEffect(() => {
    // Save to storage whenever tasks change
    AsyncStorage.setItem('@tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (title: string, desc: string, time?: string) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title,
      desc,
      time,
      completed: false,
      date: new Date().toISOString().split('T')[0] // Save strictly as YYYY-MM-DD
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const getTasksForDate = (dateString: string) => {
    return tasks.filter(t => t.date === dateString);
  };

  const clearAllTasks = () => setTasks([]);

  return (
    <TaskContext.Provider value={{ tasks, addTask, toggleTask, deleteTask, getTasksForDate, clearAllTasks }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTasks must be used within a TaskProvider');
  return context;
};
