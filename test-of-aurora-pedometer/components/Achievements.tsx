import React, { useMemo } from 'react';
import Card from './ui/Card';
import { Achievement, StepEntry } from '../types';
import { StarIcon, MountainIcon, StreakIcon } from './ui/Icons';
import { useTheme } from '../ThemeContext';


const ALL_ACHIEVEMENTS: Achievement[] = [
    { id: 'first_steps', title: 'First Steps', description: 'Record your first 1,000 steps.', icon: <StarIcon/>, isUnlocked: (h) => h.some(e => e.steps >= 1000) },
    { id: 'daily_goal', title: 'Goal Crusher', description: 'Reach your daily step goal for the first time.', icon: <StarIcon/>, isUnlocked: (h, g) => h.some(e => e.steps >= g) },
    { id: 'ten_k', title: '10k Steps', description: 'Walk 10,000 steps in a single day.', icon: <MountainIcon/>, isUnlocked: (h) => h.some(e => e.steps >= 10000) },
    { id: 'marathoner', title: 'Mini Marathon', description: 'Walk 20,000 steps in a single day.', icon: <MountainIcon/>, isUnlocked: (h) => h.some(e => e.steps >= 20000) },
    { id: 'streak_3', title: '3-Day Streak', description: 'Meet your daily goal 3 days in a row.', icon: <StreakIcon/>, isUnlocked: (h, g) => checkStreak(h, g, 3) },
    { id: 'streak_7', title: 'Weekly Warrior', description: 'Meet your daily goal 7 days in a row.', icon: <StreakIcon/>, isUnlocked: (h, g) => checkStreak(h, g, 7) },
];

/**
 * Checks if a user has maintained a streak of meeting their goal for a specific number of days.
 * @param history - The user's step history. For performance, it's better if it's pre-sorted by date.
 * @param goal - The daily step goal.
 * @param length - The required length of the streak.
 * @returns True if the streak is found, false otherwise.
 */
const checkStreak = (history: StepEntry[], goal: number, length: number): boolean => {
    let streak = 0;
    // Sort history by date descending to check from most recent entries.
    const sortedHistory = [...history].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    for (let i = 0; i < sortedHistory.length; i++) {
        if (sortedHistory[i].steps >= goal) {
            streak++;
            if (streak >= length) return true;
            
            // Check if the next day in history is consecutive to maintain the streak count.
            if (i + 1 < sortedHistory.length) {
                const current = new Date(sortedHistory[i].date);
                const next = new Date(sortedHistory[i+1].date);
                const diffTime = current.getTime() - next.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                if (diffDays > 1) {
                    streak = 0; // Reset streak if days are not consecutive.
                }
            }
        } else {
            streak = 0; // Reset streak if goal is not met.
        }
    }
    return false;
};

// FIX: Define the props type for the Achievements component.
interface AchievementsProps {
    stepHistory: StepEntry[];
    dailyGoal: number;
}

const Achievements: React.FC<AchievementsProps> = ({ stepHistory, dailyGoal }) => {
    const { themeStyles } = useTheme();

    const unlockedAchievements = useMemo(() => {
        return ALL_ACHIEVEMENTS.filter(ach => ach.isUnlocked(stepHistory, dailyGoal));
    }, [stepHistory, dailyGoal]);

    const lockedAchievements = useMemo(() => {
        return ALL_ACHIEVEMENTS.filter(ach => !ach.isUnlocked(stepHistory, dailyGoal));
    }, [stepHistory, dailyGoal]);
    
    return (
        <div className={`space-y-6 ${themeStyles.text.primary}`}>
            <h1 className="text-2xl sm:text-3xl font-bold text-center" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.2)' }}>Achievements</h1>

            <section>
                <h2 className="text-lg sm:text-xl font-semibold mb-3">Unlocked</h2>
                {unlockedAchievements.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                        {unlockedAchievements.map(ach => (
                            <Card key={ach.id}>
                                <div className="flex items-center space-x-4">
                                    <div className="text-yellow-400">{ach.icon}</div>
                                    <div>
                                        <h3 className="font-bold text-sm sm:text-base">{ach.title}</h3>
                                        <p className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>{ach.description}</p>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card><p className={`text-center text-sm sm:text-base ${themeStyles.text.tertiary}`}>Start walking to unlock achievements!</p></Card>
                )}
            </section>
            
            <section>
                <h2 className="text-lg sm:text-xl font-semibold mb-3">Locked</h2>
                {lockedAchievements.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                        {lockedAchievements.map(ach => (
                            <Card key={ach.id} className="opacity-60 blur-[2px]">
                                <div className="flex items-center space-x-4">
                                    <div className="opacity-50">{ach.icon}</div>
                                    <div>
                                        <h3 className="font-bold text-sm sm:text-base">{ach.title}</h3>
                                        <p className={`text-xs sm:text-sm ${themeStyles.text.secondary}`}>{ach.description}</p>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                ): (
                   <Card><p className={`text-center text-sm sm:text-base ${themeStyles.text.tertiary}`}>You've unlocked everything!</p></Card>
                )}
            </section>

        </div>
    );
};

export default Achievements;
