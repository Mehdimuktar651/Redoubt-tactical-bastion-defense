import {
  DifficultyDefinition,
  DifficultyId,
  EnemySpec,
  EnemyType,
  PowerId,
  PowerSpec,
  SectorDefinition,
  SectorId,
  TurretSpec,
  TurretType,
  WaveSpawnGroup,
} from './types';

export const ARENA_WIDTH = 960;
export const ARENA_HEIGHT = 600;

export const DIFFICULTIES: Record<DifficultyId, DifficultyDefinition> = {
  frontier: {
    id: 'frontier',
    name: 'Frontier',
    wavesCount: 8,
    hpMultiplier: 1.0,
    speedMultiplier: 1.0,
    startingScrapBonus: 40,
    summary: '8 waves · Balanced economy and steady pacing',
  },
  citadel: {
    id: 'citadel',
    name: 'Citadel',
    wavesCount: 10,
    hpMultiplier: 1.28,
    speedMultiplier: 1.1,
    startingScrapBonus: 0,
    summary: '10 waves · Reinforced armor and tight scrap',
  },
  endless: {
    id: 'endless',
    name: 'Endless',
    wavesCount: null,
    hpMultiplier: 1.05,
    speedMultiplier: 1.04,
    startingScrapBonus: 60,
    summary: 'Infinite waves · Escalating siege pressure',
  },
};

export const SECTORS: Record<SectorId, SectorDefinition> = {
  canyon: {
    id: 'canyon',
    name: 'Canyon Approach',
    subtitle: 'Sector 01 · Dual Bend Corridor',
    description:
      'A winding slate ravine funneling raiders across two central hairpin turns before the final bridge to the Beacon.',
    startingScrap: 230,
    maxHull: 20,
    waypoints: [
      { x: -24, y: 140 },
      { x: 250, y: 140 },
      { x: 250, y: 420 },
      { x: 520, y: 420 },
      { x: 520, y: 170 },
      { x: 770, y: 170 },
      { x: 770, y: 360 },
      { x: 895, y: 360 },
    ],
    pads: [
      { id: 'c1', x: 140, y: 225 },
      { id: 'c2', x: 160, y: 345 },
      { id: 'c3', x: 345, y: 210 },
      { id: 'c4', x: 345, y: 335 },
      { id: 'c5', x: 390, y: 505 },
      { id: 'c6', x: 615, y: 265 },
      { id: 'c7', x: 615, y: 385 },
      { id: 'c8', x: 430, y: 90 },
      { id: 'c9', x: 685, y: 90 },
      { id: 'c10', x: 855, y: 245 },
      { id: 'c11', x: 685, y: 480 },
    ],
    ridges: [
      [
        { x: 0, y: 0 },
        { x: 350, y: 0 },
        { x: 310, y: 60 },
        { x: 0, y: 60 },
      ],
      [
        { x: 595, y: 540 },
        { x: 960, y: 540 },
        { x: 960, y: 600 },
        { x: 550, y: 600 },
      ],
    ],
  },
  switchback: {
    id: 'switchback',
    name: 'Twin Switchbacks',
    subtitle: 'Sector 02 · High-Altitude Terraces',
    description:
      'Long elevated switchbacks reward interlocking mortar fields and cryo slow zones across narrow ridge crossings.',
    startingScrap: 250,
    maxHull: 20,
    waypoints: [
      { x: -24, y: 480 },
      { x: 200, y: 480 },
      { x: 200, y: 120 },
      { x: 455, y: 120 },
      { x: 455, y: 470 },
      { x: 705, y: 470 },
      { x: 705, y: 180 },
      { x: 895, y: 180 },
    ],
    pads: [
      { id: 's1', x: 110, y: 390 },
      { id: 's2', x: 110, y: 210 },
      { id: 's3', x: 295, y: 205 },
      { id: 's4', x: 295, y: 390 },
      { id: 's5', x: 365, y: 295 },
      { id: 's6', x: 550, y: 210 },
      { id: 's7', x: 550, y: 380 },
      { id: 's8', x: 615, y: 120 },
      { id: 's9', x: 795, y: 280 },
      { id: 's10', x: 795, y: 440 },
      { id: 's11', x: 330, y: 45 },
    ],
    ridges: [
      [
        { x: 0, y: 0 },
        { x: 140, y: 0 },
        { x: 90, y: 110 },
        { x: 0, y: 110 },
      ],
      [
        { x: 820, y: 500 },
        { x: 960, y: 500 },
        { x: 960, y: 600 },
        { x: 770, y: 600 },
      ],
    ],
  },
  citadel_gate: {
    id: 'citadel_gate',
    name: 'Inner Gatehouse',
    subtitle: 'Sector 03 · Spiral Perimeter',
    description:
      'Raiders sweep around an outer perimeter trench before turning inward straight toward the Meridian Beacon core.',
    startingScrap: 270,
    maxHull: 20,
    waypoints: [
      { x: 110, y: -24 },
      { x: 110, y: 490 },
      { x: 820, y: 490 },
      { x: 820, y: 120 },
      { x: 320, y: 120 },
      { x: 320, y: 325 },
      { x: 610, y: 325 },
    ],
    pads: [
      { id: 'g1', x: 205, y: 130 },
      { id: 'g2', x: 205, y: 280 },
      { id: 'g3', x: 205, y: 405 },
      { id: 'g4', x: 420, y: 405 },
      { id: 'g5', x: 560, y: 405 },
      { id: 'g6', x: 725, y: 405 },
      { id: 'g7', x: 725, y: 225 },
      { id: 'g8', x: 560, y: 220 },
      { id: 'g9', x: 420, y: 220 },
      { id: 'g10', x: 490, y: 45 },
      { id: 'g11', x: 700, y: 45 },
      { id: 'g12', x: 905, y: 300 },
    ],
    ridges: [
      [
        { x: 0, y: 525 },
        { x: 160, y: 525 },
        { x: 210, y: 600 },
        { x: 0, y: 600 },
      ],
    ],
  },
};

