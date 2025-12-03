import React from 'react';
import { useTheme } from '../../ThemeContext';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  isVisible?: boolean;
  animationDelay?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '', isVisible = true, animationDelay = '0ms' }) => {
  const { themeStyles } = useTheme();

  return (
    <div
      className={`rounded-2xl p-3 sm:p-4 shadow-xl border transform hover:scale-[1.02] transition-all duration-500 ease-out ${
        themeStyles.background.card
      } ${themeStyles.border.card} ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      } ${className}`}
      style={{ transitionDelay: isVisible ? animationDelay : '0ms' }}
    >
      {children}
    </div>
  );
};

export default Card;
