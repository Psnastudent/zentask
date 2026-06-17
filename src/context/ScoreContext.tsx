import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ScoreContextType {
  score: number;
  addPoints: (points: number) => void;
  subtractPoints: (points: number) => void;
}

const ScoreContext = createContext<ScoreContextType | undefined>(undefined);

export function ScoreProvider({ children }: { children: React.ReactNode }) {
  const [score, setScore] = useState<number>(0);

  useEffect(() => {
    loadScore();
  }, []);

  const loadScore = async () => {
    try {
      const stored = await AsyncStorage.getItem('@focus_score');
      if (stored) {
        setScore(parseInt(stored, 10));
      } else {
        setScore(0); // Start new users with 0 points
      }
    } catch (e) {
      console.error(e);
    }
  };

  const saveScore = async (newScore: number) => {
    setScore(newScore);
    try {
      await AsyncStorage.setItem('@focus_score', newScore.toString());
    } catch (e) {
      console.error(e);
    }
  };

  const addPoints = (points: number) => {
    saveScore(score + points);
  };

  const subtractPoints = (points: number) => {
    // Don't let score drop below 0 if you want, or let it go negative to show bad habits!
    saveScore(Math.max(0, score - points));
  };

  return (
    <ScoreContext.Provider value={{ score, addPoints, subtractPoints }}>
      {children}
    </ScoreContext.Provider>
  );
}

export function useScore() {
  const context = useContext(ScoreContext);
  if (context === undefined) {
    throw new Error('useScore must be used within a ScoreProvider');
  }
  return context;
}