export const TURRET_SPECS: Record<TurretType, TurretSpec> = {
  autocannon: {
    type: 'autocannon',
    name: 'Autocannon',
    hotkey: '1',
    role: 'Rapid Kinetic Fire',
    description:
      'High-velocity twin barrels built for consistent single-target interception against fast runners and drones.',
    cost: 70,
    upgradeCosts: [65, 110],
    range: [155, 175, 195],
    fireRate: [2.6, 3.4, 4.3],
    damage: [18, 28, 44],
    accentColor: '#F59E0B',
  },
  arc_coil: {
    type: 'arc_coil',
    name: 'Arc Coil',
    hotkey: '2',
    role: 'Chain Shield Breaker',
    description:
      'Discharges high-voltage arcs that jump across multiple hostiles and strip energy shields at 1.6× effectiveness.',
    cost: 110,
    upgradeCosts: [95, 150],
    range: [140, 158, 178],
    fireRate: [1.05, 1.25, 1.45],
    damage: [28, 44, 68],
    chainCount: [3, 4, 5],
    accentColor: '#38BDF8',
  },
  mortar: {
    type: 'mortar',
    name: 'Siege Mortar',
    hotkey: '3',
    role: 'Heavy Blast Artillery',
    description:
      'Lobs explosive shells across long sightlines, shattering clustered squads and heavy armored chassis.',
    cost: 135,
    upgradeCosts: [110, 175],
    range: [215, 240, 270],
    fireRate: [0.55, 0.68, 0.82],
    damage: [62, 96, 148],
    splashRadius: [64, 78, 92],
    accentColor: '#FB7185',
  },
  cryo_spire: {
    type: 'cryo_spire',
    name: 'Cryo Spire',
    hotkey: '4',
    role: 'Thermal Slow Emitter',
    description:
      'Projects chilled pulse rings that decelerate enemy movement in range while chipping away hull plating.',
    cost: 95,
    upgradeCosts: [80, 130],
    range: [132, 150, 170],
    fireRate: [1.35, 1.6, 1.9],
    damage: [14, 22, 34],
    slowFactor: [0.34, 0.44, 0.54],
    slowDuration: 2.3,
    accentColor: '#2DD4BF',
  },
};

export const ENEMY_SPECS: Record<EnemyType, EnemySpec> = {
  scout: {
    type: 'scout',
    name: 'Scout Runner',
    classification: 'Light Recon',
    description:
      'Nimble forward unit that probes outer lines at brisk speed with light plating.',
    baseHp: 62,
    baseShield: 0,
    speed: 78,
    scrapReward: 12,
    scoreValue: 25,
    hullDamage: 1,
    radius: 10,
    color: '#F59E0B',
  },
  bruiser: {
    type: 'bruiser',
    name: 'Ironclad Bruiser',
    classification: 'Shielded Heavy',
    description:
      'Reinforced assault frame carrying a front kinetic shield. Arc Coils strip its barrier rapidly.',
    baseHp: 175,
    baseShield: 80,
    speed: 48,
    scrapReward: 24,
    scoreValue: 65,
    hullDamage: 2,
    radius: 14,
    color: '#EF4444',
  },
  sapper: {
    type: 'sapper',
    name: 'Sapper Raider',
    classification: 'Fast Flanker',
    description:
      'High-speed breach unit advancing in tight columns to overwhelm slow-firing emplacements.',
    baseHp: 85,
    baseShield: 0,
    speed: 106,
    scrapReward: 15,
    scoreValue: 40,
    hullDamage: 1,
    radius: 10,
    color: '#FB923C',
  },
  drone: {
    type: 'drone',
    name: 'Skimmer Drone',
    classification: 'Aerial Swarm',
    description:
      'Low-altitude skimmer moving swiftly in dense formations with moderate shielding.',
    baseHp: 74,
    baseShield: 30,
    speed: 94,
    scrapReward: 14,
    scoreValue: 35,
    hullDamage: 1,
    radius: 9,
    color: '#38BDF8',
  },
  dreadnought: {
    type: 'dreadnought',
    name: 'Siege Dreadnought',
    classification: 'Command Boss',
    description:
      'Massive command crawler armored in multi-layer shields and hull plates. Inflicts heavy beacon damage if unstopped.',
    baseHp: 740,
    baseShield: 300,
    speed: 34,
    scrapReward: 95,
    scoreValue: 320,
    hullDamage: 5,
    radius: 20,
    color: '#F43F5E',
  },
};

