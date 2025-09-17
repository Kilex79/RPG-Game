export type Language = 'en' | 'es';
export type Aesthetic = 'fantasy' | 'anime' | 'hyperrealistic';

// == CHARACTER RELATED TYPES == //
export const ATTRIBUTES = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma'] as const;
export type Attribute = typeof ATTRIBUTES[number];
export type AttributeSet = Record<Attribute, number>;

export interface NPC {
    affect: number; // e.g., -100 to 100
    status: string; // e.g., "Friendly", "Hostile", "Neutral"
}

export interface Character {
    name: string;
    gender: string;
    race: string;
    level: number;
    xp: number;
    hp: {
        current: number;
        max: number;
    };
    class: string;
    attributes: AttributeSet;
    skills: string[];
    abilities: string[];
    inventory: string[];
    npcRelations: Record<string, NPC>;
}

// == GAME STATE & FLOW TYPES == //
export type GameStage = 'start' | 'character_creation' | 'gameplay' | 'game_over';

export interface GameSettings {
  language: Language;
  aesthetic: Aesthetic;
}

export interface StoryStep {
  narrative: string;
  choices: string[];
  requiredRoll: {
      reason: string;
      dice: string; // e.g., "1d20+3"
      skill: string;
  } | null;
  updates: {
      player?: Partial<Character>;
      xp_earned?: number;
      new_items?: string[];
      removed_items?: string[];
      npc_updates?: { name: string; affect: number; status: string }[];
  } | null;
  isGameOver: boolean;
  gameOverMessage: string;
}

export interface GameState {
  id: string;
  lastSaved: number;
  gameStage: GameStage;
  settings: GameSettings | null;
  character: Character | null;
  story: StoryStep | null;
  setting: string; // e.g., "Medieval Fantasy", "Cyberpunk"
  imageBase64: string | null;
  mimeType: string | null;
  storyHistory: string[];
}

export interface ImageResult {
    imageBase64: string;
    mimeType: string;
}

// == API RESPONSE TYPES == //
export interface InitialSetupPayload {
    setting: string;
    introduction: string;
    classes: string[];
    races: string[];
}

export interface CharacterFinalizedPayload {
    character: Character;
    story: StoryStep;
}