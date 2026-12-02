# Astrubian Tales

A browser-based **Idle RPG** inspired by Dofus, built with **React 19**, **TypeScript**, and **Vite**. Features class selection, idle combat & dungeon progression, Temporis seasonal realms with turbo multipliers, professions, mounts, guild banks, and instant `localStorage` persistence.

**Live Demo:** https://chernandezweb.github.io/Astrubian-Tales/

## Highlights

- **Idle RPG Progression Loop:** Automated monster encounters, dungeon waves, world bosses, equipment upgrades, and loadout management.
- **Temporis Seasonal Realms:** Server switcher with isolated character realms, seasonal multipliers, and Hall of Fame tracking.
- **Deep RPG Systems:** Crafting & gathering professions, mounts, quests, achievements, prestige mechanics, and guild bank storage.
- **Dual Persistence Architecture:** Runs instantly offline with `localStorage` persistence out of the box, with optional Supabase cloud sync when configured.

## Tech Stack

- **Frontend:** React 19, TypeScript, CSS3, Lucide Icons
- **Build & Deploy:** Vite, GitHub Actions, GitHub Pages
- **Persistence:** `localStorage` (default) + optional Supabase (`@supabase/supabase-js`)

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
