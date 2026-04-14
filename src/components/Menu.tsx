import { useState } from 'react';

interface Props {
  initialName: string;
  onStart: (name: string) => void;
  onShowLeaderboard: () => void;
}

export function Menu({ initialName, onStart, onShowLeaderboard }: Props) {
  const [name, setName] = useState(initialName);
  const trimmed = name.trim();
  const valid = trimmed.length >= 1 && trimmed.length <= 20;

  return (
    <div className="flex flex-col items-center gap-8 max-w-md mx-auto pt-10">
      <h1 className="text-6xl font-black tracking-tight text-red-500">RACE PACE</h1>
      <p className="text-zinc-400 text-center">
        Three laps. Best lap counts. Steer with arrows or WASD. Don't go off-road.
      </p>

      <div className="w-full flex flex-col gap-3">
        <label className="text-sm text-zinc-300">Driver name</label>
        <input
          autoFocus
          value={name}
          maxLength={20}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && valid) onStart(trimmed);
          }}
          placeholder="Your name"
          className="bg-zinc-900 border border-zinc-700 rounded px-4 py-3 text-lg focus:outline-none focus:border-red-500"
        />
      </div>

      <button
        onClick={() => valid && onStart(trimmed)}
        disabled={!valid}
        className="w-full bg-red-600 hover:bg-red-500 disabled:bg-zinc-700 disabled:cursor-not-allowed text-white font-bold py-4 rounded text-xl transition"
      >
        Start race
      </button>

      <button
        onClick={onShowLeaderboard}
        className="text-zinc-400 hover:text-zinc-200 text-sm underline"
      >
        View global leaderboard
      </button>

      <div className="text-xs text-zinc-500 mt-4 text-center leading-relaxed">
        <div>↑ / W — Accelerate</div>
        <div>↓ / S — Brake</div>
        <div>← → / A D — Steer</div>
      </div>
    </div>
  );
}
