import { soundEngine } from './audio';
import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  DIFFICULTIES,
  ENEMY_SPECS,
  POWER_SPECS,
  SECTORS,
  TURRET_SPECS,
  generateWaveGroups,
  getWaveHpMultiplier,
} from './constants';
import {
  ActiveEnemy,
  BlastEffect,
  DifficultyId,
  EnemyType,
  FloatingText,
  HudSnapshot,
  LightningArc,
  Particle,
  PlacedTurret,
  Point,
  PowerId,
  Projectile,
  SectorDefinition,
  SectorId,
  StasisZone,
  TargetPriority,
  TurretType,
  WaveSpawnGroup,
} from './types';

interface SpawnQueueItem {
  type: EnemyType;
  waitSeconds: number;
}

export interface EngineCallbacks {
  onHudChange: (snapshot: HudSnapshot) => void;
  onVictory: (snapshot: HudSnapshot) => void;
  onGameOver: (snapshot: HudSnapshot) => void;
}

export class GameEngine {
  private sector: SectorDefinition = SECTORS.canyon;
  private difficultyId: DifficultyId = 'frontier';
  private callbacks: EngineCallbacks;

  private wave = 0;
  private totalWaves: number | null = 8;
  private waveActive = false;
  private waveCountdown = 0;
  private spawnQueue: SpawnQueueItem[] = [];
  private spawnTimer = 0;

  private scrap = 230;
  private score = 0;
  private bestScoreBaseline = 0;
  private hull = 20;
  private maxHull = 20;
  private enemiesDefeated = 0;
  private totalDamageDealt = 0;
  private speedMultiplier: 1 | 2 = 1;
  private beaconFlash = 0;
  private shakeIntensity = 0;
  private timeElapsed = 0;

  private turrets: PlacedTurret[] = [];
  private enemies: ActiveEnemy[] = [];
  private projectiles: Projectile[] = [];
  private arcs: LightningArc[] = [];
  private blasts: BlastEffect[] = [];
  private stasisZones: StasisZone[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];

  private powerCooldowns: Record<PowerId, number> = {
    kinetic_strike: 0,
    stasis_field: 0,
    hull_repair: 0,
  };

  private selectedPadId: string | null = null;
  private selectedTurretId: string | null = null;

  private nextId = 1;
  private hudSyncAccumulator = 0;
  private finished = false;
  private reducedMotion = false;

