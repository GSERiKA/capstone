/**
 * Game Types for King's Bastion: Modern Siege TD
 */

export type TowerType =
  | 'crossbow'
  | 'arcane'
  | 'catapult'
  | 'thunder'
  | 'paladin'
  | 'railgun'
  | 'tesla_coil'
  | 'sam_battery';

export type TowerEra = 'medieval' | 'modern';

export type TargetPriority = 'first' | 'last' | 'strongest' | 'weakest';

export interface TowerStats {
  name: string;
  subName: string;
  era: TowerEra;
  cost: number;
  maxHp: number;
  range: number;
  damage: number;
  fireRate: number; // shots per second
  splashRadius: number;
  slowPercent?: number;
  slowDuration?: number;
  chainCount?: number;
  burnDamage?: number;
  burnDuration?: number;
  armorPierce?: boolean;
  antiAirBonus?: number;
  description: string;
  tactics: string;
  color: string;
  accentColor: string;
}

export interface PlacedTower {
  id: string;
  nodeId: string;
  type: TowerType;
  level: number;
  x: number;
  y: number;
  z: number;
  rotation: number;
  hp: number;
  maxHp: number;
  hitFlashTimer: number;
  currentStats: TowerStats;
  totalInvested: number;
  kills: number;
  damageDealt: number;
  priority: TargetPriority;
  lastFiredTime: number;
  currentTargetId: string | null;
}

export type EnemyType =
  | 'goblin_raider'
  | 'orc_rpg'
  | 'tactical_drone'
  | 'orc_juggernaut'
  | 'goblin_suicide'
  | 'orc_technical'
  | 'metal_slug_tank'
  | 'cyborg_warlord';

export interface EnemyStats {
  name: string;
  category: 'goblin' | 'orc' | 'drone' | 'boss';
  weapon: string;
  maxHp: number;
  speed: number;
  bounty: number;
  damageToGate: number;
  isFlying: boolean;
  armor: number; // percentage damage reduction
  isTank?: boolean;
  towerAttackDamage?: number;
  towerAttackRange?: number;
  towerAttackInterval?: number;
  towerProjectileType?: 'enemy_bullet' | 'enemy_rocket';
  haltsWhileSieging?: boolean;
  auraRadius?: number;
  auraSpeedBoost?: number;
  auraDamageReduction?: number;
  description: string;
  threatLevel: 'Low' | 'Medium' | 'High' | 'Extremes';
  scale: number;
}

export interface EnemyInstance {
  id: string;
  type: EnemyType;
  stats: EnemyStats;
  hp: number;
  maxHp: number;
  pathProgress: number; // 0 to 1
  x: number;
  y: number;
  z: number;
  rotation: number;
  speedMultiplier: number;
  frozenTimer: number;
  burnTimer: number;
  burnDps: number;
  attackCooldown: number;
  hitFlashTimer: number;
  targetTowerId: string | null;
  isSiegingTower: boolean;
  vanguardSpeedBoost: number;
  vanguardDamageReduction: number;
  isDead: boolean;
}

export interface BuildNode {
  id: string;
  x: number;
  y: number;
  z: number;
  towerId: string | null;
}

export interface Projectile {
  id: string;
  type:
    | 'arrow'
    | 'arcane_beam'
    | 'boulder'
    | 'lightning'
    | 'railgun_slug'
    | 'sam_missile'
    | 'enemy_bullet'
    | 'enemy_rocket';
  startX: number;
  startY: number;
  startZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  progress: number;
  duration: number;
  damage: number;
  splashRadius: number;
  targetEnemyId?: string;
  targetTowerId?: string;
  isEnemyProjectile?: boolean;
  sourceEnemyName?: string;
  color: string;
  chainTargets?: Array<{ x: number; y: number; z: number; id: string }>;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  z: number;
  text: string;
  color: string;
  alpha: number;
  duration: number;
  elapsed: number;
}

export type RoyalSpellType = 'meteor' | 'aegis' | 'blizzard';

export interface RoyalSpell {
  id: RoyalSpellType;
  name: string;
  cooldown: number; // in seconds
  currentCooldown: number;
  cost: number; // in gold or mana (0 = cooldown based)
  description: string;
  icon: string;
}

export interface WaveUnitGroup {
  type: EnemyType;
  count: number;
  interval: number; // spawn delay in seconds
  delayBefore: number; // delay before this group starts
}

export interface WaveDefinition {
  waveNumber: number;
  title: string;
  intel: string;
  groups: WaveUnitGroup[];
  rewardGold: number;
}
