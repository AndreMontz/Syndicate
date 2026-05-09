export type Rarity =
  | "common"
  | "uncommon"
  | "rare"
  | "epic"
  | "legendary"
  | "mythic"
  | "unique";

export interface ItemTemplate {
  id: string;
  name: string;
  category: string;
  basePower: number;
  basePrice: number;
  description: string;
  stackable?: boolean;
  slot?: string;
  stats?: Record<string, number>;
}

export interface InventoryItem {
  id: number;
  owner_id: number;
  template_id: string;
  rarity: Rarity;
  prefix: string | null;
  suffix: string | null;
  power: number;
  stats: string;
  qty: number;
  bound: number;
  equipped_slot: string | null;
  acquired_at: number;
  template?: ItemTemplate;
}

export interface Profile {
  user_id: number;
  level: number;
  xp: number;
  reputation: number;
  faction: string;
  energy: number;
  energy_max: number;
  energy_updated_at: number;
  credits: number;
  data_shards: number;
  scrap: number;
  chips: number;
  premium: number;
  season_score: number;
  prestige_level: number;
  research_points: number;
  research_unlocked: string;
  collection_unlocked: string;
  title: string;
  tactic: string;
}

export interface User {
  id: number;
  email: string;
  agent_name: string;
}

export interface MeResponse {
  user: User;
  profile: Profile;
  combat: { power: number; stats: Record<string, number> };
  equipped: InventoryItem[];
  guild: { id: number; name: string; tag: string; role: string; faction: string } | null;
  factions: { id: string; name: string; color: string }[];
  research_unlocked: string[];
}

export interface JobTemplate {
  id: string;
  name: string;
  district: string;
  durationSec: number;
  energy: number;
  minLevel: number;
  reqRep?: number;
  description: string;
  category: string;
  rewards: {
    credits: [number, number];
    xp: number;
    data?: [number, number];
    scrap?: [number, number];
    chips?: [number, number];
    rep?: number;
  };
}

export interface ActiveJob {
  id: number;
  job_template_id: string;
  started_at: number;
  ends_at: number;
  claimed: number;
}

export interface Recipe {
  id: string;
  name: string;
  durationSec: number;
  inputs: { templateId: string; qty: number }[];
  output: { templateId: string; qty: number };
  minLevel: number;
}

export interface ActiveCraft {
  id: number;
  recipe_id: string;
  started_at: number;
  ends_at: number;
}

export interface MarketListing {
  id: number;
  seller_id: number;
  template_id: string;
  rarity: Rarity;
  qty: number;
  price: number;
  buyout: number;
  auction: number;
  ends_at: number | null;
  top_bid: number | null;
  top_bidder_id: number | null;
  created_at: number;
  seller_name?: string;
  template?: ItemTemplate;
  payload: { prefix?: string | null; suffix?: string | null; power?: number; stats?: Record<string, number> };
}

export interface NpcTemplate {
  id: string;
  name: string;
  power: number;
  difficulty: string;
  rewardCredits: [number, number];
  rewardXp: number;
  energy: number;
}

export interface Guild {
  id: number;
  name: string;
  tag: string;
  leader_id: number;
  treasury: number;
  faction: string;
  score: number;
  description: string;
  created_at: number;
}

export interface ChatMessage {
  channel: string;
  from_id: number;
  to_id: number | null;
  agent_name: string;
  content: string;
  created_at: number;
}

export interface ResearchNode {
  id: string;
  name: string;
  cost: number;
  branch: "automation" | "combat" | "trade" | "espionage";
  prereq?: string[];
  description: string;
  effect: string;
}
