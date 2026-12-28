export type GameState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'ROUND_SUMMARY'
  | 'GAME_OVER';

export type LobbyTab = 'play' | 'turrets' | 'hostiles' | 'records';

export type DifficultyId = 'frontier' | 'citadel' | 'endless';

export type SectorId = 'canyon' | 'switchback' | 'citadel_gate';

export type TurretType = 'autocannon' | 'arc_coil' | 'mortar' | 'cryo_spire';

export type TargetPriority = 'first' | 'strongest' | 'closest';

export type EnemyType =
  | 'scout'
  | 'bruiser'
  | 'sapper'
  | 'drone'
  | 'dreadnought';

export type PowerId = 'kinetic_strike' | 'stasis_field' | 'hull_repair';

export interface Point {
  x: number;
  y: number;
}

export interface PadDefinition {
  id: string;
  x: number;
  y: number;
}

export interface SectorDefinition {
  id: SectorId;
  name: string;
  subtitle: string;
  description: string;
  startingScrap: number;
  maxHull: number;
  waypoints: Point[];
  pads: PadDefinition[];
  ridges: Point[][];
}

export interface DifficultyDefinition {
  id: DifficultyId;
  name: string;
  wavesCount: number | null; // null = endless
  hpMultiplier: number;
  speedMultiplier: number;
  startingScrapBonus: number;
  summary: string;
}

export interface TurretSpec {
  type: TurretType;
  name: string;
  hotkey: string;
  role: string;
  description: string;
  cost: number;
  upgradeCosts: [number, number]; // Mk II, Mk III
  range: [number, number, number];
  fireRate: [number, number, number]; // shots per second
  damage: [number, number, number];
  splashRadius?: [number, number, number];
  chainCount?: [number, number, number];
  slowFactor?: [number, number, number];
  slowDuration?: number;
  accentColor: string;
}

export interface EnemySpec {
  type: EnemyType;
  name: string;
  classification: string;
  description: string;
  baseHp: number;
  baseShield: number;
  speed: number; // px per second
  scrapReward: number;
  scoreValue: number;
  hullDamage: number;
  radius: number;
  color: string;
}

export interface PowerSpec {
  id: PowerId;
  name: string;
  hotkey: string;
  cooldown: number; // seconds
  needsTarget: boolean;
  radius?: number;
  description: string;
}

export interface PlacedTurret {
  id: string;
  padId: string;
  type: TurretType;
  x: number;
  y: number;
  level: 1 | 2 | 3;
  angle: number;
  cooldown: number;
  recoil: number;
  priority: TargetPriority;
  kills: number;
  totalDamage: number;
  totalInvested: number;
}

export interface ActiveEnemy {
  id: number;
  type: EnemyType;
  x: number;
  y: number;
  angle: number;
  waypointIndex: number;
  distanceTraveled: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  baseSpeed: number;
  slowTimer: number;
  slowStrength: number;
  hitFlash: number;
  scrapReward: number;
  scoreValue: number;
  hullDamage: number;
  radius: number;
  color: string;
}

export interface Projectile {
  id: number;
  turretId: string;
  turretType: TurretType;
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetId: number;
  targetX: number;
  targetY: number;
  progress: number;
  duration: number;
  damage: number;
  splashRadius: number;
  slowFactor: number;
  slowDuration: number;
  color: string;
}

export interface LightningArc {
  id: number;
  points: Point[];
  life: number;
  maxLife: number;
  color: string;
}

export interface BlastEffect {
  id: number;
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'explosion' | 'cryo' | 'orbital' | 'repair';
}

export interface StasisZone {
  id: number;
  x: number;
  y: number;
  radius: number;
  remaining: number;
  duration: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface WaveSpawnGroup {
  type: EnemyType;
  count: number;
  interval: number;
  delayAfter: number;
}

export interface HudSnapshot {
  sectorId: SectorId;
  difficultyId: DifficultyId;
  wave: number;
  totalWaves: number | null;
  waveActive: boolean;
  waveCountdown: number;
  scrap: number;
  score: number;
  hull: number;
  maxHull: number;
  enemiesRemaining: number;
  enemiesDefeated: number;
  totalDamageDealt: number;
  powerCooldowns: Record<PowerId, number>;
  selectedPadId: string | null;
  selectedTurret: PlacedTurret | null;
  speedMultiplier: 1 | 2;
  beaconFlash: number;
  isNewBestScore: boolean;
}

export interface CareerRecords {
  bestScore: number;
  highestWave: number;
  totalEnemiesDefeated: number;
  victories: number;
  gamesPlayed: number;
  sectorBestScores: Record<SectorId, number>;
  muted: boolean;
}
