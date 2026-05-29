import os

file_path = r"c:\Users\ridoc\OneDrive\Bureau\dofus-clone\src\game\Items.ts"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update ItemType union type to include 'mount'
type_find = "export type ItemType = 'hat' | 'cape' | 'amulet' | 'ring' | 'belt' | 'boots' | 'weapon' | 'resource';"
if content.find(type_find) == -1:
    print("Could not find ItemType definition in Items.ts")
    exit(1)

content = content.replace(type_find, "export type ItemType = 'hat' | 'cape' | 'amulet' | 'ring' | 'belt' | 'boots' | 'weapon' | 'resource' | 'mount';")

# 2. Append Dragoturkeys to ITEMS_DATABASE
db_end_find = """  overlord_cloak: {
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

db_end_replacement = """  overlord_cloak: {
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
  golden_dragoturkey: {
    id: 'golden_dragoturkey',
    name: 'Golden Dragoturkey',
    type: 'mount',
    rarity: 'rare',
    stats: {},
    description: 'A beautiful golden mount. Grants HP and Wisdom as it levels up.',
    price: 3000,
    icon: '🐴',
    levelRequired: 60,
  },
  crimson_dragoturkey: {
    id: 'crimson_dragoturkey',
    name: 'Crimson Dragoturkey',
    type: 'mount',
    rarity: 'rare',
    stats: {},
    description: 'A powerful crimson mount. Grants HP and Strength as it levels up.',
    price: 3000,
    icon: '🐴',
    levelRequired: 60,
  },
  ebony_dragoturkey: {
    id: 'ebony_dragoturkey',
    name: 'Ebony Dragoturkey',
    type: 'mount',
    rarity: 'rare',
    stats: {},
    description: 'A swift ebony mount. Grants HP and Agility as it levels up.',
    price: 3000,
    icon: '🐴',
    levelRequired: 60,
  },
  plum_dragoturkey: {
    id: 'plum_dragoturkey',
    name: 'Plum Dragoturkey',
    type: 'mount',
    rarity: 'epic',
    stats: {},
    description: 'A rare plum mount. Grants HP, Power, and Range as it levels up.',
    price: 6000,
    icon: '🐴',
    levelRequired: 80,
  },
};"""

if content.find(db_end_find) == -1:
    print("Could not find overlord_cloak ending inside Items.ts")
    exit(1)

content = content.replace(db_end_find, db_end_replacement)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Items.ts updated successfully for Dragoturkey mounts!")
