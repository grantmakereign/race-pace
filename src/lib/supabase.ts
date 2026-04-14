import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseConfigured = Boolean(url && key);

export const supabase = supabaseConfigured
  ? createClient(url!, key!, { auth: { persistSession: false } })
  : null;

export interface LapRecord {
  driver_name: string;
  time_ms: number;
  created_at: string;
}

export async function submitLapTime(driverName: string, timeMs: number): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
  const { error } = await supabase.from('laptimes').insert({ driver_name: driverName, time_ms: timeMs });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function fetchLeaderboard(limit = 20): Promise<LapRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('laptimes')
    .select('driver_name, time_ms, created_at')
    .order('time_ms', { ascending: true })
    .limit(limit);
  if (error) {
    console.error('leaderboard fetch failed', error);
    return [];
  }
  return (data ?? []) as LapRecord[];
}

export function formatLapTime(ms: number): string {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const cs = Math.floor((ms % 1000) / 10);
  return `${m}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}
