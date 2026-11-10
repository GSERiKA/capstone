import { EnemyStats, EnemyType, RoyalSpell, TowerStats, TowerType, WaveDefinition } from '../types/game';

export const TOWER_CONFIGS: Record<TowerType, TowerStats> = {
  crossbow: {
    name: '왕실 고속 석궁탑',
    subName: 'Royal Arbalest Spire',
    era: 'medieval',
    cost: 100,
    range: 12,
    damage: 28,
    fireRate: 2.2, // fast firing
    splashRadius: 0,
    description: '고속으로 강철 볼트를 발사하여 경무장 보병과 고블린 돌격병을 빠르게 제압합니다.',
    tactics: '빠른 공격속도로 분대 단위의 고블린을 각개격파하는 데 매우 유리합니다.',
    color: '#f59e0b',
    accentColor: '#b45309',
  },
  arcane: {
    name: '비전 마법석 첨탑',
    subName: 'Arcane Focus Spire',
    era: 'medieval',
    cost: 160,
    range: 11,
    damage: 65,
    fireRate: 1.0,
    splashRadius: 0,
    slowPercent: 0.45,
    slowDuration: 2.0,
    description: '집중된 비전 광선으로 목표의 장갑을 녹이고 기동 속도를 45% 감속시킵니다.',
    tactics: '장갑을 두른 오크와 돌진하는 기갑 차량의 속도를 늦추는 핵심 지원 타워입니다.',
    color: '#3b82f6',
    accentColor: '#1d4ed8',
  },
  catapult: {
    name: '연금술 화염 투석기',
    subName: 'Alchemical Catapult',
    era: 'medieval',
    cost: 220,
    range: 15,
    damage: 130,
    fireRate: 0.5, // 2s per shot
    splashRadius: 4.5,
    burnDamage: 25,
    burnDuration: 3.0,
    description: '연금술 화약 항아리를 투척하여 넓은 반경의 적들에게 폭발 충격과 화염 지속 피해를 입힙니다.',
    tactics: '밀집하여 진격하는 오크 바주카 분대나 고블린 떼를 단번에 몰살시킵니다.',
    color: '#ef4444',
    accentColor: '#b91c1c',
  },
  thunder: {
    name: '천둥 번개 룬탑',
    subName: 'Thunder Rune Obelisk',
    era: 'medieval',
    cost: 280,
    range: 13,
    damage: 95,
    fireRate: 0.85,
    splashRadius: 0,
    chainCount: 4,
    description: '고대 룬스톤의 번개를 방출하여 최대 4명의 적에게 연쇄 전격 피해를 입힙니다.',
    tactics: '무리지어 이동하는 적들의 대열을 동시에 타격합니다.',
    color: '#a855f7',
    accentColor: '#7e22ce',
  },
  paladin: {
    name: '성기사 근위대 초소',
    subName: 'Royal Paladin Bastion',
    era: 'medieval',
    cost: 180,
    range: 8,
    damage: 45,
    fireRate: 1.5,
    splashRadius: 2.0,
    description: '신성한 성기사들이 거대한 축복의 방패로 적의 진격을 저지하고 신성한 참격을 휘두릅니다.',
    tactics: '성문 바로 앞이나 좁은 길목에 배치하여 적의 통과를 지연시키는 최후의 보루입니다.',
    color: '#eab308',
    accentColor: '#a16207',
  },
  railgun: {
    name: '레일건 타워',
    subName: 'EM Railgun Turret',
    era: 'modern',
    cost: 420,
    range: 20,
    damage: 340,
    fireRate: 0.55,
    splashRadius: 1.5,
    armorPierce: true,
    description: '전자기 레일로 초음속 텅스텐 탄자를 발사하여 적의 장갑(방어력)을 100% 무시하고 괴멸적인 관통 피해를 입힙니다.',
    tactics: '오크 중화기병, 기갑 무장 트럭, 보스 워로드 등 중장갑 표적을 저격하는 최고의 죽창 타워입니다.',
    color: '#06b6d4',
    accentColor: '#0e7490',
  },
  tesla_coil: {
    name: '고압 뇌전탑',
    subName: 'HV Tesla Generator',
    era: 'modern',
    cost: 350,
    range: 13.5,
    damage: 145,
    fireRate: 1.15,
    splashRadius: 0,
    chainCount: 6,
    slowPercent: 0.35,
    slowDuration: 1.2,
    description: '초고압 현대식 발전 코일에서 강력한 플라즈마 뇌전을 방출하여 최대 6기의 적을 동시에 감전시키고 마비시킵니다.',
    tactics: '다수의 보병과 기갑 부대, 드론의 전자 회로를 단락시키고 일시 경직을 유발합니다.',
    color: '#38bdf8',
    accentColor: '#0369a1',
  },
  sam_battery: {
    name: '대공 미사일 타워',
    subName: 'SAM Missile Battery',
    era: 'modern',
    cost: 380,
    range: 18,
    damage: 190,
    fireRate: 0.9,
    splashRadius: 3.8,
    antiAirBonus: 2.0,
    description: '다연장 열추적 유도 미사일을 발사하여 광역 폭격을 가하며, 공중 비행 드론에게 200%의 치명적인 추가 피해를 입힙니다.',
    tactics: '정찰 폭격 드론 편대를 순식간에 격추하고 지상군 밀집 진형에도 강력한 유도탄 세례를 퍼붓습니다.',
    color: '#10b981',
    accentColor: '#047857',
  },
};

