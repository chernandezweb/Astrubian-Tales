# Extracts a [Start..End] line range from src/App.tsx, writes it as the body
# of a new module at $Dest with the given $Header lines prepended, and replaces
# that same line range in App.tsx with a single $ImportLine.
#
# Bottom-up usage: always extract the LAST block first so earlier line numbers
# stay valid for subsequent calls in the same session.

param(
  [Parameter(Mandatory)] [int]$Start,        # 1-indexed inclusive
  [Parameter(Mandatory)] [int]$End,          # 1-indexed inclusive
  [Parameter(Mandatory)] [string]$Dest,      # destination path, e.g. src/game/Recipes.ts
  [Parameter(Mandatory)]
  [AllowEmptyString()]
  [string[]]$Header,                         # lines to prepend to the new file (imports, blank lines, etc.)
  [Parameter(Mandatory)] [string]$ImportLine # line to splice into App.tsx in place of the removed block
)

$ErrorActionPreference = 'Stop'

$appPath = 'src/App.tsx'
$lines = Get-Content $appPath

if ($Start -lt 1 -or $End -gt $lines.Length -or $Start -gt $End) {
  throw "Invalid range $Start..$End for file with $($lines.Length) lines."
}

$startIdx = $Start - 1
$endIdx   = $End - 1

# Pull the block out (will be modified before writing to destination)
$block = $lines[$startIdx..$endIdx]

# Promote top-level declarations to exports if they aren't already
$block = $block | ForEach-Object {
  $_ -replace '^(const) ', 'export $1 ' `
     -replace '^(interface) ', 'export $1 ' `
     -replace '^(function) ', 'export $1 ' `
     -replace '^(type) ', 'export $1 '
}

# Re-collapse accidental double 'export export' if the file already had `export`
$block = $block | ForEach-Object { $_ -replace '^export export ', 'export ' }

# Write the new module
$newContents = ($Header + $block) -join "`n"
$destDir = Split-Path $Dest -Parent
if (-not (Test-Path $destDir)) { New-Item -ItemType Directory -Path $destDir -Force | Out-Null }
Set-Content -Path $Dest -Value $newContents -NoNewline

# Build App.tsx with the block replaced by a single ImportLine at the block's original Start position.
# IMPORTANT: We splice the import in-place (not at the top of the file) so that line numbers
# ABOVE the extraction stay valid for subsequent bottom-up extractions in the same session.
# A separate cleanup pass can later lift the imports to the top of the file.
$before = if ($startIdx -gt 0) { $lines[0..($startIdx - 1)] } else { @() }
$after  = if ($endIdx -lt ($lines.Length - 1)) { $lines[($endIdx + 1)..($lines.Length - 1)] } else { @() }
$newApp = $before + $ImportLine + $after

Set-Content -Path $appPath -Value ($newApp -join "`n") -NoNewline

Write-Host ("Extracted {0}..{1} ({2} lines) -> {3}" -f $Start, $End, ($block.Length), $Dest)
