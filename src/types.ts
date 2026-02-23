export interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

export interface Bunny extends GameObject {
  vx: number;
  vy: number;
  isGrounded: boolean;
  jumpCount: number;
  direction: 'left' | 'right';
  frame: number;
}

export type CarrotType = 'small' | 'big';

export interface Carrot extends GameObject {
  type: CarrotType;
  points: number;
  id: string;
}

export interface Obstacle extends GameObject {
  type: 'fox' | 'spike';
  vx: number;
  id: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

export interface FloatingScore {
  x: number;
  y: number;
  value: number;
  life: number;
  id: string;
}

export type GameState = 'START' | 'READY' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface BunnyBreed {
  id: string;
  name: string;
  earSize: number;
  bodySize: number;
  image: string;
}

export interface HighScore {
  name: string;
  score: number;
  date: string;
}

export interface BunnyColor {
  id: string;
  name: string;
  primary: string;
  secondary: string;
}
