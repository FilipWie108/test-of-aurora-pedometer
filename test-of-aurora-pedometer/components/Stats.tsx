import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { StepEntry, TimeFrame, ChartMetric, UserProfile } from '../types';
import Card from './ui/Card';
import { processDataForChart } from '../utils/chartData';
import { useTheme } from '../ThemeContext';

interface StatsProps {
  stepHistory: StepEntry[];
  userProfile: UserProfile;
  isVisible: boolean;
}

const rainbowColors = [
  '#ff7eb9', '#ff65a3', '#7afcff', '#feff9c', '#fff740', '#a0e7e5', '#b4f8c8',
];

const chartMetrics: { key: ChartMetric; label: string; }[] = [
    { key: 'steps', label: 'Steps' },
    { key: 'calories', label: 'Calories' },
    { key: 'distance', label: 'Distance' },
    { key: 'duration', label: 'Time' },
];

const Stats: React.FC<StatsProps> = ({ stepHistory, userProfile, isVisible }) => {
  const { themeStyles } = useTheme();
  const [timeFrame, setTimeFrame] = useState<TimeFrame>(TimeFrame.Week);
  const [chartMetric, setChartMetric] = useState<ChartMetric>('steps');

  const chartData = useMemo(() => processDataForChart(stepHistory, timeFrame, chartMetric, userProfile), [stepHistory, timeFrame, chartMetric, userProfile]);

  const { maxSteps, minSteps, avgSteps } = useMemo(() => {
    if (stepHistory.length === 0) return { maxSteps: null, minSteps: null, avgSteps: 0};
    const steps = stepHistory.map(h => h.steps).filter(s => s > 0);
    if(steps.length === 0) return { maxSteps: null, minSteps: null, avgSteps: 0};
    const max = Math.max(...steps);
    const min = Math.min(...steps);
    const avg = steps.reduce((a, b) => a + b, 0) / steps.length;

    return {
      maxSteps: stepHistory.find(h => h.steps === max),
      minSteps: stepHistory.find(h => h.steps === min),
      avgSteps: Math.round(avg)
    };
  }, [stepHistory]);

  const { angle } = useMemo(() => {
    // Compare the average of the last 7 days with the average of the 7 days prior.
    if (stepHistory.length < 14) {
        return { angle: 0 };
    }

    const recentHistory = stepHistory.slice(-14);
    const last7Days = recentHistory.slice(-7);
    const previous7Days = recentHistory.slice(0, 7);
    
    const sumLast7 = last7Days.reduce((sum, entry) => sum + entry.steps, 0);
    const sumPrevious7 = previous7Days.reduce((sum, entry) => sum + entry.steps, 0);

    if (sumPrevious7 === 0) {
        // If there was no activity before, any activity now is a big positive trend.
        return { angle: sumLast7 > 0 ? 70 : 0 };
    }

    const avgLast7 = sumLast7 / 7;
    const avgPrevious7 = sumPrevious7 / 7;

    const percentageChange = ((avgLast7 - avgPrevious7) / avgPrevious7) * 100;

    // Clamp the trend percentage between -50% and +50% for visual stability
    const clampedTrend = Math.max(-50, Math.min(50, percentageChange));
    
    // Map the clamped trend (-50 to 50) to an angle (-70 to 70 degrees) for the gauge
    const calculatedAngle = (clampedTrend / 50) * 70;
    
    return { angle: calculatedAngle };
}, [stepHistory]);

  const yAxisTicks = useMemo(() => {
    if (chartMetric !== 'duration') {
        return undefined;
    }
    const maxValue = Math.max(...chartData.map(d => d.value), 0);
    const ticks: number[] = [0, 30];
    let hour = 1;
    // Add one tick beyond the max value for better scale visualization
    while (hour * 60 <= maxValue + 30) {
        ticks.push(hour * 60);
        hour++;
    }
    return ticks;
  }, [chartData, chartMetric]);

  const CustomTooltip: React.FC<{
    active?: boolean;
    payload?: any[];
    label?: string | number;
  }> = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const value = payload[0].value;
        const formattedValue = typeof value === 'number' ? (chartMetric === 'distance' ? value.toFixed(2) : Math.round(value)) : value;
        
        return (
            <div className={`${themeStyles.background.card} p-2 px-3 rounded-lg ${themeStyles.text.primary} backdrop-blur-sm text-lg font-bold`}>
                {Number(formattedValue).toLocaleString()}
            </div>
        );
    }
    return null;
  };

  const YAxisFormatter = (value: number) => {
    if (chartMetric === 'duration') {
        if (value === 0) return '0';
        if (value < 60) {
            return `${value}m`;
        }
        return `${Math.round(value / 60)}h`;
    }

    if (chartMetric === 'distance') {
        return Math.round(value).toLocaleString();
    }

    if (value >= 1000) {
        const thousands = value / 1000;
        return `${Math.round(thousands)}k`;
    }

    return Math.round(value).toString();
  };

  const XAxisTickFormatter = (value: string, index: number) => {
    if (timeFrame === TimeFrame.Month) {
      // For month view, only show labels for specific days to avoid clutter.
      // The `chartData` generation already handles which labels are non-empty.
      // We rely on the `name` property being an empty string for ticks we want to hide.
      return value;
    }
    // For other views, show all labels.
    return value;
  };

  return (
    <div className={`space-y-3 ${themeStyles.text.primary}`}>
      <h1 className="text-2xl sm:text-3xl font-bold text-center" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.2)' }}>Statistics</h1>
      
      <div className={`flex justify-around rounded-full p-1 ${themeStyles.background.buttonGroup}`}>
        {Object.values(TimeFrame).map((frame) => (
          <button
            key={frame}
            onClick={() => setTimeFrame(frame)}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-full transition-all duration-300 w-full ${timeFrame === frame ? themeStyles.background.buttonGroupActive : themeStyles.text.secondary}`}
          >
            {frame}
          </button>
        ))}
      </div>

      <Card isVisible={isVisible} animationDelay="200ms">
        <div className={`flex justify-around bg-black/10 backdrop-blur-sm rounded-full p-1 text-xs mb-4 ${themeStyles.background.buttonGroup}`}>
           {chartMetrics.map((metric) => (
            <button
              key={metric.key}
              onClick={() => setChartMetric(metric.key)}
              className={`px-2 sm:px-3 py-1 font-semibold rounded-full transition-all duration-300 w-full ${chartMetric === metric.key ? themeStyles.background.buttonGroupActive : themeStyles.text.secondary}`}
            >
              {metric.label}
            </button>
          ))}
        </div>
        <div className="h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: 5, bottom: 5 }}>
              <XAxis 
                dataKey="name" 
                stroke={themeStyles.chart.stroke} 
                fontSize={12} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={XAxisTickFormatter}
                interval={0}
               />
              <YAxis 
                stroke={themeStyles.chart.stroke} 
                fontSize={12} 
                tickLine={false} 
                axisLine={false} 
                tickFormatter={YAxisFormatter} 
                width={35}
                ticks={yAxisTicks}
                domain={[0, 'dataMax + 10']}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: themeStyles.chart.cursor }}
              />
              <Bar dataKey="value" radius={[12, 12, 0, 0]} maxBarSize={30}>
                {chartData.map((_entry, index) => (
                  <Cell key={`cell-${index}`} fill={rainbowColors[index % rainbowColors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
      
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <Card className="h-24 sm:h-28 flex flex-col text-center" isVisible={isVisible} animationDelay="300ms">
          <h3 className={`font-bold text-sm sm:text-base shrink-0 ${themeStyles.text.secondary}`}>Record High</h3>
          <div className="flex-grow flex items-center justify-center">
             {maxSteps ? (
               <p className="text-sm sm:text-base"><span className="font-bold">{maxSteps.steps.toLocaleString()}</span> steps on<br/>{new Date(`${maxSteps.date}T00:00:00`).toLocaleDateString()}</p>
             ) : <p className="text-sm sm:text-base">No activity yet.</p>}
          </div>
        </Card>
        <Card className="h-24 sm:h-28 flex flex-col text-center" isVisible={isVisible} animationDelay="350ms">
          <h3 className={`font-bold text-sm sm:text-base shrink-0 ${themeStyles.text.secondary}`}>Record Low</h3>
           <div className="flex-grow flex items-center justify-center">
            {minSteps ? (
              <p className="text-sm sm:text-base"><span className="font-bold">{minSteps.steps.toLocaleString()}</span> steps on<br/>{new Date(`${minSteps.date}T00:00:00`).toLocaleDateString()}</p>
            ) : <p className="text-sm sm:text-base">No activity yet.</p>}
          </div>
        </Card>
        <Card className="h-24 sm:h-28 flex flex-col text-center" isVisible={isVisible} animationDelay="400ms">
          <h3 className={`font-bold text-sm sm:text-base shrink-0 ${themeStyles.text.secondary}`}>Daily Average</h3>
          <div className="flex-grow flex flex-col items-center justify-center">
              <p className="text-3xl sm:text-4xl font-bold">{avgSteps.toLocaleString()}</p>
              <p className={`text-xs sm:text-sm -mt-1 ${themeStyles.text.tertiary}`}>steps</p>
          </div>
        </Card>
        <Card className="h-24 sm:h-28 flex flex-col text-center" isVisible={isVisible} animationDelay="450ms">
            <h3 className={`font-bold text-sm sm:text-base shrink-0 ${themeStyles.text.secondary}`}>Trend</h3>
            <div className="flex-grow flex justify-center items-center">
                <div className="relative w-20 sm:w-24 h-full">
                    <svg width="100%" height="100%" viewBox="0 0 100 65" className="overflow-visible">
                        <defs>
                            <linearGradient id="trendGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#ff7eb9" />
                                <stop offset="50%" stopColor="#feff9c" />
                                <stop offset="100%" stopColor="#b4f8c8" />
                            </linearGradient>
                        </defs>
                        
                        {/* Semi-transparent gauge background fill */}
                        <path 
                            d="M 5 41 A 40 40 0 0 1 95 41 Z" 
                            fill="url(#trendGradient)"
                            fillOpacity={0.3}
                        />
                        {/* Opaque gauge outer border */}
                        <path 
                            d="M 5 41 A 40 40 0 0 1 95 41" 
                            fill="none"
                            stroke="url(#trendGradient)"
                            strokeWidth={8}
                        />

                        {/* Trend Down Icon & Label */}
                        <g transform="translate(-17, 35)" stroke={themeStyles.chart.stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
                            <path d="M3 0 V8 M0 5 L3 8 L6 5" />
                            <path d="M9 2 V10 M6 7 L9 10 L12 7" />
                        </g>
                        <text x="-11" y="55" fontSize="8" fill={themeStyles.chart.stroke} className="font-bold tracking-wider uppercase" textAnchor="middle">Down</text>
                        
                        {/* Trend Up Icon & Label */}
                        <g transform="translate(105, 35)" stroke={themeStyles.chart.stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
                            <path d="M3 8 V0 M0 3 L3 0 L6 3" />
                            <path d="M9 10 V2 M6 5 L9 2 L12 5" />
                        </g>
                        <text x="111" y="55" fontSize="8" fill={themeStyles.chart.stroke} className="font-bold tracking-wider uppercase" textAnchor="middle">Up</text>

                        {/* Pointer pivot point */}
                        <circle cx="50" cy="41" r="4" fill={themeStyles.chart.fill} />
                        {/* Pointer needle */}
                        <path 
                            d="M 46 41 L 54 41 L 50 6 Z"
                            fill={themeStyles.chart.stroke}
                            style={{ 
                                transformOrigin: '50px 41px',
                                transform: `rotate(${angle}deg)`,
                                transition: 'transform 0.5s ease-in-out'
                            }}
                        />
                    </svg>
                </div>
            </div>
        </Card>
      </div>

    </div>
  );
};

export default Stats;