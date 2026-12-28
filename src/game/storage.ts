import { CareerRecords, SectorId } from './types';

const STORAGE_KEY = 'redoubt_records_v1';

const DEFAULT_RECORDS: CareerRecords = {
  bestScore: 0,
  highestWave: 0,
  totalEnemiesDefeated: 0,
  victories: 0,
  gamesPlayed: 0,
  sectorBestScores: {
    canyon: 0,
    switchback: 0,
    citadel_gate: 0,
  },
  muted: false,
};

export function loadRecords(): CareerRecords {
  if (typeof window === 'undefined') return { ...DEFAULT_RECORDS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_RECORDS };
    const parsed = JSON.parse(raw) as Partial<CareerRecords>;
    return {
      ...DEFAULT_RECORDS,
      ...parsed,
      sectorBestScores: {
        ...DEFAULT_RECORDS.sectorBestScores,
        ...(parsed.sectorBestScores ?? {}),
      },
    };
  } catch {
    return { ...DEFAULT_RECORDS };
  }
}

export function saveRecords(records: CareerRecords): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

export function recordRunResult(
  current: CareerRecords,
  params: {
    sectorId: SectorId;
    score: number;
    wave: number;
    enemiesDefeated: number;
    victory: boolean;
  }
): CareerRecords {
  const next: CareerRecords = {
    ...current,
    bestScore: Math.max(current.bestScore, params.score),
    highestWave: Math.max(current.highestWave, params.wave),
    totalEnemiesDefeated: current.totalEnemiesDefeated + params.enemiesDefeated,
    victories: current.victories + (params.victory ? 1 : 0),
    gamesPlayed: current.gamesPlayed + 1,
    sectorBestScores: {
      ...current.sectorBestScores,
      [params.sectorId]: Math.max(
        current.sectorBestScores[params.sectorId] ?? 0,
        params.score
      ),
    },
  };
  saveRecords(next);
  return next;
}

export function resetRecords(): CareerRecords {
  const fresh = { ...DEFAULT_RECORDS, sectorBestScores: { ...DEFAULT_RECORDS.sectorBestScores } };
  saveRecords(fresh);
  return fresh;
}
