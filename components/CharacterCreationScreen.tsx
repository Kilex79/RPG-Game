
import React, { useState, useMemo } from 'react';
import type { Language, Attribute, AttributeSet } from '../types';
import { ATTRIBUTES } from '../types';

interface CharacterCreationScreenProps {
  introduction: string;
  classes: string[];
  races: string[];
  onFinalize: (name: string, characterClass: string, race: string, gender: string, attributes: AttributeSet) => void;
  language: Language;
}

interface RolledScore {
    id: number;
    value: number;
}

const GENDERS = {
    en: ['Male', 'Female', 'Non-binary'],
    es: ['Masculino', 'Femenino', 'No binario']
};

const translations = {
  en: {
    title: "Create Your Hero",
    nameLabel: "Character Name",
    namePlaceholder: "Enter your name...",
    genderLabel: "Choose Your Gender",
    classLabel: "Choose Your Class",
    raceLabel: "Choose Your Race",
    selectRacePlaceholder: "Select a race...",
    attributesLabel: "Roll for Attributes",
    rollButton: "Roll Stats (4d6 drop lowest)",
    assignPrompt: "Assign these scores to your attributes below.",
    finalizeButton: "Begin Adventure",
    unassigned: "Unassigned Scores",
  },
  es: {
    title: "Crea Tu Héroe",
    nameLabel: "Nombre del Personaje",
    namePlaceholder: "Escribe tu nombre...",
    genderLabel: "Elige Tu Género",
    classLabel: "Elige Tu Clase",
    raceLabel: "Elige Tu Raza",
    selectRacePlaceholder: "Selecciona una raza...",
    attributesLabel: "Tira por Atributos",
    rollButton: "Tirar Atributos (4d6, descarta el menor)",
    assignPrompt: "Asigna estas puntuaciones a tus atributos abajo.",
    finalizeButton: "Comenzar Aventura",
    unassigned: "Puntuaciones sin asignar",
  }
};

const rollStat = (): number => {
    const rolls = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6) + 1);
    rolls.sort((a, b) => a - b);
    rolls.shift(); // Remove the lowest
    return rolls.reduce((sum, val) => sum + val, 0);
};

