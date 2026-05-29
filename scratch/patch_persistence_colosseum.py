import os

file_path = r"c:\Users\ridoc\OneDrive\Bureau\dofus-clone\src\game\CharacterPersistence.ts"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add to IdleCharacterData.friends interface
# Find zoneControl?: Record<string, number>; inside friends
find_zoneControl_interface = "zoneControl?: Record<string, number>;\n  };"
if content.find(find_zoneControl_interface) == -1:
    print("Could not find zoneControl in interface")
    exit(1)

content = content.replace(find_zoneControl_interface, "zoneControl?: Record<string, number>;\n    kolossokens?: number;\n    colosseumRating?: number;\n  };")

# 2. Add defaults to parsedFriends default initialization
find_parsed_default = "alignmentXp: 0, alignmentDailyOrder: null, zoneControl: { astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 } };"
if content.find(find_parsed_default) == -1:
    print("Could not find parsedFriends default assignment")
    exit(1)

content = content.replace(find_parsed_default, "alignmentXp: 0, alignmentDailyOrder: null, zoneControl: { astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 }, kolossokens: 0, colosseumRating: 1000 };")

# 3. Add parsing for row.friends
find_row_parse = "alignmentDailyOrder: row.friends.alignmentDailyOrder || null,\n          zoneControl: row.friends.zoneControl || { astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 }"
if content.find(find_row_parse) == -1:
    print("Could not find row.friends parse block")
    exit(1)

content = content.replace(find_row_parse, find_row_parse + ",\n          kolossokens: row.friends.kolossokens || 0,\n          colosseumRating: row.friends.colosseumRating || 1000")

# 4. Add parsing for parsed
find_parsed_parse = "alignmentDailyOrder: parsed.alignmentDailyOrder || null,\n            zoneControl: parsed.zoneControl || { astrub_forest: 50, astrub_fields: 50, astrub_mines: 50, jelly_peninsula: 50, frozen_peaks: 50 }"
if content.find(find_parsed_parse) == -1:
    print("Could not find parsed.alignmentDailyOrder parse block")
    exit(1)

content = content.replace(find_parsed_parse, find_parsed_parse + ",\n            kolossokens: parsed.kolossokens || 0,\n            colosseumRating: parsed.colosseumRating || 1000")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("CharacterPersistence.ts patched successfully!")