  constructor(callbacks: EngineCallbacks) {
    this.callbacks = callbacks;
    if (typeof window !== 'undefined' && window.matchMedia) {
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  }

  reset(sectorId: SectorId, difficultyId: DifficultyId, bestScore: number): void {
    this.sector = SECTORS[sectorId];
    this.difficultyId = difficultyId;
    const diff = DIFFICULTIES[difficultyId];

    this.wave = 0;
    this.totalWaves = diff.wavesCount;
    this.waveActive = false;
    this.waveCountdown = 0;
    this.spawnQueue = [];
    this.spawnTimer = 0;

    this.scrap = this.sector.startingScrap + diff.startingScrapBonus;
    this.score = 0;
    this.bestScoreBaseline = bestScore;
    this.hull = this.sector.maxHull;
    this.maxHull = this.sector.maxHull;
    this.enemiesDefeated = 0;
    this.totalDamageDealt = 0;
    this.speedMultiplier = 1;
    this.beaconFlash = 0;
    this.shakeIntensity = 0;
    this.timeElapsed = 0;

    this.turrets = [];
    this.enemies = [];
    this.projectiles = [];
    this.arcs = [];
    this.blasts = [];
    this.stasisZones = [];
    this.particles = [];
    this.floatingTexts = [];

    this.powerCooldowns = {
      kinetic_strike: 0,
      stasis_field: 0,
      hull_repair: 0,
    };

    this.selectedPadId = null;
    this.selectedTurretId = null;
    this.finished = false;
    this.hudSyncAccumulator = 0;

    this.emitHud();
  }

  getSector(): SectorDefinition {
    return this.sector;
  }

  getSnapshot(): HudSnapshot {
    const selectedTurret =
      this.turrets.find((t) => t.id === this.selectedTurretId) ?? null;

    return {
      sectorId: this.sector.id,
      difficultyId: this.difficultyId,
      wave: this.wave,
      totalWaves: this.totalWaves,
      waveActive: this.waveActive,
      waveCountdown: this.waveCountdown,
      scrap: this.scrap,
      score: this.score,
      hull: this.hull,
      maxHull: this.maxHull,
      enemiesRemaining: this.enemies.length + this.spawnQueue.length,
      enemiesDefeated: this.enemiesDefeated,
      totalDamageDealt: Math.round(this.totalDamageDealt),
      powerCooldowns: { ...this.powerCooldowns },
      selectedPadId: this.selectedPadId,
      selectedTurret: selectedTurret ? { ...selectedTurret } : null,
      speedMultiplier: this.speedMultiplier,
      beaconFlash: this.beaconFlash,
      isNewBestScore: this.score > this.bestScoreBaseline && this.score > 0,
    };
  }

  private emitHud(): void {
    this.callbacks.onHudChange(this.getSnapshot());
  }

  setSpeedMultiplier(speed: 1 | 2): void {
    this.speedMultiplier = speed;
    this.emitHud();
  }

  toggleSpeed(): void {
    this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1;
    this.emitHud();
  }

  selectPad(padId: string | null): void {
    this.selectedPadId = padId;
    if (padId) {
      const existing = this.turrets.find((t) => t.padId === padId);
      this.selectedTurretId = existing ? existing.id : null;
    } else {
      this.selectedTurretId = null;
    }
    this.emitHud();
  }

  clearSelection(): void {
    this.selectedPadId = null;
    this.selectedTurretId = null;
    this.emitHud();
  }

  getTurretAtPad(padId: string): PlacedTurret | undefined {
    return this.turrets.find((t) => t.padId === padId);
  }

  findPadAt(x: number, y: number, hitRadius = 26): string | null {
    for (const pad of this.sector.pads) {
      const dx = x - pad.x;
      const dy = y - pad.y;
      if (dx * dx + dy * dy <= hitRadius * hitRadius) {
        return pad.id;
      }
    }
    return null;
  }

  buildTurret(padId: string, type: TurretType): boolean {
    if (this.finished) return false;
    const pad = this.sector.pads.find((p) => p.id === padId);
    if (!pad) return false;
    if (this.turrets.some((t) => t.padId === padId)) return false;

    const spec = TURRET_SPECS[type];
    if (this.scrap < spec.cost) return false;

    this.scrap -= spec.cost;
    const turret: PlacedTurret = {
      id: `turret-${this.nextId++}`,
      padId: pad.id,
      type,
      x: pad.x,
      y: pad.y,
      level: 1,
      angle: -Math.PI / 2,
      cooldown: 0.1,
      recoil: 0,
      priority: 'first',
      kills: 0,
      totalDamage: 0,
      totalInvested: spec.cost,
    };

    this.turrets.push(turret);
    this.selectedPadId = pad.id;
    this.selectedTurretId = turret.id;

    this.spawnRingParticles(pad.x, pad.y, spec.accentColor, 10);
    this.addFloatingText(pad.x, pad.y - 22, `-${spec.cost} Scrap`, '#F59E0B');
    soundEngine.playBuild();
    this.emitHud();
    return true;
  }

  upgradeTurret(turretId: string): boolean {
    if (this.finished) return false;
    const turret = this.turrets.find((t) => t.id === turretId);
    if (!turret || turret.level >= 3) return false;

    const spec = TURRET_SPECS[turret.type];
    const upgradeCost = spec.upgradeCosts[turret.level - 1];
    if (this.scrap < upgradeCost) return false;

    this.scrap -= upgradeCost;
    turret.level = (turret.level + 1) as 2 | 3;
    turret.totalInvested += upgradeCost;

    this.spawnRingParticles(turret.x, turret.y, spec.accentColor, 14);
    this.addFloatingText(
      turret.x,
      turret.y - 26,
      `Mk ${turret.level === 2 ? 'II' : 'III'}`,
      '#10B981'
    );
    soundEngine.playUpgrade();
    this.emitHud();
    return true;
  }

  sellTurret(turretId: string): boolean {
    if (this.finished) return false;
    const idx = this.turrets.findIndex((t) => t.id === turretId);
    if (idx === -1) return false;

    const turret = this.turrets[idx];
    const refund = Math.round(turret.totalInvested * 0.75);
    this.scrap += refund;
    this.turrets.splice(idx, 1);

    if (this.selectedTurretId === turretId) {
      this.selectedTurretId = null;
      this.selectedPadId = null;
    }

    this.spawnRingParticles(turret.x, turret.y, '#94A3B8', 8);
    this.addFloatingText(turret.x, turret.y - 20, `+${refund} Scrap`, '#10B981');
    soundEngine.playSell();
    this.emitHud();
    return true;
  }

  setTurretPriority(turretId: string, priority: TargetPriority): void {
    const turret = this.turrets.find((t) => t.id === turretId);
    if (!turret) return;
    turret.priority = priority;
    this.emitHud();
  }

  triggerPower(powerId: PowerId, x?: number, y?: number): boolean {
    if (this.finished) return false;
    if (this.powerCooldowns[powerId] > 0) return false;

    const spec = POWER_SPECS[powerId];
    if (powerId === 'hull_repair') {
      if (this.hull >= this.maxHull) return false;
      const gained = Math.min(4, this.maxHull - this.hull);
      this.hull += gained;
      this.powerCooldowns.hull_repair = spec.cooldown;

      const beacon = this.sector.waypoints[this.sector.waypoints.length - 1];
      this.blasts.push({
        id: this.nextId++,
        x: beacon.x,
        y: beacon.y,
        radius: 90,
        life: 0.65,
        maxLife: 0.65,
        color: '#10B981',
        kind: 'repair',
      });
      this.addFloatingText(beacon.x, beacon.y - 32, `+${gained} Hull`, '#10B981');
      soundEngine.playRepair();
      this.emitHud();
      return true;
    }

    if (x === undefined || y === undefined) return false;

    if (powerId === 'kinetic_strike') {
      const radius = spec.radius ?? 95;
      this.powerCooldowns.kinetic_strike = spec.cooldown;
      this.blasts.push({
        id: this.nextId++,
        x,
        y,
        radius,
        life: 0.55,
        maxLife: 0.55,
        color: '#F59E0B',
        kind: 'orbital',
      });
      this.spawnRingParticles(x, y, '#F59E0B', 20);
      this.triggerShake(6);
      soundEngine.playStrike();

      for (const enemy of [...this.enemies]) {
        const dist = Math.hypot(enemy.x - x, enemy.y - y);
        if (dist <= radius + enemy.radius) {
          this.damageEnemy(enemy, 230, undefined, 1.25);
        }
      }
      this.emitHud();
      return true;
    }

    if (powerId === 'stasis_field') {
      const radius = spec.radius ?? 125;
      this.powerCooldowns.stasis_field = spec.cooldown;
      this.stasisZones.push({
        id: this.nextId++,
        x,
        y,
        radius,
        remaining: 5.5,
        duration: 5.5,
      });
      this.spawnRingParticles(x, y, '#38BDF8', 14);
      soundEngine.playStasis();
      this.emitHud();
      return true;
    }

    return false;
  }

  startNextWave(): boolean {
    if (this.finished) return false;
    if (this.totalWaves !== null && this.wave >= this.totalWaves) return false;
    if (this.spawnQueue.length > 0) return false;

    // Bonus scrap if player calls next wave early while enemies or countdown remain
    if (this.wave > 0 && (this.enemies.length > 0 || this.waveCountdown > 0.5)) {
      const bonus = 20;
      this.scrap += bonus;
      this.score += 30;
      const startPt = this.sector.waypoints[0];
      this.addFloatingText(
        Math.max(70, startPt.x + 70),
        Math.max(50, startPt.y),
        `+${bonus} Early Bonus`,
        '#F59E0B'
      );
    }

    this.wave += 1;
    this.waveActive = true;
    this.waveCountdown = 0;

    const groups: WaveSpawnGroup[] = generateWaveGroups(this.wave);
    const items: SpawnQueueItem[] = [];
    groups.forEach((group, groupIdx) => {
      for (let i = 0; i < group.count; i++) {
        const isFirst = groupIdx === 0 && i === 0;
        const wait = isFirst
          ? 0.25
          : i === 0
            ? groups[groupIdx - 1].delayAfter
            : group.interval;
        items.push({ type: group.type, waitSeconds: wait });
      }
    });

    this.spawnQueue = items;
    this.spawnTimer = items[0]?.waitSeconds ?? 0;
    soundEngine.playWaveStart();
    this.emitHud();
    return true;
  }

  step(rawDt: number, isPaused: boolean): void {
    if (isPaused || this.finished) return;

    const dt = Math.min(rawDt, 0.05) * this.speedMultiplier;
    this.timeElapsed += dt;

    if (this.beaconFlash > 0) {
      this.beaconFlash = Math.max(0, this.beaconFlash - rawDt * 2.5);
    }
    if (this.shakeIntensity > 0) {
      this.shakeIntensity = Math.max(0, this.shakeIntensity - rawDt * 22);
    }

    // Update power cooldowns
    (Object.keys(this.powerCooldowns) as PowerId[]).forEach((pid) => {
      if (this.powerCooldowns[pid] > 0) {
        this.powerCooldowns[pid] = Math.max(0, this.powerCooldowns[pid] - dt);
      }
    });

    // Between-wave countdown (only starts automatically after wave 1 has begun)
    if (!this.waveActive && this.wave > 0 && this.waveCountdown > 0) {
      this.waveCountdown -= dt;
      if (this.waveCountdown <= 0) {
        this.waveCountdown = 0;
        this.startNextWave();
      }
    }

    // Spawn enemies from queue
    if (this.spawnQueue.length > 0) {
      this.spawnTimer -= dt;
      while (this.spawnQueue.length > 0 && this.spawnTimer <= 0) {
        const nextItem = this.spawnQueue.shift()!;
        this.spawnEnemy(nextItem.type);
        if (this.spawnQueue.length > 0) {
          this.spawnTimer += this.spawnQueue[0].waitSeconds;
        }
      }
    }

    // Update stasis zones
    for (let i = this.stasisZones.length - 1; i >= 0; i--) {
      this.stasisZones[i].remaining -= dt;
      if (this.stasisZones[i].remaining <= 0) {
        this.stasisZones.splice(i, 1);
      }
    }

    // Move enemies
    this.updateEnemies(dt);

    // Update turrets
    this.updateTurrets(dt);

    // Update projectiles
    this.updateProjectiles(dt);

    // Update visual effects
    this.updateEffects(dt);

    // Check wave completion
    if (
      this.waveActive &&
      this.spawnQueue.length === 0 &&
      this.enemies.length === 0 &&
      !this.finished
    ) {
      this.waveActive = false;
      const waveClearBonus = 25 + this.wave * 5;
      this.scrap += waveClearBonus;
      this.score += 100 + this.wave * 25;

      if (this.totalWaves !== null && this.wave >= this.totalWaves) {
        this.finished = true;
        this.score += this.hull * 50;
        soundEngine.playVictory();
        const snap = this.getSnapshot();
        this.callbacks.onHudChange(snap);
        this.callbacks.onVictory(snap);
        return;
      }

      this.waveCountdown = 7.5;
      const beacon = this.sector.waypoints[this.sector.waypoints.length - 1];
      this.addFloatingText(
        beacon.x - 20,
        beacon.y - 36,
        `Wave ${this.wave} Clear +${waveClearBonus}`,
        '#10B981'
      );
      this.emitHud();
    }

    // Throttled HUD sync
    this.hudSyncAccumulator += rawDt;
    if (this.hudSyncAccumulator >= 0.1) {
      this.hudSyncAccumulator = 0;
      this.emitHud();
    }
  }

  private spawnEnemy(type: EnemyType): void {
    const spec = ENEMY_SPECS[type];
    const hpMult = getWaveHpMultiplier(this.wave, this.difficultyId);
    const diff = DIFFICULTIES[this.difficultyId];
    const start = this.sector.waypoints[0];
    const second = this.sector.waypoints[1];
    const angle = Math.atan2(second.y - start.y, second.x - start.x);

    const maxHp = Math.round(spec.baseHp * hpMult);
    const maxShield = Math.round(spec.baseShield * hpMult);

    this.enemies.push({
      id: this.nextId++,
      type,
      x: start.x,
      y: start.y,
      angle,
      waypointIndex: 1,
      distanceTraveled: 0,
      hp: maxHp,
      maxHp,
      shield: maxShield,
      maxShield,
      baseSpeed: spec.speed * diff.speedMultiplier,
      slowTimer: 0,
      slowStrength: 0,
      hitFlash: 0,
      scrapReward: spec.scrapReward,
      scoreValue: spec.scoreValue,
      hullDamage: spec.hullDamage,
      radius: spec.radius,
      color: spec.color,
    });
  }

  private updateEnemies(dt: number): void {
    const waypoints = this.sector.waypoints;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      if (enemy.hitFlash > 0) {
        enemy.hitFlash = Math.max(0, enemy.hitFlash - dt * 5);
      }
      if (enemy.slowTimer > 0) {
        enemy.slowTimer = Math.max(0, enemy.slowTimer - dt);
        if (enemy.slowTimer === 0) enemy.slowStrength = 0;
      }

      // Check stasis zones
      let activeSlow = enemy.slowStrength;
      for (const zone of this.stasisZones) {
        if (Math.hypot(enemy.x - zone.x, enemy.y - zone.y) <= zone.radius) {
          activeSlow = Math.max(activeSlow, 0.65);
        }
      }

      const speed = enemy.baseSpeed * (1 - Math.min(0.72, activeSlow));
      let moveRemaining = speed * dt;

      while (moveRemaining > 0 && enemy.waypointIndex < waypoints.length) {
        const target = waypoints[enemy.waypointIndex];
        const dx = target.x - enemy.x;
        const dy = target.y - enemy.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= moveRemaining) {
          enemy.x = target.x;
          enemy.y = target.y;
          enemy.distanceTraveled += dist;
          moveRemaining -= dist;
          enemy.waypointIndex += 1;
        } else {
          const nx = dx / dist;
          const ny = dy / dist;
          enemy.x += nx * moveRemaining;
          enemy.y += ny * moveRemaining;
          enemy.angle = Math.atan2(ny, nx);
          enemy.distanceTraveled += moveRemaining;
          moveRemaining = 0;
        }
      }

      if (enemy.waypointIndex >= waypoints.length) {
        // Reached the Meridian Beacon
        this.hull = Math.max(0, this.hull - enemy.hullDamage);
        this.beaconFlash = 1;
        this.triggerShake(5);
        soundEngine.playDamageHull();
        const beacon = waypoints[waypoints.length - 1];
        this.addFloatingText(
          beacon.x,
          beacon.y - 26,
          `-${enemy.hullDamage} Hull`,
          '#EF4444'
        );
        this.enemies.splice(i, 1);

        if (this.hull <= 0 && !this.finished) {
          this.finished = true;
          soundEngine.playDefeat();
          const snap = this.getSnapshot();
          this.callbacks.onHudChange(snap);
          this.callbacks.onGameOver(snap);
          return;
        }
        this.emitHud();
      }
    }
  }

  private updateTurrets(dt: number): void {
    for (const turret of this.turrets) {
      if (turret.cooldown > 0) {
        turret.cooldown = Math.max(0, turret.cooldown - dt);
      }
      if (turret.recoil > 0) {
        turret.recoil = Math.max(0, turret.recoil - dt * 28);
      }

      const spec = TURRET_SPECS[turret.type];
      const lvlIdx = turret.level - 1;
      const range = spec.range[lvlIdx];
      const fireRate = spec.fireRate[lvlIdx];
      const damage = spec.damage[lvlIdx];

      const inRange = this.enemies.filter(
        (e) => Math.hypot(e.x - turret.x, e.y - turret.y) <= range + e.radius
      );

      if (inRange.length === 0) continue;

      const target = this.pickTarget(turret, inRange);
      if (!target) continue;

      // Smoothly rotate turret barrel toward target
      const desiredAngle = Math.atan2(target.y - turret.y, target.x - turret.x);
      let diff = desiredAngle - turret.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      turret.angle += diff * Math.min(1, dt * 14);

      if (turret.cooldown > 0) continue;

      turret.cooldown = 1 / fireRate;
      turret.recoil = 5;
      soundEngine.playShot(turret.type);

      if (turret.type === 'arc_coil') {
        const chainMax = spec.chainCount?.[lvlIdx] ?? 3;
        this.fireArcCoil(turret, target, damage, chainMax);
      } else if (turret.type === 'cryo_spire') {
        const slowFactor = spec.slowFactor?.[lvlIdx] ?? 0.35;
        const slowDuration = spec.slowDuration ?? 2.3;
        this.fireCryoPulse(turret, range, damage, slowFactor, slowDuration);
      } else if (turret.type === 'mortar') {
        const splashRadius = spec.splashRadius?.[lvlIdx] ?? 64;
        this.projectiles.push({
          id: this.nextId++,
          turretId: turret.id,
          turretType: 'mortar',
          x: turret.x,
          y: turret.y,
          startX: turret.x,
          startY: turret.y,
          targetId: target.id,
          targetX: target.x,
          targetY: target.y,
          progress: 0,
          duration: 0.42,
          damage,
          splashRadius,
          slowFactor: 0,
          slowDuration: 0,
          color: spec.accentColor,
        });
      } else {
        // Autocannon
        this.projectiles.push({
          id: this.nextId++,
          turretId: turret.id,
          turretType: 'autocannon',
          x: turret.x + Math.cos(turret.angle) * 16,
          y: turret.y + Math.sin(turret.angle) * 16,
          startX: turret.x + Math.cos(turret.angle) * 16,
          startY: turret.y + Math.sin(turret.angle) * 16,
          targetId: target.id,
          targetX: target.x,
          targetY: target.y,
          progress: 0,
          duration: 0.14,
          damage,
          splashRadius: 0,
          slowFactor: 0,
          slowDuration: 0,
          color: spec.accentColor,
        });
      }
    }
  }

  private pickTarget(turret: PlacedTurret, candidates: ActiveEnemy[]): ActiveEnemy | null {
    if (candidates.length === 0) return null;
    if (turret.priority === 'strongest') {
      return candidates.reduce((best, cur) =>
        cur.hp + cur.shield > best.hp + best.shield ? cur : best
      );
    }
    if (turret.priority === 'closest') {
      return candidates.reduce((best, cur) =>
        Math.hypot(cur.x - turret.x, cur.y - turret.y) <
        Math.hypot(best.x - turret.x, best.y - turret.y)
          ? cur
          : best
      );
    }
    // 'first' = furthest along the path
    return candidates.reduce((best, cur) =>
      cur.distanceTraveled > best.distanceTraveled ? cur : best
    );
  }

  private fireArcCoil(
    turret: PlacedTurret,
    firstTarget: ActiveEnemy,
    damage: number,
    chainCount: number
  ): void {
    const hitIds = new Set<number>();
    const chainPoints: Point[] = [{ x: turret.x, y: turret.y }];
    let current: ActiveEnemy | undefined = firstTarget;
    let curDamage = damage;

    for (let jump = 0; jump < chainCount && current; jump++) {
      hitIds.add(current.id);
      chainPoints.push({ x: current.x, y: current.y });
      const prevPos = { x: current.x, y: current.y };
      this.damageEnemy(current, curDamage, turret, 1.6);

      curDamage *= 0.78;
      // Find nearest unhit enemy within 115px of previous target
      let nextEnemy: ActiveEnemy | undefined;
      let bestDist = 115;
      for (const candidate of this.enemies) {
        if (hitIds.has(candidate.id)) continue;
        const d = Math.hypot(candidate.x - prevPos.x, candidate.y - prevPos.y);
        if (d <= bestDist) {
          bestDist = d;
          nextEnemy = candidate;
        }
      }
      current = nextEnemy;
    }

    this.arcs.push({
      id: this.nextId++,
      points: chainPoints,
      life: 0.16,
      maxLife: 0.16,
      color: '#38BDF8',
    });
  }

  private fireCryoPulse(
    turret: PlacedTurret,
    range: number,
    damage: number,
    slowFactor: number,
    slowDuration: number
  ): void {
    this.blasts.push({
      id: this.nextId++,
      x: turret.x,
      y: turret.y,
      radius: range,
      life: 0.36,
      maxLife: 0.36,
      color: '#2DD4BF',
      kind: 'cryo',
    });

    for (const enemy of [...this.enemies]) {
      const dist = Math.hypot(enemy.x - turret.x, enemy.y - turret.y);
      if (dist <= range + enemy.radius) {
        enemy.slowStrength = Math.max(enemy.slowStrength, slowFactor);
        enemy.slowTimer = Math.max(enemy.slowTimer, slowDuration);
        this.damageEnemy(enemy, damage, turret, 0.85);
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.progress += dt / p.duration;

      if (p.turretType === 'autocannon') {
        const target = this.enemies.find((e) => e.id === p.targetId);
        if (target) {
          p.targetX = target.x;
          p.targetY = target.y;
        }
      }

      const t = Math.min(1, p.progress);
      p.x = p.startX + (p.targetX - p.startX) * t;
      p.y = p.startY + (p.targetY - p.startY) * t;

      if (p.progress >= 1) {
        const sourceTurret = this.turrets.find((tr) => tr.id === p.turretId);
        if (p.splashRadius > 0) {
          this.blasts.push({
            id: this.nextId++,
            x: p.targetX,
            y: p.targetY,
            radius: p.splashRadius,
            life: 0.28,
            maxLife: 0.28,
            color: p.color,
            kind: 'explosion',
          });
          this.spawnRingParticles(p.targetX, p.targetY, '#FB7185', 10);
          this.triggerShake(2.5);
          soundEngine.playExplosion();

          for (const enemy of [...this.enemies]) {
            const dist = Math.hypot(enemy.x - p.targetX, enemy.y - p.targetY);
            if (dist <= p.splashRadius + enemy.radius) {
              const falloff = dist <= p.splashRadius * 0.45 ? 1 : 0.72;
              this.damageEnemy(enemy, p.damage * falloff, sourceTurret, 1.1);
            }
          }
        } else {
          const target = this.enemies.find((e) => e.id === p.targetId);
          if (target) {
            this.damageEnemy(target, p.damage, sourceTurret, 1.0);
          }
          this.spawnRingParticles(p.targetX, p.targetY, '#F59E0B', 4);
        }

        this.projectiles.splice(i, 1);
      }
    }
  }

  private damageEnemy(
    enemy: ActiveEnemy,
    amount: number,
    sourceTurret?: PlacedTurret,
    shieldMultiplier = 1.0
  ): void {
    const idx = this.enemies.findIndex((e) => e.id === enemy.id);
    if (idx === -1) return;

    let remainingDamage = amount;
    let dealtTotal = 0;

    if (enemy.shield > 0) {
      const shieldDamage = remainingDamage * shieldMultiplier;
      if (shieldDamage >= enemy.shield) {
        dealtTotal += enemy.shield;
        remainingDamage = (shieldDamage - enemy.shield) / shieldMultiplier;
        enemy.shield = 0;
      } else {
        enemy.shield -= shieldDamage;
        dealtTotal += shieldDamage;
        remainingDamage = 0;
      }
    }

    if (remainingDamage > 0) {
      const hpDamage = Math.min(enemy.hp, remainingDamage);
      enemy.hp -= hpDamage;
      dealtTotal += hpDamage;
    }

    enemy.hitFlash = 1;
    this.totalDamageDealt += dealtTotal;
    if (sourceTurret) {
      sourceTurret.totalDamage += dealtTotal;
    }

    if (enemy.hp <= 0) {
      this.enemies.splice(idx, 1);
      this.enemiesDefeated += 1;
      this.scrap += enemy.scrapReward;
      this.score += enemy.scoreValue;
      if (sourceTurret) {
        sourceTurret.kills += 1;
      }

      this.spawnRingParticles(enemy.x, enemy.y, enemy.color, enemy.type === 'dreadnought' ? 22 : 9);
      if (enemy.type === 'dreadnought') {
        this.triggerShake(5);
        soundEngine.playExplosion();
      }
      this.addFloatingText(enemy.x, enemy.y - 12, `+${enemy.scrapReward}`, '#F59E0B');
    }
  }

  private updateEffects(dt: number): void {
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      this.arcs[i].life -= dt;
      if (this.arcs[i].life <= 0) this.arcs.splice(i, 1);
    }
    for (let i = this.blasts.length - 1; i >= 0; i--) {
      this.blasts[i].life -= dt;
      if (this.blasts[i].life <= 0) this.blasts.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 22 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  private spawnRingParticles(x: number, y: number, color: string, count: number): void {
    if (this.reducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 35 + Math.random() * 75;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.8 + Math.random() * 2.4,
        life: 0.32 + Math.random() * 0.25,
        maxLife: 0.55,
        color,
      });
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string): void {
    this.floatingTexts.push({
      id: this.nextId++,
      x,
      y,
      text,
      color,
      life: 0.9,
      maxLife: 0.9,
    });
  }

  private triggerShake(amount: number): void {
    if (this.reducedMotion) return;
    this.shakeIntensity = Math.min(8, Math.max(this.shakeIntensity, amount));
  }

  render(
    ctx: CanvasRenderingContext2D,
    options: {
      hoverPoint: Point | null;
      hoveredPadId: string | null;
      armedTurretType: TurretType | null;
      armedPowerId: PowerId | null;
    }
  ): void {
    ctx.save();

    // Subtle screen shake
    if (this.shakeIntensity > 0.2) {
      const ox = (Math.random() - 0.5) * this.shakeIntensity * 1.8;
      const oy = (Math.random() - 0.5) * this.shakeIntensity * 1.8;
      ctx.translate(ox, oy);
    }

    // 1. Arena Canvas Base
    ctx.fillStyle = '#0B111E';
    ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

    // Subtle tactical grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 48; x < ARENA_WIDTH; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ARENA_HEIGHT);
      ctx.stroke();
    }
    for (let y = 48; y < ARENA_HEIGHT; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ARENA_WIDTH, y);
      ctx.stroke();
    }

    // 2. Terrain ridges
    for (const ridge of this.sector.ridges) {
      ctx.beginPath();
      ridge.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      ctx.fillStyle = '#111A2B';
      ctx.fill();
      ctx.strokeStyle = '#24324A';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // 3. Road Corridor
    const wp = this.sector.waypoints;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer trench rim
    ctx.beginPath();
    wp.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.strokeStyle = '#070B14';
    ctx.lineWidth = 44;
    ctx.stroke();

    // Roadbed
    ctx.beginPath();
    wp.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.strokeStyle = '#182235';
    ctx.lineWidth = 34;
    ctx.stroke();

    // Center dashed line
    ctx.save();
    ctx.setLineDash([8, 12]);
    ctx.lineDashOffset = -this.timeElapsed * 22;
    ctx.beginPath();
    wp.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // 4. Stasis zones
    for (const zone of this.stasisZones) {
      const alpha = Math.min(1, zone.remaining / 0.8) * 0.22;
      ctx.beginPath();
      ctx.arc(zone.x, zone.y, zone.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(56, 189, 248, ${alpha})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha * 2.5})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // 5. Anchor Pads
    for (const pad of this.sector.pads) {
      const occupied = this.turrets.find((t) => t.padId === pad.id);
      const isSelected = this.selectedPadId === pad.id;
      const isHovered = options.hoveredPadId === pad.id;

      ctx.save();
      ctx.translate(pad.x, pad.y);

      // Chamfered octagon pad
      this.drawOctagon(ctx, 20);
      ctx.fillStyle = occupied ? '#141D2F' : isHovered || isSelected ? '#1E2B42' : '#131C2D';
      ctx.fill();

      let borderColor = '#2D3C56';
      if (isSelected) borderColor = '#F59E0B';
      else if (isHovered && !occupied && options.armedTurretType) {
        const canAfford = this.scrap >= TURRET_SPECS[options.armedTurretType].cost;
        borderColor = canAfford ? '#10B981' : '#EF4444';
      } else if (isHovered) {
        borderColor = '#64748B';
      }

      ctx.strokeStyle = borderColor;
      ctx.lineWidth = isSelected || isHovered ? 2 : 1.2;
      ctx.stroke();

      if (!occupied) {
        ctx.strokeStyle = isHovered ? '#94A3B8' : '#334155';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(6, 0);
        ctx.moveTo(0, -6);
        ctx.lineTo(0, 6);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 6. Selected or Hovered Range Preview
    if (this.selectedTurretId) {
      const sel = this.turrets.find((t) => t.id === this.selectedTurretId);
      if (sel) {
        const spec = TURRET_SPECS[sel.type];
        const r = spec.range[sel.level - 1];
        ctx.beginPath();
        ctx.arc(sel.x, sel.y, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.06)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    } else if (options.armedTurretType && options.hoveredPadId) {
      const pad = this.sector.pads.find((p) => p.id === options.hoveredPadId);
      if (pad && !this.getTurretAtPad(pad.id)) {
        const spec = TURRET_SPECS[options.armedTurretType];
        const canAfford = this.scrap >= spec.cost;
        ctx.beginPath();
        ctx.arc(pad.x, pad.y, spec.range[0], 0, Math.PI * 2);
        ctx.fillStyle = canAfford ? 'rgba(16, 185, 129, 0.07)' : 'rgba(239, 68, 68, 0.07)';
        ctx.fill();
        ctx.strokeStyle = canAfford ? 'rgba(16, 185, 129, 0.5)' : 'rgba(239, 68, 68, 0.5)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    }

    // 7. Meridian Beacon (End Target)
    const beacon = wp[wp.length - 1];
    this.drawBeacon(ctx, beacon.x, beacon.y);

    // 8. Placed Turrets
    for (const turret of this.turrets) {
      this.drawTurret(ctx, turret);
    }

    // 9. Enemies
    for (const enemy of this.enemies) {
      this.drawEnemy(ctx, enemy);
    }

    // 10. Projectiles & Arcs
    for (const p of this.projectiles) {
      this.drawProjectile(ctx, p);
    }
    for (const arc of this.arcs) {
      this.drawLightningArc(ctx, arc);
    }

    // 11. Blasts & Particles
    for (const blast of this.blasts) {
      this.drawBlast(ctx, blast);
    }
    for (const pt of this.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 12. Floating Texts
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      const alpha = Math.min(1, ft.life / (ft.maxLife * 0.6));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.globalAlpha = 1;
    }

    // 13. Power Aiming Reticle
    if (options.armedPowerId && options.hoverPoint) {
      const spec = POWER_SPECS[options.armedPowerId];
      if (spec.radius) {
        const color = options.armedPowerId === 'kinetic_strike' ? '#F59E0B' : '#38BDF8';
        ctx.save();
        ctx.beginPath();
        ctx.arc(options.hoverPoint.x, options.hoverPoint.y, spec.radius, 0, Math.PI * 2);
        ctx.fillStyle =
          options.armedPowerId === 'kinetic_strike'
            ? 'rgba(245, 158, 11, 0.11)'
            : 'rgba(56, 189, 248, 0.11)';
        ctx.fill();
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  private drawOctagon(ctx: CanvasRenderingContext2D, r: number): void {
    const step = (Math.PI * 2) / 8;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = step * i + step / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  private drawBeacon(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.save();
    ctx.translate(x, y);

    const pulse = 0.5 + 0.5 * Math.sin(this.timeElapsed * 3);
    ctx.beginPath();
    ctx.arc(0, 0, 28 + pulse * 5, 0, Math.PI * 2);
    ctx.strokeStyle =
      this.beaconFlash > 0
        ? `rgba(239, 68, 68, ${0.4 + this.beaconFlash * 0.5})`
        : `rgba(245, 158, 11, ${0.18 + pulse * 0.15})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    this.drawOctagon(ctx, 24);
    ctx.fillStyle = this.beaconFlash > 0.2 ? '#451A22' : '#1E293B';
    ctx.fill();
    ctx.strokeStyle = this.beaconFlash > 0.2 ? '#EF4444' : '#F59E0B';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.rotate(this.timeElapsed * 0.7);
    ctx.fillStyle = this.beaconFlash > 0.2 ? '#EF4444' : '#F59E0B';
    ctx.fillRect(-7, -7, 14, 14);
    ctx.fillStyle = '#0B111E';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawTurret(ctx: CanvasRenderingContext2D, turret: PlacedTurret): void {
    const spec = TURRET_SPECS[turret.type];
    ctx.save();
    ctx.translate(turret.x, turret.y);

    // Tier indicator pips at bottom-right
    for (let i = 0; i < turret.level; i++) {
      ctx.fillStyle = spec.accentColor;
      ctx.fillRect(-10 + i * 7, 15, 5, 3);
    }

    ctx.rotate(turret.angle);
    const kick = -turret.recoil;

    if (turret.type === 'autocannon') {
      ctx.fillStyle = '#334155';
      ctx.fillRect(kick, -6, 17, 4);
      ctx.fillRect(kick, 2, 17, 4);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(14 + kick, -6, 4, 4);
      ctx.fillRect(14 + kick, 2, 4, 4);

      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (turret.type === 'arc_coil') {
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#38BDF8';
      ctx.fill();
    } else if (turret.type === 'mortar') {
      ctx.fillStyle = '#475569';
      ctx.fillRect(-6 + kick, -7, 20, 14);
      ctx.strokeStyle = '#FB7185';
      ctx.lineWidth = 2;
      ctx.strokeRect(-6 + kick, -7, 20, 14);

      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
    } else {
      // Cryo Spire
      ctx.strokeStyle = '#2DD4BF';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((Math.PI / 2) * i + this.timeElapsed * 0.6);
        ctx.beginPath();
        ctx.moveTo(4, 0);
        ctx.lineTo(13, 0);
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#2DD4BF';
      ctx.fill();
    }

    ctx.restore();
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, enemy: ActiveEnemy): void {
    ctx.save();
    ctx.translate(enemy.x, enemy.y);

    // Slow ring
    if (enemy.slowTimer > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius + 4, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Shield arc
    if (enemy.shield > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius + 3, enemy.angle - 1.2, enemy.angle + 1.2);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.save();
    ctx.rotate(enemy.angle);
    ctx.fillStyle = enemy.hitFlash > 0.25 ? '#FFFFFF' : enemy.color;
    ctx.strokeStyle = '#0B111E';
    ctx.lineWidth = 1.5;

    if (enemy.type === 'scout' || enemy.type === 'sapper') {
      ctx.beginPath();
      ctx.moveTo(enemy.radius + 2, 0);
      ctx.lineTo(-enemy.radius, -enemy.radius * 0.78);
      ctx.lineTo(-enemy.radius * 0.45, 0);
      ctx.lineTo(-enemy.radius, enemy.radius * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (enemy.type === 'drone') {
      ctx.beginPath();
      ctx.moveTo(enemy.radius + 2, 0);
      ctx.lineTo(0, -enemy.radius);
      ctx.lineTo(-enemy.radius, 0);
      ctx.lineTo(0, enemy.radius);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (enemy.type === 'dreadnought') {
      ctx.fillRect(-enemy.radius, -enemy.radius * 0.85, enemy.radius * 2, enemy.radius * 1.7);
      ctx.strokeRect(-enemy.radius, -enemy.radius * 0.85, enemy.radius * 2, enemy.radius * 1.7);
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Bruiser hex
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const px = Math.cos(a) * enemy.radius;
        const py = Math.sin(a) * enemy.radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // HP & Shield bars above enemy
    const barW = enemy.type === 'dreadnought' ? 38 : 22;
    const barY = -enemy.radius - 10;
    ctx.fillStyle = 'rgba(11, 17, 30, 0.88)';
    ctx.fillRect(-barW / 2, barY, barW, 4);
    const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
    ctx.fillStyle = hpRatio > 0.45 ? '#10B981' : '#EF4444';
    ctx.fillRect(-barW / 2, barY, barW * hpRatio, 4);

    if (enemy.maxShield > 0 && enemy.shield > 0) {
      const shRatio = Math.max(0, enemy.shield / enemy.maxShield);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-barW / 2, barY - 3, barW * shRatio, 2);
    }

    ctx.restore();
  }

  private drawProjectile(ctx: CanvasRenderingContext2D, p: Projectile): void {
    if (p.turretType === 'mortar') {
      const arcHeight = Math.sin(Math.min(1, p.progress) * Math.PI) * 34;
      // Ground shadow
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fill();

      // Shell
      ctx.beginPath();
      ctx.arc(p.x, p.y - arcHeight, 5, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    } else {
      const angle = Math.atan2(p.targetY - p.startY, p.targetX - p.startX);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-6, -1.5, 10, 3);
      ctx.restore();
    }
  }

  private drawLightningArc(ctx: CanvasRenderingContext2D, arc: LightningArc): void {
    if (arc.points.length < 2) return;
    const alpha = Math.max(0, arc.life / arc.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = arc.color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(arc.points[0].x, arc.points[0].y);

    for (let i = 1; i < arc.points.length; i++) {
      const prev = arc.points[i - 1];
      const next = arc.points[i];
      const midX = (prev.x + next.x) / 2 + (Math.random() - 0.5) * 14;
      const midY = (prev.y + next.y) / 2 + (Math.random() - 0.5) * 14;
      ctx.lineTo(midX, midY);
      ctx.lineTo(next.x, next.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawBlast(ctx: CanvasRenderingContext2D, blast: BlastEffect): void {
    const progress = 1 - blast.life / blast.maxLife;
    const alpha = Math.max(0, blast.life / blast.maxLife);
    const curRadius =
      blast.kind === 'cryo' || blast.kind === 'repair'
        ? blast.radius * (0.25 + progress * 0.75)
        : blast.radius * (0.35 + progress * 0.65);

    ctx.save();
    if (blast.kind === 'orbital') {
      // Vertical lance flash
      ctx.fillStyle = `rgba(245, 158, 11, ${alpha * 0.45})`;
      ctx.fillRect(blast.x - 10 * alpha, 0, 20 * alpha, blast.y);
    }

    ctx.beginPath();
    ctx.arc(blast.x, blast.y, curRadius, 0, Math.PI * 2);
    ctx.strokeStyle = blast.color;
    ctx.globalAlpha = alpha * 0.85;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = blast.color;
    ctx.globalAlpha = alpha * 0.16;
    ctx.fill();
    ctx.restore();
  }
}
