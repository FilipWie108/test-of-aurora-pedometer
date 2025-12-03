import React from 'react';
import Card from './ui/Card';
import { useTheme } from '../ThemeContext';

interface SettingsProps {
  isVisible: boolean;
}

const Settings: React.FC<SettingsProps> = ({ isVisible }) => {
  const { theme, setTheme, themeStyles } = useTheme();

  return (
    <div className={`space-y-6 ${themeStyles.text.primary}`}>
      <h1 className="text-2xl sm:text-3xl font-bold text-center" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.2)' }}>Settings</h1>
      
      <Card isVisible={isVisible} animationDelay="200ms">
        <div className="space-y-3">
          <h3 className="font-bold text-base sm:text-lg">Theme</h3>
          <div className={`flex justify-center space-x-2 p-1 rounded-full ${themeStyles.background.buttonGroup}`}>
            <button
              onClick={() => setTheme('dark')}
              className={`w-full py-2 rounded-full font-semibold transition-all duration-300 ${
                theme === 'dark' ? themeStyles.background.buttonGroupActive : ''
              }`}
            >
              Dark
            </button>
            <button
              onClick={() => setTheme('light')}
              className={`w-full py-2 rounded-full font-semibold transition-all duration-300 ${
                theme === 'light' ? themeStyles.background.buttonGroupActive : ''
              }`}
            >
              Light
            </button>
          </div>
        </div>
      </Card>

      <Card isVisible={isVisible} animationDelay="300ms">
        <div className="text-center space-y-3">
          <h3 className="font-bold text-base sm:text-lg">Data Sync</h3>
          <p className={`text-sm ${themeStyles.text.tertiary}`}>Your data is saved locally. Cloud sync is a simulated feature.</p>
          <div className="flex space-x-4 justify-center pt-2">
            <button className="px-4 py-2 rounded-lg font-semibold text-white transition-all transform hover:scale-105 active:scale-95 shadow-lg bg-gradient-to-r from-green-400 to-teal-500">Sync with Google</button>
            <button className="px-4 py-2 rounded-lg font-semibold text-white transition-all transform hover:scale-105 active:scale-95 shadow-lg bg-gradient-to-r from-green-400 to-teal-500">Sync with iCloud</button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Settings;