
import React, { useState, useEffect } from 'react';
import type { Language, Aesthetic, GameSettings, GameState } from '../types';
import { getAdventureIdeas } from '../services/geminiService';

const MagicIcon: React.FC = () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8v.01M12 18v.01" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18a6 6 0 100-12 6 6 0 000 12z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.636 5.636l1.414 1.414m10.304 10.304l-1.414-1.414m-8.89-1.414l-1.414 1.414m10.304-10.304l1.414-1.414" />
    </svg>
);

interface StartScreenProps {
  onStart: (settings: GameSettings, adventurePrompt?: string) => void;
  savedGames: GameState[];
  onContinue: (gameId: string) => void;
  onDelete: (gameId: string) => void;
}

const translations = {
  en: {
    title: "Your Legend Awaits",
    description: "Step into a world crafted by imagination, where your choices and the roll of the dice carve a new path.",
    language: "Language",
    aesthetic: "Aesthetic",
    fantasy: "Fantasy",
    anime: "Anime",
    hyperrealistic: "Hyperrealistic",
    button: "Forge World",
    continueLegend: "Continue Legend",
    newLegend: "New Legend",
    adventureType: "Adventure Type",
    random: "Random",
    guided: "Guided",
    custom: "Custom",
    customPrompt: "Describe your desired adventure...",
    loadingIdeas: "Summoning ideas...",
    delete: "Delete",
    continue: "Continue",
  },
  es: {
    title: "Tu Leyenda Te Espera",
    description: "Entra en un mundo creado por la imaginación, donde tus elecciones y la tirada de los dados trazan un nuevo camino.",
    language: "Idioma",
    aesthetic: "Estética",
    fantasy: "Fantasía",
    anime: "Anime",
    hyperrealistic: "Hiperrealista",
    button: "Forjar Mundo",
    continueLegend: "Continuar Leyenda",
    newLegend: "Nueva Leyenda",
    adventureType: "Tipo de Aventura",
    random: "Aleatoria",
    guided: "Guiada",
    custom: "Personalizada",
    customPrompt: "Describe la aventura que deseas...",
    loadingIdeas: "Invocando ideas...",
    delete: "Borrar",
    continue: "Continuar",
  }
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart, savedGames, onContinue, onDelete }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [aesthetic, setAesthetic] = useState<Aesthetic>('fantasy');
  const [adventureType, setAdventureType] = useState<'random' | 'guided' | 'custom'>('random');
  const [adventureOptions, setAdventureOptions] = useState<string[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');

  const t = translations[language];

  useEffect(() => {
    if (adventureType === 'guided' && adventureOptions.length === 0) {
      setIsLoadingOptions(true);
      getAdventureIdeas(language)
        .then(setAdventureOptions)
        .catch(err => console.error("Failed to get adventure ideas:", err))
        .finally(() => setIsLoadingOptions(false));
    }
  }, [adventureType, language, adventureOptions.length]);

  const handleStart = () => {
    let prompt: string | undefined = undefined;
    if (adventureType === 'guided') {
        prompt = selectedOption ?? undefined;
    } else if (adventureType === 'custom') {
        prompt = customPrompt.trim() || undefined;
    }
    onStart({ language, aesthetic }, prompt);
  };
  
  const sortedGames = [...savedGames].sort((a,b) => b.lastSaved - a.lastSaved);

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center min-h-[60vh] gap-10">
      {/* Saved Games */}
      {sortedGames.length > 0 && (
          <div className="w-full max-w-2xl">
              <h2 className="font-medieval text-3xl text-amber-300 mb-4">{t.continueLegend}</h2>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                  {sortedGames.map(game => (
                      <div key={game.id} className="bg-gray-900/50 p-3 rounded-lg border border-gray-700 flex items-center justify-between gap-4">
                          <div className="text-left">
                              <p className="font-bold text-lg text-white truncate">{game.character?.name || 'Nameless Hero'}</p>
                              <p className="text-sm text-gray-400">{`Lvl ${game.character?.level || 1} ${game.character?.class || ''} - ${game.setting}`}</p>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                              <button onClick={() => onContinue(game.id)} className="px-4 py-1 text-sm bg-purple-700 rounded hover:bg-purple-600 transition-colors">{t.continue}</button>
                              <button onClick={() => onDelete(game.id)} className="px-4 py-1 text-sm bg-red-800 rounded hover:bg-red-700 transition-colors">{t.delete}</button>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}
      
      {/* New Game */}
      <div className="max-w-2xl w-full">
        <h2 className="font-medieval text-3xl text-amber-300 mb-4">{t.newLegend}</h2>
        <p className="text-gray-300 mb-8">{t.description}</p>
        
        <div className="space-y-6 mb-10 text-left">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-center font-medieval text-xl text-amber-200 mb-3">{t.language}</label>
                <div className="inline-flex w-full rounded-md shadow-sm" role="group">
                  <button type="button" onClick={() => setLanguage('en')} className={`w-full px-6 py-2 text-sm font-medium rounded-l-lg border transition-colors ${language === 'en' ? 'bg-purple-700 border-purple-500 text-white' : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'}`}>
                    English
                  </button>
                  <button type="button" onClick={() => setLanguage('es')} className={`w-full px-6 py-2 text-sm font-medium rounded-r-lg border-t border-b border-r transition-colors ${language === 'es' ? 'bg-purple-700 border-purple-500 text-white' : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'}`}>
                    Español
                  </button>
                </div>
              </div>
               <div>
                <label className="block text-center font-medieval text-xl text-amber-200 mb-3">{t.aesthetic}</label>
                <div className="inline-flex w-full rounded-md shadow-sm" role="group">
                  {(['fantasy', 'anime', 'hyperrealistic'] as Aesthetic[]).map((a, i, arr) => (
                    <button key={a} type="button" onClick={() => setAesthetic(a)} className={`w-full px-4 py-2 text-sm font-medium capitalize border-t border-b transition-colors ${i === 0 ? 'rounded-l-lg border-l' : ''} ${i === arr.length - 1 ? 'rounded-r-lg border-r' : 'border-l border-r'} ${aesthetic === a ? 'bg-purple-700 border-purple-500 text-white' : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'}`}>
                      {t[a as keyof typeof t]}
                    </button>
                  ))}
                </div>
              </div>
          </div>
          <div>
              <label className="block text-center font-medieval text-xl text-amber-200 mb-3">{t.adventureType}</label>
              <div className="grid grid-cols-3 rounded-lg overflow-hidden border border-gray-600 shadow-sm">
                  {(['random', 'guided', 'custom'] as const).map(type => (
                      <button key={type} onClick={() => setAdventureType(type)} className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${adventureType === type ? 'bg-purple-700 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
                          {t[type]}
                      </button>
                  ))}
              </div>
              <div className="mt-4">
                  {adventureType === 'guided' && (
                      <div className="space-y-2">
                          {isLoadingOptions && <p className="text-gray-400">{t.loadingIdeas}</p>}
                          {adventureOptions.map((option, i) => (
                              <button key={i} onClick={() => setSelectedOption(option)} className={`w-full text-left p-3 border rounded-lg transition-colors text-sm ${selectedOption === option ? 'bg-purple-800/60 border-purple-500' : 'bg-gray-700/50 border-gray-600 hover:bg-purple-900/40'}`}>
                                  {option}
                              </button>
                          ))}
                      </div>
                  )}
                  {adventureType === 'custom' && (
                      <textarea value={customPrompt} onChange={e => setCustomPrompt(e.target.value)} placeholder={t.customPrompt} rows={3} className="w-full bg-gray-900/50 border border-gray-600 rounded px-4 py-2 focus:ring-purple-500 focus:border-purple-500" />
                  )}
              </div>
          </div>
        </div>

        <button
          onClick={handleStart}
          className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-700 rounded-lg shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-500/50"
        >
          <span className="absolute w-0 h-0 transition-all duration-300 ease-out bg-white/20 rounded-full group-hover:w-56 group-hover:h-56"></span>
          <span className="relative flex items-center gap-2">
            <MagicIcon />
            {t.button}
          </span>
        </button>
      </div>
    </div>
  );
};

export default StartScreen;
