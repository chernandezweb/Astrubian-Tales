import os

file_path = r"c:\Users\ridoc\OneDrive\Bureau\dofus-clone\src\game\CharacterPersistence.ts"

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add to IdleCharacterData.friends interface
# Find colosseumRating?: number; inside friends
find_rating_interface = "colosseumRating?: number;\n  };"
if content.find(find_rating_interface) == -1:
    print("Could not find colosseumRating in interface")
    exit(1)

content = content.replace(find_rating_interface, "colosseumRating?: number;\n    mounts?: Record<string, { id: string; name: string; level: number; xp: number; energy: number; active: boolean }>;\n    equippedMount?: string | null;\n  };")

# 2. Add defaults to parsedFriends default initialization
find_parsed_default = "kolossokens: 0, colosseumRating: 1000 };"
if content.find(find_parsed_default) == -1:
    print("Could not find parsedFriends default assignment")
    exit(1)

content = content.replace(find_parsed_default, "kolossokens: 0, colosseumRating: 1000, mounts: {}, equippedMount: null };")

# 3. Add parsing for row.friends
find_row_parse = "kolossokens: row.friends.kolossokens || 0,\n          colosseumRating: row.friends.colosseumRating || 1000"
if content.find(find_row_parse) == -1:
    print("Could not find row.friends parse block")
    exit(1)

content = content.replace(find_row_parse, find_row_parse + ",\n          mounts: row.friends.mounts || {},\n          equippedMount: row.friends.equippedMount || null")

# 4. Add parsing for parsed
find_parsed_parse = "kolossokens: parsed.kolossokens || 0,\n            colosseumRating: parsed.colosseumRating || 1000"
if content.find(find_parsed_parse) == -1:
    print("Could not find parsed.kolossokens parse block")
    exit(1)

content = content.replace(find_parsed_parse, find_parsed_parse + ",\n            mounts: parsed.mounts || {},\n            equippedMount: parsed.equippedMount || null")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("CharacterPersistence.ts patched successfully for Mounts!")
