import os

file_path = r"c:\Users\ridoc\OneDrive\Bureau\dofus-clone\src\game\Items.ts"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Locate the end of ITEMS_DATABASE which is:
#   fish_scale_ring: {
#     ...
#   },
# };

target_point = """  fish_scale_ring: {
    id: 'fish_scale_ring',
    name: 'Gudgeon Scale Ring',
    type: 'ring',
    rarity: 'rare',
    stats: { chance: 8, wisdom: 3 },
    description: 'A ring decorated with shiny gudgeon scales. Smells slightly of river water.',
    price: 90,
    icon: '💍',
    levelRequired: 6,
  },
};"""

replacement_point = """  fish_scale_ring: {
    id: 'fish_scale_ring',
    name: 'Gudgeon Scale Ring',
    type: 'ring',
    rarity: 'rare',
    stats: { chance: 8, wisdom: 3 },
    description: 'A ring decorated with shiny gudgeon scales. Smells slightly of river water.',
    price: 90,
    icon: '💍',
    levelRequired: 6,
  },
  sparkling_pebble: {
    id: 'sparkling_pebble',
    name: 'Sparkling Pebble',
    type: 'resource',
    rarity: 'rare',
    stats: {},
    description: 'A shiny pebble won in the Colosseum, used for crafting mid-level gear.',
    price: 15,
    icon: '💎',
    levelRequired: 1,
  },
  crimson_pebble: {
    id: 'crimson_pebble',
    name: 'Crimson Pebble',
    type: 'resource',
    rarity: 'epic',
    stats: {},
    description: 'A dark red pebble won in high-level Colosseum matches, used for crafting legendary gear.',
    price: 30,
    icon: '🔴',
    levelRequired: 1,
  },
  gladiator_greatsword: {
    id: 'gladiator_greatsword',
    name: 'Gladiator Greatsword',
    type: 'weapon',
    rarity: 'epic',
    stats: { strength: 40, hp: 120, wisdom: 5 },
    description: 'A massive greatsword forged with Sparkling Pebbles. It radiates gladiatorial power.',
    price: 800,
    icon: '⚔️',
    levelRequired: 50,
  },
  overlord_cloak: {
    id: 'overlord_cloak',
    name: 'Overlord Cloak',
    type: 'cape',
    rarity: 'legendary',
    stats: { hp: 300, strength: 75, wisdom: 35 },
    description: 'A grand cape reserved for conquerors of the arena, forged with Crimson Pebbles.',
    price: 3000,
    icon: '🧥',
    levelRequired: 100,
  },
};"""

if content.find(target_point) == -1:
    # try with slightly different formatting just in case
    target_point = """  fish_scale_ring: {
    id: 'fish_scale_ring',
    name: 'Gudgeon Scale Ring',
    type: 'ring',
    rarity: 'rare',
    stats: { chance: 8, wisdom: 3 },"""
    if content.find(target_point) == -1:
        print("Could not find fish_scale_ring target in Items.ts")
        exit(1)
    else:
        # locate the next closing };
        idx = content.find("};", content.find(target_point))
        # let's just replace from there
        content = content[:idx] + """  },\n  sparkling_pebble: { ... }""" + content[idx:]
        print("Using index-based insertion")
        exit(1)

content = content.replace(target_point, replacement_point)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Items.ts patched successfully!")
