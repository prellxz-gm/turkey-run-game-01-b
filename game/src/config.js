// Hide & Gobble — tuning, palette and shared constants.
// One place for every number the rest of the game reads.

export const VIEW = { w: 960, h: 600 };

export const PALETTE = {
  grass: '#7a9b3f',
  grassDark: '#6b8a36',
  dirt: '#b98a4e',
  dirtDark: '#a87a42',
  fence: '#8a5a2b',
  barn: '#a33b2e',
  barnRoof: '#7c2a20',
  hay: '#e8c34a',
  hayDark: '#c9a227',
  bush: '#3f7a2e',
  kitchenFloor: '#d8c9a3',
  kitchenTile: '#cbb98d',
  oven: '#3d3d3d',
  ovenGlow: '#ff7a1a',
  knife: '#dfe6ea',
  turkeyBody: '#8a5a2b',
  turkeyHead: '#e8d8b0',
  turkeyWattle: '#d23b2e',
  farmerShirt: '#4a6fa5',
  farmerHat: '#e8c34a',
  farmerSkin: '#e8b98a',
  coneCalm: 'rgba(255, 214, 64, 0.28)',
  coneSuspicious: 'rgba(255, 150, 30, 0.38)',
  coneChase: 'rgba(230, 40, 30, 0.45)',
  corn: '#ffd21f',
  hudBg: 'rgba(30, 20, 8, 0.78)',
  hudText: '#ffe9a8',
  panel: '#fff3d6',
  panelEdge: '#8a5a2b',
};

export const TUNING = {
  turkeyWalk: 150,
  turkeySprint: 235,
  turkeyRadius: 15,
  staminaMax: 100,
  staminaDrain: 34, // per second while sprinting
  staminaRegen: 22, // per second while walking or hiding
  farmerPatrol: 82,
  farmerSearch: 118,
  farmerChase: 205,
  farmerRadius: 17,
  visionRange: 235,
  visionHalfAngle: 0.62, // radians either side of facing
  searchTime: 2.6, // seconds the farmer hunts the last-seen spot
  catchDistance: 26,
  lives: 3,
  decoys: 3,
  cornNeeded: 3,
  ovenHurtPerSecond: 0.55, // lives lost per second standing in the oven glow
  knifeSpeed: 150,
  knifeRadius: 13,
  knifeTouchCooldown: 1.2,
  respawnInvulnerable: 2.0,
};

export const STAGES = { TITLE: 'title', PLAY: 'play', CAUGHT: 'caught', ESCAPED: 'escaped' };

export const BEST_KEY = 'hide-and-gobble-best';
