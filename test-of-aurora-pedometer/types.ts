

import React from 'react';

export type Page = 'dashboard' | 'stats' | 'profile' | 'settings';

export interface UserProfile {
  gender: 'male' | 'female' | 'other';
  age: number;
  weight: number; // in kg
  height: number; // in cm
  dailyGoal: number;
}

export interface StepEntry {
  date: string; // YYYY-MM-DD
  steps: number;
  duration: number; // in minutes
}

// FIX: Define and export the Achievement type, which was missing.
export interface Achievement {
  id: string;
  title: string;
  description: string;
  // FIX: Use React.ReactElement instead of JSX.Element to resolve "Cannot find namespace 'JSX'".
  icon: React.ReactElement;
  isUnlocked: (history: StepEntry[], dailyGoal: number) => boolean;
}

export enum TimeFrame {
    Week = 'Week',
    Month = 'Month',
    Year = 'Year'
}

export type ChartMetric = 'steps' | 'calories' | 'distance' | 'duration';