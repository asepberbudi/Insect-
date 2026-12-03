import { HelpCircle, Play, RotateCcw, Volume2 } from 'lucide-react';

interface SoundStageProps {
  questionNumber: number;
  totalQuestions: number;
  isPlaying: boolean;
  hasSolved: boolean;
  showClue: boolean;
  soundClue: string;
  onPlaySound: () => void;
  onToggleClue: () => void;
}

const WAVE_BARS = [0.45, 0.85, 0.65, 1, 0.72, 0.9, 0.5];

export function SoundStage({
  questionNumber,
  totalQuestions,
  isPlaying,
  hasSolved,
  showClue,
  soundClue,
  onPlaySound,
  onToggleClue,
}: SoundStageProps) {
  return (
    <section
      aria-label={`Question ${questionNumber} of ${totalQuestions} sound player`}
      className="relative mx-auto flex w-full max-w-2xl flex-col items-center rounded-3xl border-2 border-lime-200 bg-white px-6 py-6 shadow-[0_8px_0_0_#D9F99D] sm:px-8 sm:py-7"
    >
      <p className="text-center font-display text-xl font-semibold text-slate-800 sm:text-2xl [text-wrap:balance]">
        Which insect makes this sound?
      </p>

      <div className="mt-5 flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
        <div className="relative flex items-center justify-center">
          {isPlaying && (
            <span
              aria-hidden="true"
              className="animate-ripple-ring pointer-events-none absolute inset-0 rounded-full border-4 border-amber-400"
            />
          )}
          <button
            type="button"
            onClick={onPlaySound}
            className={`relative flex min-h-[68px] items-center gap-3.5 rounded-2xl border-2 px-7 py-4 font-display text-lg font-bold transition-transform duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 active:translate-y-1 sm:text-xl ${
              isPlaying
                ? 'border-amber-600 bg-amber-400 text-amber-950 shadow-[0_4px_0_0_#D97706]'
                : 'border-amber-500 bg-amber-400 text-amber-950 shadow-[0_6px_0_0_#D97706] hover:-translate-y-0.5 hover:bg-amber-300'
            }`}
          >
            {isPlaying ? (
              <Volume2 className="h-7 w-7 shrink-0" aria-hidden="true" />
            ) : hasSolved ? (
              <RotateCcw className="h-6 w-6 shrink-0" aria-hidden="true" />
            ) : (
              <Play className="h-6 w-6 shrink-0 fill-current" aria-hidden="true" />
            )}
            <span className="whitespace-nowrap shrink-0">
              {isPlaying ? 'Listening...' : 'Play Bug Sound'}
            </span>
          </button>
        </div>

        <div
          aria-hidden="true"
          className="flex h-12 items-end gap-1.5 rounded-2xl border border-lime-200 bg-lime-50/70 px-4 py-2.5"
        >
          {WAVE_BARS.map((heightRatio, index) => (
            <span
              key={index}
              style={{
                height: `${Math.round(heightRatio * 26)}px`,
                animationDelay: `${index * 75}ms`,
              }}
              className={`w-2 rounded-full transition-colors duration-150 ${
                isPlaying
                  ? 'animate-sound-bar bg-amber-500'
                  : 'bg-lime-300'
              }`}
            />
          ))}
        </div>
      </div>

      {!hasSolved && (
        <div className="mt-4 flex flex-col items-center">
          <button
            type="button"
            onClick={onToggleClue}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <HelpCircle className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span className="whitespace-nowrap shrink-0">
              {showClue ? 'Hide Sound Clue' : 'Need a Sound Clue?'}
            </span>
          </button>

          {showClue && (
            <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-2 text-center text-sm font-medium text-amber-950">
              Clue: {soundClue}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
