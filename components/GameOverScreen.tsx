import React from 'react';
import type { StoryStep, Language } from '../types';

interface GameOverScreenProps {
  story: StoryStep;
  imageBase64: string | null;
  mimeType: string | null;
  onRestart: () => void;
  language: Language;
}

const translations = {
  en: {
    theEnd: "The End",
    newLegend: "Start a New Legend",
  },
  es: {
    theEnd: "Fin",
    newLegend: "Comenzar una Nueva Leyenda",
  }
};

const GameOverScreen: React.FC<GameOverScreenProps> = ({ story, imageBase64, mimeType, onRestart, language }) => {
  const t = translations[language];
  return (
    <div className="p-8 text-center flex flex-col items-center">
        <div className="aspect-video w-full max-w-md rounded-lg overflow-hidden border-2 border-gray-700 shadow-lg mb-6 bg-gray-900 flex items-center justify-center">
            {imageBase64 && mimeType && (
                <img
                    src={`data:${mimeType};base64,${imageBase64}`}
                    alt="Final scene"
                    className="w-full h-full object-cover"
                />
            )}
        </div>
      <h2 className="font-medieval text-4xl text-red-500 mb-4">{t.theEnd}</h2>
      <p className="text-gray-300 text-xl mb-8 max-w-xl">
        {story.gameOverMessage}
      </p>
      <button
        onClick={onRestart}
        className="group relative inline-flex items-center justify-center px-8 py-3 text-lg font-bold text-white bg-gradient-to-r from-gray-600 to-gray-700 rounded-lg shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-gray-500/50"
      >
        <span className="absolute w-0 h-0 transition-all duration-300 ease-out bg-white/20 rounded-full group-hover:w-56 group-hover:h-56"></span>
        <span className="relative">{t.newLegend}</span>
      </button>
    </div>
  );
};

export default GameOverScreen;
