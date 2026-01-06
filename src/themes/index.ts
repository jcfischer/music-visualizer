import type { ColorTheme, ThemeId } from '../types';

export const themes: Record<ThemeId, ColorTheme> = {
  default: {
    id: 'default',
    name: 'Default',
    primary: '#8b5cf6',    // Purple
    secondary: '#06b6d4',  // Cyan
    accent: '#f472b6',     // Pink
    background: '#0f0f23', // Dark blue-black
  },
  neon: {
    id: 'neon',
    name: 'Neon',
    primary: '#00ff00',    // Bright green
    secondary: '#ff00ff',  // Magenta
    accent: '#00ffff',     // Cyan
    background: '#0a0a0a', // Pure black
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset',
    primary: '#ff6b35',    // Orange
    secondary: '#f7c59f',  // Peach
    accent: '#9b2335',     // Deep red
    background: '#1a0f1f', // Dark purple
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean',
    primary: '#0077b6',    // Deep blue
    secondary: '#00b4d8',  // Light blue
    accent: '#90e0ef',     // Pale cyan
    background: '#03045e', // Navy
  },
  monochrome: {
    id: 'monochrome',
    name: 'Monochrome',
    primary: '#ffffff',    // White
    secondary: '#a0a0a0',  // Gray
    accent: '#606060',     // Dark gray
    background: '#0a0a0a', // Black
  },
  fire: {
    id: 'fire',
    name: 'Fire',
    primary: '#ff4500',    // Orange-red
    secondary: '#ffd700',  // Gold
    accent: '#ff6347',     // Tomato
    background: '#1a0500', // Very dark red
  },
};

export function getTheme(id: ThemeId): ColorTheme {
  return themes[id];
}

export function getAllThemes(): ColorTheme[] {
  return Object.values(themes);
}

export function getThemeIds(): ThemeId[] {
  return Object.keys(themes) as ThemeId[];
}