export const ENEMY_CONFIGS: Record<EnemyType, EnemyStats> = {
  goblin_raider: {
    name: '고블린 소총 돌격병',
    category: 'goblin',
    weapon: 'AK-47 돌격소총 & 방탄모',
    maxHp: 180,
    speed: 3.2,
    bounty: 18,
    damageToGate: 8,
    isFlying: false,
    armor: 0.05,
    description: '체격은 왜소하지만 현대식 자동소총을 난사하며 빠른 속도로 성문을 향해 질주합니다.',
    threatLevel: 'Low',
    scale: 0.85,
  },
  goblin_suicide: {
    name: '고블린 자폭 특공대',
    category: 'goblin',
    weapon: 'C4 폭약 조끼 & 추진 휠',
    maxHp: 140,
    speed: 4.8,
    bounty: 24,
    damageToGate: 35,
    isFlying: false,
    armor: 0,
    description: '극단적인 속도로 달려와 성문이나 방벽에 몸을 던져 막대한 폭파 피해를 입힙니다. 최우선 제거 대상!',
    threatLevel: 'High',
    scale: 0.75,
  },
  tactical_drone: {
    name: '정찰 폭격 드론',
    category: 'drone',
    weapon: '원격 박격포탄 & 열화상 카메라',
    maxHp: 220,
    speed: 3.0,
    bounty: 30,
    damageToGate: 15,
    isFlying: true,
    armor: 0.1,
    description: '공중을 비행하며 지상 장애물을 우회합니다. 장궁이나 비전 레이저, 번개로 격추해야 합니다.',
    threatLevel: 'Medium',
    scale: 0.9,
  },
  orc_rpg: {
    name: '오크 RPG 로켓포병',
    category: 'orc',
    weapon: 'RPG-7 대전차 로켓 & 전술 방탄복',
    maxHp: 460,
    speed: 2.1,
    bounty: 45,
    damageToGate: 25,
    isFlying: false,
    armor: 0.25,
    description: '중거리에서 성벽을 향해 강력한 로켓을 발사하는 중장갑 오크입니다. 방어구 관통이 필요합니다.',
    threatLevel: 'High',
    scale: 1.25,
  },
  orc_juggernaut: {
    name: '오크 개틀링 중화기병',
    category: 'orc',
    weapon: '회전식 6연장 미니건 & 복합 강철판',
    maxHp: 950,
    speed: 1.5,
    bounty: 80,
    damageToGate: 40,
    isFlying: false,
    armor: 0.45,
    description: '두터운 강철 갑주를 두르고 끊임없이 총탄을 쏟아붓는 거구의 오크 전사입니다. 강력한 화력 집중이 필수입니다.',
    threatLevel: 'High',
    scale: 1.45,
  },
  orc_technical: {
    name: '오크 기갑 무장 트럭',
    category: 'orc',
    weapon: '철갑 개조 픽업트럭 & M2 중기관총',
    maxHp: 1400,
    speed: 2.7,
    bounty: 120,
    damageToGate: 50,
    isFlying: false,
    armor: 0.5,
    description: '고철과 장갑판을 덧댄 현대식 군용 트럭입니다. 엄청난 내구도로 아군 진형을 무너뜨리려 합니다.',
    threatLevel: 'High',
    scale: 1.6,
  },
  cyborg_warlord: {
    name: '기계화 워로드 [아이언클로]',
    category: 'boss',
    weapon: '미사일 포드, 플라즈마 블레이드 & 동력 외골격',
    maxHp: 5500,
    speed: 1.2,
    bounty: 500,
    damageToGate: 100,
    isFlying: false,
    armor: 0.65,
    description: '고블린 공학기술과 현대 무기체계의 정점. 왕의 성채를 함락시키기 위해 강림한 최강의 군단장 보스입니다!',
    threatLevel: 'Extremes',
    scale: 2.0,
  },
};

