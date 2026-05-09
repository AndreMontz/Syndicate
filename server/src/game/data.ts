// Static game content. Items, jobs, recipes, NPCs, research tree, factions.

export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary" | "mythic" | "unique";

export const RARITIES: Rarity[] = [
  "common",
  "uncommon",
  "rare",
  "epic",
  "legendary",
  "mythic",
  "unique",
];

export const RARITY_WEIGHTS: Record<Rarity, number> = {
  common: 50,
  uncommon: 28,
  rare: 14,
  epic: 5,
  legendary: 2,
  mythic: 0.8,
  unique: 0.2,
};

export const RARITY_POWER_MULT: Record<Rarity, number> = {
  common: 1.0,
  uncommon: 1.25,
  rare: 1.6,
  epic: 2.1,
  legendary: 3.0,
  mythic: 4.5,
  unique: 6.5,
};

export const RARITY_PRICE_MULT: Record<Rarity, number> = {
  common: 1,
  uncommon: 2.5,
  rare: 6,
  epic: 14,
  legendary: 35,
  mythic: 90,
  unique: 250,
};

export type ItemCategory =
  | "software_off"
  | "software_def"
  | "implant"
  | "drone"
  | "module"
  | "material"
  | "relic"
  | "consumable"
  | "skin";

export interface ItemTemplate {
  id: string;
  name: string;
  category: ItemCategory;
  basePower: number;
  basePrice: number;
  description: string;
  stackable?: boolean;
  slot?: "off" | "def" | "implant" | "drone" | "module";
  stats?: Partial<{
    attack: number;
    defense: number;
    crit: number;
    control: number;
    support: number;
    income: number;
    luck: number;
  }>;
}

