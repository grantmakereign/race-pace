import { formatLapTime } from '../lib/supabase';

interface Props {
  lap: number;
  totalLaps: number;
  currentLapMs: number;
  bestLapMs: number | null;
  speed: number;
  maxSpeed: number;
}

export function Hud({ lap, totalLaps, currentLapMs, bestLapMs, speed, maxSpeed }: Props) {
  const kmh = Math.round((speed / maxSpeed) * 320);
  return (
    <div className="absolute top-3 left-3 right-3 flex justify-between font-mono pointer-events-none">
      <div className="bg-black/60 px-3 py-2 rounded text-sm">
        <div>LAP <span className="text-red-400">{lap}/{totalLaps}</span></div>
        <div>NOW {formatLapTime(currentLapMs)}</div>
        <div>BEST {bestLapMs == null ? '—:—.—' : formatLapTime(bestLapMs)}</div>
      </div>
      <div className="bg-black/60 px-3 py-2 rounded text-right">
        <div className="text-3xl font-black leading-none">{kmh}</div>
        <div className="text-xs text-zinc-400 mt-1">KM/H</div>
      </div>
    </div>
  );
}
