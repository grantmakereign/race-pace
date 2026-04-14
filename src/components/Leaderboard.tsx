import { useEffect, useState } from 'react';
import { fetchLeaderboard, formatLapTime, LapRecord, supabaseConfigured } from '../lib/supabase';

interface Props {
  highlightName?: string;
  highlightTimeMs?: number | null;
  onBack: () => void;
}

export function Leaderboard({ highlightName, highlightTimeMs, onBack }: Props) {
  const [rows, setRows] = useState<LapRecord[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchLeaderboard().then((r) => {
      if (!cancelled) setRows(r);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="max-w-md mx-auto pt-10 flex flex-col gap-4">
      <h2 className="text-4xl font-black text-red-500 text-center">Leaderboard</h2>

      {!supabaseConfigured && (
        <div className="bg-amber-900/40 border border-amber-700 text-amber-200 text-sm rounded p-3">
          Supabase env vars are not set. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env.local</code>.
        </div>
      )}

      {rows === null ? (
        <div className="text-center text-zinc-400">Loading…</div>
      ) : rows.length === 0 ? (
        <div className="text-center text-zinc-400">No times posted yet. Be the first.</div>
      ) : (
        <ol className="bg-zinc-900 border border-zinc-800 rounded divide-y divide-zinc-800">
          {rows.map((r, i) => {
            const isYou =
              highlightName != null &&
              highlightTimeMs != null &&
              r.driver_name === highlightName &&
              r.time_ms === highlightTimeMs;
            return (
              <li
                key={`${r.driver_name}-${r.time_ms}-${i}`}
                className={`flex items-center justify-between px-4 py-2 font-mono ${isYou ? 'bg-red-900/30 text-red-200' : ''}`}
              >
                <span className="w-8 text-zinc-500">{i + 1}.</span>
                <span className="flex-1 truncate">{r.driver_name}</span>
                <span>{formatLapTime(r.time_ms)}</span>
              </li>
            );
          })}
        </ol>
      )}

      <button
        onClick={onBack}
        className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded"
      >
        Back
      </button>
    </div>
  );
}