export const POWER_SPECS: Record<PowerId, PowerSpec> = {
  kinetic_strike: {
    id: 'kinetic_strike',
    name: 'Kinetic Strike',
    hotkey: 'Q',
    cooldown: 18,
    needsTarget: true,
    radius: 95,
    description: 'Call a precision orbital lance dealing 230 blast damage at target coordinates.',
  },
  stasis_field: {
    id: 'stasis_field',
    name: 'Stasis Field',
    hotkey: 'W',
    cooldown: 22,
    needsTarget: true,
    radius: 125,
    description: 'Deploy a 5.5s distortion dome slowing all raiders inside by 65%.',
  },
  hull_repair: {
    id: 'hull_repair',
    name: 'Hull Repair',
    hotkey: 'E',
    cooldown: 30,
    needsTarget: false,
    description: 'Restore +4 Meridian Beacon hull integrity immediately.',
  },
};

export function generateWaveGroups(wave: number): WaveSpawnGroup[] {
  if (wave === 1) {
    return [{ type: 'scout', count: 8, interval: 0.95, delayAfter: 0 }];
  }
  if (wave === 2) {
    return [
      { type: 'scout', count: 8, interval: 0.8, delayAfter: 1.5 },
      { type: 'sapper', count: 4, interval: 0.75, delayAfter: 0 },
    ];
  }
  if (wave === 3) {
    return [
      { type: 'scout', count: 6, interval: 0.75, delayAfter: 1.2 },
      { type: 'bruiser', count: 3, interval: 1.5, delayAfter: 1.2 },
      { type: 'drone', count: 5, interval: 0.65, delayAfter: 0 },
    ];
  }
  if (wave === 4) {
    return [
      { type: 'sapper', count: 10, interval: 0.55, delayAfter: 1.4 },
      { type: 'bruiser', count: 4, interval: 1.35, delayAfter: 0 },
    ];
  }
  if (wave === 5) {
    return [
      { type: 'drone', count: 8, interval: 0.55, delayAfter: 1.5 },
      { type: 'dreadnought', count: 1, interval: 1.0, delayAfter: 1.8 },
      { type: 'bruiser', count: 3, interval: 1.3, delayAfter: 0 },
    ];
  }

  // Scalable wave composer for wave 6+
  const groups: WaveSpawnGroup[] = [];
  const baseCount = 6 + Math.floor(wave * 1.4);
  groups.push({
    type: wave % 2 === 0 ? 'sapper' : 'scout',
    count: baseCount,
    interval: Math.max(0.32, 0.72 - wave * 0.025),
    delayAfter: 1.1,
  });
  groups.push({
    type: 'drone',
    count: 4 + Math.floor(wave * 0.9),
    interval: Math.max(0.32, 0.65 - wave * 0.02),
    delayAfter: 1.2,
  });
  groups.push({
    type: 'bruiser',
    count: 2 + Math.floor(wave * 0.7),
    interval: Math.max(0.75, 1.35 - wave * 0.03),
    delayAfter: wave % 4 === 0 || wave === 8 || wave === 10 ? 1.5 : 0,
  });

  if (wave === 8 || wave === 10 || (wave > 10 && wave % 5 === 0)) {
    const bossCount = wave >= 15 ? 2 : 1;
    groups.push({
      type: 'dreadnought',
      count: bossCount,
      interval: 2.6,
      delayAfter: 0,
    });
  }

  return groups;
}

export function getWaveHpMultiplier(wave: number, difficultyId: DifficultyId): number {
  const diff = DIFFICULTIES[difficultyId];
  const waveScale = 1 + (wave - 1) * 0.19 + Math.max(0, wave - 6) * 0.07;
  return diff.hpMultiplier * waveScale;
}
