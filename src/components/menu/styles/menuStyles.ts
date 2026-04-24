export type MenuStyle = 'elegant' | 'modern' | 'fastfood' | 'classic' | 'grid';

export interface MenuStyleConfig {
  id: MenuStyle;
  name: string;
  description: string;
  preview: string; // emoji or icon name
  colors: {
    bg: string;
    header: string;
    accent: string;
    text: string;
  };
}

export const MENU_STYLES: MenuStyleConfig[] = [
  {
    id: 'elegant',
    name: 'Elegante',
    description: 'Minimalista, oscuro y sofisticado',
    preview: '🖤',
    colors: { bg: '#f5f5f5', header: '#1a1a1a', accent: '#1a1a1a', text: '#1a1a1a' },
  },
  {
    id: 'modern',
    name: 'Moderno',
    description: 'Cards con colores y sombras',
    preview: '🟦',
    colors: { bg: '#f0f4ff', header: '#2563eb', accent: '#2563eb', text: '#1e293b' },
  },
  {
    id: 'fastfood',
    name: 'Fast Food',
    description: 'Colorido, energético y llamativo',
    preview: '🍔',
    colors: { bg: '#fff7ed', header: '#ea580c', accent: '#facc15', text: '#1c1917' },
  },
  {
    id: 'classic',
    name: 'Carta Clásica',
    description: 'Papel envejecido, tipografía serif',
    preview: '📜',
    colors: { bg: '#fdf8f0', header: '#5c3d1e', accent: '#8b5e3c', text: '#3d2b1a' },
  },
  {
    id: 'grid',
    name: 'Galería',
    description: 'Imágenes grandes en grilla visual',
    preview: '🖼️',
    colors: { bg: '#0f0f0f', header: '#0f0f0f', accent: '#e11d48', text: '#ffffff' },
  },
];
