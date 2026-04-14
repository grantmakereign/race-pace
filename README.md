# Race Pace

Pseudo-3D arcade racing game with a global laptime leaderboard.

- **Stack**: Vite + React + TypeScript + Tailwind, HTML5 Canvas 2D, Supabase, Vercel
- **Controls**: ↑/W accelerate, ↓/S brake, ←→/AD steer
- **Objective**: 3 laps. Best lap counts.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in your Supabase URL + anon key
npm run dev
```

Game runs at http://localhost:5173.

## Supabase schema

```sql
create table public.laptimes (
  id uuid primary key default gen_random_uuid(),
  driver_name text not null check (char_length(driver_name) between 1 and 20),
  time_ms integer not null check (time_ms > 0 and time_ms < 3600000),
  track_id text not null default 'default',
  created_at timestamptz not null default now()
);
```

RLS enabled with public read + insert (subject to the column checks above).

## Deploy

Push to GitHub → Vercel auto-deploys. Set the same `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel project env vars.
