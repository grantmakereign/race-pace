import { useState } from 'react';
import { RaceCanvas } from './game/RaceCanvas';
import { Hud } from './components/Hud';
import { Menu } from './components/Menu';
import { FinishScreen } from './components/FinishScreen';
import { Leaderboard } from './components/Leaderboard';
import { LAPS_TO_FINISH, MAX_SPEED } from './game/constants';
import { GameState } from './game/engine';

type Screen = 'menu' | 'race' | 'finish' | 'leaderboard';

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [driverName, setDriverName] = useState('');
  const [hud, setHud] = useState<Pick<GameState, 'lap' | 'currentLapMs' | 'bestLapMs' | 'speed'>>({
    lap: 1,
    currentLapMs: 0,
    bestLapMs: null,
    speed: 0,
  });
  const [result, setResult] = useState<{ finalTimeMs: number; lapTimes: number[] } | null>(null);
  const [raceKey, setRaceKey] = useState(0);

  const startRace = (name: string) => {
    setDriverName(name);
    setResult(null);
    setHud({ lap: 1, currentLapMs: 0, bestLapMs: null, speed: 0 });
    setRaceKey((k) => k + 1);
    setScreen('race');
  };

  const handleFinish = (finalTimeMs: number, lapTimes: number[]) => {
    setResult({ finalTimeMs, lapTimes });
    setScreen('finish');
  };

  const handleTick = (state: GameState) => {
    // Only re-render HUD on meaningful change to avoid flooding React.
    setHud((prev) => {
      if (
        prev.lap === state.lap &&
        Math.floor(prev.currentLapMs / 100) === Math.floor(state.currentLapMs / 100) &&
        prev.bestLapMs === state.bestLapMs &&
        Math.round(prev.speed) === Math.round(state.speed)
      ) {
        return prev;
      }
      return {
        lap: state.lap,
        currentLapMs: state.currentLapMs,
        bestLapMs: state.bestLapMs,
        speed: state.speed,
      };
    });
  };

  return (
    <div className="min-h-screen w-full bg-black text-white">
      {screen === 'menu' && (
        <Menu
          initialName={driverName}
          onStart={startRace}
          onShowLeaderboard={() => setScreen('leaderboard')}
        />
      )}

      {screen === 'race' && (
        <div className="relative max-w-5xl mx-auto pt-4 px-4">
          <RaceCanvas key={raceKey} onFinish={handleFinish} onTick={handleTick} />
          <Hud
            lap={hud.lap}
            totalLaps={LAPS_TO_FINISH}
            currentLapMs={hud.currentLapMs}
            bestLapMs={hud.bestLapMs}
            speed={hud.speed}
            maxSpeed={MAX_SPEED}
          />
        </div>
      )}

      {screen === 'finish' && result && (
        <FinishScreen
          driverName={driverName}
          finalTimeMs={result.finalTimeMs}
          lapTimes={result.lapTimes}
          onShowLeaderboard={() => setScreen('leaderboard')}
          onPlayAgain={() => startRace(driverName)}
        />
      )}

      {screen === 'leaderboard' && (
        <Leaderboard
          highlightName={driverName}
          highlightTimeMs={result?.finalTimeMs ?? null}
          onBack={() => setScreen(result ? 'finish' : 'menu')}
        />
      )}
    </div>
  );
}
