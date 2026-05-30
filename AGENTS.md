# Agent Working Rules — Astrubian Tales (Dofus Idle Clone)

This file is read automatically by Cursor agents at the start of every chat.
Its goal is to **keep token usage low** so the user's monthly subscription stretches.

## Stack at a glance
- React 18 + TypeScript + Vite. No backend framework — Supabase is called directly from the client.
- Single huge UI file: `src/App.tsx` (~13.5k lines). Logic/data are split into `src/game/*.ts` (`Items.ts`, `Spells.ts`, `AdvancedSystems.ts`, `Multiplayer.ts`, `CharacterPersistence.ts`).
- Project is auto-deployed by Vercel on every push to `main`.

## Cost-saving rules (READ THIS BEFORE TOUCHING TOOLS)

1. **Never read `src/App.tsx` in big chunks.**
   - Default to `Grep` to find the exact line/symbol you need.
   - When you do `Read`, use `offset` + `limit` to grab ≤ 80 lines around your target. Avoid re-reading regions already visible in the transcript.
   - The file changes constantly; do not load it speculatively "to get context".

2. **Batch independent tool calls in a single message.** Parallel `Grep` + `Glob` + `Read` is one round-trip; sequential is N round-trips and N model invocations.

3. **Prefer `Grep` over `SemanticSearch`** when you know the keyword. Semantic search is more expensive.

4. **Don't re-state large code blocks back to the user.** Use `startLine:endLine:filepath` code references for anything already in the file. Inline only the diff or the few new lines.

5. **For trivial questions, suggest switching to Ask mode** (read-only, cheaper). Don't browse the codebase to answer "what does this file do?" — point at the symbol.

6. **Avoid running `npm run build` / `npm run dev` unless explicitly asked.** The dev server is usually already running in a terminal; check `terminals/*.txt` first.

7. **One commit per logical change is enough.** Don't make speculative refactors when the user only asked for a fix.

## Project conventions

- Commit messages follow Conventional Commits (`feat:`, `fix:`, `balance:`, `chore:`, `style:` …) with a one-line scope.
- The user wants every change committed and pushed to `main` so Vercel redeploys (they have explicitly approved direct-to-main pushes for this repo).
- PowerShell is the shell on Windows. Use `;` instead of `&&` to chain commands.
- File operations: use the specialized tools (`Read`, `StrReplace`, `Write`, `Grep`, `Glob`) — never `cat`, `sed`, `awk`, `find`, or `grep` via Shell.

## When uncertain about scope
Ask one targeted clarifying question before doing exploratory reads. A 5-token question beats a 5,000-token exploration.
