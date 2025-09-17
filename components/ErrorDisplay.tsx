import React from 'react';
import type { Language } from '../types';

interface ErrorDisplayProps {
  message: string;
  onRetry: () => void;
  language: Language;
}

const translations = {
  en: {
    title: "An Error Occurred",
    button: "Restart Adventure",
  },
  es: {
    title: "Ocurrió un Error",
    button: "Reiniciar Aventura",
  }
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message, onRetry, language }) => {
  const t = translations[language];
  return (
    <div className="flex flex-col items-center justify-center p-8 min-h-[60vh] text-center">
      <div className="w-16 h-16 text-red-500 mb-4">
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h2 className="font-medieval text-3xl text-red-400 mb-2">{t.title}</h2>
      <p className="text-gray-300 mb-6 max-w-md">{message}</p>
      <button
        onClick={onRetry}
        className="px-6 py-2 text-lg font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors duration-200"
      >
        {t.button}
      </button>
    </div>
  );
};

export default ErrorDisplay;
