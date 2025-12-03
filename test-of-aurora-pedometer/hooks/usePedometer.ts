import { useState, useEffect, useMemo } from 'react';
import { UserProfile, StepEntry } from '../types';
import { getStepLengthInCm, calculateDistanceInKm, calculateCaloriesBurned } from '../utils/calculations';

// A typical walking pace is around 80 steps per minute.
const AVG_STEPS_PER_MINUTE = 80;

const getTodayString = () => new Date().toISOString().split('T')[0];

const defaultUserProfile: UserProfile = {
  gender: 'other',
  age: 30,
  weight: 70,
  height: 175,
  dailyGoal: 10000,
};

const generateDefaultStepHistory = (): StepEntry[] => {
  const history: StepEntry[] = [];
  const today = new Date();
  
  // Generate data for the past 40 days
  for (let i = 40; i > 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateString = date.toISOString().split('T')[0];
    // Random steps between 2,000 and 15,000 to make it look realistic
    const steps = Math.floor(Math.random() * 13000) + 2000;
    // Approximate duration in minutes, assuming avg 80 steps/min
    const duration = Math.round(steps / AVG_STEPS_PER_MINUTE); 
    history.push({ date: dateString, steps, duration });
  }
  
  // Ensure today's entry exists and has sample steps
  const todaySteps = 7530;
  const todayDuration = Math.round(todaySteps / AVG_STEPS_PER_MINUTE);
  history.push({ date: getTodayString(), steps: todaySteps, duration: todayDuration });

  return history;
};

const usePedometer = () => {
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const savedProfile = localStorage.getItem('userProfile');
      return savedProfile ? JSON.parse(savedProfile) : defaultUserProfile;
    } catch (error) {
      console.error("Error parsing user profile from localStorage", error);
      return defaultUserProfile;
    }
  });

  const [stepHistory, setStepHistory] = useState<StepEntry[]>(() => {
    try {
      const savedHistory = localStorage.getItem('stepHistory');
      const parsedHistory = savedHistory ? JSON.parse(savedHistory) : null;
      // Ensure history is not empty and today exists
      if (parsedHistory && parsedHistory.length > 0 && parsedHistory.find((e: StepEntry) => e.date === getTodayString())) {
        return parsedHistory;
      }
      return generateDefaultStepHistory();
    } catch (error) {
      console.error("Error parsing step history from localStorage", error);
      return generateDefaultStepHistory();
    }
  });

  useEffect(() => {
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('stepHistory', JSON.stringify(stepHistory));
  }, [stepHistory]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setStepHistory(prevHistory => {
        const todayStr = getTodayString();
        return prevHistory.map(entry => {
          if (entry.date === todayStr) {
            const newSteps = entry.steps + Math.floor(Math.random() * 2) + 1; // 1-2 steps
            const newDuration = Math.round(newSteps / AVG_STEPS_PER_MINUTE); // Recalculate duration
            return { ...entry, steps: newSteps, duration: newDuration };
          }
          return entry;
        });
      });
    }, 1500);

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, []);

  const todayEntry = useMemo(() => {
    const todayStr = getTodayString();
    let entry = stepHistory.find(e => e.date === todayStr);
    if (!entry) {
      // This case handles the first time the app is used on a new day.
      // A more robust solution might add this new day to the history state.
      return { date: todayStr, steps: 0, duration: 0 };
    }
    return entry;
  }, [stepHistory]);

  const stepsToday = todayEntry.steps;
  const durationToday = todayEntry.duration;

  const stepLengthInCm = useMemo(() => getStepLengthInCm(userProfile), [userProfile]);

  const distance = useMemo(() => calculateDistanceInKm(stepsToday, stepLengthInCm), [stepsToday, stepLengthInCm]);

  const calories = useMemo(() => calculateCaloriesBurned(stepsToday, userProfile.weight), [stepsToday, userProfile.weight]);

  const totalStepsAllTime = useMemo(() => {
    return stepHistory.reduce((sum, entry) => sum + entry.steps, 0);
  }, [stepHistory]);

  const bestDaySteps = useMemo(() => {
    if (stepHistory.length === 0) return 0;
    return Math.max(...stepHistory.map(h => h.steps));
  }, [stepHistory]);


  return {
    stepsToday,
    durationToday,
    userProfile,
    setUserProfile,
    distance,
    calories,
    stepHistory,
    totalStepsAllTime,
    bestDaySteps,
  };
};

export default usePedometer;