import React, { useState } from 'react';
import type { GameState } from '../types';
import { ATTRIBUTES } from '../types';

interface GameScreenProps {
  gameState: GameState;
  onAction: (choice: string, roll: number | null) => void;
  onSave: () => void;
}

const TABS = ['Character', 'Inventory', 'Skills & Abilities', 'Relations'];

const GameScreen: React.FC<GameScreenProps> = ({ gameState, onAction, onSave }) => {
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const { character, story, imageBase64, mimeType } = gameState;
  const [diceResult, setDiceResult] = useState<{ roll: number, modifier: number, total: number} | null>(null);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  
  if (!character || !story) {
    return <div>Error: Game state is missing character or story data.</div>;
  }

  const handleRollDice = () => {
    if (!story.requiredRoll) return;
    const match = story.requiredRoll.dice.match(/1d20([+-]\d+)?/);
    const modifier = match && match[1] ? parseInt(match[1], 10) : 0;
    const roll = Math.floor(Math.random() * 20) + 1;
    const total = roll + modifier;
    setDiceResult({ roll, modifier, total });
    // Automatically submit after a short delay to show the result
    setTimeout(() => {
        onAction(story.requiredRoll!.reason, total);
        setDiceResult(null);
    }, 1500);
  };
  
  const getAttributeModifier = (value: number) => {
    const mod = Math.floor((value - 10) / 2);
    return mod >= 0 ? `+${mod}` : `${mod}`;
  };

  const handleSaveClick = () => {
    onSave();
    setShowSaveConfirm(true);
    setTimeout(() => {
      setShowSaveConfirm(false);
    }, 2000);
  };

  return (
    <div className="p-4 md:p-6 grid grid-cols-12 gap-6">
      {/* Main Content: Image & Story (Left 8 columns) */}
      <div className="col-span-12 lg:col-span-8">
        <div className="aspect-video w-full rounded-lg overflow-hidden border-2 border-gray-700 shadow-lg mb-6 bg-gray-900 flex items-center justify-center">
          {imageBase64 ? (
            <img src={`data:${mimeType};base64,${imageBase64}`} alt="Current scenario" className="w-full h-full object-cover"/>
          ) : (
            <div className="text-gray-500 p-4 text-center">The mists obscure your vision... An image could not be conjured.</div>
          )}
        </div>
        <div className="text-lg text-gray-200 leading-relaxed px-2 bg-black/20 p-4 rounded-md">
          <p>{story.narrative}</p>
        </div>
      </div>

      {/* Side Panel: Player Info & Actions (Right 4 columns) */}
      <div className="col-span-12 lg:col-span-4 space-y-4">
        <div className="relative text-right h-6">
            <button 
              onClick={handleSaveClick} 
              className="px-3 py-1 text-sm bg-gray-700 rounded hover:bg-gray-600 transition-colors border border-gray-600"
              aria-label="Save game"
            >
              Save Game
            </button>
            {showSaveConfirm && (
              <span className="absolute right-0 -bottom-5 text-green-400 text-xs transition-opacity duration-500 opacity-100">
                Game Saved!
              </span>
            )}
          </div>
        {/* Player HUD */}
        <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
            <h2 className="text-2xl font-medieval text-amber-300 truncate">{character.name}</h2>
            <p className="text-gray-400">{`Lvl ${character.level} ${character.class}`}</p>
            <div className="space-y-2 mt-3">
                <div>
                    <span className="font-semibold">HP:</span>
                    <div className="w-full bg-red-900 rounded-full h-4 border border-red-700">
                        <div className="bg-red-500 h-full rounded-full" style={{ width: `${(character.hp.current / character.hp.max) * 100}%` }}></div>
                    </div>
                    <span className="text-sm text-right block">{`${character.hp.current} / ${character.hp.max}`}</span>
                </div>
                <div>
                    <span className="font-semibold">XP:</span>
                    <div className="w-full bg-blue-900 rounded-full h-2.5 border border-blue-700">
                        <div className="bg-blue-400 h-full rounded-full" style={{ width: `${(character.xp / 1000) * 100}%` }}></div>
                    </div>
                    <span className="text-sm text-right block">{`${character.xp} / 1000`}</span>
                </div>
            </div>
        </div>

        {/* Character/Inventory Tabs */}
        <div>
            <div className="flex border-b border-gray-700">
                {TABS.map(tab => (
                    <button key={tab} onClick={() => setActiveTab(activeTab === tab ? null : tab)} className={`flex-1 p-2 text-sm transition-colors ${activeTab === tab ? 'bg-purple-800 text-white' : 'text-gray-400 hover:bg-gray-700'}`}>
                        {tab}
                    </button>
                ))}
            </div>
            {activeTab && (
                <div className="p-4 bg-gray-900/50 max-h-60 overflow-y-auto">
                    {activeTab === 'Character' && (
                        <div className="grid grid-cols-3 gap-2 text-center">
                            {ATTRIBUTES.map(attr => (
                                <div key={attr} className="bg-gray-800 p-2 rounded">
                                    <div className="text-xs uppercase text-gray-400">{attr.slice(0,3)}</div>
                                    <div className="text-xl font-bold">{character.attributes[attr]}</div>
                                    <div className="text-sm font-semibold text-amber-300">{getAttributeModifier(character.attributes[attr])}</div>
                                </div>
                            ))}
                        </div>
                    )}
                    {activeTab === 'Inventory' && (
                        <ul className="list-disc list-inside text-gray-300">
                            {character.inventory.map((item, i) => <li key={i}>{item}</li>)}
                             {character.inventory.length === 0 && <li className="list-none text-gray-500">Empty</li>}
                        </ul>
                    )}
                    {activeTab === 'Skills & Abilities' && (
                        <div>
                           <h4 className="font-medieval text-amber-200">Skills</h4>
                           <p className="text-sm text-gray-300">{character.skills.join(', ')}</p>
                           <h4 className="font-medieval text-amber-200 mt-2">Abilities</h4>
                           <p className="text-sm text-gray-300">{character.abilities.join(', ')}</p>
                        </div>
                    )}
                    {activeTab === 'Relations' && (
                         <ul className="space-y-2 text-gray-300">
                            {Object.entries(character.npcRelations).map(([name, relation]) => (
                                <li key={name} className="bg-gray-800 p-2 rounded">
                                    <div className="font-bold">{name}</div>
                                    <div className="text-sm">Status: <span className="text-amber-300">{relation.status}</span></div>
                                    <div className="text-sm">Affection: <span className="text-blue-300">{relation.affect}</span></div>
                                </li>
                            ))}
                            {Object.keys(character.npcRelations).length === 0 && <li className="list-none text-gray-500">No one of note met yet.</li>}
                        </ul>
                    )}
                </div>
            )}
        </div>

        {/* Actions Panel */}
        <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
          {story.requiredRoll ? (
              <div className="text-center">
                <h3 className="font-medieval text-amber-200 text-lg">Roll for: {story.requiredRoll.skill}</h3>
                <p className="text-sm text-gray-400 mb-4">{story.requiredRoll.reason}</p>
                {diceResult ? (
                    <div className="font-mono text-4xl p-4 my-2 rounded-lg bg-black/50 border border-purple-500 animate-pulse">
                        {diceResult.total}
                        <p className="text-sm mt-1">{`(${diceResult.roll} ${diceResult.modifier >= 0 ? '+':'-'} ${Math.abs(diceResult.modifier)})`}</p>
                    </div>
                ) : (
                    <button onClick={handleRollDice} className="w-full p-4 bg-purple-700 rounded-lg hover:bg-purple-600 font-bold text-xl transition-colors">
                        Roll {story.requiredRoll.dice}
                    </button>
                )}
              </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {story.choices.map((choice, index) => (
                <button
                  key={index}
                  onClick={() => onAction(choice, null)}
                  className="w-full text-left p-3 bg-gray-700/50 border border-gray-600 rounded-lg hover:bg-purple-800/60 hover:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-colors"
                >
                  <span className="font-semibold text-gray-100">{choice}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GameScreen;