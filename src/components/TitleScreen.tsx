import React from 'react';
import { BookOpen, Play, Sparkles, EyeOff } from 'lucide-react';
import { soundFx } from '../audio/soundEffects';

interface TitleScreenProps {
  onStartGame: () => void;
  onOpenCodex: () => void;
  onHideUI: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStartGame, onOpenCodex, onHideUI }) => {
  const handleStart = () => {
    soundFx.playWarHorn();
    onStartGame();
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between items-center p-6 md:p-12 z-20">
      {/* Top-right Hide UI button */}
      <button
        onClick={onHideUI}
        className="absolute top-5 right-5 md:top-8 md:right-8 pointer-events-auto px-3.5 py-2 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-700/80 hover:border-amber-500/60 text-stone-300 hover:text-amber-300 text-xs font-semibold shadow-lg flex items-center gap-2 transition-colors cursor-pointer"
        title="전체 UI 숨기기 (단축키: H)"
      >
        <EyeOff className="w-4 h-4" />
        <span>UI 숨기기 (H)</span>
      </button>

      {/* Top subtle badge */}
      <div className="pointer-events-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-stone-900/90 border border-amber-600/50 shadow-xl">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="font-cinzel text-xs font-bold tracking-widest text-amber-200 uppercase">
            Aethelgard: The Imperial Citadel
          </span>
        </div>
      </div>

      {/* Hero Bespoke Inline SVG Title Lockup with 30-40% Negative Space */}
      <div className="flex flex-col items-center max-w-2xl text-center my-auto pointer-events-auto">
        {/* Bespoke Royal Crown & Crossed Weapons Emblem SVG */}
        <div className="w-24 h-24 mb-4 filter drop-shadow-[0_0_25px_rgba(245,158,11,0.5)]">
          <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            {/* Medieval Shield */}
            <path
              d="M50 10 L85 22 V50 C85 75 50 92 50 92 C50 92 15 75 15 50 V22 L50 10 Z"
              fill="#1c1917"
              stroke="#d97706"
              strokeWidth="3"
            />
            {/* Red Field */}
            <path
              d="M50 16 L80 26 V48 C80 70 50 85 50 85 C50 85 20 70 20 48 V26 L50 16 Z"
              fill="#7f1d1d"
            />
            {/* Modern Assault Rifle & Medieval Sword Cross silhouette */}
            {/* Medieval Sword */}
            <line x1="30" y1="30" x2="70" y2="70" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
            <line x1="33" y1="41" x2="41" y2="33" stroke="#f59e0b" strokeWidth="2.5" />
            {/* Modern Assault Rifle */}
            <line x1="70" y1="30" x2="30" y2="70" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="52" y="44" width="8" height="12" fill="#94a3b8" rx="1" />
            {/* Golden Royal Crown */}
            <path
              d="M32 45 L30 35 L40 40 L50 30 L60 40 L70 35 L68 45 Z"
              fill="#fbbf24"
              stroke="#b45309"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        {/* Main Title */}
        <h1 className="font-cinzel text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 drop-shadow-lg">
          제국의 요새
        </h1>
        <h2 className="text-lg sm:text-xl md:text-2xl font-bold tracking-widest text-stone-200 mt-2 flex items-center justify-center gap-2">
          <span>강철과 화약의 침공</span>
          <span className="text-xs px-2 py-0.5 rounded bg-red-950/80 border border-red-700 text-red-300 font-mono">
            IMPERIAL SIEGE TD
          </span>
        </h2>

        {/* Story brief */}
        <p className="mt-4 text-xs sm:text-sm text-stone-300 max-w-lg leading-relaxed font-normal">
          거대한 성벽으로 둘러싸인 제국의 수도와 마을에 <b className="text-red-400">현대 화기(돌격소총, RPG, 장갑차, 드론)</b>로
          무장한 고블린·오크 군단이 침공해옵니다! 중세 방어탑과 현대 병기를 배치하고,
          황제의 칙령 마법으로 제국을 사수하십시오!
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mt-8 w-full justify-center">
          <button
            onClick={handleStart}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 border border-amber-300 text-stone-950 font-black tracking-wider text-base shadow-[0_0_35px_rgba(245,158,11,0.5)] transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>전장 출정 (Start Defense)</span>
          </button>

          <button
            onClick={onOpenCodex}
            className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-stone-900/90 hover:bg-stone-850 border border-stone-700 hover:border-amber-500 text-stone-200 font-bold text-sm shadow-xl transition-all flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>무기 및 적군 도감</span>
          </button>
        </div>
      </div>

      {/* Flat Single-line Control Hint */}
      <div className="pointer-events-auto">
        <p className="text-stone-400 font-mono text-[11px] sm:text-xs tracking-wider bg-stone-950/80 px-4 py-1.5 rounded-full border border-stone-800 shadow-md">
          마우스 드래그 시점 회전 · 휠 줌 · 노드 클릭 타워 건설 · 스페이스바 웨이브 개시 · Esc 일시정지 · H 전체 UI 숨기기
        </p>
      </div>
    </div>
  );
};
