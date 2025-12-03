import React, { useState, useMemo, useEffect, TouchEvent } from 'react';
import Dashboard from './components/Dashboard';
import Stats from './components/Stats';
import Profile from './components/Profile';
import Settings from './components/Settings';
import BottomNav from './components/BottomNav';
import usePedometer from './hooks/usePedometer';
import { Page } from './types';
import { useTheme } from './ThemeContext';

// Define the order of pages for swiping
const pages: Page[] = ['dashboard', 'stats', 'profile', 'settings'];

// Define animation properties for each aurora band
const auroraAnimations = [
  { name: 'aurora-1', duration: '21s' },
  { name: 'aurora-2', duration: '19s' },
  { name: 'aurora-3', duration: '23s' },
  { name: 'aurora-4', duration: '17s' },
];

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const { themeStyles } = useTheme();

  const pedometer = usePedometer();

  useEffect(() => {
    const lockOrientation = async () => {
      try {
        const orientation = window.screen?.orientation as any;
        if (orientation && typeof orientation.lock === 'function') {
          await orientation.lock('portrait-primary');
        }
      } catch (error) {
        console.warn('Failed to lock screen orientation:', error);
      }
    };
    
    lockOrientation();
  }, []);

  const handleTouchStart = (e: TouchEvent) => {
    // Do not interfere with scrolling inside a scrollable element
    const target = e.target as HTMLElement;
    const scrollableParent = target.closest('.no-scrollbar');
    if (scrollableParent) {
        // If the element can be scrolled vertically, don't start a swipe
        if (scrollableParent.scrollHeight > scrollableParent.clientHeight) {
            return;
        }
    }
    setTouchStartX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartX === null) {
      return;
    }

    const touchEndX = e.changedTouches[0].clientX;
    const deltaX = touchEndX - touchStartX;
    const swipeThreshold = 50; // Minimum distance for a swipe in pixels

    const currentIndex = pages.indexOf(currentPage);

    if (deltaX < -swipeThreshold) {
      // Swipe Left
      if (currentIndex < pages.length - 1) {
        setCurrentPage(pages[currentIndex + 1]);
      }
    } else if (deltaX > swipeThreshold) {
      // Swipe Right
      if (currentIndex > 0) {
        setCurrentPage(pages[currentIndex - 1]);
      }
    }

    setTouchStartX(null); // Reset for the next swipe
  };
  
  const currentPageIndex = useMemo(() => pages.indexOf(currentPage), [currentPage]);
  const currentAuroraColors = useMemo(() => themeStyles.aurora.colors[currentPage] || themeStyles.aurora.colors.dashboard, [currentPage, themeStyles]);

  return (
    <div className={`${themeStyles.background.main} ${themeStyles.background.patternClass} h-screen w-full overflow-hidden relative`}>
      {/* Aurora Background */}
      <div className={`absolute inset-0 z-0 ${themeStyles.aurora.opacity}`}>
        {currentAuroraColors.map((color, index) => {
          const animation = auroraAnimations[index % auroraAnimations.length];
          return (
            <div
              key={`${currentPage}-${index}`}
              className="aurora-band"
              style={{
                backgroundColor: color,
                animationName: animation.name,
                animationDuration: animation.duration,
                mixBlendMode: themeStyles.aurora.mixBlendMode,
              }}
            />
          );
        })}
      </div>

      {/* Main App Content */}
      <div className="relative z-10 flex flex-col h-full max-w-md sm:max-w-lg mx-auto">
        <main
          className="flex-grow overflow-hidden flex flex-col"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex h-full transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${currentPageIndex * 100}%)` }}
          >
            {pages.map(page => (
              <div key={page} className="min-w-full h-full flex flex-col p-4 sm:p-6 pb-24 sm:pb-28 no-scrollbar overflow-y-auto overflow-x-hidden">
                {page === 'dashboard' && <Dashboard {...pedometer} isVisible={currentPage === 'dashboard'} />}
                {page === 'stats' && <Stats stepHistory={pedometer.stepHistory} userProfile={pedometer.userProfile} isVisible={currentPage === 'stats'} />}
                {page === 'profile' && <Profile userProfile={pedometer.userProfile} setUserProfile={pedometer.setUserProfile} isVisible={currentPage === 'profile'} />}
                {page === 'settings' && <Settings isVisible={currentPage === 'settings'} />}
              </div>
            ))}
          </div>
        </main>
        <BottomNav currentPage={currentPage} setCurrentPage={setCurrentPage} />
      </div>
    </div>
  );
};

export default App;