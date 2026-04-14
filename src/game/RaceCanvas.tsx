import { useEffect, useRef } from 'react';
import { createGameState, GameState, update } from './engine';
import { render } from './renderer';
import { Input } from './input';

interface Props {
  onFinish: (finalTimeMs: number, lapTimes: number[]) => void;
  onTick?: (state: GameState) => void;
}

const LOGICAL_W = 960;
const LOGICAL_H = 540;

export function RaceCanvas({ onFinish, onTick }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<GameState>(createGameState());
  const inputRef = useRef<Input>(new Input());
  const finishedRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const input = inputRef.current;
    input.attach();

    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(80, now - last);
      last = now;
      const state = stateRef.current;
      update(state, dt, input.state);
      render(ctx, state, canvas.width, canvas.height);
      onTick?.(state);

      if (state.finished && !finishedRef.current) {
        finishedRef.current = true;
        onFinish(state.finalTimeMs!, state.lapTimes);
        return;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      input.detach();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={LOGICAL_W}
      height={LOGICAL_H}
      className="w-full max-w-5xl rounded-lg shadow-2xl border border-zinc-800"
      style={{ aspectRatio: '16 / 9' }}
    />
  );
}
