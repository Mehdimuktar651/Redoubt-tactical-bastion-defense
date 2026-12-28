import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CommandDock } from './components/CommandDock';
import { GameCanvas } from './components/GameCanvas';
import { GameModals } from './components/GameModals';
import { TitleScreen } from './components/TitleScreen';
import { TopBar } from './components/TopBar';
import { soundEngine } from './game/audio';
import { POWER_SPECS } from './game/constants';
import { GameEngine } from './game/engine';
import {
  loadRecords,
  recordRunResult,
  resetRecords,
  saveRecords,
} from './game/storage';
import {
  CareerRecords,
  DifficultyId,
  GameState,
  HudSnapshot,
  LobbyTab,
  PowerId,
  SectorId,
  TargetPriority,
  TurretType,
} from './game/types';

export function App() {
  const [records, setRecords] = useState<CareerRecords>(() => {
    const initial = loadRecords();
    soundEngine.setMuted(initial.muted);
    return initial;
  });

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [lobbyTab, setLobbyTab] = useState<LobbyTab>('play');
  const [selectedSector, setSelectedSector] = useState<SectorId>('canyon');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyId>('frontier');

  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [armedTurretType, setArmedTurretType] = useState<TurretType | null>(null);
  const [armedPowerId, setArmedPowerId] = useState<PowerId | null>(null);

  const recordsRef = useRef(records);
  recordsRef.current = records;

  const engine = useMemo(
    () =>
      new GameEngine({
        onHudChange: (snapshot) => {
          setHud(snapshot);
        },
        onVictory: (snapshot) => {
          setArmedTurretType(null);
          setArmedPowerId(null);
          setGameState('ROUND_SUMMARY');
          setRecords((prev) =>
            recordRunResult(prev, {
              sectorId: snapshot.sectorId,
              score: snapshot.score,
              wave: snapshot.wave,
              enemiesDefeated: snapshot.enemiesDefeated,
              victory: true,
            })
          );
        },
        onGameOver: (snapshot) => {
          setArmedTurretType(null);
          setArmedPowerId(null);
          setGameState('GAME_OVER');
          setRecords((prev) =>
            recordRunResult(prev, {
              sectorId: snapshot.sectorId,
              score: snapshot.score,
              wave: Math.max(0, snapshot.wave - 1),
              enemiesDefeated: snapshot.enemiesDefeated,
              victory: false,
            })
          );
        },
      }),
    []
  );

  const startRun = useCallback(
    (sector: SectorId, difficulty: DifficultyId) => {
      setArmedTurretType(null);
      setArmedPowerId(null);
      engine.reset(sector, difficulty, recordsRef.current.bestScore);
      setGameState('PLAYING');
    },
    [engine]
  );

  const handleToggleMute = useCallback(() => {
    setRecords((prev) => {
      const muted = !prev.muted;
      soundEngine.setMuted(muted);
      const next = { ...prev, muted };
      saveRecords(next);
      return next;
    });
  }, []);

  const handleTogglePause = useCallback(() => {
    setGameState((prev) => {
      if (prev === 'PLAYING') return 'PAUSED';
      if (prev === 'PAUSED') return 'PLAYING';
      return prev;
    });
  }, []);

  const handleSelectTurretBlueprint = useCallback(
    (type: TurretType) => {
      setArmedPowerId(null);
      const snap = engine.getSnapshot();
      // If user clicked an empty pad first, build immediately on that pad
      if (snap.selectedPadId && !snap.selectedTurret) {
        const built = engine.buildTurret(snap.selectedPadId, type);
        if (built) {
          setArmedTurretType(null);
        }
        return;
      }
      engine.clearSelection();
      setArmedTurretType((prev) => (prev === type ? null : type));
    },
    [engine]
  );

  const handleSelectPower = useCallback(
    (powerId: PowerId) => {
      setArmedTurretType(null);
      const spec = POWER_SPECS[powerId];
      if (!spec.needsTarget) {
        engine.triggerPower(powerId);
        setArmedPowerId(null);
        return;
      }
      setArmedPowerId((prev) => (prev === powerId ? null : powerId));
    },
    [engine]
  );

  const handlePadAction = useCallback(
    (padId: string) => {
      const existing = engine.getTurretAtPad(padId);
      if (existing) {
        setArmedTurretType(null);
        engine.selectPad(padId);
        return;
      }
      if (armedTurretType) {
        const built = engine.buildTurret(padId, armedTurretType);
        if (built) {
          setArmedTurretType(null);
        }
        return;
      }
      engine.selectPad(padId);
    },
    [engine, armedTurretType]
  );

  const handlePowerTarget = useCallback(
    (x: number, y: number) => {
      if (!armedPowerId) return;
      const used = engine.triggerPower(armedPowerId, x, y);
      if (used) {
        setArmedPowerId(null);
      }
    },
    [engine, armedPowerId]
  );

  const handleCancelArmed = useCallback(() => {
    setArmedTurretType(null);
    setArmedPowerId(null);
  }, []);

  // Keyboard shortcuts during active play
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === 'Escape') {
        if (armedTurretType || armedPowerId) {
          setArmedTurretType(null);
          setArmedPowerId(null);
          return;
        }
        if (gameState === 'PLAYING' || gameState === 'PAUSED') {
          handleTogglePause();
        }
        return;
      }

      if (gameState !== 'PLAYING') {
        if (e.key.toLowerCase() === 'p' && gameState === 'PAUSED') {
          handleTogglePause();
        }
        return;
      }

      switch (e.key.toLowerCase()) {
        case '1':
          handleSelectTurretBlueprint('autocannon');
          break;
        case '2':
          handleSelectTurretBlueprint('arc_coil');
          break;
        case '3':
          handleSelectTurretBlueprint('mortar');
          break;
        case '4':
          handleSelectTurretBlueprint('cryo_spire');
          break;
        case 'q':
          handleSelectPower('kinetic_strike');
          break;
        case 'w':
          handleSelectPower('stasis_field');
          break;
        case 'e':
          handleSelectPower('hull_repair');
          break;
        case ' ':
          e.preventDefault();
          engine.startNextWave();
          break;
        case 'f':
          engine.toggleSpeed();
          break;
        case 'm':
          handleToggleMute();
          break;
        case 'p':
          handleTogglePause();
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    gameState,
    armedTurretType,
    armedPowerId,
    engine,
    handleSelectTurretBlueprint,
    handleSelectPower,
    handleToggleMute,
    handleTogglePause,
  ]);

  return (
    <div className="min-h-screen bg-[#0B111E] text-slate-100">
      <TopBar
        gameState={gameState}
        lobbyTab={lobbyTab}
        onSelectLobbyTab={setLobbyTab}
        onStartGame={() => startRun(selectedSector, selectedDifficulty)}
        hud={hud}
        muted={records.muted}
        onToggleMute={handleToggleMute}
        onToggleSpeed={() => engine.toggleSpeed()}
        onTogglePause={handleTogglePause}
        onQuitToMenu={() => {
          setArmedTurretType(null);
          setArmedPowerId(null);
          setGameState('TITLE_MENU');
        }}
      />

      {gameState === 'TITLE_MENU' ? (
        <TitleScreen
          lobbyTab={lobbyTab}
          selectedSector={selectedSector}
          selectedDifficulty={selectedDifficulty}
          records={records}
          onSelectSector={setSelectedSector}
          onSelectDifficulty={setSelectedDifficulty}
          onStartGame={() => startRun(selectedSector, selectedDifficulty)}
          onResetRecords={() => setRecords(resetRecords())}
        />
      ) : (
        <main className="mx-auto flex max-w-[1440px] flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-stretch">
          <div className="flex-1 min-w-0">
            <GameCanvas
              engine={engine}
              gameState={gameState}
              armedTurretType={armedTurretType}
              armedPowerId={armedPowerId}
              onPadAction={handlePadAction}
              onPowerTarget={handlePowerTarget}
              onCancelArmed={handleCancelArmed}
            />
          </div>

          {hud && (
            <CommandDock
              hud={hud}
              armedTurretType={armedTurretType}
              armedPowerId={armedPowerId}
              onSelectTurretBlueprint={handleSelectTurretBlueprint}
              onSelectPower={handleSelectPower}
              onUpgradeTurret={(id) => engine.upgradeTurret(id)}
              onSellTurret={(id) => engine.sellTurret(id)}
              onSetPriority={(id: string, p: TargetPriority) =>
                engine.setTurretPriority(id, p)
              }
              onSendWave={() => engine.startNextWave()}
            />
          )}
        </main>
      )}

      <GameModals
        gameState={gameState}
        hud={hud}
        onResume={() => setGameState('PLAYING')}
        onRestart={() => startRun(selectedSector, selectedDifficulty)}
        onNextSector={(nextSector) => {
          setSelectedSector(nextSector);
          startRun(nextSector, selectedDifficulty);
        }}
        onMainMenu={() => {
          setArmedTurretType(null);
          setArmedPowerId(null);
          setGameState('TITLE_MENU');
        }}
      />
    </div>
  );
}

export default App;
