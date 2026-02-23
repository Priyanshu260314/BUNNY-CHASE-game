import { BunnyBreed, BunnyColor } from './types';

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 500;
export const GRAVITY = 0.6;
export const JUMP_FORCE = -12;
export const MOVE_SPEED = 5;
export const GROUND_HEIGHT = 60;

export const COLORS = {
  SKY: '#87CEEB',
  GRASS: '#4CAF50',
  BUNNY: '#FFFFFF',
  BUNNY_EARS: '#FFC0CB',
  CARROT_SMALL: '#FF9800',
  CARROT_BIG: '#F44336',
  FOX: '#E64A19',
  SPIKE: '#546E7A',
};

export const DIFFICULTY_SETTINGS = {
  EASY: { scrollSpeed: 2, spawnRate: 0.015, obstacleRate: 0.005 },
  MEDIUM: { scrollSpeed: 4, spawnRate: 0.02, obstacleRate: 0.01 },
  HARD: { scrollSpeed: 6, spawnRate: 0.03, obstacleRate: 0.02 },
};

export const BUNNY_BREEDS: BunnyBreed[] = [
  { 
    id: 'holland_lop', 
    name: 'Holland Lop', 
    earSize: 0.8, 
    bodySize: 1.1,
    image: 'https://picsum.photos/seed/bunny-lop/200/200'
  },
  { 
    id: 'netherland_dwarf', 
    name: 'Netherland Dwarf', 
    earSize: 0.6, 
    bodySize: 0.9,
    image: 'https://picsum.photos/seed/bunny-dwarf/200/200'
  },
  { 
    id: 'flemish_giant', 
    name: 'Flemish Giant', 
    earSize: 1.2, 
    bodySize: 1.3,
    image: 'https://picsum.photos/seed/bunny-giant/200/200'
  },
];

export const BUNNY_COLORS: BunnyColor[] = [
  { id: 'white', name: 'Snow White', primary: '#FFFFFF', secondary: '#FFC0CB' },
  { id: 'brown', name: 'Cocoa Brown', primary: '#8B4513', secondary: '#D2B48C' },
  { id: 'gray', name: 'Silver Gray', primary: '#A9A9A9', secondary: '#D3D3D3' },
  { id: 'black', name: 'Midnight Black', primary: '#2F4F4F', secondary: '#708090' },
  { id: 'cream', name: 'Creamy Vanilla', primary: '#FFFDD0', secondary: '#F5F5DC' },
  { id: 'ginger', name: 'Ginger Snap', primary: '#CD7F32', secondary: '#E9967A' },
  { id: 'blue', name: 'Slate Blue', primary: '#4682B4', secondary: '#B0C4DE' },
  { id: 'lilac', name: 'Lilac Mist', primary: '#C8A2C8', secondary: '#E6E6FA' },
  { id: 'cinnamon', name: 'Cinnamon', primary: '#D2691E', secondary: '#F4A460' },
];
