// The looks. Each is one craft, taken seriously: its materials, its colours, the way its lines are made.
import { area, coast, deeper, greens, houses, names, rails, rivers, shores, streets, strips, towns, water, zoom } from './kit.mjs';
import { MATERIALS } from './materials.mjs';
import { PAINTED } from './painted.mjs';

export const LOOKS = [
  {
    id: 'block-print', name: 'Block Print', says: 'Indigo cloth from Rajasthan, printed by hand with carved wooden blocks',
    sea: { deep: '#17305C', by: 0.42, blur: 1.2, bright: 1.25 },
    border: { color: '#7E2C17' },
    layers: [
      towns({ color: '#E9B77C', opacity: zoom(9, 0.42, 14, 0.26) }), ...greens('green', { wood: 1, grass: 0.85, farm: 0.4, park: 1 }), rivers({ color: '#2C4F82' }),
      coast('cloth-edge', { color: '#F3E6CD', wide: [0, 1, 5, 4, 10, 15, 15, 24] }), water(),
      deeper('depth', '#122447', 0.75),
      coast('border', { sheet: 'coast', wide: [8, 4, 10, 6, 15, 13], offset: zoom(8, -2, 10, -3.4, 15, -8), minzoom: 8, opacity: 0.92, cap: 'butt' }),
      coast('coast', { color: '#B8472A', wide: [0, 0.4, 5, 1, 10, 1.6, 15, 2.2] }), shores('shores', { color: '#1F3D6C', wide: [5, 0.4, 14, 1.6] }), strips(),
      ...streets({ lanes: { color: '#D9A05F', opacity: 0.9, by: 0.7 }, roads: { color: '#C4633A', by: 0.8 }, motorways: { color: '#A83A22', marks: { color: '#F7E9CE', dash: [0.01, 3], by: 0.42, minzoom: 9.5 } } }),
      rails({ color: '#1F3D6C', opacity: 0.7 }), houses({ color: '#DB9A66', opacity: 0.8, edge: '#C0724A' }),
      ...names({ ink: '#3A1B12', paper: '#F7ECD9', sea: '#F4E6CC', foam: '#1A3259', land: '#7E2C17' }),
    ],
  },
  {
    id: 'linocut', name: 'Linocut', says: 'One black block cut by hand, and a small red one for the big roads',
    sea: { deep: '#1A171C', by: 0.5, blur: 0.8 },
    border: { color: '#201D22' },
    layers: [
      ...greens('green', { wood: 0.95, grass: 0.6, farm: 0.18, park: 1 }), rivers({ color: '#201D22', wide: [6, 0.6, 10, 1.8, 14, 5] }),
      coast('uncut', { color: '#FAF3E2', wide: [0, 1.6, 5, 5, 10, 12, 15, 18] }), water(),
      deeper('depth', '#141116', 0.9),
      coast('coast', { color: '#201D22', wide: [0, 0.4, 5, 1.1, 10, 2, 15, 3], offset: zoom(0, -0.8, 5, -2.2, 10, -5, 15, -8) }), strips(),
      ...streets({ lanes: { color: '#201D22', by: 0.34, opacity: 0.85 }, roads: { color: '#201D22', by: 0.72 }, motorways: { color: '#D23B22', by: 0.95, casing: { color: '#FAF3E2', more: 3 } } }),
      rails({ color: '#201D22', opacity: 1, wide: 1.6, dash: [1, 1.4] }), houses({ color: '#201D22', opacity: 0.88 }),
      ...names({ ink: '#17151A', paper: '#FAF3E2', sea: '#FAF3E2', foam: '#17151A', land: '#D23B22', caps: true, rim: 2.4 }),
    ],
  },
  {
    id: 'running-stitch', name: 'Running Stitch', says: 'Kantha: old cloth from Bengal, quilted with rows of thread',
    sea: { deep: '#2F6A92', by: 0.35, blur: 0.8 },
    border: { color: '#A4302A' },
    layers: [
      towns({ color: '#E3A98A', opacity: zoom(9, 0.4, 14, 0.25) }), ...greens('green', { wood: 1, grass: 0.8, farm: 0.35, park: 1 }), rivers({ color: '#3D7FA6', dash: [2.6, 1.6] }),
      coast('patch-shadow', { color: '#6B5236', wide: [0, 1, 6, 5, 12, 11], blur: zoom(0, 1, 6, 4, 12, 8), opacity: 0.5 }), water(),
      coast('hem', { color: '#F0E6D3', wide: [0, 0.8, 6, 3, 12, 7, 15, 9], offset: zoom(6, -0.6, 12, -2) }),
      coast('coast', { color: '#C8492F', wide: [0, 0.5, 6, 1.4, 12, 3, 15, 4], dash: [2.6, 1.9], offset: zoom(6, -0.6, 12, -2) }), strips(),
      ...streets({
        lanes: { color: '#A9875C', by: 0.42, dash: [3, 2.4] },
        roads: { color: '#D9713C', by: 0.55, dash: [3, 1.9], shadow: { color: '#5E4326', opacity: 0.35, shift: [0.8, 1.6], dash: [3, 1.9] } },
        motorways: { color: '#B5342B', by: 0.62, dash: [3, 1.6], shadow: { color: '#5E4326', opacity: 0.4, shift: [1, 2], dash: [3, 1.6] } },
      }),
      rails({ color: '#2B3E57', opacity: 0.8, wide: 1.6, dash: [1.4, 1.6] }), houses({ color: '#E6BD98', opacity: 0.85, edge: '#C98F68' }),
      ...names({ ink: '#3B2A22', paper: '#F3E9D6', sea: '#F4F6EF', foam: '#2B5F85', land: '#A4302A' }),
    ],
  },
  {
    id: 'kintsugi', name: 'Kintsugi', says: 'A celadon bowl that broke, mended with gold: the roads are the repairs', finish: 'gloss',
    border: { color: '#8A6420' },
    layers: [
      ...greens('green', { wood: 0.9, grass: 0.6, farm: 0.25, park: 0.95 }), rivers({ color: '#1F3547', wide: [6, 0.5, 10, 1.6, 14, 4.5] }),
      coast('lip', { color: '#1B2A33', wide: [0, 1, 6, 6, 12, 14], blur: zoom(0, 1, 6, 5, 12, 11), opacity: 0.55 }), water(),
      coast('mend-dark', { color: '#5A3D10', wide: [0, 0.7, 6, 2.2, 10, 4.6, 15, 8] }), coast('mend', { sheet: 'gold', wide: [0, 0.6, 6, 1.7, 10, 3.6, 15, 6.4], cap: 'butt' }), shores('shores', { color: '#B98526', wide: [5, 0.5, 14, 2] }), strips(),
      ...streets({
        lanes: { color: '#C9A04A', by: 0.26, opacity: 0.9 }, roads: { color: '#C08D2E', by: 0.45, casing: { color: '#6B5120', more: 1, opacity: 0.55 } },
        motorways: { sheet: 'gold', by: 0.7, casing: { color: '#5A3D10', more: 1.6, opacity: 0.85 }, cap: 'butt' },
      }),
      rails({ color: '#456353', opacity: 0.7 }), houses({ color: '#F1F4E8', opacity: 0.55, edge: '#7F9C8B' }),
      ...names({ ink: '#24392F', paper: '#E6EDDF', sea: '#E9C976', foam: '#0F1824', land: '#5A3D10' }),
    ],
  },
  {
    id: 'woodblock', name: 'Woodblock', says: 'Old Edo: Prussian blue waves, pine green and one vermilion block',
    sea: { deep: '#143B5E', by: 0.35, blur: 0.8 },
    border: { color: '#1E1B22' },
    layers: [
      towns({ color: '#E8A98F', opacity: zoom(9, 0.4, 14, 0.25) }), ...greens('green', { wood: 1, grass: 0.7, farm: 0.3, park: 1 }), rivers({ color: '#2A5E8A' }),
      coast('mist', { color: '#F6ECD4', wide: [0, 1.4, 6, 7, 12, 18], blur: zoom(0, 1, 6, 5, 12, 12) }), water(),
      deeper('deep', '#0F2C49', 0.6),
      coast('coast', { color: '#1E1B22', wide: [0, 0.4, 6, 1, 12, 1.8, 15, 2.2] }), shores('shores', { color: '#1E1B22', wide: [5, 0.3, 14, 1.4] }), strips(),
      ...streets({ lanes: { color: '#B79B6D', by: 0.4 }, roads: { color: '#6B5A4A', by: 0.42 }, motorways: { color: '#CF4A2C', by: 0.62, casing: { color: '#1E1B22', more: 1.1 } } }),
      rails({ color: '#1E1B22', opacity: 0.8 }), houses({ color: '#E2B08D', opacity: 0.85, edge: '#A9785A' }),
      ...names({ ink: '#1E1B22', paper: '#F6ECD4', sea: '#F6ECD4', foam: '#143456', land: '#B23A20' }),
    ],
  },
  {
    id: 'sun-print', name: 'Sun Print', says: 'Cyanotype: seaweed and ferns laid on blue paper and left in the sun',
    border: { color: '#1A4A80' },
    layers: [
      ...greens('green', { wood: 0.85, grass: 0.5, farm: 0.18, park: 0.9 }), rivers({ color: '#1A4A80' }),
      coast('glow', { color: '#F4F6F1', wide: [0, 1.5, 6, 7, 12, 16], blur: zoom(0, 1, 6, 4, 12, 9) }), water(),
      deeper('bleach', '#7FA9CC', 0.5), strips(),
      ...streets({ lanes: { color: '#8FB2CC', by: 0.42 }, roads: { color: '#3E6F9E', by: 0.5 }, motorways: { color: '#103463', by: 0.72 } }),
      rails({ color: '#103463', opacity: 0.7 }), houses({ color: '#A3C1D6', opacity: 0.8, edge: '#6E98B6' }),
      ...names({ ink: '#0C2A50', paper: '#F0F4F2', sea: '#EAF2F4', foam: '#0D2C58' }),
    ],
  },
  {
    id: 'cut-paper', name: 'Cut Paper', says: 'Scissors, bright sheets of paper and a little glue',
    sea: { deep: '#123C82', by: 0.4, blur: 1.6 },
    border: { color: '#C3321E' },
    layers: [
      towns({ sheet: 'town', opacity: zoom(9, 0.7, 14, 0.5) }), ...greens('green', { wood: 1, grass: 0.95, farm: 0.3, park: 1 }), rivers({ color: '#2F6FC4', wide: [6, 0.8, 10, 2.4, 14, 6] }),
      water(), deeper('shade', '#071B40', 0.6),
      coast('white-edge', { color: '#FFF7E4', wide: [0, 0.6, 6, 2, 12, 4.5, 15, 6] }), shores('shores', { color: '#0F2F6B', wide: [5, 0.5, 14, 3], blur: 1, opacity: 0.6, offset: 1 }), strips(),
      ...streets({
        lanes: { color: '#FFFBF0', by: 0.7, shadow: { color: '#8A5A2B', opacity: 0.28, shift: [1, 2], blur: 2 } }, roads: { color: '#FFFBF0', by: 0.95, shadow: { color: '#8A5A2B', opacity: 0.38, shift: [1, 2], blur: 1.5 } },
        motorways: { color: '#E8452E', by: 0.95, shadow: { color: '#5B1D10', opacity: 0.45, shift: [1.2, 2.4], blur: 1.5 } },
      }),
      rails({ color: '#4A3A8C', opacity: 0.9, wide: 2, dash: [2, 1.2] }), area('houses-shadow', 'building', { color: '#5B1D10', opacity: 0.3, minzoom: 14, shift: [2, 3] }), houses({ color: '#F28A4B', opacity: 1 }),
      ...names({ ink: '#1B2350', paper: '#FFF7E4', sea: '#FFFBF0', foam: '#17468F', land: '#C3321E' }),
    ],
  },
  {
    id: 'riso', name: 'Riso', says: 'Three bright inks from an old printing machine, and they never quite line up',
    sea: { deep: '#3E74DC', by: 0.4, blur: 1 },
    border: { color: '#17348F' },
    layers: [
      towns({ sheet: 'town', opacity: zoom(9, 0.6, 14, 0.35) }), ...greens('green', { wood: 1, grass: 0.85, farm: 0.25, park: 1 }), rivers({ color: '#1F5BD8' }),
      water(), coast('slipped', { color: '#FF5478', wide: [0, 0.7, 6, 2, 12, 4, 15, 5.5], shift: [2.4, 1.6], opacity: 0.9 }), coast('coast', { color: '#17348F', wide: [0, 0.5, 6, 1.4, 12, 2.6, 15, 3.4] }), strips(),
      ...streets({ lanes: { color: '#FFB1BF', by: 0.55 }, roads: { color: '#FF5478', by: 0.6 }, motorways: { color: '#17348F', by: 0.6, shadow: { color: '#FF5478', opacity: 0.95, shift: [2.2, 1.8] } } }),
      rails({ color: '#17348F', opacity: 0.9, wide: 1.4 }), area('houses-slipped', 'building', { color: '#FFD23F', minzoom: 14, shift: [2, 2], opacity: 0.95 }), houses({ color: '#FF5478', opacity: 0.72 }),
      ...names({ ink: '#14225E', paper: '#FBF6EA', sea: '#14225E', foam: '#BFE0F7', land: '#D9254C' }),
    ],
  },
  {
    id: 'mandala', name: 'Mandala', says: 'Rings of petals, beads and lace, drawn outwards from the middle',
    sea: { deep: '#062A38', by: 0.5, blur: 1.8, bright: 1.55 },
    border: { color: '#A01E47' },
    layers: [
      towns({ color: '#F2A33A', opacity: zoom(9, 0.26, 14, 0.14) }), ...greens('green', { wood: 1, grass: 0.75, farm: 0.3, park: 1 }), rivers({ color: '#1B6A7C' }),
      coast('paper-edge', { color: '#FBF1DC', wide: [0, 1.2, 6, 5, 12, 13, 15, 18] }), water(),
      deeper('depth', '#041820', 0.85),
      coast('hem', { color: '#0A2E3C', wide: [0, 0.8, 6, 3, 12, 8], offset: zoom(0, 0.3, 6, 1.4, 12, 4) }),
      coast('beads', { color: '#F2A33A', wide: [0, 0.01, 7, 1.6, 12, 4.4, 15, 6], dash: [0.01, 1.9], offset: zoom(7, 1.4, 12, 4) , minzoom: 7 }),
      coast('coast', { color: '#C22F57', wide: [0, 0.5, 6, 1.3, 12, 2.2, 15, 3] }), shores('shores', { color: '#0E3B4B', wide: [5, 0.4, 14, 1.8] }), strips(),
      ...streets({ lanes: { color: '#E0B383', by: 0.45 }, roads: { color: '#D9723B', by: 0.55 }, motorways: { color: '#B8274F', by: 0.75, casing: { color: '#FBF1DC', more: 2 }, marks: { color: '#F9C56A', by: 0.4, dash: [0.01, 2.6], minzoom: 9.5 } } }),
      rails({ color: '#0E3B4B', opacity: 0.75 }), houses({ color: '#EFC39A', opacity: 0.8, edge: '#D59A6C' }),
      ...names({ ink: '#3A1230', paper: '#FDF7EA', sea: '#FDF3DE', foam: '#0A2E3C', land: '#A01E47' }),
    ],
  },
  {
    id: 'mandala-ink', name: 'Mandala Ink', says: 'Drawn with a pen, one petal at a time, by Pooja J. Takudage, on midnight water',
    by: ['https://www.instagram.com/mandalas_by_poojatakudage', 'Mandalas by Pooja J. Takudage'],
    border: { color: '#8A2238' },
    layers: [
      towns({ color: '#E3B98A', opacity: zoom(9, 0.34, 14, 0.2) }), ...greens('green', { wood: 1, grass: 0.75, farm: 0.3, park: 1 }), rivers({ color: '#2B3A78' }),
      coast('paper-edge', { color: '#FFFAEF', wide: [0, 1.2, 6, 5, 12, 12, 15, 16] }), water(), deeper('depth', '#070A20', 0.8),
      coast('coast', { color: '#C2903F', wide: [0, 0.6, 6, 1.5, 12, 2.6, 15, 3.4] }), shores('shores', { color: '#2B3A78', wide: [5, 0.4, 14, 1.6] }), strips(),
      ...streets({ lanes: { color: '#D9BE93', by: 0.5 }, roads: { color: '#B98A45', by: 0.6 }, motorways: { color: '#8A2238', by: 0.75, casing: { color: '#FFFAEF', more: 2 } } }),
      rails({ color: '#2B3A78', opacity: 0.7 }), houses({ color: '#EBCFA6', opacity: 0.8, edge: '#C9A06A' }),
      ...names({ ink: '#2A1230', paper: '#FFFAEF', sea: '#F6E3B8', foam: '#0F1430', land: '#8A2238' }),
    ],
  },
  ...MATERIALS,
  ...PAINTED,
];
