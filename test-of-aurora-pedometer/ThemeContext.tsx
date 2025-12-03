import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import { Page } from './types';

type Theme = 'dark' | 'light';

export interface ThemeStyles {
  name: Theme;
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
    placeholder: string;
    navInactive: string;
    selectOption: string;
  };
  background: {
    main: string;
    card: string;
    nav: string;
    input: string;
    toggle: string;
    toggleChecked: string;
    buttonGroup: string;
    buttonGroupActive: string;
    patternClass: string;
  };
  border: {
    card: string;
    input: string;
    inputFocus: string;
  };
  ring: {
    focus: string;
    buttonFocus: string;
  };
  chart: {
    stroke: string;
    fill: string;
    cursor: string;
  };
  aurora: {
    opacity: string;
    mixBlendMode: React.CSSProperties['mixBlendMode'];
    colors: Record<Page, string[]>;
  };
}

const darkTheme: ThemeStyles = {
  name: 'dark',
  text: {
    primary: 'text-white',
    secondary: 'text-white/80',
    tertiary: 'opacity-80', // on a text-white parent
    placeholder: 'placeholder-white/50',
    navInactive: 'text-white/60',
    selectOption: 'text-black',
  },
  background: {
    main: 'bg-black',
    card: 'bg-black/10 backdrop-blur-md',
    nav: 'bg-white/10 backdrop-blur-lg',
    input: 'bg-black/20',
    toggle: 'bg-black/30',
    toggleChecked: 'peer-checked:bg-green-400',
    buttonGroup: 'bg-black/20 backdrop-blur-sm',
    buttonGroupActive: 'bg-white/30 shadow-md',
    patternClass: 'main-bg-pattern',
  },
  border: {
    card: 'border-white/10',
    input: 'border-white/10',
    inputFocus: 'focus:border-white/30',
  },
  ring: {
    focus: 'peer-focus:ring-white/50',
    buttonFocus: 'focus:ring-white/50',
  },
  chart: {
    stroke: 'white',
    fill: 'white',
    cursor: 'rgba(255,255,255,0.1)',
  },
  aurora: {
    opacity: 'opacity-60',
    mixBlendMode: 'screen',
    colors: {
      dashboard: ['#00f5d4', '#00bbf9', '#9b5de5'],
      stats: ['#f15bb5', '#fee440', '#00bbf9', '#fb5607'],
      profile: ['#7209b7', '#3a86ff', '#4361ee', '#4cc9f0'],
      settings: ['#4d908e', '#577590', '#277da1', '#f9c74f'],
    },
  },
};

const lightTheme: ThemeStyles = {
    name: 'light',
    text: {
      primary: 'text-slate-600',
      secondary: 'text-slate-500',
      tertiary: 'opacity-80', // on a text-slate-600 parent
      placeholder: 'placeholder-gray-500',
      navInactive: 'text-slate-600/60',
      selectOption: 'text-black',
    },
    background: {
      main: 'bg-gray-100',
      card: 'bg-white/50 backdrop-blur-md',
      nav: 'bg-white/50 backdrop-blur-lg shadow-2xl shadow-gray-500/10',
      input: 'bg-gray-50/50',
      toggle: 'bg-gray-300',
      toggleChecked: 'peer-checked:bg-blue-500',
      buttonGroup: 'bg-black/10 backdrop-blur-sm',
      buttonGroupActive: 'bg-white/90 shadow-lg',
      patternClass: '',
    },
    border: {
      card: 'border-black/10',
      input: 'border-gray-300',
      inputFocus: 'focus:border-blue-500',
    },
    ring: {
      focus: 'peer-focus:ring-blue-500/50',
      buttonFocus: 'focus:ring-blue-500/50',
    },
    chart: {
      stroke: '#475569',
      fill: '#475569',
      cursor: 'rgba(0,0,0,0.05)',
    },
    aurora: {
      opacity: 'opacity-90',
      mixBlendMode: 'hard-light',
      colors: {
        dashboard: ['#5AF0D5', '#8A9FFC'],
        stats: ['#F0B2EC', '#70B0FF'],
        profile: ['#A892EE', '#699BF7', '#B8B8FF'],
        settings: ['#3CE6C6', '#A0F8B8'],
      },
    },
  };

export const themes = {
  dark: darkTheme,
  light: lightTheme,
};

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const savedTheme = localStorage.getItem('pedometer-theme');
      return (savedTheme === 'light' || savedTheme === 'dark') ? savedTheme : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    localStorage.setItem('pedometer-theme', theme);
  }, [theme]);

  const value = useMemo(() => ({ theme, setTheme }), [theme]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType & { themeStyles: ThemeStyles } => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  const themeStyles = themes[context.theme];
  return { ...context, themeStyles };
};