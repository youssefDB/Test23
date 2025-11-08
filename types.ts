
export type GameState = 'cover' | 'playing' | 'loading' | 'error';

export interface CoverData {
  title: string;
  description: string;
  image_prompt: string;
}

export interface Chapter {
  title: string;
  scene: string;
  dialogue: string | null;
  image_prompt: string;
  choices: string[];
  isFinal?: boolean;
}