// 50+ items
export const ITEMS: ItemTemplate[] = [
  // Materials (stackable, used for crafting)
  { id: "mat_scrap", name: "Sucata Reciclada", category: "material", basePower: 0, basePrice: 4, description: "Material bruto recuperado das ruas.", stackable: true },
  { id: "mat_chip", name: "Chip Quebrado", category: "material", basePower: 0, basePrice: 12, description: "Componente eletrônico danificado, ainda útil.", stackable: true },
  { id: "mat_data", name: "Fragmento de Dados", category: "material", basePower: 0, basePrice: 9, description: "Pacote de dados criptografados.", stackable: true },
  { id: "mat_alloy", name: "Liga Sintética", category: "material", basePower: 0, basePrice: 22, description: "Metal leve usado em implantes.", stackable: true },
  { id: "mat_circuit", name: "Circuito Quântico", category: "material", basePower: 0, basePrice: 75, description: "Componente de alto valor para crafting avançado.", stackable: true },
  { id: "mat_neon", name: "Cristal de Neon", category: "material", basePower: 0, basePrice: 180, description: "Núcleo energético raro.", stackable: true },

  // Consumables
  { id: "con_stim", name: "Stim Pack", category: "consumable", basePower: 0, basePrice: 50, description: "Restaura 25 de energia.", stackable: true },
  { id: "con_cipher", name: "Cifra Aberta", category: "consumable", basePower: 0, basePrice: 200, description: "Garante uma rolagem rara em jobs.", stackable: true },

  // Software ofensivo
  { id: "off_shock", name: "Malware de Choque", category: "software_off", slot: "off", basePower: 12, basePrice: 120, description: "Surto elétrico que dilacera firewalls fracos.", stats: { attack: 12 } },
  { id: "off_phage", name: "Phage Cripto", category: "software_off", slot: "off", basePower: 18, basePrice: 240, description: "Vírus que corrói defesas com o tempo.", stats: { attack: 16, control: 4 } },
  { id: "off_blade", name: "Blade Daemon", category: "software_off", slot: "off", basePower: 25, basePrice: 480, description: "IA assassina anexada à conexão alvo.", stats: { attack: 22, crit: 8 } },
  { id: "off_storm", name: "Tempest Protocol", category: "software_off", slot: "off", basePower: 32, basePrice: 850, description: "Salva múltiplos vetores ao mesmo tempo.", stats: { attack: 28, control: 6 } },
  { id: "off_void", name: "Void Cracker", category: "software_off", slot: "off", basePower: 42, basePrice: 1700, description: "Quebra criptografia legendária.", stats: { attack: 36, crit: 12 } },
  { id: "off_apex", name: "Apex Worm", category: "software_off", slot: "off", basePower: 55, basePrice: 3400, description: "Worm autoreplicante. Devastador.", stats: { attack: 48, crit: 14, control: 8 } },

  // Software defensivo
  { id: "def_firewall", name: "Firewall Neural", category: "software_def", slot: "def", basePower: 12, basePrice: 120, description: "Camada de proteção mental.", stats: { defense: 14 } },
  { id: "def_cloak", name: "Cloak Stealth", category: "software_def", slot: "def", basePower: 18, basePrice: 250, description: "Reduz visibilidade em rede.", stats: { defense: 14, control: 6 } },
  { id: "def_bastion", name: "Bastion Ward", category: "software_def", slot: "def", basePower: 26, basePrice: 500, description: "Escudo ativo modular.", stats: { defense: 24 } },
  { id: "def_mirror", name: "Mirror Shield", category: "software_def", slot: "def", basePower: 34, basePrice: 900, description: "Reflete parte do dano de software.", stats: { defense: 28, support: 6 } },
  { id: "def_sanctum", name: "Sanctum Core", category: "software_def", slot: "def", basePower: 45, basePrice: 1800, description: "Núcleo de proteção corporativa.", stats: { defense: 38, support: 10 } },
  { id: "def_aegis", name: "Aegis Override", category: "software_def", slot: "def", basePower: 58, basePrice: 3600, description: "Defesa nível executivo.", stats: { defense: 50, support: 14 } },

  // Implantes
  { id: "imp_eye", name: "Olhos de Rastreamento", category: "implant", slot: "implant", basePower: 10, basePrice: 200, description: "Aumenta crit e detecção.", stats: { crit: 8, luck: 4 } },
  { id: "imp_arm", name: "Braço Servomotor", category: "implant", slot: "implant", basePower: 16, basePrice: 380, description: "Bônus de ataque físico e controle.", stats: { attack: 8, control: 6 } },
  { id: "imp_neural", name: "Co-processador Neural", category: "implant", slot: "implant", basePower: 22, basePrice: 700, description: "Aumenta XP por job.", stats: { income: 8, support: 6 } },
  { id: "imp_skin", name: "Subderme Reativa", category: "implant", slot: "implant", basePower: 28, basePrice: 1100, description: "Defesa passiva contínua.", stats: { defense: 14, support: 8 } },
  { id: "imp_phantom", name: "Phantom Spine", category: "implant", slot: "implant", basePower: 38, basePrice: 2200, description: "Implante de espinha dorsal premium.", stats: { attack: 18, defense: 18 } },

  // Drones
  { id: "drn_repair", name: "Drone de Reparo", category: "drone", slot: "drone", basePower: 14, basePrice: 320, description: "Recupera HP entre rounds.", stats: { support: 14 } },
  { id: "drn_combat", name: "Drone de Combate", category: "drone", slot: "drone", basePower: 22, basePrice: 600, description: "Ataque adicional a cada turno.", stats: { attack: 18 } },
  { id: "drn_scout", name: "Drone Batedor", category: "drone", slot: "drone", basePower: 18, basePrice: 480, description: "Aumenta loot e crit.", stats: { crit: 6, luck: 8 } },
  { id: "drn_swarm", name: "Enxame de Microbots", category: "drone", slot: "drone", basePower: 32, basePrice: 1500, description: "Controle de área devastador.", stats: { attack: 20, control: 14 } },
  { id: "drn_titan", name: "Titan Mech", category: "drone", slot: "drone", basePower: 50, basePrice: 4200, description: "Mech bípede de combate pesado.", stats: { attack: 32, defense: 24 } },

  // Módulos
  { id: "mod_overclock", name: "Catalisador de Overclock", category: "module", slot: "module", basePower: 10, basePrice: 180, description: "+10% dano em todas as armas.", stats: { attack: 8, control: 4 } },
  { id: "mod_econ", name: "Módulo de Arbitragem", category: "module", slot: "module", basePower: 6, basePrice: 260, description: "+15% créditos de jobs.", stats: { income: 18 } },
  { id: "mod_lucky", name: "Módulo da Sorte", category: "module", slot: "module", basePower: 6, basePrice: 320, description: "+rolagens raras em jobs e loot.", stats: { luck: 22 } },
  { id: "mod_focus", name: "Módulo de Foco", category: "module", slot: "module", basePower: 8, basePrice: 360, description: "Bônus de crit e precisão.", stats: { crit: 16 } },
  { id: "mod_synergy", name: "Sintonizador de Sinergia", category: "module", slot: "module", basePower: 12, basePrice: 700, description: "Aumenta efeito de outros módulos.", stats: { support: 16, attack: 4, defense: 4 } },
  { id: "mod_quantum", name: "Núcleo Quântico", category: "module", slot: "module", basePower: 22, basePrice: 1900, description: "Boost em todas as estatísticas.", stats: { attack: 12, defense: 12, support: 8, crit: 6 } },

  // Relíquias (collection)
  { id: "rel_mask", name: "Máscara de Hayato", category: "relic", basePower: 0, basePrice: 5000, description: "Máscara icônica de uma lenda do submundo." },
  { id: "rel_chip", name: "Chip Soulburn", category: "relic", basePower: 0, basePrice: 4500, description: "Memória cromada de um agente perdido." },
  { id: "rel_jacket", name: "Jaqueta Carmesim", category: "relic", basePower: 0, basePrice: 4200, description: "Couro reforçado, manchado de neon." },
  { id: "rel_blade", name: "Lâmina de Onyx", category: "relic", basePower: 0, basePrice: 6800, description: "Lâmina impossível de fabricar hoje." },

  // Skins
  { id: "skn_ghost", name: "Tema: Ghost UI", category: "skin", basePower: 0, basePrice: 2000, description: "Skin minimalista para a interface." },
  { id: "skn_neon", name: "Tema: Neon Pulse", category: "skin", basePower: 0, basePrice: 2000, description: "Cores agressivas e cyan brilhante." },
  { id: "skn_corp", name: "Tema: Corporate Black", category: "skin", basePower: 0, basePrice: 2000, description: "Tema sóbrio para executivos." },

  // Bonus / utilitários
  { id: "util_blueprint", name: "Blueprint Roubada", category: "consumable", basePower: 0, basePrice: 600, description: "Desbloqueia uma receita aleatória.", stackable: true },
  { id: "util_token", name: "Token de Reputação", category: "consumable", basePower: 0, basePrice: 150, description: "+25 reputação em qualquer facção.", stackable: true },
  { id: "util_seal", name: "Selo de Acesso", category: "consumable", basePower: 0, basePrice: 900, description: "Permite uma listagem extra no leilão.", stackable: true },
  { id: "util_decoder", name: "Decodificador Preto", category: "consumable", basePower: 0, basePrice: 1100, description: "Reduz pela metade a próxima taxa de mercado.", stackable: true },
  { id: "util_relay", name: "Relay Anônimo", category: "consumable", basePower: 0, basePrice: 750, description: "Esconde uma transação de auditoria pública.", stackable: true },
];

