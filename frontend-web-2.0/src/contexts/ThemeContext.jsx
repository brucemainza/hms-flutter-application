import React, { createContext, useContext, useState, useEffect } from 'react';
// Ensure you have copied your Colors.js to src/constants/Colors.js
import { lightColors, darkColors } from '../constants/Colors'; 

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  // 1. Initialize state directly from localStorage to prevent "flash" of wrong theme
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const savedTheme = localStorage.getItem('theme');
      // If user has a saved preference, use it
      if (savedTheme) {
        return savedTheme === 'dark';
      }
      // Otherwise, check their computer's system preference
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (error) {
      return false; // Default to light mode if something breaks
    }
  });

  // 2. Save to localStorage and update HTML body whenever theme changes
  useEffect(() => {
    try {
      localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
      
      // OPTIONAL: This helps global styles (like scrollbars) adapt
      if (isDarkMode) {
        document.body.classList.add('dark');
        document.body.style.backgroundColor = darkColors.background;
      } else {
        document.body.classList.remove('dark');
        document.body.style.backgroundColor = lightColors.background;
      }
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const colors = isDarkMode ? darkColors : lightColors;

  const value = {
    isDarkMode,
    toggleTheme,
    colors,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};