const CharacterCreationScreen: React.FC<CharacterCreationScreenProps> = ({ introduction, classes, races, onFinalize, language }) => {
    const [name, setName] = useState('');
    const [selectedClass, setSelectedClass] = useState<string>('');
    const [selectedRace, setSelectedRace] = useState<string>('');
    const [selectedGender, setSelectedGender] = useState<string>('');
    const [rolledScores, setRolledScores] = useState<RolledScore[]>([]);
    const [assignments, setAssignments] = useState<Partial<Record<Attribute, number>>>({});
    
    const t = translations[language];
    const genderOptions = GENDERS[language];

    const assignedScoreIds = useMemo(() => new Set(Object.values(assignments)), [assignments]);
    const unassignedScores = useMemo(() => rolledScores.filter(s => !assignedScoreIds.has(s.id)), [rolledScores, assignedScoreIds]);

    const handleRoll = () => {
        setRolledScores(Array.from({ length: 6 }, (_, i) => ({ id: i, value: rollStat() })));
        setAssignments({});
    };

    const handleAssign = (attribute: Attribute, score: RolledScore) => {
        const newAssignments = { ...assignments };
        
        // Find if any other attribute has this score's ID and remove it
        for (const key in newAssignments) {
            if (newAssignments[key as Attribute] === score.id) {
                delete newAssignments[key as Attribute];
            }
        }
        
        setAssignments({ ...newAssignments, [attribute]: score.id });
    };

    const handleFinalize = () => {
        const finalAttributes: AttributeSet = ATTRIBUTES.reduce((acc, attr) => {
            const scoreId = assignments[attr];
            const score = rolledScores.find(s => s.id === scoreId)?.value ?? 0;
            acc[attr] = score;
            return acc;
        }, {} as AttributeSet);
        onFinalize(name, selectedClass, selectedRace, selectedGender, finalAttributes);
    };

    const isReady = name && selectedClass && selectedRace && selectedGender && Object.keys(assignments).length === 6;

    return (
        <div className="p-8">
            <h2 className="font-medieval text-4xl text-amber-300 mb-4 text-center">{t.title}</h2>
            <p className="text-gray-300 mb-8 text-lg text-center max-w-3xl mx-auto">{introduction}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                {/* Left Side: Name, Gender, Class, Race */}
                <div className="space-y-6">
                    <div>
                        <label htmlFor="char-name" className="block font-medieval text-xl text-amber-200 mb-2">{t.nameLabel}</label>
                        <input id="char-name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={t.namePlaceholder} className="w-full bg-gray-900/50 border border-gray-600 rounded px-4 py-3 focus:ring-purple-500 focus:border-purple-500"/>
                    </div>
                     <div>
                        <h3 className="block font-medieval text-xl text-amber-200 mb-2">{t.genderLabel}</h3>
                        <div className="grid grid-cols-3 gap-2">
                            {genderOptions.map(g => (
                                <button key={g} onClick={() => setSelectedGender(g)} className={`p-3 border rounded transition-colors text-center ${selectedGender === g ? 'bg-purple-700 border-purple-500' : 'bg-gray-700 border-gray-600 hover:bg-gray-600'}`}>
                                    {g}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <h3 className="block font-medieval text-xl text-amber-200 mb-2">{t.classLabel}</h3>
                        <div className="grid grid-cols-2 gap-2">
                            {classes.map(c => (
                                <button key={c} onClick={() => setSelectedClass(c)} className={`p-3 border rounded transition-colors text-center ${selectedClass === c ? 'bg-purple-700 border-purple-500' : 'bg-gray-700 border-gray-600 hover:bg-gray-600'}`}>
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>
                     <div>
                        <label htmlFor="char-race" className="block font-medieval text-xl text-amber-200 mb-2">{t.raceLabel}</label>
                         <select
                            id="char-race"
                            value={selectedRace}
                            onChange={(e) => setSelectedRace(e.target.value)}
                            className="w-full bg-gray-900/50 border border-gray-600 rounded px-4 py-3 focus:ring-purple-500 focus:border-purple-500"
                        >
                            <option value="" disabled>{t.selectRacePlaceholder}</option>
                            {races.map(r => (
                                <option key={r} value={r}>{r}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Right Side: Attributes */}
                <div className="space-y-4">
                     <h3 className="block font-medieval text-xl text-amber-200 mb-2">{t.attributesLabel}</h3>
                     <button onClick={handleRoll} className="w-full p-2 bg-gray-700 border border-gray-600 rounded hover:bg-gray-600">{t.rollButton}</button>
                     {rolledScores.length > 0 && (
                         <div className="bg-gray-900/50 p-4 rounded">
                            <h4 className="font-semibold text-center mb-2 text-amber-100">{t.unassigned}</h4>
                            <div className="flex justify-center gap-2 flex-wrap">
                                {unassignedScores.map((score) => <span key={score.id} className="px-3 py-1 bg-gray-600 rounded-full text-lg font-mono">{score.value}</span>)}
                            </div>
                            <p className="text-center text-sm text-gray-400 mt-3">{t.assignPrompt}</p>
                         </div>
                     )}
                     <div className="space-y-3">
                        {ATTRIBUTES.map(attr => (
                            <div key={attr} className="bg-gray-700/50 p-3 rounded">
                                <span className="capitalize font-bold text-lg block mb-2">{attr}</span>
                                <div className="grid grid-cols-6 gap-1.5">
                                    {rolledScores.map((score) => (
                                        <button 
                                            key={score.id} 
                                            onClick={() => handleAssign(attr, score)} 
                                            disabled={assignedScoreIds.has(score.id) && assignments[attr] !== score.id} 
                                            className={`w-full aspect-square font-mono text-base rounded transition-colors flex items-center justify-center ${assignments[attr] === score.id ? 'bg-purple-600' : 'bg-gray-600 hover:bg-gray-500 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed'}`}
                                        >
                                            {score.value}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                     </div>
                </div>

                {/* Finalize Button - Spans both columns at the bottom */}
                <div className="md:col-span-2 mt-4">
                    <button onClick={handleFinalize} disabled={!isReady} className="w-full px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-700 rounded-lg shadow-lg transform transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-500/50 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed disabled:scale-100">
                        {t.finalizeButton}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CharacterCreationScreen;