export const ITEMS_BY_ID: Record<string, ItemTemplate> = Object.fromEntries(
  ITEMS.map((i) => [i.id, i])
);

// Prefixes / suffixes for procedural rolls
export const PREFIXES = [
  { id: "ghosted", label: "Ghosted", mult: { defense: 1.1 } },
  { id: "razor", label: "Razor", mult: { attack: 1.15 } },
  { id: "neon", label: "Neon", mult: { crit: 1.2 } },
  { id: "executive", label: "Executive", mult: { income: 1.2 } },
  { id: "obsidian", label: "Obsidian", mult: { defense: 1.2, attack: 1.05 } },
  { id: "burning", label: "Burning", mult: { attack: 1.25 } },
  { id: "frosted", label: "Frosted", mult: { control: 1.2 } },
];

export const SUFFIXES = [
  { id: "of_the_grid", label: "of the Grid", mult: { support: 1.1 } },
  { id: "of_arasaka", label: "of Arasaka", mult: { defense: 1.1 } },
  { id: "of_neotokyo", label: "of NeoTokyo", mult: { crit: 1.15 } },
  { id: "of_undercity", label: "of Undercity", mult: { luck: 1.2 } },
  { id: "of_the_syndicate", label: "of the Syndicate", mult: { income: 1.15, attack: 1.05 } },
];

export interface JobTemplate {
  id: string;
  name: string;
  district: string;
  durationSec: number;
  energy: number;
  minLevel: number;
  reqRep?: number;
  rewards: {
    credits: [number, number];
    xp: number;
    data?: [number, number];
    scrap?: [number, number];
    chips?: [number, number];
    rep?: number;
    itemPool?: { templateId: string; weight: number }[];
  };
  description: string;
  faction?: string;
  category: "delivery" | "hack" | "mining" | "raid" | "contract" | "blackmarket";
}

