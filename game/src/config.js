// Tide Ledger — shared constants: the pier, the day, the fish, the shop.
// Everything the other modules agree on lives here so names stay consistent.

export const VIEW = { width: 1280, height: 720 };
export const SURFACE_Y = 428;          // where sky meets water
export const PIER_DECK_Y = 420;        // top of the wooden pier
export const ANGLER_X = 238;           // where the fisher stands
export const DAY_SECONDS = 90;         // one fishing day
export const CAST_MIN_X = 470;         // nearest a bobber may land
export const CAST_MAX_X = 1190;        // farthest a bobber may land

/** Depth zones by landing spot: farther casts reach rarer, stronger fish. */
export const ZONES = [
  { id: 'shallows', name: 'Shallows', untilX: 700, colour: '#7fd4c1' },
  { id: 'channel', name: 'Channel', untilX: 960, colour: '#4fb3d9' },
  { id: 'deep', name: 'Deep Water', untilX: CAST_MAX_X + 1, colour: '#7b8fe8' },
];

export function zoneForX(x) {
  return ZONES.find((zone) => x < zone.untilX) ?? ZONES[ZONES.length - 1];
}

/**
 * The eight species of the bay. `zones` weights how likely each is per zone,
 * `fight` scales the reel battle, `value` is coins per kilogram, and the
 * palette/pattern fields drive the hand-drawn fish art.
 */
export const SPECIES = [
  { id: 'sardine', name: 'Silver Sardine', rarity: 'Common', rarityRank: 0,
    zones: { shallows: 34, channel: 14, deep: 3 }, minKg: 0.2, maxKg: 0.7,
    value: 8, fight: 0.55, length: 54, pattern: 'plain',
    body: '#b9d6e2', belly: '#eef7fa', fin: '#7fa8bd', stripe: '#8fb8cc' },
  { id: 'mackerel', name: 'Striped Mackerel', rarity: 'Common', rarityRank: 0,
    zones: { shallows: 24, channel: 26, deep: 8 }, minKg: 0.5, maxKg: 1.6,
    value: 11, fight: 0.8, length: 72, pattern: 'stripes',
    body: '#3e8fa8', belly: '#dff2f2', fin: '#2b6d84', stripe: '#174c63' },
  { id: 'bass', name: 'Harbour Bass', rarity: 'Uncommon', rarityRank: 1,
    zones: { shallows: 14, channel: 26, deep: 14 }, minKg: 1.0, maxKg: 3.4,
    value: 15, fight: 1.05, length: 92, pattern: 'band',
    body: '#5d7d5a', belly: '#e8ecd2', fin: '#425c40', stripe: '#33482f' },
  { id: 'snapper', name: 'Ember Snapper', rarity: 'Uncommon', rarityRank: 1,
    zones: { shallows: 8, channel: 18, deep: 16 }, minKg: 1.2, maxKg: 4.2,
    value: 19, fight: 1.15, length: 98, pattern: 'spots',
    body: '#d96a4e', belly: '#fbe3cf', fin: '#b04a33', stripe: '#8f3524' },
  { id: 'trout', name: 'Coral Trout', rarity: 'Rare', rarityRank: 2,
    zones: { shallows: 3, channel: 9, deep: 12 }, minKg: 1.8, maxKg: 5.5,
    value: 27, fight: 1.35, length: 112, pattern: 'spots',
    body: '#c94f7c', belly: '#f9dce8', fin: '#9c3560', stripe: '#7e2a4e' },
  { id: 'eel', name: 'Moon Eel', rarity: 'Rare', rarityRank: 2,
    zones: { shallows: 1, channel: 5, deep: 9 }, minKg: 1.5, maxKg: 4.8,
    value: 34, fight: 1.5, length: 150, pattern: 'eel',
    body: '#4a5aa8', belly: '#cdd6ff', fin: '#33407e', stripe: '#aebfff' },
  { id: 'koi', name: 'Golden Koi', rarity: 'Epic', rarityRank: 3,
    zones: { shallows: 1, channel: 2, deep: 4 }, minKg: 2.5, maxKg: 7.0,
    value: 58, fight: 1.6, length: 122, pattern: 'koi',
    body: '#f2a93b', belly: '#fff0cf', fin: '#d97f1e', stripe: '#ffffff' },
  { id: 'sturgeon', name: 'Ancient Sturgeon', rarity: 'Legendary', rarityRank: 4,
    zones: { shallows: 0, channel: 1, deep: 2.5 }, minKg: 6.0, maxKg: 14.0,
    value: 88, fight: 2.0, length: 168, pattern: 'armour',
    body: '#6b6f7d', belly: '#d8dbe2', fin: '#4c505c', stripe: '#3c404a' },
];

export const RARITY_COLOURS = ['#b9d6e2', '#7fd4a8', '#5fb8e8', '#c792ff', '#ffd34d'];

/** Shop upgrades: three tracks, three levels each, bought with catch coins. */
export const UPGRADES = [
  { id: 'rod', name: 'Carbon Rod', icon: 'rod', costs: [95, 235, 445],
    blurb: 'Reels fish in faster', levels: ['Bamboo rod', 'Carbon rod', 'Pro carbon rod', 'Tournament rod'] },
  { id: 'line', name: 'Braided Line', icon: 'line', costs: [80, 205, 395],
    blurb: 'Tension rises more slowly', levels: ['Twine line', 'Braided line', 'Pro braid', 'Titanium braid'] },
  { id: 'lure', name: 'Glow Lure', icon: 'lure', costs: [85, 220, 420],
    blurb: 'Bites sooner, rarer fish', levels: ['Plain worm', 'Glow lure', 'Prism lure', 'Moon lure'] },
];

export const PHASES = {
  TITLE: 'title', AIM: 'aim', CHARGE: 'charge', CAST: 'cast', WAIT: 'wait',
  BITE: 'bite', REEL: 'reel', CAUGHT: 'caught', SHOP: 'shop', OVER: 'over',
};
