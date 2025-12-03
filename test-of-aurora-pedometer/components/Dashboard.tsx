import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import ProgressRing from './ui/ProgressRing';
import Card from './ui/Card';
import { useTheme } from '../ThemeContext';

interface DashboardProps {
  stepsToday: number;
  userProfile: UserProfile;
  distance: number;
  calories: number;
  durationToday: number;
  isVisible: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({
  stepsToday,
  userProfile,
  distance,
  calories,
  durationToday,
  isVisible,
}) => {
  const { themeStyles } = useTheme();
  const progress = userProfile.dailyGoal > 0 
    ? Math.min((stepsToday / userProfile.dailyGoal) * 100, 100) 
    : 0;
    
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const [startExclamationAnimation, setStartExclamationAnimation] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let exclamationTimer: ReturnType<typeof setTimeout>;
    if (isVisible) {
      // when page becomes visible, start animation
      timer = setTimeout(() => {
        setAnimatedProgress(progress);
      }, 200); // delay to sync with page transition

      exclamationTimer = setTimeout(() => {
        setStartExclamationAnimation(true);
      }, 2000); // 2 second delay
    } else {
      // Reset progress when not visible to re-trigger animation
      setAnimatedProgress(0);
      setStartExclamationAnimation(false);
    }
    return () => {
        clearTimeout(timer);
        clearTimeout(exclamationTimer);
    };
  }, [isVisible, progress]);

  const formatDuration = (minutes: number) => {
    const totalMinutes = Math.round(minutes);
    if (totalMinutes < 60) {
      return `${totalMinutes} min`;
    }
    const hours = Math.floor(totalMinutes / 60);
    const remainingMinutes = totalMinutes % 60;
    if (remainingMinutes === 0) {
        return `${hours}h`;
    }
    return `${hours}h ${remainingMinutes}m`;
  };

  return (
    <div className={`flex flex-col h-full text-center space-y-4 ${themeStyles.text.primary}`}>
      <header className="mt-4">
        <h1 className="text-4xl sm:text-5xl font-extrabold flex justify-center items-baseline" style={{ textShadow: '3px 3px 10px rgba(0,0,0,0.3)' }}>
          It's Your Move<span className={`inline-block ${startExclamationAnimation ? 'animate-subtle-bounce' : ''}`}>!</span>
        </h1>
        <p className={`text-sm sm:text-base ${themeStyles.text.tertiary}`}>Seize the day, one step at a time.</p>
      </header>

      <div className="relative flex-grow flex items-center justify-center">
        {/* Wrapper for positioning the entire indicator. mb-6 moves it up by ~stroke width */}
        <div className="relative w-[21.6rem] h-[21.6rem] sm:w-[25.2rem] sm:h-[25.2rem]">
          
          {/* Progress Ring: positioned to fill the wrapper */}
          <div className="absolute inset-0">
            <ProgressRing progress={animatedProgress} />
          </div>

          {/* Text content: centered within the wrapper */}
          <div className="relative z-10 h-full flex flex-col items-center justify-center">
            <span className={`text-base sm:text-lg font-normal mb-1 ${themeStyles.text.tertiary}`}>
              {Math.round(progress)}%
            </span>
            <span className="text-[5rem] sm:text-[6.3rem] font-bold tracking-tighter leading-none">
              {stepsToday.toLocaleString()}
            </span>
            <span className={`text-base sm:text-lg ${themeStyles.text.tertiary}`}>{userProfile.dailyGoal.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <Card isVisible={isVisible} animationDelay="300ms">
          <p className={`text-xs sm:text-sm ${themeStyles.text.tertiary}`}>Distance</p>
          <p className="text-xl sm:text-2xl font-extrabold">{distance.toFixed(2)} km</p>
        </Card>
        <Card isVisible={isVisible} animationDelay="400ms">
          <p className={`text-xs sm:text-sm ${themeStyles.text.tertiary}`}>Calories</p>
          <p className="text-xl sm:text-2xl font-extrabold">{Math.round(calories)} kcal</p>
        </Card>
        <Card isVisible={isVisible} animationDelay="500ms">
          <p className={`text-xs sm:text-sm ${themeStyles.text.tertiary}`}>Time</p>
          <p className="text-xl sm:text-2xl font-extrabold">{formatDuration(durationToday)}</p>
        </Card>
      </div>

      <div className="pt-4">
        <p className={`text-xs sm:text-sm pt-2 ${themeStyles.text.secondary}`}>Every step forward is a victory.</p>
      </div>
    </div>
  );
};

export default Dashboard;