export const JOBS: JobTemplate[] = [
  {
    id: "j_courier",
    name: "Entrega Pirata - Distrito Cobalto",
    district: "Cobalto",
    durationSec: 30,
    energy: 5,
    minLevel: 1,
    rewards: {
      credits: [40, 80],
      xp: 8,
      scrap: [1, 3],
      itemPool: [
        { templateId: "mat_scrap", weight: 60 },
        { templateId: "mat_chip", weight: 30 },
        { templateId: "off_shock", weight: 5 },
        { templateId: "def_firewall", weight: 5 },
      ],
    },
    description: "Levar um pacote sem fazer perguntas.",
    category: "delivery",
  },
  {
    id: "j_hack_atm",
    name: "Hack de ATM Off-grid",
    district: "Cobalto",
    durationSec: 60,
    energy: 10,
    minLevel: 1,
    rewards: {
      credits: [120, 250],
      xp: 16,
      data: [1, 4],
      itemPool: [
        { templateId: "mat_data", weight: 60 },
        { templateId: "mat_chip", weight: 25 },
        { templateId: "off_phage", weight: 10 },
        { templateId: "util_token", weight: 5 },
      ],
    },
    description: "Caixa eletrônico esquecido por uma corp falida.",
    category: "hack",
  },
  {
    id: "j_mine",
    name: "Mineração de Sucata - Setor 7",
    district: "Setor 7",
    durationSec: 120,
    energy: 15,
    minLevel: 2,
    rewards: {
      credits: [80, 200],
      xp: 24,
      scrap: [4, 10],
      itemPool: [
        { templateId: "mat_scrap", weight: 70 },
        { templateId: "mat_alloy", weight: 25 },
        { templateId: "mat_circuit", weight: 4 },
        { templateId: "mat_neon", weight: 1 },
      ],
    },
    description: "Mecanismo idle: deixe rodando e colete depois.",
    category: "mining",
  },
  {
    id: "j_courier_rich",
    name: "Pacote Vermelho - Acima da Lei",
    district: "Distrito Carmesim",
    durationSec: 240,
    energy: 25,
    minLevel: 4,
    reqRep: 50,
    rewards: {
      credits: [400, 900],
      xp: 60,
      data: [2, 6],
      rep: 8,
      itemPool: [
        { templateId: "mat_chip", weight: 35 },
        { templateId: "mat_alloy", weight: 25 },
        { templateId: "imp_eye", weight: 10 },
        { templateId: "off_blade", weight: 10 },
        { templateId: "def_bastion", weight: 10 },
        { templateId: "util_seal", weight: 10 },
      ],
    },
    description: "Pacote com selo corporativo. Cuidado com olhos.",
    category: "delivery",
  },
  {
    id: "j_raid_corp",
    name: "Invasão Corporativa Leve",
    district: "Distrito Empresarial",
    durationSec: 480,
    energy: 40,
    minLevel: 6,
    reqRep: 120,
    rewards: {
      credits: [800, 1600],
      xp: 110,
      data: [4, 12],
      chips: [1, 3],
      rep: 14,
      itemPool: [
        { templateId: "mat_circuit", weight: 30 },
        { templateId: "mat_alloy", weight: 25 },
        { templateId: "imp_arm", weight: 12 },
        { templateId: "drn_combat", weight: 10 },
        { templateId: "off_storm", weight: 8 },
        { templateId: "def_mirror", weight: 8 },
        { templateId: "util_blueprint", weight: 7 },
      ],
    },
    description: "Pequena equipe, alvo médio. Lucro alto.",
    category: "raid",
  },
  {
    id: "j_blackmarket",
    name: "Contrato do Mercado Negro",
    district: "Subterrâneo",
    durationSec: 720,
    energy: 60,
    minLevel: 10,
    reqRep: 250,
    rewards: {
      credits: [1500, 3500],
      xp: 200,
      data: [8, 20],
      chips: [2, 6],
      rep: 24,
      itemPool: [
        { templateId: "mat_circuit", weight: 25 },
        { templateId: "mat_neon", weight: 10 },
        { templateId: "off_void", weight: 10 },
        { templateId: "def_sanctum", weight: 10 },
        { templateId: "imp_neural", weight: 10 },
        { templateId: "drn_swarm", weight: 8 },
        { templateId: "rel_chip", weight: 2 },
        { templateId: "util_decoder", weight: 15 },
        { templateId: "util_relay", weight: 10 },
      ],
    },
    description: "Trabalho perigoso. Recompensas mais altas do servidor.",
    category: "blackmarket",
  },
  {
    id: "j_apex",
    name: "Apex Heist",
    district: "Spire",
    durationSec: 1800,
    energy: 90,
    minLevel: 15,
    reqRep: 600,
    rewards: {
      credits: [4000, 9000],
      xp: 500,
      data: [20, 60],
      chips: [6, 14],
      rep: 60,
      itemPool: [
        { templateId: "mat_neon", weight: 20 },
        { templateId: "mat_circuit", weight: 20 },
        { templateId: "off_apex", weight: 5 },
        { templateId: "def_aegis", weight: 5 },
        { templateId: "drn_titan", weight: 5 },
        { templateId: "mod_quantum", weight: 5 },
        { templateId: "rel_mask", weight: 1 },
        { templateId: "rel_jacket", weight: 1 },
        { templateId: "rel_blade", weight: 1 },
      ],
    },
    description: "Heist de elite. Apenas para os melhores.",
    category: "raid",
  },
];

