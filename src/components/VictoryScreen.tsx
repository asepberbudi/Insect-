import { RotateCcw, Star, Volume2 } from 'lucide-react';
import { INSECT_BY_ID, type InsectId, type InsectInfo } from '../data/insects';
import { InsectIllustration } from './InsectIllustration';

export interface RoundResult {
  insectId: InsectId;
  firstTry: boolean;
}

interface VictoryScreenProps {
  results: RoundResult[];
  playingInsectId: InsectId | null;
  onPlayBug: (insect: InsectInfo) => void;
  onPlayAgain: () => void;
  onExploreBugs: () => void;
}

const PETAL_POSITIONS = [
  { left: '8%', delay: '0ms', color: 'bg-amber-400' },
  { left: '20%', delay: '140ms', color: 'bg-emerald-400' },
  { left: '34%', delay: '80ms', color: 'bg-sky-400' },
  { left: '50%', delay: '200ms', color: 'bg-rose-400' },
  { left: '66%', delay: '60ms', color: 'bg-violet-400' },
  { left: '80%', delay: '180ms', color: 'bg-amber-300' },
  { left: '91%', delay: '110ms', color: 'bg-emerald-300' },
];

export function VictoryScreen({
  results,
  playingInsectId,
  onPlayBug,
  onPlayAgain,
  onExploreBugs,
}: VictoryScreenProps) {
  const firstTryCount = results.filter((r) => r.firstTry).length;

  let praiseHeading = 'Super Listening, Bug Explorer!';
  if (firstTryCount === 5) {
    praiseHeading = 'Amazing! 5 out of 5 Gold Stars!';
  } else if (firstTryCount >= 3) {
    praiseHeading = 'Great Job Matching All 5 Bugs!';
  }

  return (
    <section className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border-2 border-amber-300 bg-white px-6 py-8 shadow-[0_10px_0_0_#FCD34D] sm:px-10 sm:py-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 overflow-hidden">
        {PETAL_POSITIONS.map((petal, idx) => (
          <span
            key={idx}
            style={{ left: petal.left, animationDelay: petal.delay }}
            className={`animate-petal-fall absolute top-0 h-3.5 w-3.5 rounded-sm ${petal.color}`}
          />
        ))}
      </div>

      <div className="relative flex flex-col items-center text-center">
        <div className="flex items-center gap-2" aria-label={`${firstTryCount} out of 5 first-try stars`}>
          {[0, 1, 2, 3, 4].map((index) => {
            const earned = index < firstTryCount;
            return (
              <Star
                key={index}
                className={`h-10 w-10 sm:h-12 sm:w-12 ${
                  earned
                    ? 'fill-amber-400 text-amber-500'
                    : 'fill-slate-100 text-slate-300'
                }`}
                aria-hidden="true"
              />
            );
          })}
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold text-slate-900 sm:text-4xl [text-wrap:balance]">
          {praiseHeading}
        </h1>

        <p className="mt-2 text-base font-semibold text-slate-600 tabular-nums sm:text-lg">
          Matched 5 / 5 insects · {firstTryCount} / 5 first-try stars
        </p>

        <p className="mt-5 text-sm font-semibold text-slate-500">
          Tap any insect sticker below to hear its sound again:
        </p>

        <div className="mt-3 grid w-full grid-cols-2 gap-3.5 sm:grid-cols-5">
          {results.map(({ insectId, firstTry }) => {
            const insect = INSECT_BY_ID[insectId];
            const isPlaying = playingInsectId === insect.id;

            return (
              <button
                key={insect.id}
                type="button"
                onClick={() => onPlayBug(insect)}
                className={`flex flex-col items-center rounded-2xl border-2 p-3 text-center transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 active:translate-y-0.5 ${
                  insect.theme.cardBg
                } ${insect.theme.cardBorder} ${
                  isPlaying ? 'ring-4 ring-amber-300' : ''
                }`}
              >
                <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#FAF8F2]">
                  <InsectIllustration insect={insect} />
                </div>
                <span className={`mt-2 font-display text-base font-bold ${insect.theme.titleColor}`}>
                  {insect.name}
                </span>
                <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                  <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{firstTry ? 'Gold Star' : 'Matched'}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex min-h-[54px] items-center gap-2.5 rounded-2xl border-2 border-emerald-700 bg-emerald-500 px-8 py-3.5 font-display text-xl font-bold text-white shadow-[0_5px_0_0_#047857] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 active:translate-y-1 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={onExploreBugs}
            className="inline-flex min-h-[54px] items-center gap-2 rounded-2xl border-2 border-slate-300 bg-slate-100 px-6 py-3.5 font-display text-lg font-bold text-slate-800 shadow-[0_4px_0_0_#CBD5E1] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-300 active:translate-y-1 whitespace-nowrap shrink-0"
          >
            <span>Explore Bug Sounds</span>
          </button>
        </div>
      </div>
    </section>
  );
}
