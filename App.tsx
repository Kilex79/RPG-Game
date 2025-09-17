import React, { useState, useCallback, useEffect } from 'react';
import type { GameState, GameSettings, Language, AttributeSet } from './types';
import { beginAdventure, finalizeCharacter, sendActionToDM, updateImageForScenario } from './services/geminiService';
import StartScreen from './components/StartScreen';
import CharacterCreationScreen from './components/CharacterCreationScreen';
import GameScreen from './components/GameScreen';
import LoadingScreen from './components/LoadingScreen';
import GameOverScreen from './components/GameOverScreen';
import ErrorDisplay from './components/ErrorDisplay';

const SAVE_KEY = 'gemini-rpg-saves';

const defaultGameState: GameState = {
    id: '',
    lastSaved: 0,
    gameStage: 'start',
    settings: null,
    character: null,
    story: null,
    setting: '',
    imageBase64: null,
    mimeType: null,
    storyHistory: [],
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(defaultGameState);
  const [savedGames, setSavedGames] = useState<GameState[]>([]);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [initialSetup, setInitialSetup] = useState<{intro: string, classes: string[], races: string[]}|null>(null);

  // Load saved games from localStorage on initial mount
  useEffect(() => {
    try {
        const savedData = localStorage.getItem(SAVE_KEY);
        if (savedData) {
            setSavedGames(JSON.parse(savedData));
        }
    } catch (e) {
        console.error("Failed to load saved games:", e);
        setSavedGames([]);
    }
  }, []);

  // Auto-save whenever the game state changes
  useEffect(() => {
    if (gameState.gameStage !== 'start' && gameState.id) {
        const newSavedGames = [...savedGames];
        const gameIndex = newSavedGames.findIndex(g => g.id === gameState.id);
        const updatedGameState = { ...gameState, lastSaved: Date.now() };

        if (gameIndex > -1) {
            newSavedGames[gameIndex] = updatedGameState;
        } else {
            newSavedGames.push(updatedGameState);
        }
        
        // Prevent re-triggering this effect from the timestamp update
        if (JSON.stringify(newSavedGames) !== JSON.stringify(savedGames)) {
            setSavedGames(newSavedGames);
            localStorage.setItem(SAVE_KEY, JSON.stringify(newSavedGames));
        }
    }
  }, [gameState, savedGames]);


  const t = (key: keyof typeof translations['en']['loading'] | keyof typeof translations['en']['error'], lang: Language = 'en') => {
    if (key === 'startFailed' || key === 'interferes') {
      return translations[lang].error[key];
    }
    return translations[lang].loading[key as keyof typeof translations['en']['loading']];
  };

  const handleStartGame = useCallback(async (settings: GameSettings, adventurePrompt?: string) => {
    setIsLoading(true);
    setError(null);
    setLoadingMessage(t('unfurling', settings.language));
    try {
        const { setting, introduction, classes, races } = await beginAdventure(settings.language, adventurePrompt);
        setGameState({
            id: crypto.randomUUID(),
            lastSaved: Date.now(),
            gameStage: 'character_creation',
            settings,
            setting,
            character: null,
            story: null,
            imageBase64: null,
            mimeType: null,
            storyHistory: [],
        });
        setInitialSetup({ intro: introduction, classes, races });
    } catch (err) {
      console.error(err);
      setError("Failed to generate the world. The stars are not aligned.");
      setGameState(defaultGameState);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleCharacterFinalize = useCallback(async (name: string, charClass: string, race: string, gender: string, attributes: AttributeSet) => {
    if (!gameState.settings || !gameState.setting) return;
    setIsLoading(true);
    setError(null);
    setLoadingMessage(t('destiny', gameState.settings.language));
    try {
        const { character, story } = await finalizeCharacter(gameState.setting, name, charClass, race, gender, attributes, gameState.settings.language);
        
        setLoadingMessage(t('vision', gameState.settings.language));
        const { imageBase64, mimeType } = await updateImageForScenario(null, null, story.narrative, gameState.settings.aesthetic);
        
        setGameState(prev => ({
            ...prev,
            gameStage: 'gameplay',
            character,
            story,
            imageBase64,
            mimeType,
            storyHistory: [story.narrative],
        }));
    } catch (err) {
        console.error(err);
        setError("Failed to create character. A mysterious force prevents your birth.");
        setGameState(prev => ({...prev, gameStage: 'character_creation'}));
    } finally {
        setIsLoading(false);
    }
  }, [gameState.settings, gameState.setting]);

  const handlePlayerAction = useCallback(async (action: string, roll: number | null) => {
    if (!gameState.settings || !gameState.character || !gameState.story) return;
    setIsLoading(true);
    setError(null);
    setLoadingMessage(t('reshapes', gameState.settings.language));
    try {
      const nextStoryStep = await sendActionToDM(gameState.storyHistory, gameState.character, action, roll, gameState.settings.language);
      
      const { imageBase64, mimeType } = await updateImageForScenario(
        gameState.imageBase64,
        gameState.mimeType,
        nextStoryStep.narrative,
        gameState.settings.aesthetic
      );

      setGameState(prev => {
        const newHistory = [...prev.storyHistory, `I chose to: ${action}.`, nextStoryStep.narrative];
        const updatedChar = { ...prev.character! };
        
        if (nextStoryStep.updates?.xp_earned) {
            updatedChar.xp += nextStoryStep.updates.xp_earned;
        }
        if (nextStoryStep.updates?.new_items) {
            updatedChar.inventory.push(...nextStoryStep.updates.new_items);
        }
        if (nextStoryStep.updates?.npc_updates) {
            const newRelations = { ...updatedChar.npcRelations };
            for (const npc of nextStoryStep.updates.npc_updates) {
                newRelations[npc.name] = { affect: npc.affect, status: npc.status };
            }
            updatedChar.npcRelations = newRelations;
        }

        return {
            ...prev,
            story: nextStoryStep,
            character: updatedChar,
            imageBase64,
            mimeType,
            storyHistory: newHistory,
            gameStage: nextStoryStep.isGameOver ? 'game_over' : 'gameplay'
        }
      });

    } catch (err) {
        console.error(err);
        setError(t('interferes', gameState.settings.language));
    } finally {
        setIsLoading(false);
    }
  }, [gameState]);

  const handleRestart = useCallback(() => {
    setGameState(defaultGameState);
    setError(null);
    setIsLoading(false);
    setInitialSetup(null);
  }, []);

  const handleContinueGame = useCallback((gameId: string) => {
    const gameToLoad = savedGames.find(g => g.id === gameId);
    if (gameToLoad) {
        setGameState(gameToLoad);
    }
  }, [savedGames]);

  const handleDeleteGame = useCallback((gameId: string) => {
    const newSavedGames = savedGames.filter(g => g.id !== gameId);
    setSavedGames(newSavedGames);
    localStorage.setItem(SAVE_KEY, JSON.stringify(newSavedGames));
    if (gameState.id === gameId) {
        setGameState(defaultGameState);
    }
  }, [savedGames, gameState.id]);

  const handleManualSave = useCallback(() => {
      // By updating the state with a new timestamp, we trigger the auto-save useEffect
      setGameState(prev => ({ ...prev, lastSaved: Date.now() }));
  }, []);

  const renderContent = () => {
    const lang = gameState.settings?.language || 'en';
    if (isLoading) return <LoadingScreen message={loadingMessage} language={lang} />;
    if (error) return <ErrorDisplay message={error} onRetry={handleRestart} language={lang} />;
    
    switch (gameState.gameStage) {
        case 'start':
            return <StartScreen 
                onStart={handleStartGame} 
                savedGames={savedGames}
                onContinue={handleContinueGame}
                onDelete={handleDeleteGame}
            />;
        case 'character_creation':
            return <CharacterCreationScreen
                introduction={initialSetup?.intro || ''}
                classes={initialSetup?.classes || []}
                races={initialSetup?.races || []}
                onFinalize={handleCharacterFinalize}
                language={lang}
            />;
        case 'gameplay':
            return <GameScreen
                gameState={gameState}
                onAction={handlePlayerAction}
                onSave={handleManualSave}
            />;
        case 'game_over':
            if (gameState.story) {
                return <GameOverScreen story={gameState.story} imageBase64={gameState.imageBase64} mimeType={gameState.mimeType} onRestart={handleRestart} language={lang} />;
            }
            break;
    }
    return <StartScreen 
        onStart={handleStartGame} 
        savedGames={savedGames}
        onContinue={handleContinueGame}
        onDelete={handleDeleteGame}
    />;
  };

  return (
    <div className="bg-gray-900 text-gray-100 min-h-screen flex flex-col items-center justify-center p-4 selection:bg-purple-500 selection:text-white">
      <div className="w-full max-w-5xl mx-auto">
        <header className="text-center mb-6">
          <h1 className="font-medieval text-5xl md:text-6xl text-amber-400 drop-shadow-[0_2px_2px_rgba(0,0,0,0.7)]">
            Gemini RPG
          </h1>
          <p className="text-gray-400 text-lg font-medieval">{gameState.setting || "The Endless Quest"}</p>
        </header>
        <main className="bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-2xl shadow-black/30 border border-gray-700 overflow-hidden">
          {renderContent()}
        </main>
        <footer className="text-center mt-6 text-gray-500 text-sm">
          <p>Powered by Gemini. Each story and image is unique.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;

const translations = {
  en: {
    loading: {
      unfurling: 'The laws of physics are being written...',
      vision: 'A universe forms in the cosmic ether...',
      destiny: 'Your destiny is being woven into fate...',
      reshapes: 'The world reshapes around you...',
    },
    error: {
      startFailed: 'The mists of creation are cloudy. Failed to start the adventure. Please try again.',
      interferes: 'A dark force interferes with your fate. Please make another choice or restart.',
    }
  },
  es: {
    loading: {
      unfurling: 'Las leyes de la física están siendo escritas...',
      vision: 'Un universo se forma en el éter cósmico...',
      destiny: 'Tu destino está siendo tejido en la fatalidad...',
      reshapes: 'El mundo se remodela a tu alrededor...',
    },
    error: {
      startFailed: 'Las nieblas de la creación están turbias. No se pudo iniciar la aventura. Por favor, inténtalo de nuevo.',
      interferes: 'Una fuerza oscura interfiere con tu destino. Por favor, haz otra elección o reinicia.',
    }
  }
};