export const JOBS_BY_ID: Record<string, JobTemplate> = Object.fromEntries(
  JOBS.map((j) => [j.id, j])
);

export interface RecipeTemplate {
  id: string;
  name: string;
  durationSec: number;
  inputs: { templateId: string; qty: number }[];
  output: { templateId: string; qty: number; rarity?: string };
  minLevel: number;
}

export const RECIPES: RecipeTemplate[] = [
  {
    id: "r_stim",
    name: "Sintetizar Stim Pack",
    durationSec: 30,
    inputs: [{ templateId: "mat_scrap", qty: 5 }, { templateId: "mat_data", qty: 1 }],
    output: { templateId: "con_stim", qty: 1 },
    minLevel: 1,
  },
  {
    id: "r_firewall",
    name: "Compilar Firewall Neural",
    durationSec: 60,
    inputs: [{ templateId: "mat_chip", qty: 3 }, { templateId: "mat_data", qty: 2 }],
    output: { templateId: "def_firewall", qty: 1 },
    minLevel: 2,
  },
  {
    id: "r_shock",
    name: "Compilar Malware de Choque",
    durationSec: 60,
    inputs: [{ templateId: "mat_chip", qty: 3 }, { templateId: "mat_scrap", qty: 4 }],
    output: { templateId: "off_shock", qty: 1 },
    minLevel: 2,
  },
  {
    id: "r_phage",
    name: "Compilar Phage Cripto",
    durationSec: 180,
    inputs: [{ templateId: "mat_chip", qty: 6 }, { templateId: "mat_data", qty: 6 }],
    output: { templateId: "off_phage", qty: 1 },
    minLevel: 4,
  },
  {
    id: "r_alloy",
    name: "Refinar Liga Sintética",
    durationSec: 90,
    inputs: [{ templateId: "mat_scrap", qty: 12 }],
    output: { templateId: "mat_alloy", qty: 2 },
    minLevel: 3,
  },
  {
    id: "r_arm",
    name: "Forjar Braço Servomotor",
    durationSec: 300,
    inputs: [{ templateId: "mat_alloy", qty: 4 }, { templateId: "mat_chip", qty: 4 }],
    output: { templateId: "imp_arm", qty: 1 },
    minLevel: 5,
  },
  {
    id: "r_drn_repair",
    name: "Construir Drone de Reparo",
    durationSec: 240,
    inputs: [{ templateId: "mat_alloy", qty: 3 }, { templateId: "mat_data", qty: 4 }],
    output: { templateId: "drn_repair", qty: 1 },
    minLevel: 4,
  },
  {
    id: "r_drn_combat",
    name: "Construir Drone de Combate",
    durationSec: 360,
    inputs: [{ templateId: "mat_alloy", qty: 5 }, { templateId: "mat_chip", qty: 5 }],
    output: { templateId: "drn_combat", qty: 1 },
    minLevel: 6,
  },
  {
    id: "r_circuit",
    name: "Sintetizar Circuito Quântico",
    durationSec: 480,
    inputs: [
      { templateId: "mat_alloy", qty: 6 },
      { templateId: "mat_chip", qty: 8 },
      { templateId: "mat_data", qty: 8 },
    ],
    output: { templateId: "mat_circuit", qty: 1 },
    minLevel: 7,
  },
  {
    id: "r_overclock",
    name: "Catalisador de Overclock",
    durationSec: 240,
    inputs: [{ templateId: "mat_circuit", qty: 1 }, { templateId: "mat_chip", qty: 4 }],
    output: { templateId: "mod_overclock", qty: 1 },
    minLevel: 7,
  },
  {
    id: "r_econ",
    name: "Módulo de Arbitragem",
    durationSec: 300,
    inputs: [{ templateId: "mat_circuit", qty: 1 }, { templateId: "mat_data", qty: 6 }],
    output: { templateId: "mod_econ", qty: 1 },
    minLevel: 7,
  },
  {
    id: "r_neon",
    name: "Cristalizar Neon",
    durationSec: 900,
    inputs: [
      { templateId: "mat_circuit", qty: 3 },
      { templateId: "mat_alloy", qty: 8 },
    ],
    output: { templateId: "mat_neon", qty: 1 },
    minLevel: 12,
  },
  {
    id: "r_storm",
    name: "Compilar Tempest Protocol",
    durationSec: 720,
    inputs: [
      { templateId: "mat_circuit", qty: 2 },
      { templateId: "mat_data", qty: 10 },
    ],
    output: { templateId: "off_storm", qty: 1 },
    minLevel: 9,
  },
  {
    id: "r_void",
    name: "Compilar Void Cracker",
    durationSec: 1500,
    inputs: [
      { templateId: "mat_neon", qty: 1 },
      { templateId: "mat_circuit", qty: 3 },
      { templateId: "mat_data", qty: 16 },
    ],
    output: { templateId: "off_void", qty: 1 },
    minLevel: 13,
  },
];

