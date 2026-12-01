import React from 'react';
import { Skull, RotateCcw, Award } from 'lucide-react';

interface GameOverModalProps {
  wave: number;
  kills: number;
  score: number;
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({ wave, kills, score, onRestart }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-stone-900 border border-red-800/80 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-[0_0_50px_rgba(220,38,38,0.3)]">
        {/* Skull Icon */}
        <div className="w-20 h-20 mx-auto rounded-3xl bg-red-950/80 border border-red-600/80 flex items-center justify-center text-red-500 mb-5 shadow-2xl">
          <Skull className="w-10 h-10 animate-pulse" />
        </div>

        <h2 className="font-cinzel text-3xl font-extrabold text-red-500 tracking-wider">
          제국 수도 함락
        </h2>
        <p className="text-stone-300 text-sm mt-2">
          현대 화기로 무장한 오크 군단의 맹공에 제국의 성벽과 마을이 무너지고 말았습니다...
        </p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 my-6 p-4 rounded-2xl bg-stone-950/80 border border-stone-800 text-center">
          <div>
            <div className="text-[11px] text-stone-400">도달 웨이브</div>
            <div className="font-mono text-xl font-bold text-amber-400 mt-0.5">제{wave}파</div>
          </div>
          <div>
            <div className="text-[11px] text-stone-400">처치한 적</div>
            <div className="font-mono text-xl font-bold text-emerald-400 mt-0.5">{kills}기</div>
          </div>
          <div>
            <div className="text-[11px] text-stone-400">최종 점수</div>
            <div className="font-mono text-xl font-bold text-sky-400 mt-0.5">{score}</div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={onRestart}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-stone-950 font-black text-sm tracking-wider shadow-xl transition-all hover:scale-102 active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>제국 재건 및 복수전 시작</span>
        </button>
      </div>
    </div>
  );
};
