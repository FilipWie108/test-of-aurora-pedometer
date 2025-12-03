import { UserProfile, StepEntry, TimeFrame, ChartMetric } from '../types';
import { getStepLengthInCm, calculateDistanceInKm, calculateCaloriesBurned } from './calculations';

/**
 * Calculates a specific metric for a single step entry.
 * @param entry - A single day's step entry.
 * @param metric - The metric to calculate ('steps', 'calories', 'distance', 'duration').
 * @param profile - The user's profile, needed for some calculations.
 * @returns The calculated value for the metric.
 */
export const calculateMetricForEntry = (entry: StepEntry, metric: ChartMetric, profile: UserProfile): number => {
    switch (metric) {
        case 'calories':
            return calculateCaloriesBurned(entry.steps, profile.weight);
        case 'distance':
            const stepLength = getStepLengthInCm(profile);
            return calculateDistanceInKm(entry.steps, stepLength);
        case 'duration':
            return entry.duration;
        case 'steps':
        default:
            return entry.steps;
    }
};

/**
 * Processes the raw step history into a format suitable for the chart.
 * It aggregates data based on the selected time frame and metric.
 * @param history - The user's entire step history.
 * @param timeFrame - The time frame to display (Week, Month, Year).
 * @param metric - The metric to display on the chart.
 * @param profile - The user's profile.
 * @returns An array of data points for the chart with { name, value }.
 */
export const processDataForChart = (history: StepEntry[], timeFrame: TimeFrame, metric: ChartMetric, profile: UserProfile) => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    // Use a Map for efficient lookups of history entries by date string.
    const historyMap = new Map<string, StepEntry>();
    history.forEach(entry => historyMap.set(entry.date, entry));

    switch (timeFrame) {
        case TimeFrame.Week: {
            // Display data for the last 7 days.
            const data = [];
            for (let i = 6; i >= 0; i--) {
                const date = new Date(now);
                date.setDate(now.getDate() - i);
                const dateString = date.toISOString().split('T')[0];
                const entry = historyMap.get(dateString);
                const value = entry ? calculateMetricForEntry(entry, metric, profile) : 0;
                data.push({
                    name: date.toLocaleDateString('en-US', { weekday: 'short' }),
                    value,
                });
            }
            return data;
        }
        case TimeFrame.Month: {
            // Display data for each day of the current month.
            const data = [];
            const currentYear = now.getFullYear();
            const currentMonth = now.getMonth();
            const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

            for (let i = 1; i <= daysInMonth; i++) {
                const date = new Date(currentYear, currentMonth, i);
                const dateString = date.toISOString().split('T')[0];
                const entry = historyMap.get(dateString);
                const value = entry ? calculateMetricForEntry(entry, metric, profile) : 0;
                
                // Show label for the 1st day and then every 5th day (5, 10, 15...).
                const label = (i === 1 || i % 5 === 0) ? String(i) : '';
                
                data.push({
                    name: label,
                    value,
                });
            }
            return data;
        }
        case TimeFrame.Year: {
            // Aggregate data by year.
            const dataMap = new Map<string, number>();
            history.forEach(entry => {
                const value = calculateMetricForEntry(entry, metric, profile);
                const year = entry.date.substring(0, 4);
                dataMap.set(year, (dataMap.get(year) || 0) + value);
            });

            return Array.from(dataMap.entries())
                .map(([name, value]) => ({ name, value }))
                .sort((a, b) => parseInt(a.name) - parseInt(b.name));
        }
        default:
            return [];
    }
};