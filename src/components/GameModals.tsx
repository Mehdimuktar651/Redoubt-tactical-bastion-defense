import { Play, RotateCcw, Home, ArrowRight, Trophy } from 'lucide-react';
import { DIFFICULTIES, SECTORS } from '../game/constants';
import { GameState, HudSnapshot, SectorId } from '../game/types';

interface GameModalsProps {
  gameState: GameState;
  hud: HudSnapshot | null;
  onResume: () => void;
  onRestart: () => void;
  onNextSector: (nextSector: SectorId) => void;
  onMainMenu: () => void;
}

const SECTOR_ORDER: SectorId[] = ['canyon', 'switchback', 'citadel_gate'];

export function GameModals({
  gameState,
  hud,
  onResume,
  onRestart,
  onNextSector,
  onMainMenu,
}: GameModalsProps) {
  if (gameState !== 'PAUSED' && gameState !== 'ROUND_SUMMARY' && gameState !== 'GAME_OVER') {
    return null;
  }

  if (gameState === 'PAUSED') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pause-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
      >
        <div className="w-full max-w-sm rounded-xl border border-slate-800 bg-[#131C2D] p-6">
          <p className="text-xs font-medium text-amber-400">Simulation Paused</p>
          <h2 id="pause-title" className="mt-1 font-display text-2xl font-bold text-slate-100">
            Hold Position
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {hud ? `${SECTORS[hud.sectorId].name} · Wave ${hud.wave}` : 'Ready to resume.'}
          </p>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={onResume}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              <Play className="h-4 w-4" />
              <span>Resume</span>
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-600 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Restart Sector</span>
            </button>
            <button
              type="button"
              onClick={onMainMenu}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-800 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-400 hover:text-slate-200 transition-colors"
            >
              <Home className="h-4 w-4" />
              <span>Main Menu</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!hud) return null;

  const isVictory = gameState === 'ROUND_SUMMARY';
  const currentIndex = SECTOR_ORDER.indexOf(hud.sectorId);
  const nextSector =
    currentIndex >= 0 && currentIndex < SECTOR_ORDER.length - 1
      ? SECTOR_ORDER[currentIndex + 1]
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="endgame-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#131C2D] p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p
              className={`text-xs font-medium ${
                isVictory ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {isVictory
                ? 'Sector Secured · Beacon Intact'
                : 'Perimeter Breached · Beacon Lost'}
            </p>
            <h2
              id="endgame-title"
              className="mt-1 font-display text-3xl font-bold text-slate-100"
            >
              {isVictory ? 'Victory' : 'Game Over'}
            </h2>
          </div>
          {isVictory && (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/15 text-amber-400">
              <Trophy className="h-5 w-5" />
            </div>
          )}
        </div>

        <p className="mt-2 text-sm text-slate-400">
          {SECTORS[hud.sectorId].name} · {DIFFICULTIES[hud.difficultyId].name}
          {hud.isNewBestScore ? ' · New Best Score' : ''}
        </p>

        <dl className="mt-6 grid grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-900/80 p-4 font-mono tabular-nums">
          <div>
            <dt className="text-[11px] font-sans text-slate-400">Final Score</dt>
            <dd className="mt-0.5 text-xl font-semibold text-amber-400">
              {hud.score.toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-sans text-slate-400">Waves Cleared</dt>
            <dd className="mt-0.5 text-xl font-semibold text-slate-100">
              {isVictory ? hud.wave : Math.max(0, hud.wave - 1)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-sans text-slate-400">Raiders Neutralized</dt>
            <dd className="mt-0.5 text-base font-semibold text-slate-100">
              {hud.enemiesDefeated}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-sans text-slate-400">Total Damage</dt>
            <dd className="mt-0.5 text-base font-semibold text-slate-100">
              {hud.totalDamageDealt.toLocaleString()}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-2.5">
          {isVictory && nextSector && (
            <button
              type="button"
              onClick={() => onNextSector(nextSector)}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              <span>Next Sector</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onRestart}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              isVictory && nextSector
                ? 'border border-slate-700 bg-slate-900 text-slate-100 hover:border-slate-600'
                : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-800 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-400 hover:text-slate-200 transition-colors"
          >
            <Home className="h-4 w-4" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
