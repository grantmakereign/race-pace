import { useEffect, useState } from 'react';
import { formatLapTime, submitLapTime } from '../lib/supabase';

interface Props {
  driverName: string;
  finalTimeMs: number;
  lapTimes: number[];
  onShowLeaderboard: () => void;
  onPlayAgain: () => void;
}

export function FinishScreen({ driverName, finalTimeMs, lapTimes, onShowLeaderboard, onPlayAgain }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setSubmitting(true);
    submitLapTime(driverName, finalTimeMs).then((r) => {
      if (cancelled) return;
      setSubmitting(false);
      if (r.ok) setSubmitted(true);
      else setError(r.error ?? 'Submission failed');
    });
    return () => {
      cancelled = true;
    };
  }, [driverName, finalTimeMs]);

  return (
    <div className="flex flex-col items-center gap-6 max-w-md mx-auto pt-10">
      <h2 className="text-4xl font-black text-red-500">Race complete</h2>
      <div className="text-zinc-300">Driver: <span className="font-bold text-white">{driverName}</span></div>
      <div className="text-center">
        <div className="text-zinc-400 text-sm">Best lap</div>
        <div className="text-6xl font-black font-mono text-white">{formatLapTime(finalTimeMs)}</div>
      </div>

      <div className="w-full bg-zinc-900 border border-zinc-800 rounded p-4">
        <div className="text-sm text-zinc-400 mb-2">All laps</div>
        <ol className="space-y-1 font-mono text-sm">
          {lapTimes.map((t, i) => (
            <li key={i} className="flex justify-between">
              <span>Lap {i + 1}</span>
              <span className={t === finalTimeMs ? 'text-red-400 font-bold' : ''}>{formatLapTime(t)}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="text-sm h-5">
        {submitting && <span className="text-zinc-400">Submitting your time…</span>}
        {submitted && <span className="text-green-400">✓ Time submitted to global leaderboard</span>}
        {error && <span className="text-red-400">⚠ {error}</span>}
      </div>

      <div className="flex gap-3 w-full">
        <button
          onClick={onPlayAgain}
          className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded"
        >
          Race again
        </button>
        <button
          onClick={onShowLeaderboard}
          className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded"
        >
          Leaderboard
        </button>
      </div>
    </div>
  );
}