export const ROYAL_SPELLS: RoyalSpell[] = [
  {
    id: 'meteor',
    name: '천상 혜성 낙하',
    cooldown: 35,
    currentCooldown: 0,
    cost: 0,
    description: '국왕이 왕홀을 치켜올려 지정된 구역에 거대한 불타는 혜성을 떨어뜨려 광범위 적들을 궤멸시킵니다.',
    icon: '☄️',
  },
  {
    id: 'blizzard',
    name: '혹한의 서리 칙령',
    cooldown: 28,
    currentCooldown: 0,
    cost: 0,
    description: '전장의 모든 침략군과 현대식 엔진을 얼어붙게 하여 5초간 완전히 정지시키고 지속 피해를 줍니다.',
    icon: '❄️',
  },
  {
    id: 'aegis',
    name: '국왕의 성스러운 가호',
    cooldown: 40,
    currentCooldown: 0,
    cost: 0,
    description: '성문에 신성 보호막을 둘러 방어력을 회복하고, 8초 동안 모든 아군 타워의 공격 속도를 60% 가속합니다.',
    icon: '👑',
  },
];

// 10 Distinct hand-crafted waves followed by procedural scaling
export const GAME_WAVES: WaveDefinition[] = [
  {
    waveNumber: 1,
    title: '제1파: 고블린 정찰 소총대',
    intel: '소총을 든 고블린 보병들이 협곡을 정찰하고 있습니다. 기본적인 석궁탑으로 길목을 방어하십시오.',
    groups: [
      { type: 'goblin_raider', count: 6, interval: 2.0, delayBefore: 0.5 },
    ],
    rewardGold: 100,
  },
  {
    waveNumber: 2,
    title: '제2파: 자폭 돌격대와 침투조',
    intel: '폭약을 실은 자폭 고블린들이 빠르게 달려듭니다! 사거리가 닿기 전에 조기 격파해야 합니다.',
    groups: [
      { type: 'goblin_raider', count: 6, interval: 1.5, delayBefore: 0.5 },
      { type: 'goblin_suicide', count: 3, interval: 3.0, delayBefore: 4.0 },
      { type: 'goblin_raider', count: 4, interval: 1.5, delayBefore: 2.0 },
    ],
    rewardGold: 130,
  },
  {
    waveNumber: 3,
    title: '제3파: 현대식 정찰 폭격 드론',
    intel: '공중에서 드론이 날아오고 있습니다. 대공 사격이 가능한 석궁탑과 비전 마법탑을 준비하십시오.',
    groups: [
      { type: 'goblin_raider', count: 5, interval: 1.8, delayBefore: 0 },
      { type: 'tactical_drone', count: 4, interval: 2.5, delayBefore: 2.0 },
      { type: 'goblin_suicide', count: 4, interval: 2.0, delayBefore: 3.0 },
    ],
    rewardGold: 160,
  },
  {
    waveNumber: 4,
    title: '제4파: 오크 RPG 바주카 분대',
    intel: '오크들이 어깨에 RPG 로켓포를 메고 진격해옵니다. 단단한 방탄복을 관통할 연금술 투석기가 필요합니다.',
    groups: [
      { type: 'orc_rpg', count: 3, interval: 3.5, delayBefore: 0.5 },
      { type: 'goblin_raider', count: 8, interval: 1.2, delayBefore: 2.0 },
      { type: 'orc_rpg', count: 2, interval: 3.0, delayBefore: 3.0 },
    ],
    rewardGold: 200,
  },
  {
    waveNumber: 5,
    title: '제5파: 중간 보병 기습 & 중화기병',
    intel: '미니건을 든 거대한 오크 저거너트가 선두에 섰습니다! 비전탑의 감속 마법으로 발을 묶어야 합니다.',
    groups: [
      { type: 'orc_juggernaut', count: 1, interval: 0, delayBefore: 1.0 },
      { type: 'tactical_drone', count: 5, interval: 2.0, delayBefore: 2.0 },
      { type: 'goblin_suicide', count: 5, interval: 1.5, delayBefore: 3.0 },
      { type: 'orc_rpg', count: 3, interval: 2.5, delayBefore: 2.0 },
    ],
    rewardGold: 250,
  },
  {
    waveNumber: 6,
    title: '제6파: 오크 철갑 기갑 트럭의 돌격',
    intel: '철판을 덧댄 무장 트럭들이 흙먼지를 일으키며 질주합니다. 번개탑의 전자 충격으로 마비시키십시오!',
    groups: [
      { type: 'orc_technical', count: 2, interval: 6.0, delayBefore: 1.0 },
      { type: 'goblin_raider', count: 10, interval: 1.0, delayBefore: 2.0 },
      { type: 'tactical_drone', count: 4, interval: 2.5, delayBefore: 2.0 },
    ],
    rewardGold: 300,
  },
  {
    waveNumber: 7,
    title: '제7파: 화력 집중 폭격 작전',
    intel: '오크 로켓포병들과 폭탄 자폭병들이 대규모 합동 작전을 전개합니다. 국왕의 혜성 낙하를 발동하십시오!',
    groups: [
      { type: 'orc_rpg', count: 6, interval: 2.0, delayBefore: 0.5 },
      { type: 'goblin_suicide', count: 8, interval: 1.2, delayBefore: 2.0 },
      { type: 'orc_juggernaut', count: 2, interval: 4.0, delayBefore: 3.0 },
    ],
    rewardGold: 350,
  },
  {
    waveNumber: 8,
    title: '제8파: 기갑 차량 대열 & 공중 편대',
    intel: '무장 트럭 대열과 드론 편대가 협공해옵니다! 성문 앞 성기사 방진을 강화하여 지연시키십시오.',
    groups: [
      { type: 'orc_technical', count: 3, interval: 5.0, delayBefore: 0.5 },
      { type: 'tactical_drone', count: 8, interval: 1.8, delayBefore: 2.0 },
      { type: 'orc_juggernaut', count: 3, interval: 4.0, delayBefore: 3.0 },
    ],
    rewardGold: 400,
  },
  {
    waveNumber: 9,
    title: '제9파: 워로드의 정예 친위대 총공세',
    intel: '보스 강림 직전, 현대 화기로 무장한 오크 정예병들이 전면 돌격을 감행합니다. 모든 방어 타워를 최대로 강화하세요!',
    groups: [
      { type: 'orc_technical', count: 4, interval: 4.0, delayBefore: 0.5 },
      { type: 'orc_juggernaut', count: 5, interval: 3.0, delayBefore: 2.0 },
      { type: 'orc_rpg', count: 8, interval: 1.8, delayBefore: 2.0 },
      { type: 'goblin_suicide', count: 10, interval: 1.0, delayBefore: 3.0 },
    ],
    rewardGold: 500,
  },
  {
    waveNumber: 10,
    title: '제10파: 최종 결전 - 기계화 워로드 [아이언클로]',
    intel: '사이보그 외골격과 전술 미사일로 무장한 기계화 오크 워로드가 전장에 나타났습니다! 국왕과 왕국의 운명을 걸고 성채를 사수하십시오!',
    groups: [
      { type: 'cyborg_warlord', count: 1, interval: 0, delayBefore: 1.0 },
      { type: 'orc_technical', count: 2, interval: 6.0, delayBefore: 4.0 },
      { type: 'tactical_drone', count: 6, interval: 2.0, delayBefore: 5.0 },
      { type: 'orc_juggernaut', count: 3, interval: 4.0, delayBefore: 6.0 },
    ],
    rewardGold: 1000,
  },
];

