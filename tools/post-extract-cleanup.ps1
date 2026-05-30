# Run once after extract-block.ps1 has finished its 8 extractions.
# - Removes the now-duplicate interface declarations from App.tsx and the
#   3 extracted files that happened to include their own interfaces.
# - Adds a single `import type { ... } from './game/types';` line in App.tsx
#   for the interfaces it still uses (Spell, ClassTemplate, MonsterTemplate,
#   EquipmentItem).
# - Lifts the `from './game/...'` import lines that were spliced inline by
#   extract-block.ps1 up to the top imports section so the file reads cleanly.

$ErrorActionPreference = 'Stop'

function Remove-LineRange {
  param([string]$Path, [int]$StartOneIndexed, [int]$EndOneIndexed)
  $lines = Get-Content $Path
  $startIdx = $StartOneIndexed - 1
  $endIdx   = $EndOneIndexed - 1
  if ($startIdx -lt 0 -or $endIdx -ge $lines.Length -or $startIdx -gt $endIdx) {
    throw "Bad range $StartOneIndexed..$EndOneIndexed for $Path ($($lines.Length) lines)"
  }
  $before = if ($startIdx -gt 0) { $lines[0..($startIdx - 1)] } else { @() }
  $after  = if ($endIdx -lt ($lines.Length - 1)) { $lines[($endIdx + 1)..($lines.Length - 1)] } else { @() }
  Set-Content -Path $Path -Value (($before + $after) -join "`n") -NoNewline
}

# --- 1. App.tsx ---
# Bottom-up: kill EquipmentItem (694-715) first, then Spell+ClassTemplate+MonsterTemplate (643-691).
Remove-LineRange -Path 'src/App.tsx' -StartOneIndexed 694 -EndOneIndexed 715
Remove-LineRange -Path 'src/App.tsx' -StartOneIndexed 643 -EndOneIndexed 691

# Inject the types import right after the last existing top-level import line.
$appLines = Get-Content 'src/App.tsx'
$lastImportIdx = -1
for ($i = 0; $i -lt $appLines.Length; $i++) {
  if ($appLines[$i] -match '^import .*from .+;$') { $lastImportIdx = $i }
}
$typesImport = "import type { Spell, ClassTemplate, MonsterTemplate, EquipmentItem } from './game/types';"
$appLinesWithTypes = @()
$appLinesWithTypes += $appLines[0..$lastImportIdx]
$appLinesWithTypes += $typesImport
if ($lastImportIdx -lt ($appLines.Length - 1)) {
  $appLinesWithTypes += $appLines[($lastImportIdx + 1)..($appLines.Length - 1)]
}

# Lift every `from './game/...'` import that's still sitting in the middle of the
# file up to the top imports section.
$gameImports  = @()
$otherLines   = @()
$inImportArea = $true
for ($i = 0; $i -lt $appLinesWithTypes.Length; $i++) {
  $line = $appLinesWithTypes[$i]
  if ($line -match "^import .*from '\.\/game\/[A-Za-z]+';$") {
    if ($inImportArea) {
      # already in the import block — leave it where it is
      $otherLines += $line
    } else {
      $gameImports += $line
    }
  } else {
    if ($inImportArea -and $line -notmatch '^(import |//|$)' -and $line -notmatch '^\s*$') {
      $inImportArea = $false
    }
    $otherLines += $line
  }
}

# Insert the lifted game-imports right after the existing top imports
$lastImportIdx2 = -1
for ($i = 0; $i -lt $otherLines.Length; $i++) {
  if ($otherLines[$i] -match '^import .*from .+;$') { $lastImportIdx2 = $i }
}
$final = @()
$final += $otherLines[0..$lastImportIdx2]
$final += $gameImports
if ($lastImportIdx2 -lt ($otherLines.Length - 1)) {
  $final += $otherLines[($lastImportIdx2 + 1)..($otherLines.Length - 1)]
}
Set-Content -Path 'src/App.tsx' -Value ($final -join "`n") -NoNewline

# --- 2. Extracted files with duplicate interfaces ---
# Sets.ts: drop `export interface EquipmentSet` (lines 4-13).
Remove-LineRange -Path 'src/game/Sets.ts' -StartOneIndexed 4 -EndOneIndexed 13

# Quests.ts: drop QuestObjective + Quest + Bounty (lines 4-39), then fix import to include QuestObjective.
Remove-LineRange -Path 'src/game/Quests.ts' -StartOneIndexed 4 -EndOneIndexed 39
$q = Get-Content 'src/game/Quests.ts' -Raw
$q = $q -replace "import type \{ Quest, Bounty \} from './types';", "import type { Quest, QuestObjective, Bounty } from './types';"
Set-Content -Path 'src/game/Quests.ts' -Value $q -NoNewline

# WorldEvents.ts: drop LoreCard (96-117) first, then WorldEvent (4-20).
Remove-LineRange -Path 'src/game/WorldEvents.ts' -StartOneIndexed 96 -EndOneIndexed 117
Remove-LineRange -Path 'src/game/WorldEvents.ts' -StartOneIndexed 4 -EndOneIndexed 20

Write-Host "Cleanup complete."
Write-Host ("App.tsx is now {0} lines." -f (Get-Content 'src/App.tsx' | Measure-Object -Line).Lines)
