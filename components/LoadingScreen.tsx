import React from 'react';
import type { Language } from '../types';

const SkeletonIcon: React.FC = () => (
  <svg className="w-8 h-8 text-gray-500 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

interface LoadingScreenProps {
  message: string;
  language: Language;
}

const translations = {
  en: {
    wait: "Please Wait...",
  },
  es: {
    wait: "Por Favor, Espera...",
  }
};

const LoadingScreen: React.FC<LoadingScreenProps> = ({ message, language }) => {
  const t = translations[language];
  return (
    <div className="flex flex-col items-center justify-center p-8 min-h-[60vh] text-center">
      <div className="flex space-x-4 mb-6">
        <div className="animate-bounce [animation-delay:-0.3s]">
           <SkeletonIcon />
        </div>
        <div className="animate-bounce [animation-delay:-0.15s]">
           <SkeletonIcon />
        </div>
        <div className="animate-bounce">
           <SkeletonIcon />
        </div>
      </div>
      <h2 className="font-medieval text-3xl text-amber-300 mb-2">{t.wait}</h2>
      <p className="text-gray-400 max-w-sm">{message}</p>
    </div>
  );
};

export default LoadingScreen;
