// Monster templates and bestiary helpers.
import type { MonsterTemplate } from './types';
import tofuImg from '../assets/tofu.png';
import sunflowerImg from '../assets/sunflower.png';
import gobballImg from '../assets/gobball.png';
import wildPrespicImg from '../assets/wild_prespic.png';
import alphaPrespicImg from '../assets/alpha_prespic.png';
import royalGobballImg from '../assets/royal-gobball.png';
import cracklerImg from '../assets/crackler.png';
import royalCracklerImg from '../assets/royal_crackler.png';
import blopImg from '../assets/blop.png';
import kanigerImg from '../assets/kaniger.png';
import kokokoImg from '../assets/kokoko.png';
import moonImg from '../assets/moon.png';
import darkVladImg from '../assets/dark_vlad.png';
import grozillaImg from '../assets/grozilla.png';
import kraloveImg from '../assets/kralove.png';
import kralamoureImg from '../assets/kralamoure.png';
import softOakImg from '../assets/soft_oak.png';
import kimboImg from '../assets/kimbo.png';

import bouftouImg from '../assets/bouftou.png';
import blackBouftouImg from '../assets/black_bouftou.png';
import royalBouftouImg from '../assets/royal_bouftou.png';
import bworkImg from '../assets/bwork.png';
import bworkWarriorImg from '../assets/bwork_warrior.png';
import bworkMageImg from '../assets/bwork_mage.png';
import bworkChiefImg from '../assets/bwork_chief.png';

import pandikazeImg from '../assets/pandikaze.png';
import bambooBanditImg from '../assets/bamboo_bandit.png';
import tanukiImg from '../assets/tanuki.png';
import firefouxImg from '../assets/firefoux.png';
import kitsouImg from '../assets/kitsou.png';
import sunPandawaImg from '../assets/sun_pandawa.png';
import moonPandawaImg from '../assets/moon_pandawa.png';
import plainPandawaCubImg from '../assets/plain_pandawa_cub.png';
import drunkenMasterImg from '../assets/drunken_master.png';

import feralTofuImg from '../assets/feral_tofu.png';
import snowTofuImg from '../assets/snow_tofu.png';
import frostGobballImg from '../assets/frost_gobball.png';
import mossyPrespicImg from '../assets/mossy_prespic.png';
import glacialPrespicImg from '../assets/glacial_prespic.png';
import frigostYetiImg from '../assets/frigost_yeti.png';
import zinitSentinelImg from '../assets/zinit_sentinel.png';
import sandstoneCracklerImg from '../assets/sandstone_crackler.png';
import iceCracklerImg from '../assets/ice_crackler.png';
import mushMushImg from '../assets/mush_mush.png';
import oysterImg from '../assets/oyster.png';
import mangroveJellyImg from '../assets/mangrove_jelly.png';
import otomaiApprenticeImg from '../assets/otomai_apprentice.png';
import tideBlopImg from '../assets/tide_blop.png';
import twilightBlopImg from '../assets/twilight_blop.png';
import cherubImg from '../assets/cherub.png';
import ecaflipusLuckyPawImg from '../assets/ecaflipus_lucky_paw.png';
import frigostTenguImg from '../assets/frigost_tengu.png';
import frostmaneWolfImg from '../assets/frostmane_wolf.png';
import venomtailSerpentImg from '../assets/venomtail_serpent.png';
import wabbitWarriorImg from '../assets/wabbit_warrior.png';
import shadowKanigerImg from '../assets/shadow_kaniger.png';
import mangroveCrocodylImg from '../assets/mangrove_crocodyl.png';
import snowfouxImg from '../assets/snowfoux.png';
import wabbitImg from '../assets/wabbit.png';
import reefKokokoImg from '../assets/reef_kokoko.png';
import sramvaShadowImg from '../assets/sramva_shadow.png';
import countHarebourgImg from '../assets/count_harebourg.png';
import blackWabbitImg from '../assets/black_wabbit.png';
import shadowImpImg from '../assets/shadow_imp.png';
import brakmarianKnightImg from '../assets/brakmarian_knight.png';
import karadekEclipseImg from '../assets/karadek_eclipse.png';
import frigostWardenImg from '../assets/frigost_warden.png';
import dragonPigImg from '../assets/dragon_pig.png';
import brutasWarmasterImg from '../assets/brutas_warmaster.png';
import frostbiteImpImg from '../assets/frostbite_imp.png';
import enutrosorAvariceImg from '../assets/enutrosor_avarice.png';
import sardineSchoolImg from '../assets/sardine_school.png';
import minotororImg from '../assets/minotoror.png';
import crowLordImg from '../assets/crow_lord.png';
import kralamoureBroodImg from '../assets/kralamoure_brood.png';
import ingloriumArchonImg from '../assets/inglorium_archon.png';
import kelpStriderImg from '../assets/kelp_strider.png';
import zinitSummitSageImg from '../assets/zinit_summit_sage.png';
import waWabbitImg from '../assets/wa_wabbit.png';
import skyKnightImg from '../assets/sky_knight.png';
import sunPriestImg from '../assets/sun_priest.png';
import auroraBrightImg from '../assets/aurora_bright.png';
import xeloriumChronoseerImg from '../assets/xelorium_chronoseer.png';
import zinitPilgrimImg from '../assets/zinit_pilgrim.png';
import pandikazeWarriorImg from '../assets/pandikaze_warrior.png';
import dragonPigAcolyteImg from '../assets/dragon_pig_acolyte.png';

