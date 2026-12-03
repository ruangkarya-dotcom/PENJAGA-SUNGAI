export type WeatherType = 'cerah' | 'berawan' | 'mendung' | 'hujan' | 'pasca_hujan';

export type GraphicsQuality = 'low' | 'medium' | 'high' | 'ultra';

export type RodGrade = 'low' | 'medium' | 'high' | 'legendary';

export interface RodConfig {
  id: RodGrade;
  name: string;
  luckBonus: number; // e.g. 5% = 0.05
  minWeight: number; // kg
  maxWeight: number; // kg
  color: string;
  price: number;
  description: string;
}

export type FishRarity = 'common' | 'rare' | 'super_rare' | 'legendary';

export interface FishSpecies {
  id: string;
  name: string;
  rarity: FishRarity;
  minWeight: number;
  maxWeight: number;
  basePrice: number;
  color: string;
  description: string;
}

export interface CaughtFish {
  id: string;
  speciesName: string;
  rarity: FishRarity;
  weight: number;
  value: number;
  timestamp: number;
}

export type WasteCategory = 'organik' | 'anorganik' | 'b3';

export type TrashItemType =
  | 'bottle'
  | 'plastic_bag'
  | 'cup'
  | 'slipper'
  | 'styrofoam'
  | 'can'
  | 'glass_bottle'
  | 'food_waste'
  | 'rotten_fruit'
  | 'dry_leaves'
  | 'battery'
  | 'oil_bottle'
  | 'chem_bottle';

export interface TrashItem {
  id: string;
  x: number;
  y: number;
  z: number;
  type: TrashItemType;
  name: string;
  category: WasteCategory;
  riverArea: 'utama' | 'cabang';
  collected?: boolean;
}

export interface CollectedWaste {
  organik: number;
  anorganik: number;
  b3: number;
  rawItems: {
    id: string;
    type: TrashItemType;
    name: string;
    category: WasteCategory;
    icon: string;
  }[];
}

export interface RecycledProduct {
  id: string;
  name: string;
  category: WasteCategory;
  count: number;
  unitPrice: number;
  description: string;
  icon: string;
}

export interface SapuSapuSpot {
  id: string;
  x: number;
  y: number;
  z: number;
  active: boolean;
}

export type FlowerId = 'mawar' | 'anggrek' | 'melati' | 'matahari' | 'lavender';

export interface FlowerItem {
  id: FlowerId;
  name: string;
  price: number;
  icon: string;
  color: string;
  description: string;
  meaning: string;
  favoriteCharacters: CharacterId[];
}

export type CharacterId =
  | 'pak_rt'
  | 'bas'
  | 'ustadz'
  | 'bu_tejo'
  | 'senja'
  | 'raim'
  | 'anindya'
  | 'hana';

export interface UnlockedPerk {
  level: number;
  title: string;
  description: string;
  isClaimableOncePerDay?: boolean;
}

export interface CharacterAffinity {
  characterId: CharacterId;
  name: string;
  role: string;
  avatarIcon: string;
  avatarColor: string;
  level: number; // 1 to 5
  points: number; // 0 to 100 towards next level
  favoriteFlower: FlowerId;
  talkedToday?: boolean;
  giftedToday?: boolean;
  lastClaimedPerkDay?: Record<number, number>; // level -> day last claimed
}

export interface NPCData {
  id: CharacterId | 'kang_joko';
  name: string;
  title: string;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  avatarColor: string;
  clothesColor: string;
  hatType?: 'peci' | 'bucket_hat' | 'cap' | 'none';
}

export interface DayMission {
  day: number;
  title: string;
  description: string;
  steps: {
    id: string;
    text: string;
    target: number;
    current: number;
    completed: boolean;
  }[];
  salary: number; // Gaji harian
  bonus: number;
  isCompleted: boolean;
}

export interface PlayerInventory {
  trashBagCount: number;
  maxTrashBag: number; // 10 default, up to 50
  scoopLevel: number; // 1: 1.5s, 2: 0.9s, 3: 0.4s
  equippedRod: RodGrade;
  unlockedRods: RodGrade[];
  baitCount: number;
  hasSpecialNet: boolean; // Jaring khusus sapu-sapu
  caughtFish: CaughtFish[];
  flowers?: Record<FlowerId, number>;
}

export interface GameSaveState {
  currentDay: number;
  money: number;
  inventory: PlayerInventory;
  completedMissions: number[];
  visitedEmpangCount: number;
  totalTrashCleaned: number;
  totalSapuSapuCaught: number;
  timeOfDay: number; // in hours (e.g. 8.5 for 08:30)
  characterAffinities?: Record<CharacterId, CharacterAffinity>;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: {
    key: 'A' | 'B' | 'C' | 'D';
    text: string;
  }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface LeaderboardEntry {
  id: string;
  rank?: number;
  name: string;
  title: string;
  score: number; // 0 to 100
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  date: string;
  isPlayer?: boolean;
  studentClass?: string;
}
