import React from 'react';

interface ProgressRingProps {
  progress: number; // 0-100
}

const ProgressRing: React.FC<ProgressRingProps> = ({ progress }) => {
  const radius = 158;
  const stroke = 20;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;

  // We want a 3/4 arc (270 degrees)
  const arcLength = circumference * 0.75;
  
  // Calculate the offset for the progress fill
  const strokeDashoffset = arcLength - (progress / 100) * arcLength;

  return (
    <svg
      viewBox="0 0 316 316"
      className="w-full h-full"
      // Rotate the SVG to position the 90-degree gap at the bottom
      style={{ transform: 'rotate(135deg)' }}
    >
       <defs>
        <linearGradient id="rainbowProgressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ff7eb9" />
          <stop offset="25%" stopColor="#ffc700" />
          <stop offset="50%" stopColor="#a0e7e5" />
          <stop offset="75%" stopColor="#7afcff" />
          <stop offset="100%" stopColor="#b4f8c8" />
        </linearGradient>
      </defs>
      {/* Background Arc */}
      <circle
        stroke="rgba(255, 255, 255, 0.2)"
        fill="transparent"
        strokeWidth={stroke}
        // Set dash array to create a 3/4 arc
        strokeDasharray={`${arcLength} ${circumference}`}
        r={normalizedRadius}
        cx={radius}
        cy={radius}
        strokeLinecap="round" // Make ends rounded
      />
      {/* Progress Arc */}
      <circle
        stroke="url(#rainbowProgressGradient)"
        fill="transparent"
        strokeWidth={stroke}
        strokeDasharray={`${arcLength} ${circumference}`}
        style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.5s ease-out' }}
        r={normalizedRadius}
        cx={radius}
        cy={radius}
        strokeLinecap="round"
      />
    </svg>
  );
};

export default ProgressRing;