export const RECIPES_BY_ID: Record<string, RecipeTemplate> = Object.fromEntries(
  RECIPES.map((r) => [r.id, r])
);

// NPCs for combat
export interface NpcTemplate {
  id: string;
  name: string;
  power: number;
  difficulty: "easy" | "normal" | "hard" | "elite" | "boss";
  rewardCredits: [number, number];
  rewardXp: number;
  energy: number;
  itemPool?: { templateId: string; weight: number }[];
}

export const NPCS: NpcTemplate[] = [
  { id: "npc_punk", name: "Punk de Beco", power: 25, difficulty: "easy", rewardCredits: [50, 120], rewardXp: 12, energy: 10,
    itemPool: [{ templateId: "mat_scrap", weight: 70 }, { templateId: "mat_chip", weight: 20 }, { templateId: "off_shock", weight: 10 }] },
  { id: "npc_sec", name: "Segurança Corporativa", power: 80, difficulty: "normal", rewardCredits: [200, 480], rewardXp: 32, energy: 18,
    itemPool: [{ templateId: "mat_chip", weight: 50 }, { templateId: "mat_alloy", weight: 30 }, { templateId: "def_firewall", weight: 10 }, { templateId: "off_phage", weight: 10 }] },
  { id: "npc_runner", name: "Runner Rival", power: 180, difficulty: "hard", rewardCredits: [600, 1200], rewardXp: 80, energy: 28,
    itemPool: [{ templateId: "mat_data", weight: 40 }, { templateId: "mat_alloy", weight: 25 }, { templateId: "imp_eye", weight: 12 }, { templateId: "off_blade", weight: 10 }, { templateId: "def_bastion", weight: 8 }, { templateId: "util_token", weight: 5 }] },
  { id: "npc_enforcer", name: "Enforcer da Arasoft", power: 360, difficulty: "elite", rewardCredits: [1500, 2800], rewardXp: 180, energy: 50,
    itemPool: [{ templateId: "mat_circuit", weight: 25 }, { templateId: "imp_arm", weight: 12 }, { templateId: "drn_combat", weight: 12 }, { templateId: "off_storm", weight: 10 }, { templateId: "def_mirror", weight: 10 }, { templateId: "mod_overclock", weight: 8 }, { templateId: "util_blueprint", weight: 8 }] },
  { id: "npc_avatar", name: "Avatar Cromado", power: 700, difficulty: "boss", rewardCredits: [4000, 8000], rewardXp: 500, energy: 90,
    itemPool: [
      { templateId: "mat_neon", weight: 18 },
      { templateId: "mat_circuit", weight: 18 },
      { templateId: "off_void", weight: 8 },
      { templateId: "def_sanctum", weight: 8 },
      { templateId: "drn_swarm", weight: 8 },
      { templateId: "imp_phantom", weight: 8 },
      { templateId: "mod_quantum", weight: 6 },
      { templateId: "rel_chip", weight: 2 },
      { templateId: "rel_mask", weight: 1 },
    ] },
];

