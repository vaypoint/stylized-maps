// Metal, glass, clay and lorry paint. `finish` names the light that belongs to a look (see effects/finish.js); the map is
// complete without it.
import { coast, deeper, greens, houses, names, rails, rivers, shores, streets, strips, towns, water, zoom } from './kit.mjs';

export const MATERIALS = [
  {
    id: 'bidri', name: 'Bidri', says: 'Silver hammered into blackened metal, the way it is done in Bidar', finish: 'metal',
    border: { color: '#D5DBDF' },
    layers: [
      ...greens('green', { wood: 0.75, grass: 0.4, farm: 0.12, park: 0.8 }), rivers({ color: '#B4BCC3' }),
      water(), coast('cut', { color: '#08090B', wide: [0, 1, 6, 4, 12, 9, 15, 12], blur: zoom(0, 0.5, 6, 2, 12, 5) }), coast('coast', { sheet: 'silver', wide: [0, 0.5, 6, 1.4, 12, 3, 15, 4.5], cap: 'butt' }), shores('shores', { color: '#08090B', wide: [5, 0.5, 14, 2.4] }), strips(),
      ...streets({ lanes: { color: '#8F979E', by: 0.3, opacity: 0.85 }, roads: { color: '#C9D0D5', by: 0.42 }, motorways: { sheet: 'silver', by: 0.66, casing: { color: '#08090B', more: 2 }, cap: 'butt' } }),
      rails({ color: '#D5DBDF', opacity: 0.75 }), houses({ color: '#4A5058', opacity: 0.8, edge: '#1B1D22' }),
      ...names({ ink: '#F2F5F6', paper: '#16181C', sea: '#16181C', foam: '#DDE2E6', land: '#F2F5F6', caps: true }),
    ],
  },
  {
    id: 'old-copper', name: 'Old Copper', says: 'A beaten copper sheet, and the green that the sea air makes of it', finish: 'metal',
    border: { color: '#3B180A' },
    layers: [
      ...greens('green', { wood: 0.95, grass: 0.6, farm: 0.25, park: 1 }), rivers({ color: '#3E8A79' }),
      coast('worn', { color: '#5E2A14', wide: [0, 1, 6, 6, 12, 15], blur: zoom(0, 1, 6, 5, 12, 12), opacity: 0.7 }), water(),
      coast('coast', { sheet: 'bright', wide: [0, 0.6, 6, 1.6, 12, 3.4, 15, 5], cap: 'butt' }), shores('shores', { color: '#5E2A14', wide: [5, 0.5, 14, 2] }), strips(),
      ...streets({ lanes: { color: '#FFD9B0', by: 0.28, opacity: 0.75 }, roads: { color: '#FFE0BD', by: 0.42, casing: { color: '#7A3B1D', more: 1.2, opacity: 0.7 } }, motorways: { sheet: 'bright', by: 0.72, casing: { color: '#4A1F0D', more: 2, opacity: 0.9 }, cap: 'butt' } }),
      rails({ color: '#3B180A', opacity: 0.8 }), houses({ color: '#8A4322', opacity: 0.6, edge: '#5E2A14' }),
      ...names({ ink: '#32140A', paper: '#F6C79C', sea: '#EAF7EE', foam: '#1F5751', land: '#32140A' }),
    ],
  },
  {
    id: 'boiled-sweets', name: 'Boiled Sweets', says: 'Poured sugar, clear and very loud', finish: 'gloss',
    border: { color: '#7A1FBF' },
    layers: [
      towns({ sheet: 'town', opacity: zoom(9, 0.75, 14, 0.55) }), ...greens('green', { wood: 1, grass: 0.9, farm: 0.35, park: 1 }), rivers({ color: '#5F24E6', wide: [6, 0.8, 10, 2.2, 14, 6] }),
      water(), deeper('rim-dark', '#2F0A96', 0.7), coast('rim', { color: '#FFF2FA', wide: [0, 0.6, 6, 2, 12, 4, 15, 6] }), strips(),
      ...streets({ lanes: { color: '#FFE0F0', by: 0.6 }, roads: { color: '#FFFFFF', by: 0.75, casing: { color: '#E23A92', more: 1.6, opacity: 0.7 } }, motorways: { color: '#FFE13D', by: 0.85, casing: { color: '#C21F7A', more: 2.6 }, marks: { color: '#FFFFFF', by: 0.25, opacity: 0.9, shift: [-0.6, -0.8] } } }),
      rails({ color: '#5F24E6', opacity: 0.8, wide: 1.8 }), houses({ color: '#FF5FA8', opacity: 0.85, edge: '#D92C86' }),
      ...names({ ink: '#3A0A5E', paper: '#FFE9F5', sea: '#FFFFFF', foam: '#4A15C9', land: '#B3106B' }),
    ],
  },
  {
    id: 'soft-clay', name: 'Soft Clay', says: 'Matt and quiet: clay pressed flat with the thumb', finish: 'matt',
    border: { color: '#8A4B33' },
    layers: [
      towns({ sheet: 'town', opacity: zoom(9, 0.6, 14, 0.45) }), ...greens('green', { wood: 1, grass: 0.8, farm: 0.3, park: 1 }), rivers({ color: '#8FB0B3', wide: [6, 0.8, 10, 2.2, 14, 6] }),
      water(), deeper('step', '#4B6669', 0.55), coast('lip', { color: '#FBF4EA', wide: [0, 0.5, 6, 1.6, 12, 3.2, 15, 4.5], blur: 0.8 }), shores('shores', { color: '#5F7C7F', wide: [5, 0.6, 14, 4], blur: 2, offset: 1.4, opacity: 0.6 }), strips(),
      ...streets({ lanes: { color: '#FBF5EC', by: 0.55, shadow: { color: '#8A6A50', opacity: 0.2, shift: [0.6, 1.4], blur: 2 } }, roads: { color: '#FDF8F1', by: 0.75, shadow: { color: '#8A6A50', opacity: 0.32, shift: [0.8, 1.8], blur: 2 } }, motorways: { color: '#C9785B', by: 0.8, shadow: { color: '#6B4634', opacity: 0.4, shift: [1, 2], blur: 2 } } }),
      rails({ color: '#7A6A60', opacity: 0.6 }), houses({ color: '#E3BFA6', opacity: 0.95, edge: '#CFA48A' }),
      ...names({ ink: '#4A3B33', paper: '#F5EADD', sea: '#F4FAF9', foam: '#6B8E92', land: '#8A4B33' }),
    ],
  },
  {
    id: 'lorry-art', name: 'Lorry Art', says: 'Hot pink, turquoise and sunflower yellow, from the painted trucks of India\'s highways',
    border: { color: '#C4005F' },
    sea: { deep: '#066C86', by: 0.42, blur: 1.4, bright: 1.35 },
    layers: [
      towns({ sheet: 'town', opacity: zoom(9, 0.7, 14, 0.4) }), ...greens('green', { wood: 1, grass: 0.8, farm: 0.25, park: 1 }), rivers({ color: '#0AA6B4', wide: [6, 0.8, 10, 2.4, 14, 6] }),
      water(), deeper('depth', '#064A5E', 0.7),
      coast('frill', { sheet: 'coast', wide: [7, 5, 10, 9, 15, 15], offset: zoom(7, 2.5, 10, 4.5, 15, 7.5), minzoom: 7, cap: 'butt' }), coast('coast', { color: '#FFFFFF', wide: [0, 0.6, 6, 1.8, 12, 3.4, 15, 5] }), shores('shores', { color: '#0B4F8A', wide: [5, 0.5, 14, 2.4] }), strips(),
      ...streets({ lanes: { color: '#FFF3C4', by: 0.62 }, roads: { color: '#F0267F', by: 0.62 }, motorways: { color: '#D81324', by: 0.95, casing: { color: '#FFFFFF', more: 2.6 }, marks: { color: '#FFFFFF', by: 0.26, dash: [2.4, 2], minzoom: 9.5, cap: 'butt' } } }),
      rails({ color: '#0B4F8A', opacity: 1, wide: 2 }), houses({ color: '#FF7A1A', opacity: 0.9, edge: '#D81324' }),
      ...names({ ink: '#2A0F52', paper: '#FFF6D6', sea: '#FFFFFF', foam: '#0B4F8A', land: '#C4005F', caps: true, rim: 2.4 }),
    ],
  },
];