// Generate endless wave definition
export function getEndlessWave(waveNum: number): WaveDefinition {
  const multiplier = 1 + (waveNum - 10) * 0.25;
  return {
    waveNumber: waveNum,
    title: `무한 방어전: 제${waveNum}파 (난이도 x${multiplier.toFixed(1)})`,
    intel: '끝없이 밀려오는 현대화 고블린·오크 연합군! 어디까지 성채를 지켜낼 수 있을 것인가!',
    groups: [
      { type: 'cyborg_warlord', count: Math.min(3, Math.floor((waveNum - 10) / 3) + 1), interval: 8.0, delayBefore: 2.0 },
      { type: 'orc_technical', count: 3 + Math.floor(waveNum / 2), interval: 4.0, delayBefore: 1.0 },
      { type: 'orc_juggernaut', count: 4 + Math.floor(waveNum / 2), interval: 3.0, delayBefore: 2.0 },
      { type: 'tactical_drone', count: 8 + waveNum, interval: 1.5, delayBefore: 1.0 },
      { type: 'goblin_suicide', count: 8 + waveNum, interval: 1.2, delayBefore: 2.0 },
    ],
    rewardGold: Math.floor(500 * multiplier),
  };
}

// 3D Path Waypoints: Winding medieval stone path from mountain pass (-28, 0, 16) down to the Castle Gate (20, 0, -6)
export const PATH_WAYPOINTS: Array<{ x: number; y: number; z: number }> = [
  { x: -32, y: 0.1, z: 18 },  // Spawn canyon
  { x: -22, y: 0.1, z: 18 },
  { x: -14, y: 0.1, z: 10 },  // First turn
  { x: -14, y: 0.1, z: -4 },  // North bend
  { x: -4, y: 0.1, z: -10 },  // Mountain curve
  { x: 4, y: 0.1, z: -10 },
  { x: 6, y: 0.1, z: 6 },     // Center gorge
  { x: 12, y: 0.1, z: 12 },   // Approaching river bridge
  { x: 18, y: 0.1, z: 12 },   // Crossing the stone bridge over moat
  { x: 22, y: 0.1, z: 4 },    // Castle ascent
  { x: 22, y: 0.1, z: -4 },   // Castle Gate target!
];

