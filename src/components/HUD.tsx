import React, { useState } from 'react';
import { GameEngine } from '../game/GameEngine';
import { TOWER_CONFIGS, ROYAL_SPELLS, ENEMY_CONFIGS } from '../game/gameData';
import { TargetPriority, TowerType, TowerEra, RoyalSpellType } from '../types/game';
import { Volume2, VolumeX, FastForward, Play, Pause, BookOpen, ChevronDown, ChevronUp, Shield, Coins, Swords, EyeOff, Wrench } from 'lucide-react';
import { soundFx } from '../audio/soundEffects';

interface HUDProps {
  engine: GameEngine;
  onOpenCodex: () => void;
  onTogglePause: () => void;
  onHideUI: () => void;
  isPaused: boolean;
}

export const HUD: React.FC<HUDProps> = ({ engine, onOpenCodex, onTogglePause, onHideUI, isPaused }) => {
  const [isMuted, setIsMuted] = useState(soundFx.isMuted());
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [towerEraTab, setTowerEraTab] = useState<TowerEra>('medieval');

  const allTowerTypes = Object.keys(TOWER_CONFIGS) as TowerType[];
  const medievalTowers = allTowerTypes.filter((k) => TOWER_CONFIGS[k].era === 'medieval');
  const modernTowers = allTowerTypes.filter((k) => TOWER_CONFIGS[k].era === 'modern');
  const displayedTowers = towerEraTab === 'medieval' ? medievalTowers : modernTowers;

  const selectedNode = engine.selectedNodeId
    ? engine.buildNodes.find((n) => n.id === engine.selectedNodeId)
    : null;

  const selectedTower = engine.selectedTowerId
    ? engine.placedTowers.get(engine.selectedTowerId)
    : null;

  const handleToggleMute = () => {
    const next = soundFx.toggleMute();
    setIsMuted(next);
  };

  const handleSpeedToggle = () => {
    engine.gameSpeed = engine.gameSpeed === 1 ? 2 : 1;
    engine.onStateUpdate?.();
  };

  const hpPercent = Math.max(0, Math.min(100, (engine.castleHp / engine.maxCastleHp) * 100));

  return (
    <div className="absolute inset-0 pointer-events-none select-none flex flex-col justify-between p-3 md:p-5 overflow-hidden">
      {/* --- TOP STATUS CLUSTER (Perimeter, low-occlusion) --- */}
      <div className="flex items-start justify-between w-full pointer-events-auto">
        {/* Left: Castle Gate HP & Kingdom Banner */}
        <div className="bg-stone-900/90 border border-stone-700/80 rounded-xl px-4 py-2.5 shadow-2xl flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-amber-950/80 border border-amber-600/60 flex items-center justify-center text-amber-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-cinzel text-xs font-bold tracking-wider text-amber-300">
                IMPERIAL GATE (제국 대성문)
              </span>
              <span className="tabular-nums font-mono text-xs font-bold text-stone-200">
                {Math.ceil(engine.castleHp)} / {engine.maxCastleHp}
              </span>
            </div>
            <div className="w-36 md:w-48 h-2 bg-stone-950 rounded-full overflow-hidden mt-1 border border-stone-800">
              <div
                className={`h-full transition-all duration-300 ${
                  hpPercent > 50
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                    : hpPercent > 25
                    ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                    : 'bg-gradient-to-r from-rose-600 to-red-500'
                }`}
                style={{ width: `${hpPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center: Wave Status & Warning Intel */}
        <div className="hidden sm:flex flex-col items-center">
          <div className="bg-stone-900/90 border border-stone-700/80 rounded-xl px-5 py-2 shadow-2xl flex items-center gap-3">
            <span className="font-cinzel text-sm font-extrabold tracking-widest text-amber-400">
              WAVE {engine.currentWaveIndex || 1}
            </span>
            <span className="text-stone-500">|</span>
            <span className="text-xs text-stone-300 font-medium">
              {engine.waveInProgress
                ? `전투 진행 중 · 잔여 적군 ${engine.enemies.length}기`
                : '준비 완료 (침공 대기)'}
            </span>
          </div>
          {engine.targetingMeteor && (
            <div className="mt-1 px-3 py-1 bg-red-950/95 border border-red-500/80 rounded-full text-[11px] text-red-300 font-bold tracking-wide animate-bounce">
              ☄️ 혜성 투하 지점을 전장 바닥에 클릭하십시오!
            </div>
          )}
          {engine.battleAlert && (
            <div
              className={`mt-1.5 px-4 py-1.5 rounded-xl border text-xs font-bold shadow-xl ${
                engine.battleAlert.severity === 'danger'
                  ? 'bg-red-950/95 border-red-500 text-red-200'
                  : 'bg-amber-950/95 border-amber-500 text-amber-200'
              }`}
            >
              {engine.battleAlert.message}
            </div>
          )}
        </div>

        {/* Right: Gold Treasury & Control Actions */}
        <div className="flex items-center gap-2">
          {/* Gold Pill */}
          <div className="bg-stone-900/90 border border-amber-500/40 rounded-xl px-3.5 py-2 flex items-center gap-2 shadow-xl">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="font-mono tabular-nums text-sm font-black text-amber-300">
              {engine.gold} G
            </span>
          </div>

          {/* Speed Toggle */}
          <button
            onClick={handleSpeedToggle}
            className={`p-2 rounded-xl border transition-colors shadow-lg cursor-pointer ${
              engine.gameSpeed === 2
                ? 'bg-amber-600/90 border-amber-400 text-stone-950 font-bold'
                : 'bg-stone-900/90 border-stone-700 text-stone-300 hover:text-white'
            }`}
            title="게임 배속 전환 (1x / 2x)"
          >
            <div className="flex items-center gap-0.5 text-xs font-bold">
              <FastForward className="w-3.5 h-3.5" />
              <span>{engine.gameSpeed}x</span>
            </div>
          </button>

          {/* Pause Toggle */}
          <button
            onClick={onTogglePause}
            className="p-2.5 rounded-xl bg-stone-900/90 border border-stone-700 text-stone-300 hover:text-white transition-colors shadow-lg cursor-pointer"
            title="일시 정지"
          >
            {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4" />}
          </button>

          {/* Audio Mute */}
          <button
            onClick={handleToggleMute}
            className="p-2.5 rounded-xl bg-stone-900/90 border border-stone-700 text-stone-300 hover:text-white transition-colors shadow-lg cursor-pointer"
            title="사운드 온/오프"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Intel Codex */}
          <button
            onClick={onOpenCodex}
            className="p-2.5 rounded-xl bg-stone-900/90 border border-amber-600/50 text-amber-300 hover:text-amber-200 transition-colors shadow-lg cursor-pointer"
            title="방어 타워 & 현대화 적군 도감"
          >
            <BookOpen className="w-4 h-4" />
          </button>

          {/* Hide All UI Toggle */}
          <button
            onClick={onHideUI}
            className="p-2.5 rounded-xl bg-stone-900/90 border border-stone-700 text-stone-300 hover:text-amber-300 hover:border-amber-500/60 transition-colors shadow-lg cursor-pointer"
            title="전체 UI 숨기기 (단축키: H)"
          >
            <EyeOff className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* --- WAVE TRIGGER FLOATER (Center-Right, subtle) --- */}
      {!engine.waveInProgress && (
        <div className="self-center mb-2 pointer-events-auto">
          <button
            onClick={() => engine.startNextWave()}
            className="group px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 border border-amber-300/80 text-stone-950 font-black tracking-wider text-sm shadow-[0_0_30px_rgba(245,158,11,0.4)] transition-transform active:scale-95 flex items-center gap-2.5 cursor-pointer"
          >
            <Swords className="w-5 h-5 transition-transform group-hover:rotate-12" />
            <span>다음 웨이브 개시 (제{engine.currentWaveIndex + 1}파)</span>
            <span className="text-[10px] bg-stone-950/20 px-1.5 py-0.5 rounded font-mono">SPACE</span>
          </button>
        </div>
      )}

      {/* --- UNIFIED BOTTOM CONTROL DOCK (Ergonomic, Collapsible, Zero-Occlusion) --- */}
      <div className="w-full max-w-[960px] mx-auto pointer-events-auto transition-transform duration-300 ease-out flex flex-col items-center">
        {/* Top Dock Label Tabs (중세타워 / 현대타워 + Collapse Toggle) */}
        <div className="flex items-end justify-center gap-1.5 mb-[-1px] z-10">
          {selectedNode && !selectedNode.towerId && !dockCollapsed && (
            <>
              <button
                onClick={() => setTowerEraTab('medieval')}
                className={`px-4 py-1.5 rounded-t-xl border-t border-x text-xs font-extrabold tracking-wide flex items-center gap-1.5 transition-all cursor-pointer shadow-md ${
                  towerEraTab === 'medieval'
                    ? 'bg-gradient-to-b from-amber-600 to-amber-700 border-amber-300 text-stone-950 shadow-[0_-2px_12px_rgba(245,158,11,0.35)]'
                    : 'bg-stone-900/95 border-stone-700/80 text-stone-400 hover:text-amber-200'
                }`}
              >
                <span>🏰 중세타워 ({medievalTowers.length}개)</span>
              </button>

              <button
                onClick={() => setTowerEraTab('modern')}
                className={`px-4 py-1.5 rounded-t-xl border-t border-x text-xs font-extrabold tracking-wide flex items-center gap-1.5 transition-all cursor-pointer shadow-md ${
                  towerEraTab === 'modern'
                    ? 'bg-gradient-to-b from-cyan-500 to-cyan-600 border-cyan-200 text-stone-950 shadow-[0_-2px_12px_rgba(6,182,212,0.4)]'
                    : 'bg-stone-900/95 border-stone-700/80 text-stone-400 hover:text-cyan-300'
                }`}
              >
                <span>⚡ 현대타워 ({modernTowers.length}개)</span>
              </button>
            </>
          )}

          <button
            onClick={() => setDockCollapsed(!dockCollapsed)}
            className="px-4 py-1.5 rounded-t-xl bg-stone-900/95 border-t border-x border-stone-700/80 text-stone-400 hover:text-stone-200 text-xs font-semibold flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>컨트롤 패널 열기</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>시네마 뷰 (패널 접기)</span>
              </>
            )}
          </button>
        </div>

        {/* Main Dock Container */}
        <div
          className={`w-full bg-stone-900/95 border border-stone-700/80 rounded-2xl p-3 shadow-2xl transition-all duration-300 ${
            dockCollapsed ? 'translate-y-[120%] opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
          }`}
        >
          {/* Mode 1: A Tower is Selected (Inspect / Upgrade / Priority / Sell) */}
          {selectedTower ? (
            <div className="flex flex-col md:flex-row items-center justify-between gap-3">
              {/* Tower Info */}
              <div className="flex items-center gap-3 w-full md:w-auto">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center font-cinzel text-xl font-bold border shadow-inner"
                  style={{
                    backgroundColor: `${selectedTower.currentStats.accentColor}33`,
                    borderColor: selectedTower.currentStats.color,
                    color: selectedTower.currentStats.color,
                  }}
                >
                  Lv.{selectedTower.level}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-stone-100">{selectedTower.currentStats.name}</h3>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-stone-800 text-stone-300 border border-stone-700">
                      {selectedTower.currentStats.subName}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-stone-400 mt-1">
                    <span>
                      내구도:{' '}
                      <b
                        className={`font-mono ${
                          selectedTower.hp / selectedTower.maxHp > 0.55
                            ? 'text-emerald-400'
                            : selectedTower.hp / selectedTower.maxHp > 0.28
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {Math.ceil(selectedTower.hp)}/{selectedTower.maxHp}
                      </b>
                    </span>
                    <span>
                      피해량: <b className="text-amber-400 font-mono">{selectedTower.currentStats.damage}</b>
                    </span>
                    <span>
                      사거리: <b className="text-sky-400 font-mono">{selectedTower.currentStats.range}m</b>
                    </span>
                    <span>
                      공속: <b className="text-emerald-400 font-mono">{selectedTower.currentStats.fireRate}/s</b>
                    </span>
                  </div>
                </div>
              </div>

              {/* Target Priority Selector */}
              <div className="flex items-center gap-1 bg-stone-950/80 p-1 rounded-xl border border-stone-800">
                <span className="text-[11px] text-stone-400 px-2 font-medium">타겟팅:</span>
                {(['first', 'last', 'strongest', 'weakest'] as TargetPriority[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => engine.setTowerPriority(selectedTower.id, p)}
                    className={`px-2 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      selectedTower.priority === p
                        ? 'bg-amber-600 text-stone-950 font-bold'
                        : 'text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    {p === 'first' ? '선두' : p === 'last' ? '후미' : p === 'strongest' ? '최강' : '최약'}
                  </button>
                ))}
              </div>

              {/* Repair, Upgrade & Sell Actions */}
              <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap">
                {/* Repair Button (shown when tower took tank siege damage) */}
                {selectedTower.hp < selectedTower.maxHp && (() => {
                  const repairCost = engine.getRepairCost(selectedTower.id);
                  const canRepair = engine.gold >= repairCost;
                  return (
                    <button
                      onClick={() => engine.repairTower(selectedTower.id)}
                      disabled={!canRepair}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-lg flex items-center gap-1.5 cursor-pointer ${
                        canRepair
                          ? 'bg-sky-500 hover:bg-sky-400 text-stone-950 border border-sky-300'
                          : 'bg-stone-800 text-stone-500 border border-stone-700 cursor-not-allowed'
                      }`}
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>수리</span>
                      <span className="font-mono text-[11px] bg-stone-950/20 px-1 py-0.5 rounded">
                        {repairCost}G
                      </span>
                    </button>
                  );
                })()}

                {/* Upgrade Button */}
                {(() => {
                  const upgradeCost = Math.floor(
                    selectedTower.currentStats.cost * (1 + selectedTower.level * 0.75)
                  );
                  const canAfford = engine.gold >= upgradeCost;
                  return (
                    <button
                      onClick={() => engine.upgradeTower(selectedTower.id)}
                      disabled={!canAfford}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg flex items-center gap-1.5 cursor-pointer ${
                        canAfford
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-stone-950 border border-emerald-400'
                          : 'bg-stone-800 text-stone-500 border border-stone-700 cursor-not-allowed'
                      }`}
                    >
                      <span>강화 (Lv.{selectedTower.level + 1})</span>
                      <span className="font-mono text-[11px] bg-stone-950/20 px-1 py-0.5 rounded">
                        {upgradeCost}G
                      </span>
                    </button>
                  );
                })()}

                {/* Sell Button */}
                <button
                  onClick={() => engine.sellTower(selectedTower.id)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-stone-800 hover:bg-rose-950/80 text-rose-400 hover:text-rose-300 border border-rose-900/60 transition-colors shadow-lg cursor-pointer"
                >
                  판매 ({Math.floor(selectedTower.totalInvested * 0.75)}G)
                </button>

                {/* Close inspect */}
                <button
                  onClick={() => engine.deselectAll()}
                  className="px-2.5 py-2 rounded-xl text-xs text-stone-400 hover:text-stone-200 bg-stone-800"
                >
                  ✕
                </button>
              </div>
            </div>
          ) : selectedNode && !selectedNode.towerId ? (
            /* Mode 2: Empty Node Selected -> Show Tower Construction Options */
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-300 font-cinzel">
                    FORTIFICATION NODE #{selectedNode.id.replace('node_', '')}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      towerEraTab === 'medieval'
                        ? 'bg-amber-950/80 border-amber-500/50 text-amber-300'
                        : 'bg-cyan-950/80 border-cyan-500/50 text-cyan-300'
                    }`}
                  >
                    {towerEraTab === 'medieval'
                      ? `중세타워 (${medievalTowers.length}개)`
                      : `현대타워 (${modernTowers.length}개)`}
                  </span>
                </div>
                <span className="text-[11px] text-stone-400">
                  {towerEraTab === 'medieval'
                    ? '전통 중세 공성·마법 방어탑을 배치합니다'
                    : '초현대식 전자기·뇌전·대공 방어타워를 배치합니다'}
                </span>
              </div>
              <div
                className={`grid gap-2 ${
                  towerEraTab === 'medieval'
                    ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5'
                    : 'grid-cols-1 sm:grid-cols-3'
                }`}
              >
                {displayedTowers.map((type) => {
                  const t = TOWER_CONFIGS[type];
                  const canAfford = engine.gold >= t.cost;
                  return (
                    <button
                      key={type}
                      onClick={() => engine.buildTower(type)}
                      disabled={!canAfford}
                      className={`p-2.5 rounded-xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                        canAfford
                          ? towerEraTab === 'modern'
                            ? 'bg-stone-800/95 hover:bg-stone-750 border-cyan-700/70 hover:border-cyan-400 cursor-pointer shadow-md'
                            : 'bg-stone-800/90 hover:bg-stone-750 border-stone-600 hover:border-amber-400 cursor-pointer shadow-md'
                          : 'bg-stone-950/70 border-stone-800 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-xs text-stone-100">{t.name}</span>
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-stone-950/80 text-stone-400">
                            {t.range}m
                          </span>
                        </div>
                        <p className="text-[10px] text-stone-400 line-clamp-2 mt-1 leading-snug">{t.description}</p>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-stone-700/60">
                        <div className="flex items-center gap-2 text-[10px] text-stone-300">
                          <span>
                            DMG <b className="text-amber-400 font-mono">{t.damage}</b>
                          </span>
                          <span>
                            HP <b className="text-emerald-400 font-mono">{t.maxHp}</b>
                          </span>
                        </div>
                        <span
                          className={`text-xs font-mono font-black px-1.5 py-0.5 rounded border ${
                            towerEraTab === 'modern'
                              ? 'text-cyan-300 bg-cyan-950/80 border-cyan-600/40'
                              : 'text-amber-300 bg-amber-950/80 border-amber-600/40'
                          }`}
                        >
                          {t.cost}G
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Mode 3: Default Dock -> King's Royal Decrees Spells & Tactical Status */
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              {/* Spells cluster */}
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <span className="text-[11px] font-cinzel font-bold text-amber-400 tracking-wider">
                  ROYAL DECREES (국왕 칙령):
                </span>
                <div className="flex items-center gap-2">
                  {ROYAL_SPELLS.map((spell) => {
                    const cd = engine.spellCooldowns[spell.id] || 0;
                    const isReady = cd <= 0;
                    return (
                      <button
                        key={spell.id}
                        onClick={() => engine.activateSpell(spell.id)}
                        disabled={!isReady}
                        className={`group px-3 py-2 rounded-xl border relative overflow-hidden flex items-center gap-2 transition-all cursor-pointer ${
                          isReady
                            ? 'bg-gradient-to-b from-stone-800 to-stone-900 hover:from-stone-750 hover:to-stone-800 border-amber-500/50 shadow-md active:scale-95'
                            : 'bg-stone-950 border-stone-800 opacity-60 cursor-not-allowed'
                        }`}
                        title={spell.description}
                      >
                        <span className="text-lg">{spell.icon}</span>
                        <div className="text-left">
                          <div className="text-xs font-bold text-stone-200">{spell.name}</div>
                          <div className="text-[10px] font-mono text-stone-400">
                            {isReady ? '준비 완료' : `쿨다운 ${cd.toFixed(0)}s`}
                          </div>
                        </div>

                        {/* Cooldown progress overlay */}
                        {!isReady && (
                          <div
                            className="absolute inset-0 bg-stone-950/70 flex items-center justify-center font-mono font-black text-amber-400 text-xs"
                          >
                            {cd.toFixed(0)}s
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick instruction hint */}
              <div className="text-[11px] text-stone-400 text-right hidden md:block">
                <span>💡 전장 길목의 <b>석제 노드</b>를 클릭하여 방어탑을 건설하십시오</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
