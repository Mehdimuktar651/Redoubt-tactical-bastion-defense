import { useEffect, useRef, useState } from 'react';
import { ARENA_HEIGHT, ARENA_WIDTH } from '../game/constants';
import { GameEngine } from '../game/engine';
import { GameState, Point, PowerId, TurretType } from '../game/types';

interface GameCanvasProps {
  engine: GameEngine;
  gameState: GameState;
  armedTurretType: TurretType | null;
  armedPowerId: PowerId | null;
  onPadAction: (padId: string) => void;
  onPowerTarget: (x: number, y: number) => void;
  onCancelArmed: () => void;
}

export function GameCanvas({
  engine,
  gameState,
  armedTurretType,
  armedPowerId,
  onPadAction,
  onPowerTarget,
  onCancelArmed,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoverPointRef = useRef<Point | null>(null);
  const hoveredPadIdRef = useRef<string | null>(null);

  const armedTurretRef = useRef<TurretType | null>(armedTurretType);
  const armedPowerRef = useRef<PowerId | null>(armedPowerId);
  const gameStateRef = useRef<GameState>(gameState);

  const [cursorMode, setCursorMode] = useState<'default' | 'pointer' | 'crosshair'>('default');

  useEffect(() => {
    armedTurretRef.current = armedTurretType;
  }, [armedTurretType]);

  useEffect(() => {
    armedPowerRef.current = armedPowerId;
  }, [armedPowerId]);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = ARENA_WIDTH * dpr;
    canvas.height = ARENA_HEIGHT * dpr;

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const paused = gameStateRef.current !== 'PLAYING';
      engine.step(dt, paused);

      ctx.save();
      ctx.scale(dpr, dpr);
      engine.render(ctx, {
        hoverPoint: hoverPointRef.current,
        hoveredPadId: hoveredPadIdRef.current,
        armedTurretType: armedTurretRef.current,
        armedPowerId: armedPowerRef.current,
      });
      ctx.restore();

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [engine]);

  const toLogicalCoords = (clientX: number, clientY: number): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * ARENA_WIDTH,
      y: ((clientY - rect.top) / rect.height) * ARENA_HEIGHT,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toLogicalCoords(e.clientX, e.clientY);
    hoverPointRef.current = pt;
    if (!pt) return;

    const padId = engine.findPadAt(pt.x, pt.y);
    hoveredPadIdRef.current = padId;

    if (armedPowerId) {
      setCursorMode('crosshair');
    } else if (padId) {
      setCursorMode('pointer');
    } else {
      setCursorMode('default');
    }
  };

  const handlePointerLeave = () => {
    hoverPointRef.current = null;
    hoveredPadIdRef.current = null;
    setCursorMode('default');
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameState !== 'PLAYING') return;
    const pt = toLogicalCoords(e.clientX, e.clientY);
    if (!pt) return;

    if (armedPowerId) {
      onPowerTarget(pt.x, pt.y);
      return;
    }

    const padId = engine.findPadAt(pt.x, pt.y);
    if (padId) {
      onPadAction(padId);
    } else {
      engine.clearSelection();
    }
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    onCancelArmed();
    engine.clearSelection();
  };

  const cursorClass =
    cursorMode === 'crosshair'
      ? 'cursor-crosshair'
      : cursorMode === 'pointer'
        ? 'cursor-pointer'
        : 'cursor-default';

  return (
    <div className="relative flex items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-[#0B111E]">
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        className={`block aspect-[16/10] w-full max-h-[calc(100vh-120px)] touch-none ${cursorClass}`}
      />

      {armedPowerId && (
        <div className="pointer-events-none absolute top-3 left-3 rounded-md border border-amber-500/50 bg-slate-950/90 px-3 py-1.5 text-xs font-medium text-amber-300">
          Click on the battlefield to deploy · Right-click or Esc to cancel
        </div>
      )}

      {!armedPowerId && armedTurretType && (
        <div className="pointer-events-none absolute top-3 left-3 rounded-md border border-emerald-500/40 bg-slate-950/90 px-3 py-1.5 text-xs font-medium text-emerald-300">
          Click an empty anchor pad to place turret · Esc to cancel
        </div>
      )}
    </div>
  );
}
