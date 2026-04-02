import { Play, Pause, RotateCcw } from 'lucide-react';
import { useQuizStore } from '@/store/quizStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatTime } from '@/utils/format';

interface TimerProps {
  compact?: boolean;
}

export const Timer = ({ compact = false }: TimerProps) => {
  const { timer, startTimer, pauseTimer, resetTimer } = useQuizStore();
  const { isRunning, elapsedTime, totalTime, mode } = timer;

  const remainingTime = mode === 'countdown' ? totalTime - elapsedTime : elapsedTime;
  const progress = mode === 'countdown' && totalTime > 0 
    ? (elapsedTime / totalTime) * 100 
    : 0;

  const getTimerColor = () => {
    if (mode !== 'countdown') return 'bg-primary';
    if (progress < 50) return 'bg-green-500';
    if (progress < 75) return 'bg-amber-500';
    return 'bg-red-500';
  };

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div className="text-2xl font-mono font-bold">
          {formatTime(remainingTime)}
        </div>
        <div className="flex gap-1">
          <button
            onClick={isRunning ? pauseTimer : startTimer}
            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
          >
            {isRunning ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button
            onClick={resetTimer}
            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Timer</h3>
        <Badge variant={mode === 'countdown' ? 'warning' : 'info'}>
          {mode === 'countdown' ? 'Countdown' : 'Stopwatch'}
        </Badge>
      </div>

      <div className="text-center mb-6">
        <div className="text-6xl font-mono font-bold mb-2">
          {formatTime(remainingTime)}
        </div>
        <p className="text-gray-400">
          {mode === 'countdown' ? 'Time Remaining' : 'Elapsed Time'}
        </p>
      </div>

      {mode === 'countdown' && (
        <div className="mb-6">
          <div className="h-3 bg-secondary rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ${getTimerColor()}`}
              style={{ width: `${100 - progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex gap-3 justify-center">
        <Button
          variant={isRunning ? 'secondary' : 'default'}
          onClick={isRunning ? pauseTimer : startTimer}
        >
          {isRunning ? <Pause size={20} /> : <Play size={20} />}
          {isRunning ? 'Pause' : 'Start'}
        </Button>
        <Button variant="secondary" onClick={resetTimer}>
          <RotateCcw size={20} />
          Reset
        </Button>
      </div>
    </div>
  );
};
