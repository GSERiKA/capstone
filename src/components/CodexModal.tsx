import React, { useState } from 'react';
import { TOWER_CONFIGS, ENEMY_CONFIGS, ROYAL_SPELLS } from '../game/gameData';
import { TowerType, EnemyType } from '../types/game';
import { Shield, Skull, Sparkles, X } from 'lucide-react';

interface CodexModalProps {
  onClose: () => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'towers' | 'enemies' | 'spells'>('towers');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md">
      <div className="bg-stone-900 border border-stone-700/80 rounded-2xl w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:p-5 border-b border-stone-800 bg-stone-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-950 border border-amber-600/60 flex items-center justify-center text-amber-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-cinzel text-lg md:text-xl font-bold text-amber-300">
                AETHELGARD CODEX (왕실 전략 전술 도감)
              </h2>
              <p className="text-xs text-stone-400">
                중세 방어 병기와 현대 화기로 무장한 고블린·오크 군단의 전력 분석
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-stone-800 bg-stone-950/40 p-2 gap-2">
          <button
            onClick={() => setActiveTab('towers')}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'towers'
                ? 'bg-amber-600 text-stone-950 shadow-md font-extrabold'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/50'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>방어 타워 (중세 5종 · 현대 3종)</span>
          </button>
          <button
            onClick={() => setActiveTab('enemies')}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'enemies'
                ? 'bg-red-600 text-stone-950 shadow-md font-extrabold'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/50'
            }`}
          >
            <Skull className="w-4 h-4" />
            <span>현대화 침략군 (7종)</span>
          </button>
          <button
            onClick={() => setActiveTab('spells')}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'spells'
                ? 'bg-indigo-600 text-stone-950 shadow-md font-extrabold'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/50'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>국왕의 칙령 (3종)</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          {activeTab === 'towers' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(TOWER_CONFIGS) as TowerType[]).map((type) => {
                const t = TOWER_CONFIGS[type];
                return (
                  <div
                    key={type}
                    className="p-4 rounded-xl bg-stone-950/60 border border-stone-800 hover:border-amber-500/50 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-base text-stone-100">{t.name}</h3>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                t.era === 'modern'
                                  ? 'bg-cyan-950 text-cyan-300 border-cyan-600/60'
                                  : 'bg-amber-950 text-amber-300 border-amber-600/60'
                              }`}
                            >
                              {t.era === 'modern' ? '현대타워' : '중세타워'}
                            </span>
                          </div>
                          <span className="text-xs text-amber-400 font-cinzel">{t.subName}</span>
                        </div>
                        <span className="font-mono text-sm font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-600/40">
                          {t.cost}G
                        </span>
                      </div>
                      <p className="text-xs text-stone-300 mt-2 leading-relaxed">{t.description}</p>
                      <div className="mt-3 p-2.5 rounded-lg bg-stone-900/80 border border-stone-800 text-[11px] text-amber-200/90">
                        💡 <b>전술 조언:</b> {t.tactics}
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-2 mt-4 pt-3 border-t border-stone-800 text-center">
                      <div className="bg-stone-900/80 p-1.5 rounded-lg">
                        <div className="text-[10px] text-stone-400">내구도</div>
                        <div className="font-mono font-bold text-sm text-rose-400">{t.maxHp}</div>
                      </div>
                      <div className="bg-stone-900/80 p-1.5 rounded-lg">
                        <div className="text-[10px] text-stone-400">기본 피해량</div>
                        <div className="font-mono font-bold text-sm text-amber-400">{t.damage}</div>
                      </div>
                      <div className="bg-stone-900/80 p-1.5 rounded-lg">
                        <div className="text-[10px] text-stone-400">사거리</div>
                        <div className="font-mono font-bold text-sm text-sky-400">{t.range}m</div>
                      </div>
                      <div className="bg-stone-900/80 p-1.5 rounded-lg">
                        <div className="text-[10px] text-stone-400">발사 속도</div>
                        <div className="font-mono font-bold text-sm text-emerald-400">{t.fireRate}/s</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'enemies' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(ENEMY_CONFIGS) as EnemyType[]).map((type) => {
                const e = ENEMY_CONFIGS[type];
                return (
                  <div
                    key={type}
                    className="p-4 rounded-xl bg-stone-950/60 border border-stone-800 hover:border-red-500/50 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-bold text-base text-stone-100 flex items-center gap-2 flex-wrap">
                            <span>{e.name}</span>
                            {e.isTank && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-950 border border-orange-500/80 text-orange-300 font-bold">
                                🛡️ 타워 파괴 탱커
                              </span>
                            )}
                            {e.isFlying && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-950 border border-sky-600 text-sky-300">
                                공중 비행
                              </span>
                            )}
                          </h3>
                          <div className="text-xs text-red-400 font-mono mt-0.5">무장: {e.weapon}</div>
                        </div>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                            e.threatLevel === 'Extremes'
                              ? 'bg-purple-950 text-purple-300 border border-purple-700'
                              : e.threatLevel === 'High'
                              ? 'bg-red-950 text-red-300 border border-red-700'
                              : 'bg-amber-950 text-amber-300 border border-amber-700'
                          }`}
                        >
                          위협: {e.threatLevel}
                        </span>
                      </div>
                      <p className="text-xs text-stone-300 mt-2.5 leading-relaxed">{e.description}</p>
                      {e.isTank && (
                        <div className="mt-2.5 p-2 rounded-lg bg-orange-950/40 border border-orange-700/50 text-[11px] text-orange-200 flex flex-wrap gap-x-3 gap-y-1">
                          <span>
                            💥 타워 공성 피해: <b className="font-mono text-orange-300">{e.towerAttackDamage}</b>
                          </span>
                          <span>
                            ⚡ 아군 가속 오라: <b className="font-mono text-amber-300">+{Math.round((e.auraSpeedBoost || 0) * 100)}%</b>
                          </span>
                          <span>
                            🛡️ 엄호 방호: <b className="font-mono text-sky-300">-{Math.round((e.auraDamageReduction || 0) * 100)}% 피해</b>
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 mt-4 pt-3 border-t border-stone-800 text-center">
                      <div className="bg-stone-900/80 p-1.5 rounded-lg">
                        <div className="text-[10px] text-stone-400">기본 체력</div>
                        <div className="font-mono font-bold text-xs text-rose-400">{e.maxHp}</div>
                      </div>
                      <div className="bg-stone-900/80 p-1.5 rounded-lg">
                        <div className="text-[10px] text-stone-400">이동 속도</div>
                        <div className="font-mono font-bold text-xs text-sky-400">{e.speed}</div>
                      </div>
                      <div className="bg-stone-900/80 p-1.5 rounded-lg">
                        <div className="text-[10px] text-stone-400">장갑(감소)</div>
                        <div className="font-mono font-bold text-xs text-amber-400">{Math.round(e.armor * 100)}%</div>
                      </div>
                      <div className="bg-stone-900/80 p-1.5 rounded-lg">
                        <div className="text-[10px] text-stone-400">현상금</div>
                        <div className="font-mono font-bold text-xs text-emerald-400">+{e.bounty}G</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'spells' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ROYAL_SPELLS.map((s) => (
                <div
                  key={s.id}
                  className="p-5 rounded-xl bg-stone-950/60 border border-stone-800 hover:border-indigo-500/50 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-14 h-14 rounded-2xl bg-indigo-950/80 border border-indigo-500/50 flex items-center justify-center text-3xl mb-3 shadow-lg">
                      {s.icon}
                    </div>
                    <h3 className="font-bold text-base text-stone-100">{s.name}</h3>
                    <p className="text-xs text-stone-300 mt-2 leading-relaxed">{s.description}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-stone-800 flex items-center justify-between text-xs font-mono">
                    <span className="text-stone-400">재사용 대기시간</span>
                    <span className="text-indigo-400 font-bold">{s.cooldown}초</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
