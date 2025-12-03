import React, { useState, ChangeEvent, FormEvent, useMemo } from 'react';
import { UserProfile } from '../types';
import Card from './ui/Card';
import { useTheme } from '../ThemeContext';

interface ProfileProps {
  userProfile: UserProfile;
  setUserProfile: (profile: UserProfile) => void;
  isVisible: boolean;
}

const Profile: React.FC<ProfileProps> = ({ userProfile, setUserProfile, isVisible }) => {
  const { themeStyles } = useTheme();
  // Use a local form state that allows string values for number inputs
  // to handle the case where a user deletes the input content.
  const [formData, setFormData] = useState({
    gender: userProfile.gender,
    age: String(userProfile.age),
    weight: String(userProfile.weight),
    height: String(userProfile.height),
    dailyGoal: String(userProfile.dailyGoal),
  });
  const [isSaved, setIsSaved] = useState(false);

  const isFormInvalid = useMemo(() => {
    // Check if any of the string-based number fields are empty.
    return !formData.dailyGoal || !formData.age || !formData.weight || !formData.height;
  }, [formData]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    // For number fields, only allow digits to be entered.
    if (['age', 'weight', 'height', 'dailyGoal'].includes(name)) {
      if (/^\d*$/.test(value)) {
        setFormData(prev => ({ ...prev, [name]: value }));
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isFormInvalid) return;

    // Convert form data strings back to numbers before updating the main state.
    const updatedProfile: UserProfile = {
      gender: formData.gender as 'male' | 'female' | 'other',
      age: parseInt(formData.age, 10),
      weight: parseInt(formData.weight, 10),
      height: parseInt(formData.height, 10),
      dailyGoal: parseInt(formData.dailyGoal, 10),
    };
    setUserProfile(updatedProfile);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const inputClasses = `w-full p-3 rounded-lg border focus:ring-0 ${themeStyles.background.input} ${themeStyles.text.placeholder} ${themeStyles.border.input} ${themeStyles.border.inputFocus}`;

  return (
    <div className={`space-y-6 ${themeStyles.text.primary}`}>
      <h1 className="text-2xl sm:text-3xl font-bold text-center" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.2)' }}>Profile</h1>
      
      <Card isVisible={isVisible} animationDelay="200ms">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-xs sm:text-sm font-medium mb-1 ${themeStyles.text.secondary}`}>Daily Step Goal</label>
            <input
              type="number"
              name="dailyGoal"
              value={formData.dailyGoal}
              onChange={handleChange}
              className={inputClasses}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs sm:text-sm font-medium mb-1 ${themeStyles.text.secondary}`}>Age</label>
              <input type="number" name="age" value={formData.age} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={`block text-xs sm:text-sm font-medium mb-1 ${themeStyles.text.secondary}`}>Gender</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className={`${inputClasses} appearance-none`}>
                <option value="male" className={themeStyles.text.selectOption}>Male</option>
                <option value="female" className={themeStyles.text.selectOption}>Female</option>
                <option value="other" className={themeStyles.text.selectOption}>Other</option>
              </select>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block text-xs sm:text-sm font-medium mb-1 ${themeStyles.text.secondary}`}>Weight (kg)</label>
              <input type="number" name="weight" value={formData.weight} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={`block text-xs sm:text-sm font-medium mb-1 ${themeStyles.text.secondary}`}>Height (cm)</label>
              <input type="number" name="height" value={formData.height} onChange={handleChange} className={inputClasses} />
            </div>
          </div>
          
          <button
            type="submit"
            disabled={isFormInvalid}
            className={`w-full py-2.5 sm:py-3 px-6 rounded-2xl text-base sm:text-lg font-bold transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-xl focus:outline-none focus:ring-4 ${themeStyles.ring.buttonFocus} bg-gradient-to-br from-orange-400 to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
            style={{ textShadow: '1px 1px 4px rgba(0,0,0,0.2)' }}
          >
            {isSaved ? 'Saved!' : 'Save Profile'}
          </button>
        </form>
      </Card>
    </div>
  );
};

export default Profile;
