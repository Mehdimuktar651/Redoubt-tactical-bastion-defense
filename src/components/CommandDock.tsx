import { ArrowUpCircle, Play, Trash2 } from 'lucide-react';
import { POWER_SPECS, TURRET_SPECS } from '../game/constants';
import { HudSnapshot, PowerId, TargetPriority, TurretType } from '../game/types';
import { PowerIcon, TurretIcon } from './GameIcons';

interface CommandDockProps {
  hud: HudSnapshot;
  armedTurretType: TurretType | null;
  armedPowerId: PowerId | null;
  onSelectTurretBlueprint: (type: TurretType) => void;
  onSelectPower: (powerId: PowerId) => void;
  onUpgradeTurret: (turretId: string) => void;
  onSellTurret: (turretId: string) => void;
  onSetPriority: (turretId: string, priority: TargetPriority) => void;
  onSendWave: () => void;
}

export function CommandDock({
  hud,
  armedTurretType,
  armedPowerId,
  onSelectTurretBlueprint,
  onSelectPower,
  onUpgradeTurret,
  onSellTurret,
  onSetPriority,
  onSendWave,
}: CommandDockProps) {
  const turretList = Object.values(TURRET_SPECS);
  const powerList = Object.values(POWER_SPECS);
  const selected = hud.selectedTurret;

  const canSendEarly =
    hud.wave > 0 &&
    hud.enemiesRemaining > 0 &&
    !hud.waveActive &&
    (hud.totalWaves === null || hud.wave < hud.totalWaves);

  const betweenWaves = hud.wave > 0 && !hud.waveActive;
  const allWavesComplete = hud.totalWaves !== null && hud.wave >= hud.totalWaves;
  const sendDisabled =
    allWavesComplete || (hud.waveActive && hud.enemiesRemaining > 0 && hud.waveCountdown === 0 && !betweenWaves);

  let waveButtonLabel = 'Send Wave 1';
  if (hud.wave > 0) {
    if (allWavesComplete) {
      waveButtonLabel = 'Final Wave Active';
    } else if (hud.waveActive) {
      waveButtonLabel = `Wave ${hud.wave} Active · ${hud.enemiesRemaining} Left`;
    } else if (hud.waveCountdown > 0) {
      waveButtonLabel = `Send Wave ${hud.wave + 1} (${Math.ceil(hud.waveCountdown)}s · +20)`;
    } else {
      waveButtonLabel = `Send Wave ${hud.wave + 1}`;
    }
  }

  return (
    <aside className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#131C2D] p-4 lg:w-[340px] shrink-0">
      <div className="space-y-4">
        {/* Tactical Powers */}
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold text-slate-300">Tactical Powers</h2>
            <span className="font-mono text-[11px] text-slate-400">Q / W / E</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {powerList.map((p) => {
              const cd = hud.powerCooldowns[p.id];
              const isArmed = armedPowerId === p.id;
              const isRepairFull = p.id === 'hull_repair' && hud.hull >= hud.maxHull;
              const disabled = cd > 0 || isRepairFull;

              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelectPower(p.id)}
                  title={p.description}
                  className={`flex flex-col items-start justify-between rounded-lg border px-2.5 py-2 text-left transition-colors ${
                    isArmed
                      ? 'border-amber-500 bg-amber-500/15 text-amber-200'
                      : disabled
                        ? 'border-slate-800 bg-slate-900/60 text-slate-500 cursor-not-allowed'
                        : 'border-slate-700/80 bg-slate-900/80 text-slate-200 hover:border-slate-600'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <PowerIcon id={p.id} className="h-4 w-4 text-amber-400" />
                    <span className="font-mono text-[10px] text-slate-400">
                      {p.hotkey}
                    </span>
                  </div>
                  <span className="mt-1.5 block w-full truncate text-[11px] font-medium">
                    {p.name.split(' ')[0]}
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] tabular-nums text-slate-400">
                    {cd > 0
                      ? `${Math.ceil(cd)}s`
                      : isArmed
                        ? 'Aim'
                        : isRepairFull
                          ? 'Full'
                          : 'Ready'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="border-t border-slate-800" />

        {/* Selected Turret Inspector OR Turret Blueprints */}
        {selected ? (
          <section className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-slate-400">
                  Mk {selected.level === 1 ? 'I' : selected.level === 2 ? 'II' : 'III'} ·{' '}
                  {TURRET_SPECS[selected.type].role}
                </p>
                <h2 className="mt-0.5 font-display text-lg font-semibold text-slate-100">
                  {TURRET_SPECS[selected.type].name}
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-300 tabular-nums">
                {selected.kills} kills
              </span>
            </div>

            {(() => {
              const spec = TURRET_SPECS[selected.type];
              const idx = selected.level - 1;
              const nextIdx: 1 | 2 | null =
                selected.level === 1 ? 1 : selected.level === 2 ? 2 : null;
              const upgradeCost =
                selected.level < 3 ? spec.upgradeCosts[selected.level - 1] : null;
              const canUpgrade = upgradeCost !== null && hud.scrap >= upgradeCost;
              const sellValue = Math.round(selected.totalInvested * 0.75);

              return (
                <>
                  <dl className="grid grid-cols-3 gap-2 rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 font-mono text-xs tabular-nums">
                    <div>
                      <dt className="text-[10px] text-slate-400">Damage</dt>
                      <dd className="font-semibold text-slate-100">
                        {spec.damage[idx]}
                        {nextIdx !== null && (
                          <span className="text-emerald-400"> → {spec.damage[nextIdx]}</span>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-slate-400">Rate/s</dt>
                      <dd className="font-semibold text-slate-100">
                        {spec.fireRate[idx]}
                        {nextIdx !== null && (
                          <span className="text-emerald-400"> → {spec.fireRate[nextIdx]}</span>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-slate-400">Range</dt>
                      <dd className="font-semibold text-slate-100">
                        {spec.range[idx]}
                        {nextIdx !== null && (
                          <span className="text-emerald-400"> → {spec.range[nextIdx]}</span>
                        )}
                      </dd>
                    </div>
                  </dl>

                  <div>
                    <p className="mb-1.5 text-[11px] font-medium text-slate-400">
                      Target Priority
                    </p>
                    <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-900 p-1">
                      {(['first', 'strongest', 'closest'] as TargetPriority[]).map((prio) => (
                        <button
                          key={prio}
                          type="button"
                          onClick={() => onSetPriority(selected.id, prio)}
                          className={`rounded-md py-1.5 text-[11px] font-medium capitalize transition-colors ${
                            selected.priority === prio
                              ? 'bg-slate-700 text-slate-100'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {prio}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={!canUpgrade}
                      onClick={() => onUpgradeTurret(selected.id)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        upgradeCost === null
                          ? 'border-slate-800 bg-slate-900/50 text-slate-500 cursor-default'
                          : canUpgrade
                            ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                            : 'border-slate-800 bg-slate-900/50 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <ArrowUpCircle className="h-3.5 w-3.5" />
                      <span>
                        {upgradeCost === null ? 'Max Tier' : `Upgrade (${upgradeCost})`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSellTurret(selected.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-medium text-rose-300 hover:border-rose-500/50 hover:bg-rose-500/10 transition-colors whitespace-nowrap"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Sell (+{sellValue})</span>
                    </button>
                  </div>
                </>
              );
            })()}
          </section>
        ) : (
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-300">
                {hud.selectedPadId ? 'Place Turret on Selected Pad' : 'Turret Blueprints'}
              </h2>
              <span className="font-mono text-[11px] text-slate-400">Keys 1–4</span>
            </div>

            <div className="space-y-2">
              {turretList.map((spec) => {
                const affordable = hud.scrap >= spec.cost;
                const isArmed = armedTurretType === spec.type;

                return (
                  <button
                    key={spec.type}
                    type="button"
                    onClick={() => onSelectTurretBlueprint(spec.type)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      isArmed
                        ? 'border-amber-500 bg-amber-500/15'
                        : affordable
                          ? 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                          : 'border-slate-800/70 bg-slate-900/40 opacity-65 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-700/80 bg-slate-950"
                        style={{ color: spec.accentColor }}
                      >
                        <TurretIcon type={spec.type} className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-100">
                          {spec.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          {spec.role}
                        </p>
                      </div>
                    </div>

                    <div className="text-right font-mono shrink-0 tabular-nums">
                      <span
                        className={`block text-xs font-semibold ${
                          affordable ? 'text-amber-400' : 'text-rose-400'
                        }`}
                      >
                        {spec.cost}
                      </span>
                      <span className="block text-[10px] text-slate-500">[{spec.hotkey}]</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Wave Trigger */}
      <div className="border-t border-slate-800 pt-3">
        {hud.wave === 0 && (
          <p className="mb-2 text-xs text-slate-400">
            Select any pad on the map to build turrets before starting Wave 1.
          </p>
        )}
        <button
          type="button"
          disabled={sendDisabled && !canSendEarly}
          onClick={onSendWave}
          className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            sendDisabled && !canSendEarly
              ? 'border border-slate-800 bg-slate-900 text-slate-400 cursor-default'
              : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
          }`}
        >
          <Play className="h-3.5 w-3.5" />
          <span>{waveButtonLabel}</span>
        </button>
      </div>
    </aside>
  );
}
