export enum AppMode {
  HOME = 'HOME',
  SLIDESHOW = 'SLIDESHOW',
  SIMULATION = 'SIMULATION',
  QUIZ = 'QUIZ'
}

export interface Slide {
  id: number;
  title: string;
  content: string;
  visual: 'intro' | 'setup' | 'contract' | 'paradox' | 'resolution' | 'logic_trace_1' | 'logic_trace_2' | 'liar_comparison' | 'godel' | 'conclusion' | 'solution' | 'game_intro' | 'round_1' | 'round_2';
}

export interface ChatMessage {
  role: 'user' | 'model' | 'system';
  content: string;
}

export interface SimulationState {
  crocIntent: 'return' | 'keep' | 'undecided';
  parentGuess: string | null;
  outcome: string | null;
  isParadox: boolean;
}

export interface GameState {
  round: 1 | 2;
  motherScore: number;
  crocScore: number;
  history: GameRound[];
}

export interface GameRound {
  id: number;
  motherGuess: 'return' | 'keep';
  crocIntent: 'return' | 'keep';
  result: 'mother_win' | 'croc_win' | 'paradox' | 'chaos_croc' | 'chaos_logic';
  commentary?: string;
}