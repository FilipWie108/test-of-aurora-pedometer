import { UserProfile } from '../types';

// Constants for biomechanical calculations
const MALE_HEIGHT_TO_STEP_MULTIPLIER = 0.415;
const FEMALE_HEIGHT_TO_STEP_MULTIPLIER = 0.413;
const OTHER_HEIGHT_TO_STEP_MULTIPLIER = 0.414; // Average of male and female

// A common estimate for calories burned per step per kg of body weight.
// Formula: Steps * Weight (kg) * Multiplier
const CALORIES_PER_STEP_PER_KG = 0.0005;

/**
 * Calculates the user's estimated step length in centimeters.
 * This is based on height and gender.
 * @param profile - The user's profile.
 * @returns The estimated step length in cm.
 */
export const getStepLengthInCm = (profile: UserProfile): number => {
    switch (profile.gender) {
        case 'male':
            return profile.height * MALE_HEIGHT_TO_STEP_MULTIPLIER;
        case 'female':
            return profile.height * FEMALE_HEIGHT_TO_STEP_MULTIPLIER;
        default:
            return profile.height * OTHER_HEIGHT_TO_STEP_MULTIPLIER;
    }
};

/**
 * Calculates the total distance walked in kilometers.
 * @param steps - The number of steps taken.
 * @param stepLengthInCm - The user's step length in cm.
 * @returns The distance in km.
 */
export const calculateDistanceInKm = (steps: number, stepLengthInCm: number): number => {
    const distanceInCm = steps * stepLengthInCm;
    return distanceInCm / 100000; // Convert cm to km
};

/**
 * Estimates the number of calories burned from walking.
 * @param steps - The number of steps taken.
 * @param weightInKg - The user's weight in kg.
 * @returns The estimated calories burned (kcal).
 */
export const calculateCaloriesBurned = (steps: number, weightInKg: number): number => {
    return steps * weightInKg * CALORIES_PER_STEP_PER_KG;
};
