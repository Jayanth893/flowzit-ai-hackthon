import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all duration-300 hover:rotate-12 focus:outline-none border border-slate-200/50 dark:border-slate-700/50 shadow-sm"
      aria-label="Toggle theme mode"
    >
      {theme === 'light' ? (
        <Moon className="w-5 h-5 transition-transform" />
      ) : (
        <Sun className="w-5 h-5 text-amber-400 transition-transform" />
      )}
    </button>
  );
};

export default ThemeToggle;
