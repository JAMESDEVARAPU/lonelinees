import { useState } from 'react';

export interface Goal {
  id: string;
  title: string;
  description?: string;
  category: 'social' | 'exercise' | 'mindfulness' | 'self-care' | 'custom';
  difficulty: 'easy' | 'medium' | 'hard';
  completed: boolean;
  createdAt: Date;
  completedAt?: Date;
  targetDate?: Date;
}

export const useGoals = () => {
  const [goals, setGoals] = useState<Goal[]>([
    {
      id: '1',
      title: 'Take a 10-minute walk',
      category: 'exercise',
      difficulty: 'easy',
      completed: false,
      createdAt: new Date(),
    },
    {
      id: '2',
      title: 'Text a friend',
      category: 'social',
      difficulty: 'easy',
      completed: false,
      createdAt: new Date(),
    },
    {
      id: '3',
      title: 'Practice breathing exercise',
      category: 'mindfulness',
      difficulty: 'easy',
      completed: false,
      createdAt: new Date(),
    },
  ]);

  const toggleGoalCompletion = (id: string) => {
    setGoals(prev =>
      prev.map(goal =>
        goal.id === id
          ? {
              ...goal,
              completed: !goal.completed,
              completedAt: !goal.completed ? new Date() : undefined,
            }
          : goal
      )
    );
  };

  const addGoal = (goal: Omit<Goal, 'id' | 'createdAt' | 'completed'>) => {
    const newGoal: Goal = {
      ...goal,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      completed: false,
    };
    setGoals(prev => [newGoal, ...prev]);
    return newGoal;
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(goal => goal.id !== id));
  };

  const getCompletionRate = () => {
    if (goals.length === 0) return 0;
    const completed = goals.filter(g => g.completed).length;
    return Math.round((completed / goals.length) * 100);
  };

  return {
    goals,
    toggleGoalCompletion,
    addGoal,
    deleteGoal,
    getCompletionRate,
  };
};
