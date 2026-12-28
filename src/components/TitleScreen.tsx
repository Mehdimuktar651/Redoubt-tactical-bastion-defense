import { useState } from 'react';
import { Shield, RotateCcw } from 'lucide-react';
import appIconUrl from '../assets/images/redoubt_app_icon_1798025979724.jpg';
import keyArtUrl from '../assets/images/redoubt_bastion_keyart_1798024071177.jpg';
import { DIFFICULTIES, ENEMY_SPECS, SECTORS, TURRET_SPECS } from '../game/constants';
import {
  CareerRecords,
  DifficultyId,
  LobbyTab,
  SectorId,
} from '../game/types';
import { HostileIcon, RedoubtEmblemIcon, TurretIcon } from './GameIcons';

interface TitleScreenProps {
  lobbyTab: LobbyTab;
  selectedSector: SectorId;
  selectedDifficulty: DifficultyId;
  records: CareerRecords;
  onSelectSector: (sector: SectorId) => void;
  onSelectDifficulty: (diff: DifficultyId) => void;
  onStartGame: () => void;
  onResetRecords: () => void;
}

export function TitleScreen({
  lobbyTab,
  selectedSector,
  selectedDifficulty,
  records,
  onSelectSector,
  onSelectDifficulty,
  onStartGame,
  onResetRecords,
}: TitleScreenProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  if (lobbyTab === 'turrets') {
    const turrets = Object.values(TURRET_SPECS);
    return (
      <main className="mx-auto max-w-[1200px] px-6 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <p className="text-xs font-medium text-amber-400">Defensive Emplacements</p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-100">
              Turret Blueprints
            </h1>
          </div>
          <p className="max-w-md text-sm text-slate-400">
            Four modular turret frames, each upgradeable to Mk III with selectable targeting priorities.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {turrets.map((t) => {
            return (
              <section
                key={t.type}
                className="rounded-xl border border-slate-800 bg-[#131C2D] p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400">
                      Hotkey {t.hotkey} · {t.role}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-semibold text-slate-100">
                      {t.name}
                    </h2>
                  </div>
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-900"
                    style={{ color: t.accentColor }}
                  >
                    <TurretIcon type={t.type} className="h-5 w-5" />
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {t.description}
                </p>

                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-800 pt-4 font-mono text-xs tabular-nums">
                  <div>
                    <span className="block text-slate-400">Build Cost</span>
                    <span className="mt-0.5 block font-semibold text-amber-400">
                      {t.cost} Scrap
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Damage (I–III)</span>
                    <span className="mt-0.5 block font-semibold text-slate-100">
                      {t.damage.join(' / ')}
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Range</span>
                    <span className="mt-0.5 block font-semibold text-slate-100">
                      {t.range[0]}–{t.range[2]}m
                    </span>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </main>
    );
  }

  if (lobbyTab === 'hostiles') {
    const enemies = Object.values(ENEMY_SPECS);
    return (
      <main className="mx-auto max-w-[1200px] px-6 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <p className="text-xs font-medium text-amber-400">Threat Assessment</p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-100">
              Hostile Raider Classes
            </h1>
          </div>
          <p className="max-w-md text-sm text-slate-400">
            Identify shield barriers and high-speed flankers before committing scrap to the corridor.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {enemies.map((e) => (
            <section
              key={e.type}
              className="rounded-xl border border-slate-800 bg-[#131C2D] p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-400">{e.classification}</p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-slate-100">
                    {e.name}
                  </h2>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 shrink-0">
                  <HostileIcon type={e.type} color={e.color} className="h-6 w-6" />
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {e.description}
              </p>

              <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-800 pt-4 font-mono text-xs tabular-nums">
                <div>
                  <dt className="text-slate-400">Base Hull</dt>
                  <dd className="mt-0.5 font-semibold text-slate-100">{e.baseHp}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Shield</dt>
                  <dd className="mt-0.5 font-semibold text-sky-400">
                    {e.baseShield > 0 ? e.baseShield : 'None'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Bounty</dt>
                  <dd className="mt-0.5 font-semibold text-amber-400">
                    +{e.scrapReward}
                  </dd>
                </div>
              </dl>
            </section>
          ))}
        </div>
      </main>
    );
  }

  if (lobbyTab === 'records') {
    const sectors = Object.values(SECTORS);
    return (
      <main className="mx-auto max-w-[1040px] px-6 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <p className="text-xs font-medium text-amber-400">Local Career Log</p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-100">
              Bastion Records
            </h1>
          </div>
          <button
            type="button"
            onClick={onResetRecords}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-slate-100 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Records</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-[#131C2D] p-5">
            <p className="text-xs text-slate-400">Best Score</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-amber-400 tabular-nums">
              {records.bestScore.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#131C2D] p-5">
            <p className="text-xs text-slate-400">Highest Wave</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-slate-100 tabular-nums">
              {records.highestWave}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#131C2D] p-5">
            <p className="text-xs text-slate-400">Victories</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
              {records.victories}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#131C2D] p-5">
            <p className="text-xs text-slate-400">Raiders Neutralized</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-slate-100 tabular-nums">
              {records.totalEnemiesDefeated.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-slate-800 bg-[#131C2D] p-6">
          <h2 className="font-display text-lg font-semibold text-slate-100">
            Sector High Scores
          </h2>
          <div className="mt-4 divide-y divide-slate-800">
            {sectors.map((sec) => (
              <div
                key={sec.id}
                className="flex items-center justify-between gap-4 py-3.5 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-100">{sec.name}</p>
                  <p className="text-xs text-slate-400">{sec.subtitle}</p>
                </div>
                <p className="font-mono text-sm font-semibold text-amber-400 tabular-nums">
                  {(records.sectorBestScores[sec.id] ?? 0).toLocaleString()} pts
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  // Default 'play' Title Menu
  const sectorList = Object.values(SECTORS);
  const diffList = Object.values(DIFFICULTIES);
  const currentSector = SECTORS[selectedSector];
  const currentDifficulty = DIFFICULTIES[selectedDifficulty];

  return (
    <main className="mx-auto max-w-[1360px] px-6 py-8 lg:py-10">
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Left column: Controls & Configuration */}
        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div>
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-700/80 bg-[#131C2D]">
                {!iconFailed ? (
                  <img
                    src={appIconUrl}
                    alt="Redoubt octagonal bastion and beacon app icon"
                    referrerPolicy="no-referrer"
                    onError={() => setIconFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-200">
                    <RedoubtEmblemIcon className="h-10 w-10" />
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-amber-400">
                  Tactical Bastion Defense · Single Player
                </p>
                <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl text-balance">
                  Hold the Meridian Beacon
                </h1>
              </div>
            </div>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Construct interlocking turret lines across slate canyon chokepoints, strip armored shields with Arc Coils, and deploy orbital strikes before raiders breach the perimeter.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <p className="mb-2 text-xs font-medium text-slate-400">Select Sector</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {sectorList.map((sec) => {
                  const active = selectedSector === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => onSelectSector(sec.id)}
                      className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                        active
                          ? 'border-amber-500 bg-amber-500/10 text-slate-100'
                          : 'border-slate-800 bg-[#131C2D] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span className="block text-xs font-semibold whitespace-nowrap truncate">
                        {sec.name}
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] text-slate-400">
                        {sec.pads.length} pads
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-slate-400">{currentSector.description}</p>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-slate-400">Select Difficulty</p>
              <div className="grid grid-cols-3 gap-2">
                {diffList.map((d) => {
                  const active = selectedDifficulty === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onSelectDifficulty(d.id)}
                      className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                        active
                          ? 'border-amber-500 bg-amber-500/10 text-slate-100'
                          : 'border-slate-800 bg-[#131C2D] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span className="block text-xs font-semibold whitespace-nowrap">
                        {d.name}
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] text-slate-400">
                        {d.wavesCount ? `${d.wavesCount} waves` : 'Endless'}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-slate-400">{currentDifficulty.summary}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={onStartGame}
              className="rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              Start Game
            </button>
            <span className="text-xs text-slate-400">
              Hotkeys: 1–4 Build · Q/W/E Powers · Space Send Wave
            </span>
          </div>
        </div>

        {/* Right column: Key Art + Career Strip */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-7">
          <div className="relative flex-1 overflow-hidden rounded-xl border border-slate-800 bg-[#131C2D] min-h-[260px]">
            {!imageFailed ? (
              <img
                src={keyArtUrl}
                alt="Isometric tactical view of the Redoubt stone bastion and glowing central Meridian Beacon"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[300px] flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#131C2D] to-slate-950 p-8 text-center">
                <Shield className="h-12 w-12 text-amber-400" />
                <p className="mt-3 font-display text-xl font-semibold text-slate-100">
                  Meridian Perimeter
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Tactical Bastion Defense Arena
                </p>
              </div>
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B111E] via-[#0B111E]/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-6">
              <div>
                <p className="text-xs font-medium text-amber-400">
                  {currentSector.subtitle}
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-slate-100">
                  {currentSector.name}
                </p>
              </div>
              <p className="font-mono text-xs text-slate-300 tabular-nums">
                Start Scrap {currentSector.startingScrap + currentDifficulty.startingScrapBonus} · Hull {currentSector.maxHull}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 rounded-xl border border-slate-800 bg-[#131C2D] px-5 py-4 font-mono tabular-nums">
            <div>
              <p className="text-[11px] font-sans text-slate-400">Career Best</p>
              <p className="mt-0.5 text-lg font-semibold text-amber-400">
                {records.bestScore.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-sans text-slate-400">Highest Wave</p>
              <p className="mt-0.5 text-lg font-semibold text-slate-100">
                {records.highestWave}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-sans text-slate-400">Victories</p>
              <p className="mt-0.5 text-lg font-semibold text-emerald-400">
                {records.victories}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
