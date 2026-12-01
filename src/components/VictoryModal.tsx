import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Crown, ArrowRight, RotateCcw, Trophy } from 'lucide-react';

interface VictoryModalProps {
  score: number;
  kills: number;
  onContinueEndless: () => void;
  onRestart: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({ score, kills, onContinueEndless, onRestart }) => {
  useEffect(() => {
    // Grand royal victory confetti cannon
    const duration = 3 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#fbbf24', '#f59e0b', '#d97706', '#ef4444', '#3b82f6'],
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#fbbf24', '#f59e0b', '#d97706', '#ef4444', '#3b82f6'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-stone-900 border border-amber-500/80 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-[0_0_60px_rgba(245,158,11,0.4)]">
        {/* Crown Icon */}
        <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-950/80 border border-amber-500 flex items-center justify-center text-amber-400 mb-5 shadow-2xl">
          <Crown className="w-10 h-10" />
        </div>

        <h2 className="font-cinzel text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-amber-200 tracking-wider">
          제국의 대승리!
        </h2>
        <p className="text-stone-300 text-sm mt-2">
          황제 폐하와 제국 성곽의 위대한 방어군이 기계화 오크 워로드를 쓰러뜨리고 제국과 백성들을 지켜냈습니다!
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2 my-6 p-4 rounded-2xl bg-stone-950/80 border border-stone-800 text-center">
          <div>
            <div className="text-[11px] text-stone-400">격퇴한 군단</div>
            <div className="font-mono text-xl font-bold text-emerald-400 mt-0.5">{kills}기 섬멸</div>
          </div>
          <div>
            <div className="text-[11px] text-stone-400">영예 점수</div>
            <div className="font-mono text-xl font-bold text-amber-400 mt-0.5">{score}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          <button
            onClick={onContinueEndless}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-stone-950 font-black text-sm tracking-wider shadow-xl transition-all hover:scale-102 active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Trophy className="w-4 h-4" />
            <span>무한 침공 모드 계속하기 (Endless)</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onRestart}
            className="w-full py-3 rounded-2xl bg-stone-800 hover:bg-stone-750 text-stone-300 font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>새 게임 시작</span>
          </button>
        </div>
      </div>
    </div>
  );
};
