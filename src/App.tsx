/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from './game/GameEngine';
import { HUD } from './components/HUD';
import { TitleScreen } from './components/TitleScreen';
import { CodexModal } from './components/CodexModal';
import { GameOverModal } from './components/GameOverModal';
import { VictoryModal } from './components/VictoryModal';
import { Play, Eye } from 'lucide-react';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  // High-level App State
  const [gameState, setGameState] = useState<'TITLE' | 'PLAYING' | 'GAMEOVER' | 'VICTORY'>('TITLE');
  const [isPaused, setIsPaused] = useState(false);
  const [isCodexOpen, setIsCodexOpen] = useState(false);
  const [isUiHidden, setIsUiHidden] = useState(false);
  const isUiHiddenRef = useRef(false);

  const setUiHidden = useCallback((hidden: boolean) => {
    isUiHiddenRef.current = hidden;
    setIsUiHidden(hidden);
  }, []);

  // Force re-render counter for HUD sync
  const [, setTick] = useState(0);
  const forceUpdate = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (!canvasMountRef.current) return;

    // Initialize Game Engine once
    const engine = new GameEngine(canvasMountRef.current);
    engineRef.current = engine;

    engine.onStateUpdate = () => {
      forceUpdate();
    };

    engine.onGameOver = () => {
      setUiHidden(false);
      setGameState('GAMEOVER');
      forceUpdate();
    };

    engine.onVictory = () => {
      setUiHidden(false);
      setGameState('VICTORY');
      forceUpdate();
    };

    // Keyboard controls
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.code === 'KeyH') {
        e.preventDefault();
        setUiHidden(!isUiHiddenRef.current);
        return;
      }

      if (e.code === 'Space') {
        if (engine.isTitleMode) {
          handleStartGame();
        } else if (!engine.waveInProgress) {
          engine.startNextWave();
        }
      } else if (e.code === 'Enter') {
        if (engine.isTitleMode) {
          handleStartGame();
        }
      } else if (e.code === 'Escape') {
        if (isUiHiddenRef.current) {
          setUiHidden(false);
        } else if (!engine.isTitleMode) {
          togglePause();
        }
      } else if (e.code === 'Digit1') {
        engine.activateSpell('meteor');
      } else if (e.code === 'Digit2') {
        engine.activateSpell('blizzard');
      } else if (e.code === 'Digit3') {
        engine.activateSpell('aegis');
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      engine.destroy();
    };
  }, [forceUpdate, setUiHidden]);

  const handleStartGame = () => {
    if (!engineRef.current) return;
    engineRef.current.isTitleMode = false;
    engineRef.current.setTopDownCamera();
    setGameState('PLAYING');
    forceUpdate();
  };

  const handleRestart = () => {
    if (!engineRef.current) return;
    engineRef.current.restartGame();
    setGameState('PLAYING');
    setIsPaused(false);
    forceUpdate();
  };

  const handleReturnToMain = () => {
    if (!engineRef.current) return;
    engineRef.current.restartGame();
    engineRef.current.isTitleMode = true;
    engineRef.current.cameraTarget.set(14, 2, -12);
    engineRef.current.cameraRadius = 64;
    engineRef.current.cameraTheta = Math.PI * 0.34;
    engineRef.current.cameraPhi = Math.PI * 0.31;
    engineRef.current.updateCameraPosition();
    setGameState('TITLE');
    setIsPaused(false);
    forceUpdate();
  };

  const handleContinueEndless = () => {
    if (!engineRef.current) return;
    setGameState('PLAYING');
    engineRef.current.startNextWave();
    forceUpdate();
  };

  const togglePause = () => {
    if (!engineRef.current) return;
    const nextPaused = !engineRef.current.isPaused;
    engineRef.current.isPaused = nextPaused;
    setIsPaused(nextPaused);
    forceUpdate();
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-stone-950 font-sans select-none">
      {/* Isolated 3D WebGL Canvas Mount Container */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />

      {/* All UI Overlays (Hidden cleanly when isUiHidden is true) */}
      {!isUiHidden && (
        <>
          {/* Atmospheric Vignette Overlay */}
          <div className="absolute inset-0 pointer-events-none vignette-radial opacity-60" />

          {/* Title Screen View */}
          {gameState === 'TITLE' && (
            <TitleScreen
              onStartGame={handleStartGame}
              onOpenCodex={() => setIsCodexOpen(true)}
              onHideUI={() => setUiHidden(true)}
            />
          )}

          {/* Active In-Game HUD */}
          {gameState === 'PLAYING' && engineRef.current && (
            <HUD
              engine={engineRef.current}
              onOpenCodex={() => setIsCodexOpen(true)}
              onTogglePause={togglePause}
              onHideUI={() => setUiHidden(true)}
              isPaused={isPaused}
            />
          )}

          {/* Pause Overlay Modal */}
          {isPaused && gameState === 'PLAYING' && (
            <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm pointer-events-auto">
              <div className="relative bg-stone-900 border border-stone-700/80 rounded-3xl pt-9 pb-7 px-7 max-w-sm w-full text-center shadow-[0_0_50px_rgba(0,0,0,0.85)]">
                {/* Floating Top Label Badge */}
                <h3 className="absolute -top-4 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-full bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 border border-amber-300 shadow-[0_4px_16px_rgba(245,158,11,0.4)] text-stone-950 font-black text-xs font-cinzel tracking-widest uppercase flex items-center gap-2 whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-stone-950/70" />
                  <span>작전 일시 정지 · PAUSED</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-stone-950/70" />
                </h3>

                <div className="mt-1 mb-6">
                  <div className="font-cinzel text-xl font-extrabold text-amber-300">전장 작전 보류</div>
                  <p className="text-xs text-stone-400 mt-1">당신의 간절함을 받은 카이로스가 당신의 바램을 들어줬습니다</p>
                </div>
                <div className="space-y-3">
                  <button
                    onClick={togglePause}
                    className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>전투 재개 (Resume)</span>
                  </button>
                  <button
                    onClick={() => setIsCodexOpen(true)}
                    className="w-full py-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    전략 도감 열기
                  </button>
                  <button
                    onClick={handleRestart}
                    className="w-full py-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-stone-200 text-xs transition-colors cursor-pointer"
                  >
                    새로 시작하기
                  </button>
                  <button
                    onClick={handleReturnToMain}
                    className="w-full py-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-amber-300 border border-stone-700/60 text-xs font-medium transition-colors cursor-pointer"
                  >
                    메인화면으로 돌아가기
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Game Over Modal */}
          {gameState === 'GAMEOVER' && engineRef.current && (
            <GameOverModal
              wave={engineRef.current.currentWaveIndex}
              kills={engineRef.current.totalKills}
              score={engineRef.current.score}
              onRestart={handleRestart}
            />
          )}

          {/* Victory Modal */}
          {gameState === 'VICTORY' && engineRef.current && (
            <VictoryModal
              kills={engineRef.current.totalKills}
              score={engineRef.current.score}
              onContinueEndless={handleContinueEndless}
              onRestart={handleRestart}
            />
          )}

          {/* Codex Modal */}
          {isCodexOpen && <CodexModal onClose={() => setIsCodexOpen(false)} />}
        </>
      )}

      {/* Ultra-discreet UI Restore Trigger when all UI is hidden */}
      {isUiHidden && (
        <button
          onClick={() => setUiHidden(false)}
          className="fixed top-4 right-4 z-50 px-3 py-2 rounded-xl bg-stone-900/90 border border-stone-700/80 text-stone-200 hover:border-amber-400 hover:text-amber-300 shadow-lg flex items-center gap-2 text-xs font-semibold opacity-15 hover:opacity-100 focus:opacity-100 transition-opacity duration-200 cursor-pointer"
          title="UI 다시 보이기 (단축키: H 또는 ESC)"
        >
          <Eye className="w-4 h-4" />
          <span>UI 보이기 (H)</span>
        </button>
      )}
    </div>
  );
}
