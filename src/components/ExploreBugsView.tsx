import { ArrowRight, Volume2 } from 'lucide-react';
import { INSECTS, type InsectId, type InsectInfo } from '../data/insects';
import { InsectIllustration } from './InsectIllustration';

interface ExploreBugsViewProps {
  playingInsectId: InsectId | null;
  onPlayBug: (insect: InsectInfo) => void;
  onStartQuiz: () => void;
}

export function ExploreBugsView({
  playingInsectId,
  onPlayBug,
  onStartQuiz,
}: ExploreBugsViewProps) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-lime-200/80 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl [text-wrap:balance]">
            Meet the 5 Garden Insects
          </h1>
          <p className="mt-1.5 text-base font-medium text-slate-600">
            Tap any insect card to listen to its exact sound before starting the 5-question quiz.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartQuiz}
          className="inline-flex min-h-[52px] items-center gap-2.5 rounded-2xl border-2 border-emerald-700 bg-emerald-500 px-6 py-3 font-display text-lg font-bold text-white shadow-[0_5px_0_0_#047857] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 active:translate-y-1 whitespace-nowrap shrink-0"
        >
          <span>Start 5-Question Quiz</span>
          <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {INSECTS.map((insect) => {
          const isActive = playingInsectId === insect.id;
          return (
            <button
              key={insect.id}
              type="button"
              onClick={() => onPlayBug(insect)}
              className={`group flex flex-col items-center rounded-3xl border-2 p-4 text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 active:translate-y-1 ${
                insect.theme.cardBg
              } ${insect.theme.cardBorder} ${insect.theme.cardShadow} ${
                isActive ? 'ring-4 ring-amber-300 -translate-y-1' : 'hover:-translate-y-1'
              }`}
            >
              <div className="aspect-square w-full overflow-hidden rounded-2xl border border-black/5 bg-[#FAF8F2]">
                <InsectIllustration
                  insect={insect}
                  className="transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </div>

              <h2
                className={`mt-3.5 font-display text-2xl font-bold ${insect.theme.titleColor}`}
              >
                {insect.name}
              </h2>

              <p className="mt-1 text-sm font-bold text-slate-700">
                {insect.soundWord}
              </p>

              <span
                className={`mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-bold transition-colors ${
                  isActive
                    ? 'bg-amber-400 text-amber-950'
                    : 'bg-white/90 text-slate-800 group-hover:bg-amber-300'
                }`}
              >
                <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap shrink-0">
                  {isActive ? 'Playing...' : 'Hear Sound'}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