// Strategic build nodes flanking the path for tower placement
export const BUILD_NODES_DATA: Array<{ id: string; x: number; y: number; z: number }> = [
  // West pass
  { id: 'node_1', x: -24, y: 0.2, z: 12 },
  { id: 'node_2', x: -20, y: 0.2, z: 24 },
  { id: 'node_3', x: -10, y: 0.2, z: 16 },

  // Northwest bend
  { id: 'node_4', x: -18, y: 0.2, z: 4 },
  { id: 'node_5', x: -8, y: 0.2, z: 2 },
  { id: 'node_6', x: -18, y: 0.2, z: -10 },

  // Mountain ridge center
  { id: 'node_7', x: -6, y: 0.2, z: -16 },
  { id: 'node_8', x: 0, y: 0.2, z: -4 },
  { id: 'node_9', x: 4, y: 0.2, z: -16 },

  // Central valley
  { id: 'node_10', x: 0, y: 0.2, z: 12 },
  { id: 'node_11', x: 8, y: 0.2, z: -2 },
  { id: 'node_12', x: 12, y: 0.2, z: 2 },

  // River bridge flanks
  { id: 'node_13', x: 10, y: 0.2, z: 18 },
  { id: 'node_14', x: 16, y: 0.2, z: 6 },
  { id: 'node_15', x: 22, y: 0.2, z: 18 },

  // Castle gate perimeter bastions
  { id: 'node_16', x: 28, y: 0.2, z: 8 },
  { id: 'node_17', x: 16, y: 0.2, z: -8 },
  { id: 'node_18', x: 28, y: 0.2, z: -8 },
];