export const NPCS_BY_ID: Record<string, NpcTemplate> = Object.fromEntries(
  NPCS.map((n) => [n.id, n])
);

export interface ResearchNode {
  id: string;
  name: string;
  cost: number;
  branch: "automation" | "combat" | "trade" | "espionage";
  prereq?: string[];
  description: string;
  effect: string;
}

export const RESEARCH: ResearchNode[] = [
  { id: "auto_1", name: "Coleta Automatizada I", cost: 1, branch: "automation", description: "+10% recursos passivos.", effect: "passive_resources_1" },
  { id: "auto_2", name: "Coleta Automatizada II", cost: 2, branch: "automation", prereq: ["auto_1"], description: "+25% recursos passivos.", effect: "passive_resources_2" },
  { id: "auto_3", name: "Drone Logístico", cost: 4, branch: "automation", prereq: ["auto_2"], description: "Slot extra de job simultâneo.", effect: "extra_job_slot" },
  { id: "combat_1", name: "Treino Tático", cost: 1, branch: "combat", description: "+5% poder em combate.", effect: "power_1" },
  { id: "combat_2", name: "Sinapses Reforçadas", cost: 2, branch: "combat", prereq: ["combat_1"], description: "+10% crit.", effect: "crit_bonus" },
  { id: "combat_3", name: "Implantes Black-ops", cost: 4, branch: "combat", prereq: ["combat_2"], description: "+20% poder em combate.", effect: "power_2" },
  { id: "trade_1", name: "Corretagem Cinza", cost: 1, branch: "trade", description: "-25% taxa de leilão.", effect: "auction_fee_1" },
  { id: "trade_2", name: "Análise Preditiva", cost: 2, branch: "trade", prereq: ["trade_1"], description: "Veja histórico de preços expandido.", effect: "price_history" },
  { id: "trade_3", name: "Influência de Mercado", cost: 4, branch: "trade", prereq: ["trade_2"], description: "+1 slot de listagem ativa.", effect: "extra_listing" },
  { id: "esp_1", name: "Coleta de Inteligência", cost: 1, branch: "espionage", description: "+10% chance de loot raro.", effect: "loot_luck_1" },
  { id: "esp_2", name: "Identidade Falsa", cost: 2, branch: "espionage", prereq: ["esp_1"], description: "Reduz exposição em transações.", effect: "stealth_1" },
  { id: "esp_3", name: "Rede de Informantes", cost: 4, branch: "espionage", prereq: ["esp_2"], description: "Notícias de mercado mais cedo.", effect: "market_intel" },
];

export const RESEARCH_BY_ID: Record<string, ResearchNode> = Object.fromEntries(
  RESEARCH.map((r) => [r.id, r])
);

export const FACTIONS = [
  { id: "unaligned", name: "Sem Aliança", color: "#888" },
  { id: "arasoft", name: "Arasoft Corp", color: "#ef4444" },
  { id: "ghost_protocol", name: "Ghost Protocol", color: "#22d3ee" },
  { id: "syndicate", name: "Syndicate Cartel", color: "#a855f7" },
  { id: "neon_yakuza", name: "Neon Yakuza", color: "#f59e0b" },
];

// Headlines for the news ticker
export const NEWS_HEADLINES = [
  "Arasoft denuncia perdas em invasão silenciosa.",
  "Mercado negro registra alta em chips quânticos.",
  "Ghost Protocol promete novas blueprints aos membros.",
  "Crise de neon afeta produção de drones.",
  "Syndicate Cartel domina o leilão de relíquias.",
  "Neon Yakuza fecha fronteiras do distrito Carmesim.",
  "Nova relíquia 'Lâmina de Onyx' é vista em circulação.",
  "Hackers liberam dados de uma corp falida.",
  "Reset sazonal se aproxima, traders aceleram listagens.",
];
