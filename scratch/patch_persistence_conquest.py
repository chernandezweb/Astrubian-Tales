import os

file_path = r"c:\Users\ridoc\OneDrive\Bureau\dofus-clone\src\game\CharacterPersistence.ts"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add zoneControl to IdleCharacterData.friends interface
# Find almatokens?: number; inside friends
find_almatokens_interface = "almatokens?: number;\n  };"
if content.find(find_almatokens_interface) == -1:
    print("Could not find almatokens in interface")
    exit(1)

content = content.replace(find_almatokens_interface, "almatokens?: number;\n    zoneControl?: Record<string, number>;\n  };")

# 2. Add default zoneControl to parsedFriends initialization at line 336
# Find parsedFriends initialization:
# almatokens: 0, alignment: 'neutral', alignmentLevel: 1, alignmentXp: 0, alignmentDailyOrder: null };
find_parsed_default = "almatokens: 0, alignment: 'neutral', alignmentLevel: 1, alignmentXp: 0, alignmentDailyOrder: null };"
if content.find(find_parsed_default) == -1:
    # let's try a smaller string
    find_parsed_default = "alignmentXp: 0, alignmentDailyOrder: null };"
if content.find(find_parsed_default) == -1:
    print("Could not find parsedFriends default assignment")
    exit(1)

content = content.replace(find_parsed_default, "alignmentXp: 0, alignmentDailyOrder: null, zoneControl: { astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 } };")

# 3. Add parsing for zoneControl in row.friends.zoneControl
# Find alignmentDailyOrder: row.friends.alignmentDailyOrder || null
find_row_parse = "alignmentDailyOrder: row.friends.alignmentDailyOrder || null"
if content.find(find_row_parse) == -1:
    print("Could not find row.friends parse block")
    exit(1)

content = content.replace(find_row_parse, "alignmentDailyOrder: row.friends.alignmentDailyOrder || null,\n          zoneControl: row.friends.zoneControl || { astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 }")

# 4. Add parsing in parsed.alignmentDailyOrder || null
# Find alignmentDailyOrder: parsed.alignmentDailyOrder || null
find_parsed_parse = "alignmentDailyOrder: parsed.alignmentDailyOrder || null"
if content.find(find_parsed_parse) == -1:
    print("Could not find parsed.alignmentDailyOrder parse block")
    exit(1)

content = content.replace(find_parsed_parse, "alignmentDailyOrder: parsed.alignmentDailyOrder || null,\n            zoneControl: parsed.zoneControl || { astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 }")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("CharacterPersistence.ts patched successfully!")