export const MONSTERS: MonsterTemplate[] = [
  {
    type: 'tofu',
    name: 'Astrub Tofu',
    level: 2,
    maxHp: 20,
    img: tofuImg,
    avatar: '🐤',
    color: '#fbbf24',
    damageMin: 2,
    damageMax: 4,
    xpReward: 15,
    goldReward: 3,
    drops: [
      { item: 'tofu_feather', chance: 0.70, qty: [1, 3] },
      { item: 'wheat', chance: 0.15, qty: [1, 2] }
    ]
  },
  {
    type: 'sunflower',
    name: 'Wild Sunflower',
    level: 5,
    maxHp: 45,
    img: sunflowerImg,
    avatar: '🌻',
    color: '#4caf50',
    damageMin: 4,
    damageMax: 8,
    xpReward: 30,
    goldReward: 6,
    drops: [
      { item: 'sunflower_seed', chance: 0.65, qty: [1, 2] },
      { item: 'wood', chance: 0.15, qty: [1, 2] },
      { item: 'cawwot_dofus', chance: 0.001, qty: [1, 1] }
    ]
  },
  {
    type: 'gobball',
    name: 'Meadow Gobball',
    level: 10,
    maxHp: 90,
    img: gobballImg,
    avatar: '🐑',
    color: '#f8fafc',
    damageMin: 8,
    damageMax: 14,
    xpReward: 70,
    goldReward: 12,
    drops: [
      { item: 'gobball_leather', chance: 0.60, qty: [1, 2] },
      { item: 'iron', chance: 0.10, qty: [1, 1] }
    ]
  },
  {
    type: 'prespic',
    name: 'Wild Prespic',
    level: 12,
    maxHp: 140,
    img: wildPrespicImg,
    avatar: '🦔',
    color: '#a78bfa',
    damageMin: 10,
    damageMax: 16,
    xpReward: 95,
    goldReward: 18,
    drops: [
      { item: 'prespic_bristle', chance: 0.65, qty: [1, 2] },
      { item: 'wheat', chance: 0.20, qty: [1, 3] },
      { item: 'tofu_feather', chance: 0.10, qty: [1, 1] }
    ]
  },
  {
    type: 'alpha_prespic',
    name: 'Alpha Prespic',
    level: 18,
    maxHp: 280,
    img: alphaPrespicImg,
    avatar: '🦔👑',
    color: '#7c3aed',
    damageMin: 14,
    damageMax: 22,
    xpReward: 220,
    goldReward: 45,
    drops: [
      { item: 'prespic_bristle', chance: 0.90, qty: [2, 4] },
      { item: 'gobball_leather', chance: 0.30, qty: [1, 2] }
    ]
  },
  {
    type: 'royal_gobball',
    name: 'Royal Gobball',
    level: 20,
    maxHp: 320,
    img: royalGobballImg,
    avatar: '👑🐑',
    color: '#f59e0b',
    damageMin: 18,
    damageMax: 28,
    xpReward: 250,
    goldReward: 50,
    drops: [
      { item: 'royal_horn', chance: 0.50, qty: [1, 1] },
      { item: 'gobball_leather', chance: 0.80, qty: [2, 4] },
      { item: 'iron', chance: 0.35, qty: [1, 3] },
      { item: 'turquoise_dofus', chance: 0.001, qty: [1, 1] }
    ]
  },
  {
    type: 'crackler',
    name: 'Stone Crackler',
    level: 35,
    maxHp: 550,
    img: cracklerImg,
    avatar: '🗿',
    color: '#94a3b8',
    damageMin: 25,
    damageMax: 35,
    xpReward: 550,
    goldReward: 80,
    drops: [
      { item: 'iron', chance: 0.60, qty: [1, 3] },
      { item: 'wood', chance: 0.20, qty: [1, 2] }
    ]
  },
  {
    type: 'royal_crackler',
    name: 'Royal Crackler',
    level: 50,
    maxHp: 1200,
    img: royalCracklerImg,
    avatar: '👑🗿',
    color: '#fbbf24',
    damageMin: 45,
    damageMax: 60,
    xpReward: 1600,
    goldReward: 250,
    drops: [
      { item: 'royal_horn', chance: 0.50, qty: [1, 2] },
      { item: 'iron', chance: 0.80, qty: [2, 5] },
      { item: 'crimson_dofus', chance: 0.001, qty: [1, 1] }
    ]
  },
  {
    type: 'blop',
    name: 'Blop',
    level: 55,
    maxHp: 1500,
    img: blopImg,
    avatar: '🔴',
    color: '#f43f5e',
    damageMin: 65,
    damageMax: 85,
    xpReward: 3200,
    goldReward: 350,
    drops: [
      { item: 'blop_petal', chance: 0.60, qty: [1, 2] },
      { item: 'fish', chance: 0.30, qty: [1, 2] }
    ]
  },
  {
    type: 'kaniger',
    name: 'Kaniger',
    level: 70,
    maxHp: 2800,
    img: kanigerImg,
    avatar: '🐅',
    color: '#ea580c',
    damageMin: 95,
    damageMax: 125,
    xpReward: 6500,
    goldReward: 600,
    drops: [
      { item: 'kaniger_fur', chance: 0.50, qty: [1, 2] },
      { item: 'iron', chance: 0.40, qty: [2, 4] }
    ]
  },
  {
    type: 'kokoko',
    name: 'Kokoko',
    level: 75,
    maxHp: 3200,
    img: kokokoImg,
    avatar: '🌴',
    color: '#84cc16',
    damageMin: 110,
    damageMax: 140,
    xpReward: 8000,
    goldReward: 750,
    drops: [
      { item: 'coconut', chance: 0.55, qty: [1, 2] },
      { item: 'wood', chance: 0.45, qty: [2, 4] }
    ]
  },
  {
    type: 'moon',
    name: 'Moon',
    level: 90,
    maxHp: 4500,
    img: moonImg,
    avatar: '👑🐒',
    color: '#eab308',
    damageMin: 130,
    damageMax: 180,
    xpReward: 12000,
    goldReward: 1200,
    drops: [
      { item: 'moon_comb', chance: 0.60, qty: [1, 2] },
      { item: 'moon_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },
  {
    type: 'dark_vlad',
    name: 'Dark Vlad',
    level: 100,
    maxHp: 5000,
    img: darkVladImg,
    avatar: '🔥💀',
    color: '#ef4444',
    damageMin: 150,
    damageMax: 220,
    xpReward: 15000,
    goldReward: 1500,
    drops: [
      { item: 'royal_horn', chance: 0.80, qty: [3, 6] },
      { item: 'sunflower_seed', chance: 0.90, qty: [5, 10] },
      { item: 'gobball_leather', chance: 0.90, qty: [5, 10] },
      { item: 'emerald_dofus', chance: 0.002, qty: [1, 1] }
    ]
  },
  {
    type: 'grozilla',
    name: 'Grozilla',
    level: 120,
    maxHp: 8000,
    img: grozillaImg,
    avatar: '🦖',
    color: '#059669',
    damageMin: 180,
    damageMax: 260,
    xpReward: 25000,
    goldReward: 2500,
    drops: [
      { item: 'grozilla_scale', chance: 0.50, qty: [1, 2] },
      { item: 'vulbis_dofus', chance: 0.001, qty: [1, 1] }
    ]
  },
  {
    type: 'kralove',
    name: 'Kralove Giant',
    level: 150,
    maxHp: 12000,
    img: kraloveImg,
    avatar: '🦑',
    color: '#7c3aed',
    damageMin: 240,
    damageMax: 340,
    xpReward: 45000,
    goldReward: 4000,
    drops: [
      { item: 'kralove_tentacle', chance: 0.45, qty: [1, 2] },
      { item: 'vulbis_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },
  {
    type: 'soft_oak',
    name: 'Soft Oak',
    level: 180,
    maxHp: 18000,
    img: softOakImg,
    avatar: '🌳',
    color: '#b45309',
    damageMin: 320,
    damageMax: 450,
    // Buffed from 60k/6k → 200k/18k. Lvl 180 boss was returning the same XP
    // as a Lvl 100 dungeon stage which made it actively unrewarding to farm.
    // New ratio (~11 xp/HP) lines up with the Lvl 130–165 elite curve.
    xpReward: 200000,
    goldReward: 18000,
    drops: [
      { item: 'soft_oak_bark', chance: 0.40, qty: [1, 2] },
      { item: 'ochre_dofus', chance: 0.002, qty: [1, 1] }
    ]
  },
  {
    type: 'kimbo',
    name: 'Kimbo',
    level: 200,
    maxHp: 25000,
    img: kimboImg,
    avatar: '🦍',
    color: '#475569',
    damageMin: 400,
    damageMax: 550,
    // Buffed from 100k/10k → 350k/35k. As the highest-level mob in the game
    // Kimbo was paradoxically rewarding *less* than Lvl 95 frigost_warden
    // (110k xp). New ratio (~14 xp/HP) puts it slightly above the celestial
    // elite curve, fitting an "Ultimate Boss" tier and giving lvl 199 → 200
    // characters a meaningful final push (~47 kills / level).
    xpReward: 350000,
    goldReward: 35000,
    drops: [
      { item: 'kimbo_fur', chance: 0.35, qty: [1, 2] },
      { item: 'ochre_dofus', chance: 0.0025, qty: [1, 1] }
    ]
  },

  // ============= GOBBALL FAMILY (lv 8 - 22) =============
  {
    type: 'bouftou',
    name: 'Wild Gobball',
    level: 8,
    maxHp: 65,
    img: bouftouImg,
    avatar: '🐏',
    color: '#d4a373',
    damageMin: 6,
    damageMax: 11,
    xpReward: 55,
    goldReward: 10,
    drops: [
      { item: 'bouftou_wool', chance: 0.65, qty: [1, 2] },
      { item: 'wood', chance: 0.20, qty: [1, 2] }
    ]
  },
  {
    type: 'black_bouftou',
    name: 'Black Gobball',
    level: 14,
    maxHp: 180,
    img: blackBouftouImg,
    avatar: '🐏',
    color: '#1f2937',
    damageMin: 12,
    damageMax: 18,
    xpReward: 130,
    goldReward: 25,
    drops: [
      { item: 'bouftou_wool', chance: 0.55, qty: [1, 2] },
      { item: 'black_bouftou_horn', chance: 0.30, qty: [1, 1] },
      { item: 'iron', chance: 0.15, qty: [1, 2] }
    ]
  },
  {
    type: 'royal_bouftou',
    name: 'Royal Gobball',
    level: 22,
    maxHp: 360,
    img: royalBouftouImg,
    avatar: '👑🐏',
    color: '#fde68a',
    damageMin: 20,
    damageMax: 30,
    xpReward: 280,
    goldReward: 60,
    drops: [
      { item: 'bouftou_wool', chance: 0.85, qty: [2, 4] },
      { item: 'black_bouftou_horn', chance: 0.55, qty: [1, 2] },
      { item: 'royal_horn', chance: 0.40, qty: [1, 1] },
      { item: 'cawwot_dofus', chance: 0.0008, qty: [1, 1] }
    ]
  },

  // ============= BWORK CAMP (lv 30 - 50) =============
  {
    type: 'bwork',
    name: 'Bwork Scout',
    level: 30,
    maxHp: 480,
    img: bworkImg,
    avatar: '🪓',
    color: '#65a30d',
    damageMin: 22,
    damageMax: 32,
    xpReward: 480,
    goldReward: 70,
    drops: [
      { item: 'bwork_tooth', chance: 0.60, qty: [1, 2] },
      { item: 'iron', chance: 0.25, qty: [1, 2] },
      { item: 'bwork_dungeon_key', chance: 0.025, qty: [1, 1] }
    ]
  },
  {
    type: 'bwork_warrior',
    name: 'Bwork Warrior',
    level: 38,
    maxHp: 720,
    img: bworkWarriorImg,
    avatar: '⚔️',
    color: '#16a34a',
    damageMin: 32,
    damageMax: 45,
    xpReward: 750,
    goldReward: 110,
    drops: [
      { item: 'bwork_tooth', chance: 0.55, qty: [1, 2] },
      { item: 'bwork_axe', chance: 0.20, qty: [1, 1] },
      { item: 'iron', chance: 0.30, qty: [1, 3] },
      { item: 'bwork_dungeon_key', chance: 0.04, qty: [1, 1] }
    ]
  },
  {
    type: 'bwork_mage',
    name: 'Bwork Mage',
    level: 42,
    maxHp: 850,
    img: bworkMageImg,
    avatar: '🧙‍♂️',
    color: '#7c3aed',
    damageMin: 40,
    damageMax: 55,
    xpReward: 900,
    goldReward: 140,
    drops: [
      { item: 'bwork_tooth', chance: 0.45, qty: [1, 2] },
      { item: 'bwork_grimoire', chance: 0.18, qty: [1, 1] },
      { item: 'sunflower_seed', chance: 0.40, qty: [1, 3] }
    ]
  },
  {
    type: 'bwork_chief',
    name: 'Bwork Chief',
    level: 50,
    maxHp: 1400,
    img: bworkChiefImg,
    avatar: '👑🪓',
    color: '#dc2626',
    damageMin: 55,
    damageMax: 75,
    xpReward: 1800,
    goldReward: 320,
    drops: [
      { item: 'bwork_tooth', chance: 0.85, qty: [2, 4] },
      { item: 'bwork_axe', chance: 0.45, qty: [1, 2] },
      { item: 'bwork_chief_skull', chance: 0.35, qty: [1, 1] },
      { item: 'crimson_dofus', chance: 0.0006, qty: [1, 1] }
    ]
  },

  // ============= PANDALA ISLAND (lv 75 - 110) =============
  {
    type: 'pandikaze',
    name: 'Pandikaze',
    level: 78,
    maxHp: 3400,
    img: pandikazeImg,
    avatar: '🐼',
    color: '#94a3b8',
    damageMin: 100,
    damageMax: 135,
    xpReward: 8500,
    goldReward: 800,
    drops: [
      { item: 'bamboo', chance: 0.55, qty: [1, 3] },
      { item: 'pandala_silk', chance: 0.30, qty: [1, 2] }
    ]
  },
  {
    type: 'bamboo_bandit',
    name: 'Bamboo Bandit',
    level: 82,
    maxHp: 3800,
    img: bambooBanditImg,
    avatar: '🥷',
    color: '#10b981',
    damageMin: 115,
    damageMax: 150,
    xpReward: 9200,
    goldReward: 950,
    drops: [
      { item: 'bamboo', chance: 0.65, qty: [1, 3] },
      { item: 'pandala_rice', chance: 0.35, qty: [1, 2] },
      { item: 'iron', chance: 0.30, qty: [1, 2] }
    ]
  },
  {
    type: 'tanuki',
    name: 'Tanuki',
    level: 85,
    maxHp: 4100,
    img: tanukiImg,
    avatar: '🦝',
    color: '#a16207',
    damageMin: 125,
    damageMax: 160,
    xpReward: 10000,
    goldReward: 1100,
    drops: [
      { item: 'tanuki_pelt', chance: 0.45, qty: [1, 2] },
      { item: 'pandala_rice', chance: 0.40, qty: [1, 2] }
    ]
  },
  {
    type: 'firefoux',
    name: 'Firefoux',
    level: 88,
    maxHp: 4500,
    img: firefouxImg,
    avatar: '🦊',
    color: '#f97316',
    damageMin: 140,
    damageMax: 180,
    xpReward: 11500,
    goldReward: 1250,
    drops: [
      { item: 'firefoux_tail', chance: 0.40, qty: [1, 1] },
      { item: 'jade', chance: 0.20, qty: [1, 2] }
    ]
  },
  {
    type: 'sun_pandawa',
    name: 'Sun Pandawa',
    level: 92,
    maxHp: 5200,
    img: sunPandawaImg,
    avatar: '☀️🐼',
    color: '#fbbf24',
    damageMin: 160,
    damageMax: 200,
    xpReward: 13000,
    goldReward: 1400,
    drops: [
      { item: 'pandala_silk', chance: 0.55, qty: [1, 2] },
      { item: 'jade', chance: 0.30, qty: [1, 2] },
      { item: 'pandala_sake', chance: 0.20, qty: [1, 1] }
    ]
  },
  {
    type: 'moon_pandawa',
    name: 'Moon Pandawa',
    level: 95,
    maxHp: 5800,
    img: moonPandawaImg,
    avatar: '🌙🐼',
    color: '#6366f1',
    damageMin: 175,
    damageMax: 215,
    xpReward: 14500,
    goldReward: 1550,
    drops: [
      { item: 'pandala_silk', chance: 0.55, qty: [1, 2] },
      { item: 'pandala_sake', chance: 0.25, qty: [1, 1] }
    ]
  },
  {
    type: 'plain_pandawa_cub',
    name: 'Plain Pandawa Cub',
    level: 80,
    maxHp: 3600,
    img: plainPandawaCubImg,
    avatar: '🐼',
    color: '#cbd5e1',
    damageMin: 110,
    damageMax: 140,
    xpReward: 8800,
    goldReward: 850,
    drops: [
      { item: 'pandala_silk', chance: 0.40, qty: [1, 1] },
      { item: 'bamboo', chance: 0.50, qty: [1, 2] }
    ]
  },
  {
    type: 'kitsou_nakatomi',
    name: 'Kitsou Nakatomi',
    level: 100,
    maxHp: 8500,
    img: kitsouImg,
    avatar: '🔥🦊',
    color: '#dc2626',
    damageMin: 220,
    damageMax: 290,
    xpReward: 28000,
    goldReward: 3500,
    drops: [
      { item: 'firefoux_tail', chance: 0.85, qty: [2, 3] },
      { item: 'pandala_silk', chance: 0.80, qty: [2, 4] },
      { item: 'kitsou_mask', chance: 0.40, qty: [1, 1] },
      { item: 'jade', chance: 0.65, qty: [2, 4] }
    ]
  },
  {
    type: 'drunken_master',
    name: 'Drunken Master',
    level: 105,
    maxHp: 9500,
    img: drunkenMasterImg,
    avatar: '🍶🐼',
    color: '#a855f7',
    damageMin: 240,
    damageMax: 320,
    xpReward: 32000,
    goldReward: 4000,
    drops: [
      { item: 'pandala_sake', chance: 0.85, qty: [2, 3] },
      { item: 'pandala_silk', chance: 0.70, qty: [2, 4] },
      { item: 'drunken_belt', chance: 0.30, qty: [1, 1] }
    ]
  },
  {
    type: 'dragon_pig',
    name: 'Dragon Pig',
    level: 110,
    maxHp: 14000,
    img: dragonPigImg,
    avatar: '🐲🐷',
    color: '#dc2626',
    damageMin: 320,
    damageMax: 420,
    xpReward: 65000,
    goldReward: 8000,
    drops: [
      { item: 'jade', chance: 0.95, qty: [4, 8] },
      { item: 'pandala_silk', chance: 0.95, qty: [4, 8] },
      { item: 'dragon_pig_horn', chance: 0.50, qty: [1, 2] },
      { item: 'dragon_pig_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },

  // ============= SIX DIMENSIONS BOSSES (lv 150+) =============
  {
    type: 'sramva_shadow',
    name: 'Sramva of Srambad',
    level: 150,
    maxHp: 32000,
    img: sramvaShadowImg,
    avatar: '🌑',
    color: '#1e1b4b',
    damageMin: 480,
    damageMax: 620,
    xpReward: 180000,
    goldReward: 20000,
    drops: [
      { item: 'dimensional_shard', chance: 0.95, qty: [3, 6] },
      { item: 'srambad_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },
  {
    type: 'enutrosor_avarice',
    name: 'Avarice of Enutrosor',
    level: 152,
    maxHp: 33000,
    img: enutrosorAvariceImg,
    avatar: '💰',
    color: '#facc15',
    damageMin: 460,
    damageMax: 600,
    xpReward: 185000,
    goldReward: 35000,
    drops: [
      { item: 'dimensional_shard', chance: 0.95, qty: [3, 6] },
      { item: 'enutrosor_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },
  {
    type: 'xelorium_chronoseer',
    name: 'Xelorium Chronoseer',
    level: 155,
    maxHp: 35000,
    img: xeloriumChronoseerImg,
    avatar: '⏳',
    color: '#0ea5e9',
    damageMin: 500,
    damageMax: 660,
    xpReward: 200000,
    goldReward: 22000,
    drops: [
      { item: 'dimensional_shard', chance: 0.95, qty: [3, 6] },
      { item: 'xelorium_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },
  {
    type: 'ecaflipus_lucky_paw',
    name: 'Lucky Paw of Ecaflipus',
    level: 153,
    maxHp: 33500,
    img: ecaflipusLuckyPawImg,
    avatar: '🐾',
    color: '#a855f7',
    damageMin: 480,
    damageMax: 620,
    xpReward: 190000,
    goldReward: 24000,
    drops: [
      { item: 'dimensional_shard', chance: 0.95, qty: [3, 6] },
      { item: 'ecaflipus_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },
  {
    type: 'inglorium_archon',
    name: 'Archon of Inglorium',
    level: 158,
    maxHp: 36000,
    img: ingloriumArchonImg,
    avatar: '🌟',
    color: '#fde047',
    damageMin: 520,
    damageMax: 680,
    xpReward: 210000,
    goldReward: 26000,
    drops: [
      { item: 'dimensional_shard', chance: 0.95, qty: [3, 6] },
      { item: 'inglorium_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },
  {
    type: 'brutas_warmaster',
    name: 'Warmaster of Brutas',
    level: 160,
    maxHp: 38000,
    img: brutasWarmasterImg,
    avatar: '👹',
    color: '#dc2626',
    damageMin: 560,
    damageMax: 720,
    xpReward: 220000,
    goldReward: 28000,
    drops: [
      { item: 'dimensional_shard', chance: 0.95, qty: [3, 6] },
      { item: 'brutas_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },

  // ============= FRIGOST MOUNTAINS (lv 130 - 165) =============
  {
    type: 'frigost_yeti',
    name: 'Frigost Yeti',
    level: 130,
    maxHp: 16000,
    img: frigostYetiImg,
    avatar: '🦣',
    color: '#bae6fd',
    damageMin: 360,
    damageMax: 480,
    xpReward: 50000,
    goldReward: 4500,
    drops: [
      { item: 'frosty_pelt', chance: 0.55, qty: [1, 2] },
      { item: 'ice_kama_shard', chance: 0.40, qty: [1, 3] }
    ]
  },
  {
    type: 'frigost_tengu',
    name: 'Frigost Tengu',
    level: 138,
    maxHp: 18000,
    img: frigostTenguImg,
    avatar: '👺',
    color: '#7dd3fc',
    damageMin: 400,
    damageMax: 520,
    xpReward: 58000,
    goldReward: 5200,
    drops: [
      { item: 'frosty_pelt', chance: 0.50, qty: [1, 2] },
      { item: 'ice_kama_shard', chance: 0.45, qty: [1, 3] },
      { item: 'iron', chance: 0.40, qty: [2, 4] }
    ]
  },
  {
    type: 'mush_mush',
    name: 'Mush-Mush Sprite',
    level: 145,
    maxHp: 20000,
    img: mushMushImg,
    avatar: '🍄',
    color: '#a78bfa',
    damageMin: 440,
    damageMax: 560,
    xpReward: 68000,
    goldReward: 6000,
    drops: [
      { item: 'frosty_pelt', chance: 0.45, qty: [1, 2] },
      { item: 'ice_kama_shard', chance: 0.50, qty: [1, 3] },
      { item: 'sunflower_seed', chance: 0.35, qty: [2, 5] }
    ]
  },
  {
    type: 'frostmane_wolf',
    name: 'Frostmane Wolf',
    level: 152,
    maxHp: 22500,
    img: frostmaneWolfImg,
    avatar: '🐺',
    color: '#0ea5e9',
    damageMin: 480,
    damageMax: 620,
    xpReward: 75000,
    goldReward: 6800,
    drops: [
      { item: 'frosty_pelt', chance: 0.65, qty: [1, 3] },
      { item: 'ice_kama_shard', chance: 0.55, qty: [1, 3] }
    ]
  },
  {
    type: 'count_harebourg',
    name: 'Count Harebourg (Mythical Boss)',
    level: 165,
    maxHp: 45000,
    img: countHarebourgImg,
    avatar: '❄️👑',
    color: '#38bdf8',
    damageMin: 700,
    damageMax: 900,
    xpReward: 350000,
    goldReward: 50000,
    drops: [
      { item: 'frosty_pelt', chance: 0.95, qty: [4, 8] },
      { item: 'ice_kama_shard', chance: 0.95, qty: [5, 10] },
      { item: 'harebourg_clockwork', chance: 0.55, qty: [1, 2] },
      { item: 'harebourg_crown', chance: 0.08, qty: [1, 1] },
      { item: 'harebourg_scepter', chance: 0.06, qty: [1, 1] },
      { item: 'harebourg_cloak', chance: 0.08, qty: [1, 1] },
      { item: 'frigost_tempest_hood', chance: 0.08, qty: [1, 1] },
      { item: 'frigost_tempest_scythe', chance: 0.06, qty: [1, 1] },
      { item: 'frigost_tempest_cloak', chance: 0.08, qty: [1, 1] },
      { item: 'ice_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },

  // ============= SUFOKIA DEPTHS (lv 110 - 140) =============
  {
    type: 'sardine_school',
    name: 'Sardine School',
    level: 110,
    maxHp: 7000,
    img: sardineSchoolImg,
    avatar: '🐟',
    color: '#06b6d4',
    damageMin: 200,
    damageMax: 260,
    xpReward: 22000,
    goldReward: 1800,
    drops: [
      { item: 'sardine', chance: 0.85, qty: [2, 5] },
      { item: 'kaliptus', chance: 0.30, qty: [1, 2] }
    ]
  },
  {
    type: 'oyster_warden',
    name: 'Oyster Warden',
    level: 118,
    maxHp: 9000,
    img: oysterImg,
    avatar: '🦪',
    color: '#67e8f9',
    damageMin: 240,
    damageMax: 300,
    xpReward: 28000,
    goldReward: 2400,
    drops: [
      { item: 'kralove_pearl', chance: 0.55, qty: [1, 2] },
      { item: 'kaliptus', chance: 0.40, qty: [1, 2] }
    ]
  },
  {
    type: 'kelp_strider',
    name: 'Kelp Strider',
    level: 122,
    maxHp: 10000,
    img: kelpStriderImg,
    avatar: '🌿',
    color: '#10b981',
    damageMin: 260,
    damageMax: 320,
    xpReward: 31000,
    goldReward: 2700,
    drops: [
      { item: 'kaliptus', chance: 0.65, qty: [1, 3] },
      { item: 'sardine', chance: 0.35, qty: [1, 2] }
    ]
  },
  {
    type: 'kralamoure',
    name: 'Kralamoure',
    level: 130,
    maxHp: 26000,
    img: kralamoureImg,
    avatar: '🐙',
    color: '#7c3aed',
    damageMin: 420,
    damageMax: 540,
    xpReward: 120000,
    goldReward: 14000,
    drops: [
      { item: 'kralove_tentacle', chance: 0.85, qty: [3, 6] },
      { item: 'kralove_pearl', chance: 0.75, qty: [2, 5] },
      { item: 'aqueous_dofus', chance: 0.0015, qty: [1, 1] },
      { item: 'kralamoure_helm', chance: 0.08, qty: [1, 1] },
      { item: 'kralamoure_harpoon', chance: 0.06, qty: [1, 1] },
      { item: 'kralamoure_cape', chance: 0.08, qty: [1, 1] }
    ]
  },

  // ============= MOUNT ZINIT TOWER WANDERERS (lv 100+) =============
  {
    type: 'zinit_pilgrim',
    name: 'Zinit Pilgrim',
    level: 105,
    maxHp: 9500,
    img: zinitPilgrimImg,
    avatar: '🧗',
    color: '#94a3b8',
    damageMin: 240,
    damageMax: 320,
    xpReward: 28000,
    goldReward: 2800,
    drops: [
      { item: 'zinit_floor_token', chance: 0.40, qty: [1, 2] }
    ]
  },
  {
    type: 'zinit_sentinel',
    name: 'Zinit Sentinel (Elite)',
    level: 130,
    maxHp: 19000,
    img: zinitSentinelImg,
    avatar: '🗿',
    color: '#475569',
    damageMin: 420,
    damageMax: 540,
    xpReward: 90000,
    goldReward: 9000,
    drops: [
      { item: 'zinit_floor_token', chance: 0.85, qty: [1, 3] },
      { item: 'zinit_blessing_stone', chance: 0.20, qty: [1, 1] }
    ]
  },
  {
    type: 'zinit_summit_sage',
    name: 'Sage of Zinit Summit (Elite)',
    level: 160,
    maxHp: 42000,
    img: zinitSummitSageImg,
    avatar: '🧙',
    color: '#fbbf24',
    damageMin: 640,
    damageMax: 820,
    xpReward: 320000,
    goldReward: 40000,
    drops: [
      { item: 'zinit_floor_token', chance: 0.95, qty: [3, 6] },
      { item: 'zinit_blessing_stone', chance: 0.50, qty: [1, 2] },
      { item: 'zinit_summit_dofus', chance: 0.0015, qty: [1, 1] },
      { item: 'zinit_sage_helmet', chance: 0.08, qty: [1, 1] },
      { item: 'zinit_sage_staff', chance: 0.06, qty: [1, 1] },
      { item: 'zinit_sage_cloak', chance: 0.08, qty: [1, 1] }
    ]
  },

  // ============= OTOMAI ARCHIPELAGO (lv 95 - 115) =============
  {
    type: 'mangrove_jelly',
    name: 'Mangrove Jelly',
    level: 96,
    maxHp: 6200,
    img: mangroveJellyImg,
    avatar: '🟢',
    color: '#84cc16',
    damageMin: 175,
    damageMax: 230,
    xpReward: 18000,
    goldReward: 1500,
    drops: [
      { item: 'mangrove_resin', chance: 0.55, qty: [1, 2] },
      { item: 'venomtail_ivy', chance: 0.35, qty: [1, 2] }
    ]
  },
  {
    type: 'venomtail_serpent',
    name: 'Venomtail Serpent',
    level: 102,
    maxHp: 7400,
    img: venomtailSerpentImg,
    avatar: '🐍',
    color: '#16a34a',
    damageMin: 200,
    damageMax: 260,
    xpReward: 22000,
    goldReward: 1800,
    drops: [
      { item: 'venomtail_ivy', chance: 0.50, qty: [1, 2] },
      { item: 'serpent_fang', chance: 0.30, qty: [1, 1] }
    ]
  },
  {
    type: 'oma_otomai_apprentice',
    name: "Otomaï's Apprentice",
    level: 108,
    maxHp: 8800,
    img: otomaiApprenticeImg,
    avatar: '🧪',
    color: '#a3e635',
    damageMin: 230,
    damageMax: 295,
    xpReward: 28000,
    goldReward: 2300,
    drops: [
      { item: 'mangrove_resin', chance: 0.40, qty: [1, 2] },
      { item: 'venomtail_ivy', chance: 0.40, qty: [1, 2] },
      { item: 'rune_intelligence', chance: 0.25, qty: [1, 2] }
    ]
  },
  {
    type: 'minotoror',
    name: 'Minotoror',
    level: 115,
    maxHp: 18000,
    img: minotororImg,
    avatar: '🐂',
    color: '#a16207',
    damageMin: 360,
    damageMax: 460,
    xpReward: 90000,
    goldReward: 11000,
    drops: [
      { item: 'mangrove_resin', chance: 0.85, qty: [3, 6] },
      { item: 'serpent_fang', chance: 0.55, qty: [1, 2] },
      { item: 'minotoror_horn', chance: 0.30, qty: [1, 1] },
      { item: 'otomai_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },

  // ============= WABBIT ISLAND (lv 60 - 80) =============
  {
    type: 'wabbit',
    name: 'Wabbit',
    level: 60,
    maxHp: 1800,
    img: wabbitImg,
    avatar: '🐰',
    color: '#fda4af',
    damageMin: 80,
    damageMax: 110,
    xpReward: 4500,
    goldReward: 500,
    drops: [
      { item: 'wabbit_paw', chance: 0.65, qty: [1, 2] },
      { item: 'cawwot_egg', chance: 0.20, qty: [1, 1] }
    ]
  },
  {
    type: 'wabbit_warrior',
    name: 'Wabbit Warrior',
    level: 68,
    maxHp: 2500,
    img: wabbitWarriorImg,
    avatar: '⚔️🐰',
    color: '#f43f5e',
    damageMin: 100,
    damageMax: 135,
    xpReward: 5800,
    goldReward: 700,
    drops: [
      { item: 'wabbit_paw', chance: 0.70, qty: [1, 2] },
      { item: 'wabbit_armor_plate', chance: 0.30, qty: [1, 1] }
    ]
  },
  {
    type: 'black_wabbit',
    name: 'Black Wabbit',
    level: 72,
    maxHp: 2900,
    img: blackWabbitImg,
    avatar: '🐇',
    color: '#1f2937',
    damageMin: 110,
    damageMax: 150,
    xpReward: 6800,
    goldReward: 900,
    drops: [
      { item: 'wabbit_paw', chance: 0.55, qty: [1, 2] },
      { item: 'black_wabbit_pelt', chance: 0.40, qty: [1, 1] }
    ]
  },
  {
    type: 'wa_wabbit',
    name: 'Wa Wabbit (King Boss)',
    level: 80,
    maxHp: 5200,
    img: waWabbitImg,
    avatar: '👑🐰',
    color: '#fbbf24',
    damageMin: 175,
    damageMax: 225,
    xpReward: 22000,
    goldReward: 3000,
    drops: [
      { item: 'wabbit_paw', chance: 0.95, qty: [3, 6] },
      { item: 'black_wabbit_pelt', chance: 0.55, qty: [1, 2] },
      { item: 'wabbit_crown', chance: 0.20, qty: [1, 1] },
      { item: 'wabbit_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },

  // ============= ROUND 3: MINI-BESTIARY EXPANSION (N40) =============
  // Filler mobs scattered across existing zones for grinding variety.
  {
    type: 'feral_tofu',
    name: 'Feral Tofu',
    level: 4,
    maxHp: 38,
    img: feralTofuImg,
    avatar: '🐤',
    color: '#fde68a',
    damageMin: 5,
    damageMax: 9,
    xpReward: 12,
    goldReward: 6,
    drops: [
      { item: 'tofu_feather', chance: 0.45, qty: [1, 1] }
    ]
  },
  {
    type: 'mossy_prespic',
    name: 'Mossy Prespic',
    level: 13,
    maxHp: 130,
    img: mossyPrespicImg,
    avatar: '🌿🦔',
    color: '#65a30d',
    damageMin: 16,
    damageMax: 22,
    xpReward: 60,
    goldReward: 15,
    drops: [
      { item: 'wood', chance: 0.35, qty: [1, 2] }
    ]
  },
  {
    type: 'sandstone_crackler',
    name: 'Sandstone Crackler',
    level: 32,
    maxHp: 1100,
    img: sandstoneCracklerImg,
    avatar: '🟫',
    color: '#a16207',
    damageMin: 38,
    damageMax: 52,
    xpReward: 850,
    goldReward: 220,
    drops: [
      { item: 'iron', chance: 0.30, qty: [1, 2] },
      { item: 'sparkling_pebble', chance: 0.10, qty: [1, 1] }
    ]
  },
  {
    type: 'tide_blop',
    name: 'Tide Blop',
    level: 48,
    maxHp: 1850,
    img: tideBlopImg,
    avatar: '🌊🟢',
    color: '#0ea5e9',
    damageMin: 60,
    damageMax: 80,
    xpReward: 2200,
    goldReward: 480,
    drops: [
      { item: 'blop_petal', chance: 0.60, qty: [1, 2] }
    ]
  },
  {
    type: 'shadow_kaniger',
    name: 'Shadow Kaniger',
    level: 58,
    maxHp: 2400,
    img: shadowKanigerImg,
    avatar: '🌑🐅',
    color: '#1f2937',
    damageMin: 92,
    damageMax: 122,
    xpReward: 4500,
    goldReward: 800,
    drops: [
      { item: 'kaniger_fur', chance: 0.40, qty: [1, 2] }
    ]
  },
  {
    type: 'reef_kokoko',
    name: 'Reef Kokoko',
    level: 66,
    maxHp: 3100,
    img: reefKokokoImg,
    avatar: '🌴🥥',
    color: '#22c55e',
    damageMin: 115,
    damageMax: 145,
    xpReward: 6500,
    goldReward: 1100,
    drops: [
      { item: 'coconut', chance: 0.55, qty: [1, 3] }
    ]
  },
  {
    type: 'twilight_blop',
    name: 'Twilight Blop',
    level: 78,
    maxHp: 4200,
    img: twilightBlopImg,
    avatar: '🌅🟢',
    color: '#a78bfa',
    damageMin: 142,
    damageMax: 175,
    xpReward: 9500,
    goldReward: 1450,
    drops: [
      { item: 'blop_petal', chance: 0.60, qty: [1, 3] },
      { item: 'rune_intelligence', chance: 0.15, qty: [1, 1] }
    ]
  },
  {
    type: 'pandikaze_warrior',
    name: 'Pandikaze Warrior',
    level: 88,
    maxHp: 5500,
    img: pandikazeWarriorImg,
    avatar: '🥋🐼',
    color: '#dc2626',
    damageMin: 175,
    damageMax: 220,
    xpReward: 14000,
    goldReward: 1900,
    drops: [
      { item: 'pandala_silk', chance: 0.40, qty: [1, 2] }
    ]
  },
  {
    type: 'dragon_pig_acolyte',
    name: 'Dragon Pig Acolyte',
    level: 105,
    maxHp: 8200,
    img: dragonPigAcolyteImg,
    avatar: '🐷🛐',
    color: '#f97316',
    damageMin: 230,
    damageMax: 280,
    xpReward: 28000,
    goldReward: 3200,
    drops: [
      { item: 'pandala_silk', chance: 0.45, qty: [1, 2] },
      { item: 'sparkling_pebble', chance: 0.15, qty: [1, 1] }
    ]
  },
  {
    type: 'frostbite_imp',
    name: 'Frostbite Imp',
    level: 125,
    maxHp: 12000,
    img: frostbiteImpImg,
    avatar: '👹❄️',
    color: '#38bdf8',
    damageMin: 285,
    damageMax: 360,
    xpReward: 65000,
    goldReward: 6500,
    drops: [
      { item: 'frosty_pelt', chance: 0.35, qty: [1, 2] }
    ]
  },
  {
    type: 'kralamoure_brood',
    name: 'Kralamoure Brood',
    level: 135,
    maxHp: 14500,
    img: kralamoureBroodImg,
    avatar: '🦑',
    color: '#9333ea',
    damageMin: 320,
    damageMax: 410,
    xpReward: 88000,
    goldReward: 8500,
    drops: [
      { item: 'rune_intelligence', chance: 0.20, qty: [1, 2] }
    ]
  },
  {
    type: 'mangrove_crocodyl',
    name: 'Mangrove Crocodyl',
    level: 100,
    maxHp: 7600,
    img: mangroveCrocodylImg,
    avatar: '🐊',
    color: '#16a34a',
    damageMin: 195,
    damageMax: 245,
    xpReward: 19500,
    goldReward: 2300,
    drops: [
      { item: 'mangrove_resin', chance: 0.50, qty: [1, 2] },
      { item: 'serpent_fang', chance: 0.15, qty: [1, 1] }
    ]
  },

  // ============= BRAKMAR SHADOW PLANE (lv 130 - 150) =============
  {
    type: 'shadow_imp',
    name: 'Shadow Imp',
    level: 132,
    maxHp: 14000,
    img: shadowImpImg,
    avatar: '😈',
    color: '#7c3aed',
    damageMin: 320,
    damageMax: 400,
    xpReward: 90000,
    goldReward: 7500,
    drops: [
      { item: 'shadow_essence', chance: 0.55, qty: [1, 2] },
      { item: 'brakmar_silver', chance: 0.25, qty: [1, 1] }
    ]
  },
  {
    type: 'brakmarian_knight',
    name: 'Brakmarian Knight',
    level: 138,
    maxHp: 16500,
    img: brakmarianKnightImg,
    avatar: '🛡️🦇',
    color: '#1e1b4b',
    damageMin: 360,
    damageMax: 450,
    xpReward: 110000,
    goldReward: 9000,
    drops: [
      { item: 'shadow_essence', chance: 0.40, qty: [1, 2] },
      { item: 'brakmar_silver', chance: 0.40, qty: [1, 1] },
      { item: 'brakmar_helm', chance: 0.05, qty: [1, 1] }
    ]
  },
  {
    type: 'crow_lord',
    name: 'Crow Lord',
    level: 145,
    maxHp: 19000,
    img: crowLordImg,
    avatar: '🐦‍⬛',
    color: '#0f172a',
    damageMin: 400,
    damageMax: 510,
    xpReward: 140000,
    goldReward: 11500,
    drops: [
      { item: 'shadow_essence', chance: 0.65, qty: [2, 4] },
      { item: 'brakmar_silver', chance: 0.30, qty: [1, 2] },
      { item: 'brakmar_cape', chance: 0.05, qty: [1, 1] }
    ]
  },
  {
    type: 'karadek_eclipse',
    name: 'Karadek the Eclipse',
    level: 150,
    maxHp: 32000,
    img: karadekEclipseImg,
    avatar: '🌑👑',
    color: '#020617',
    damageMin: 580,
    damageMax: 720,
    xpReward: 480000,
    goldReward: 55000,
    drops: [
      { item: 'shadow_essence', chance: 0.95, qty: [4, 8] },
      { item: 'brakmar_silver', chance: 0.85, qty: [2, 5] },
      { item: 'brakmar_helm', chance: 0.30, qty: [1, 1] },
      { item: 'brakmar_cape', chance: 0.30, qty: [1, 1] },
      { item: 'shadow_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },

  // ============= BONTA SKY TEMPLE (lv 100 - 130) =============
  {
    type: 'cherub',
    name: 'Cherub',
    level: 102,
    maxHp: 7800,
    img: cherubImg,
    avatar: '👼',
    color: '#fde68a',
    damageMin: 215,
    damageMax: 265,
    xpReward: 22000,
    goldReward: 2400,
    drops: [
      { item: 'celestial_feather', chance: 0.55, qty: [1, 2] },
      { item: 'bonta_gold', chance: 0.25, qty: [1, 1] }
    ]
  },
  {
    type: 'sky_knight',
    name: 'Sky Knight',
    level: 110,
    maxHp: 9500,
    img: skyKnightImg,
    avatar: '🛡️☀️',
    color: '#fbbf24',
    damageMin: 250,
    damageMax: 310,
    xpReward: 32000,
    goldReward: 3200,
    drops: [
      { item: 'celestial_feather', chance: 0.45, qty: [1, 2] },
      { item: 'bonta_gold', chance: 0.35, qty: [1, 2] },
      { item: 'bonta_helm', chance: 0.05, qty: [1, 1] }
    ]
  },
  {
    type: 'sun_priest',
    name: 'Sun Priest',
    level: 120,
    maxHp: 12000,
    img: sunPriestImg,
    avatar: '🌞🙏',
    color: '#fcd34d',
    damageMin: 290,
    damageMax: 360,
    xpReward: 50000,
    goldReward: 4800,
    drops: [
      { item: 'celestial_feather', chance: 0.55, qty: [1, 3] },
      { item: 'bonta_gold', chance: 0.45, qty: [1, 2] },
      { item: 'bonta_cape', chance: 0.05, qty: [1, 1] }
    ]
  },
  {
    type: 'aurora_bright',
    name: 'Aurora the Bright',
    level: 130,
    maxHp: 24000,
    img: auroraBrightImg,
    avatar: '🌟👑',
    color: '#facc15',
    damageMin: 460,
    damageMax: 580,
    xpReward: 320000,
    goldReward: 38000,
    drops: [
      { item: 'celestial_feather', chance: 0.95, qty: [3, 6] },
      { item: 'bonta_gold', chance: 0.85, qty: [2, 4] },
      { item: 'bonta_helm', chance: 0.30, qty: [1, 1] },
      { item: 'bonta_cape', chance: 0.30, qty: [1, 1] },
      { item: 'light_dofus', chance: 0.0015, qty: [1, 1] }
    ]
  },

  // ============= FRIGOST PASS (cold biome, lvl 60-90) =============
  // Frostbite stacks on these mobs are reduced by EquipmentItem.frostResist,
  // finally putting that stat to work. Lore: an icy pass in the north where
  // the Aurora's reflection blinds travelers and chills bones.
  {
    type: 'snow_tofu',
    name: 'Snow Tofu',
    level: 60,
    maxHp: 1900,
    img: snowTofuImg,
    avatar: '🐤❄️',
    color: '#bae6fd',
    damageMin: 140,
    damageMax: 180,
    xpReward: 7800,
    goldReward: 950,
    drops: [
      { item: 'frost_feather', chance: 0.70, qty: [2, 4] },
      { item: 'glacial_shard', chance: 0.18, qty: [1, 2] }
    ]
  },
  {
    type: 'frost_gobball',
    name: 'Frost Gobball',
    level: 68,
    maxHp: 2600,
    img: frostGobballImg,
    avatar: '🐑❄️',
    color: '#7dd3fc',
    damageMin: 175,
    damageMax: 220,
    xpReward: 10500,
    goldReward: 1250,
    drops: [
      { item: 'rimed_wool', chance: 0.62, qty: [2, 4] },
      { item: 'glacial_shard', chance: 0.22, qty: [1, 2] },
      { item: 'frost_feather', chance: 0.10, qty: [1, 1] }
    ]
  },
  {
    type: 'glacial_prespic',
    name: 'Glacial Prespic',
    level: 74,
    maxHp: 3200,
    img: glacialPrespicImg,
    avatar: '🦔❄️',
    color: '#67e8f9',
    damageMin: 210,
    damageMax: 260,
    xpReward: 13500,
    goldReward: 1600,
    drops: [
      { item: 'rimed_wool', chance: 0.45, qty: [1, 3] },
      { item: 'frozen_quill', chance: 0.55, qty: [2, 3] },
      { item: 'glacial_shard', chance: 0.20, qty: [1, 2] }
    ]
  },
  {
    type: 'ice_crackler',
    name: 'Ice Crackler',
    level: 82,
    maxHp: 4400,
    img: iceCracklerImg,
    avatar: '🪨❄️',
    color: '#38bdf8',
    damageMin: 270,
    damageMax: 330,
    xpReward: 18500,
    goldReward: 2200,
    drops: [
      { item: 'glacial_shard', chance: 0.75, qty: [2, 4] },
      { item: 'frostbitten_core', chance: 0.18, qty: [1, 1] }
    ]
  },
  {
    type: 'snowfoux',
    name: 'Snowfoux Stalker',
    level: 88,
    maxHp: 5400,
    img: snowfouxImg,
    avatar: '🐺❄️',
    color: '#0ea5e9',
    damageMin: 320,
    damageMax: 390,
    xpReward: 24000,
    goldReward: 2800,
    drops: [
      { item: 'frostbitten_core', chance: 0.32, qty: [1, 2] },
      { item: 'rimed_wool', chance: 0.40, qty: [2, 4] },
      { item: 'frigost_pelt', chance: 0.18, qty: [1, 1] }
    ]
  },
  {
    type: 'frigost_warden',
    name: 'Frigost Warden',
    level: 95,
    maxHp: 14000,
    img: frigostWardenImg,
    avatar: '⚔️❄️',
    color: '#0284c7',
    damageMin: 420,
    damageMax: 520,
    xpReward: 110000,
    goldReward: 14000,
    drops: [
      { item: 'frostbitten_core', chance: 0.90, qty: [3, 5] },
      { item: 'glacial_shard', chance: 0.80, qty: [3, 5] },
      { item: 'frigost_pelt', chance: 0.55, qty: [1, 2] },
      { item: 'mythic_essence', chance: 0.05, qty: [1, 1] }
    ]
  }
];

export const getDailyFeaturedMonster = () => {
  const eligible = MONSTERS.filter(m => !m.name.includes('Ultimate') && m.type !== 'alpha_prespic');
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return eligible[dayOfYear % eligible.length];
};

export const BESTIARY_TIERS = [
  { killsRequired: 10, label: 'Novice', xpBonus: 0.05, goldBonus: 0.03 },
  { killsRequired: 50, label: 'Hunter', xpBonus: 0.10, goldBonus: 0.05 },
  { killsRequired: 100, label: 'Slayer', xpBonus: 0.15, goldBonus: 0.08 },
  { killsRequired: 250, label: 'Exterminator', xpBonus: 0.20, goldBonus: 0.10 },
  { killsRequired: 1000, label: 'Mythic Hunter', xpBonus: 0.30, goldBonus: 0.15 },
];

export const getBestiaryTierIndex = (killCount: number) => {
  let tier = -1;
  for (let i = 0; i < BESTIARY_TIERS.length; i++) {
    if (killCount >= BESTIARY_TIERS[i].killsRequired) tier = i;
  }
  return tier;
};

export const getBestiaryBonus = (killCount: number) => {
  const tierIdx = getBestiaryTierIndex(killCount);
  if (tierIdx < 0) return { xpMult: 1, goldMult: 1, tier: null as typeof BESTIARY_TIERS[number] | null };
  const tier = BESTIARY_TIERS[tierIdx];
  return { xpMult: 1 + tier.xpBonus, goldMult: 1 + tier.goldBonus, tier };
};

export const MONSTERS_BY_TYPE: Record<string, MonsterTemplate> = Object.fromEntries(
  MONSTERS.map(m => [m.type, m])
);
