import { FastForward, Pause, Play, Volume2, VolumeX, LogOut } from 'lucide-react';
import { DIFFICULTIES, SECTORS } from '../game/constants';
import { GameState, HudSnapshot, LobbyTab } from '../game/types';
import { RedoubtEmblemIcon } from './GameIcons';

interface TopBarProps {
  gameState: GameState;
  lobbyTab: LobbyTab;
  onSelectLobbyTab: (tab: LobbyTab) => void;
  onStartGame: () => void;
  hud: HudSnapshot | null;
  muted: boolean;
  onToggleMute: () => void;
  onToggleSpeed: () => void;
  onTogglePause: () => void;
  onQuitToMenu: () => void;
}

export function TopBar({
  gameState,
  lobbyTab,
  onSelectLobbyTab,
  onStartGame,
  hud,
  muted,
  onToggleMute,
  onToggleSpeed,
  onTogglePause,
  onQuitToMenu,
}: TopBarProps) {
  if (gameState === 'TITLE_MENU') {
    const navItems: Array<{ id: LobbyTab; label: string }> = [
      { id: 'play', label: 'Play' },
      { id: 'turrets', label: 'Turrets' },
      { id: 'hostiles', label: 'Hostiles' },
      { id: 'records', label: 'Records' },
    ];

    return (
      <header className="border-b border-slate-800 bg-[#0B111E]/95">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-4">
          <button
            type="button"
            onClick={() => onSelectLobbyTab('play')}
            className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 hover:text-amber-400 transition-colors"
          >
            <RedoubtEmblemIcon className="h-6 w-6 text-slate-200" />
            <span>Redoubt</span>
          </button>

          <nav className="flex items-center gap-6 overflow-x-auto">
            {navItems.map((item) => {
              const active = lobbyTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectLobbyTab(item.id)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                    active
                      ? 'text-amber-400 border-b border-amber-400'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartGame}
              className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Start Game
            </button>
          </div>
        </div>
      </header>
    );
  }

  const sectorName = hud ? SECTORS[hud.sectorId].name : 'Sector';
  const diffName = hud ? DIFFICULTIES[hud.difficultyId].name : 'Standard';
  const waveText = hud
    ? hud.totalWaves
      ? `Wave ${hud.wave}/${hud.totalWaves}`
      : `Wave ${hud.wave}`
    : 'Wave 0';
  const hullRatio = hud ? hud.hull / hud.maxHull : 1;
  const hullStateLabel =
    hullRatio > 0.6 ? 'Intact' : hullRatio > 0.3 ? 'Damaged' : 'Critical';
  const hullColor =
    hullRatio > 0.6
      ? 'text-emerald-400'
      : hullRatio > 0.3
        ? 'text-amber-400'
        : 'text-rose-400';

  return (
    <header className="border-b border-slate-800 bg-[#0F172A]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0">
            <RedoubtEmblemIcon className="h-5 w-5 text-slate-200" />
            <span>Redoubt</span>
          </span>
          <span aria-hidden="true" className="text-slate-600 hidden sm:inline">
            ·
          </span>
          <span className="text-xs text-slate-400 truncate hidden sm:inline">
            {sectorName} · {diffName}
          </span>
        </div>

        {hud && (
          <div className="flex items-center gap-4 sm:gap-6 font-mono text-xs tabular-nums">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Wave</span>
              <span className="font-semibold text-slate-100">{waveText.replace('Wave ', '')}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Hull</span>
              <span className={`font-semibold ${hullColor}`}>
                {hud.hull}/{hud.maxHull} · {hullStateLabel}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Scrap</span>
              <span className="font-semibold text-amber-400">{hud.scrap}</span>
            </div>

            <div className="hidden md:flex items-center gap-1.5">
              <span className="text-slate-400">Score</span>
              <span className="font-semibold text-slate-100">
                {hud.score.toLocaleString()}
              </span>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSpeed}
            aria-label={`Simulation speed ${hud?.speedMultiplier ?? 1}x`}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              hud?.speedMultiplier === 2
                ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-slate-600'
            }`}
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>{hud?.speedMultiplier ?? 1}×</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="inline-flex items-center justify-center rounded-md border border-slate-700 bg-slate-800/80 p-1.5 text-slate-200 hover:border-slate-600 transition-colors"
          >
            {muted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label={gameState === 'PAUSED' ? 'Resume game' : 'Pause game'}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-600 transition-colors whitespace-nowrap shrink-0"
          >
            {gameState === 'PAUSED' ? (
              <>
                <Play className="h-3.5 w-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Resume</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Pause</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onQuitToMenu}
            aria-label="Return to main menu"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>
      </div>
    </header>
  );
}
